// Ingests authoritative campground inventory + live availability from RIDB /
// Recreation.gov for every seeded National Park.
//
//   node scripts/ingest-national-parks-ridb.mjs --local            (inventory + availability)
//   node scripts/ingest-national-parks-ridb.mjs --local --no-availability
//   node scripts/ingest-national-parks-ridb.mjs --remote
//   node scripts/ingest-national-parks-ridb.mjs --local --park=yose
//
// For each park it resolves the RIDB RecArea, pulls its campground facilities
// (real numeric FacilityIDs + reservable flag + site counts) into `campgrounds`,
// and for reservable campgrounds pulls the current/next month availability from
// Recreation.gov into `campground_availability`. Resilient per park/facility so
// one failure never kills the run.

import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

function loadEnv() {
  if (!existsSync('.env.local')) return;
  for (const line of readFileSync('.env.local', 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

function loadSeededParks() {
  const text = readFileSync('src/lib/seededNationalParks.ts', 'utf8');
  // Anchor on the assignment so we skip the `SeededNationalParkRow[]` type annotation.
  const eq = text.indexOf('=', text.indexOf('seededNationalParks'));
  const start = text.indexOf('[', eq);
  const end = text.lastIndexOf(']');
  return JSON.parse(text.slice(start, end + 1));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let RIDB_KEY;
async function ridb(pathname, params = {}) {
  const url = new URL(`https://ridb.recreation.gov/api/v1${pathname}`);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(url, { headers: { apikey: RIDB_KEY, Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
      if (res.status === 429) { await sleep(1500 * (attempt + 1)); continue; }
      if (!res.ok) return null;
      return await res.json();
    } catch {
      await sleep(500 * (attempt + 1));
    }
  }
  return null;
}

function recs(json) {
  if (!json) return [];
  if (Array.isArray(json.RECDATA)) return json.RECDATA;
  if (Array.isArray(json)) return json;
  return [];
}

// Known-good RecArea IDs (each verified against RIDB /recareas/{id}) so the
// marquee parks never depend on fuzzy search.
const REC_AREA_OVERRIDES = {
  yose: '2991', zion: '2994', yell: '2988', grca: '2733', acad: '2554',
  romo: '2907', glac: '2725', grsm: '2739', olym: '2881', grte: '13525',
};

const norm = (s) => String(s || '').toLowerCase().replace(/national park.*$/i, '').replace(/[^a-z0-9 ]/g, '').trim();

async function resolveRecAreaId(park) {
  if (REC_AREA_OVERRIDES[park.code]) return REC_AREA_OVERRIDES[park.code];
  const query = norm(park.name);
  const json = await ridb('/recareas', { query, limit: 50 });
  const candidates = recs(json);
  if (!candidates.length) return null;
  const target = norm(park.name);
  let best = null;
  let bestScore = -1;
  for (const rec of candidates) {
    const name = norm(rec.RecAreaName);
    let score = 0;
    if (name === target) score = 100;
    else if (name.startsWith(target) || target.startsWith(name)) score = 70;
    else if (name.includes(target) || target.includes(name)) score = 40;
    // light geo tie-break toward the seeded coordinates
    if (park.lat != null && rec.RecAreaLatitude) {
      const d = Math.abs(Number(rec.RecAreaLatitude) - park.lat) + Math.abs(Number(rec.RecAreaLongitude) - park.lon);
      if (Number.isFinite(d)) score += Math.max(0, 5 - d);
    }
    if (score > bestScore) { bestScore = score; best = rec; }
  }
  return bestScore >= 40 ? String(best.RecAreaID) : null;
}

function recAvailabilityUrl(facilityId, monthStartISO) {
  return `https://www.recreation.gov/api/camps/availability/campground/${facilityId}/month?start_date=${encodeURIComponent(monthStartISO)}`;
}

async function fetchAvailability(facilityId) {
  // Aggregate per stay date across this month + next month.
  const now = new Date();
  const months = [
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)),
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)),
  ];
  const byDate = new Map(); // stayDate -> { available, total, counts }
  for (const month of months) {
    let json = null;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const res = await fetch(recAvailabilityUrl(facilityId, month.toISOString()), {
          headers: { 'User-Agent': 'national-parks-crowd-predictor-ridb-ingest', Accept: 'application/json' },
          signal: AbortSignal.timeout(15000),
        });
        if (res.status === 429) { await sleep(2000); continue; }
        if (!res.ok) break;
        json = await res.json();
        break;
      } catch { await sleep(600); }
    }
    const campsites = json?.campsites ? Object.values(json.campsites) : [];
    for (const site of campsites) {
      for (const [ts, status] of Object.entries(site.availabilities ?? {})) {
        const day = ts.slice(0, 10);
        if (!byDate.has(day)) byDate.set(day, { available: 0, total: 0, counts: {} });
        const bucket = byDate.get(day);
        bucket.total += 1;
        if (status === 'Available') bucket.available += 1;
        bucket.counts[status] = (bucket.counts[status] ?? 0) + 1;
      }
    }
    await sleep(250);
  }
  return byDate;
}

function sqlStr(v) { return v === null || v === undefined ? 'NULL' : `'${String(v).replaceAll("'", "''")}'`; }
function sqlNum(v) { const n = Number(v); return Number.isFinite(n) ? String(Math.round(n)) : 'NULL'; }

async function main() {
  loadEnv();
  RIDB_KEY = process.env.RIDB_API_KEY ?? process.env.RECREATION_GOV_API_KEY;
  if (!RIDB_KEY || RIDB_KEY.startsWith('your_')) { console.error('Missing RIDB_API_KEY in .env.local'); process.exit(1); }

  const args = new Set(process.argv.slice(2));
  const remote = args.has('--remote');
  const withAvailability = !args.has('--no-availability');
  const parkArg = [...args].find((a) => a.startsWith('--park='))?.split('=')[1];

  let parks = loadSeededParks();
  if (parkArg) parks = parks.filter((p) => p.code === parkArg);

  const statements = ['PRAGMA foreign_keys = OFF;'];
  const summary = { parks: 0, parksResolved: 0, campgrounds: 0, reservable: 0, availabilityRows: 0, unresolved: [] };

  for (const park of parks) {
    summary.parks += 1;
    const recAreaId = await resolveRecAreaId(park);
    if (!recAreaId) { summary.unresolved.push(park.code); process.stdout.write(`· ${park.code}: no RecArea\n`); continue; }
    summary.parksResolved += 1;

    const facJson = await ridb(`/recareas/${recAreaId}/facilities`, { limit: 200 });
    const campgrounds = recs(facJson).filter((f) => /campground/i.test(`${f.FacilityTypeDescription ?? ''} ${f.FacilityName ?? ''}`));
    let parkCamps = 0;

    for (const f of campgrounds) {
      const facilityId = String(f.FacilityID ?? '').trim();
      if (!/^\d+$/.test(facilityId)) continue;
      // total sites from campsite count
      const sitesJson = await ridb(`/facilities/${facilityId}/campsites`, { limit: 1 });
      const totalSites = sitesJson?.METADATA?.RESULTS?.TOTAL_COUNT ?? null;
      const reservable = f.Reservable ? 1 : 0;
      statements.push(
        `INSERT INTO campgrounds (facility_id, park_code, name, ridb_rec_area_id, latitude, longitude, reservable, total_sites, source_updated_at, updated_at)
VALUES (${sqlStr(facilityId)}, ${sqlStr(park.code)}, ${sqlStr((f.FacilityName || '').replace(/\s+/g, ' ').trim())}, ${sqlStr(recAreaId)}, ${sqlNum(f.FacilityLatitude)}, ${sqlNum(f.FacilityLongitude)}, ${reservable}, ${sqlNum(totalSites)}, ${sqlStr(f.LastUpdatedDate)}, CURRENT_TIMESTAMP)
ON CONFLICT(facility_id) DO UPDATE SET park_code=excluded.park_code, name=excluded.name, ridb_rec_area_id=excluded.ridb_rec_area_id, latitude=excluded.latitude, longitude=excluded.longitude, reservable=excluded.reservable, total_sites=excluded.total_sites, source_updated_at=excluded.source_updated_at, updated_at=CURRENT_TIMESTAMP;`,
      );
      parkCamps += 1;
      summary.campgrounds += 1;
      if (reservable) summary.reservable += 1;

      if (withAvailability && reservable) {
        const byDate = await fetchAvailability(facilityId);
        for (const [day, b] of byDate) {
          statements.push(
            `INSERT INTO campground_availability (facility_id, stay_date, available_sites, total_sites, status_counts_json, fetched_at)
VALUES (${sqlStr(facilityId)}, ${sqlStr(day)}, ${sqlNum(b.available)}, ${sqlNum(b.total)}, ${sqlStr(JSON.stringify(b.counts))}, CURRENT_TIMESTAMP)
ON CONFLICT(facility_id, stay_date) DO UPDATE SET available_sites=excluded.available_sites, total_sites=excluded.total_sites, status_counts_json=excluded.status_counts_json, fetched_at=CURRENT_TIMESTAMP;`,
          );
          summary.availabilityRows += 1;
        }
      }
    }
    process.stdout.write(`✓ ${park.code} (RecArea ${recAreaId}): ${parkCamps} campgrounds\n`);
    await sleep(120);
  }

  statements.push('PRAGMA foreign_keys = ON;');
  mkdirSync('output', { recursive: true });
  const sqlPath = join('output', 'national-parks-ridb-ingest.sql');
  writeFileSync(sqlPath, statements.join('\n'));

  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const result = spawnSync(npx, ['wrangler', 'd1', 'execute', 'national-parks-trip-db', remote ? '--remote' : '--local', '--file', sqlPath], { stdio: 'pipe', shell: true, encoding: 'utf8' });
  if (result.status !== 0) { process.stderr.write(result.stderr || result.stdout || 'wrangler execute failed\n'); process.exit(result.status ?? 1); }

  process.stdout.write(`\n${JSON.stringify({ target: remote ? 'remote' : 'local', ...summary }, null, 2)}\n`);
}

main().catch((e) => { process.stderr.write(`${e?.stack || e}\n`); process.exit(1); });
