import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const prototypeParks = [
  { code: 'yose', name: 'Yosemite National Park' },
  { code: 'zion', name: 'Zion National Park' },
  { code: 'yell', name: 'Yellowstone National Park' },
  { code: 'grca', name: 'Grand Canyon National Park' },
  { code: 'acad', name: 'Acadia National Park' },
];

const npsBaseUrl = 'https://developer.nps.gov/api/v1';
const nationalParkUnitCodes = new Set(['npsa', 'redw', 'seki']);

function isNationalParkUnit(park) {
  return /^National Park/i.test(park.designation ?? '') || nationalParkUnitCodes.has(park.parkCode);
}

function loadLocalEnv() {
  try {
    const text = readFileSync('.env.local', 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
    }
  } catch {
    // Cloudflare/CI can provide env without .env.local.
  }
}

function sqlString(value) {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value).replaceAll("'", "''")}'`;
}

function sqlNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? String(number) : 'NULL';
}

function compactJson(value) {
  const json = JSON.stringify(value, (_key, item) => {
    if (typeof item === 'string' && item.length > 800) return `${item.slice(0, 800)}...`;
    return item;
  });
  return json.length > 12000 ? `${json.slice(0, 12000)}..."}` : json;
}

function stableId(prefix, raw) {
  return `${prefix}_${createHash('sha256').update(String(raw)).digest('hex').slice(0, 28)}`;
}

function parseLatLong(latLong) {
  if (!latLong) return { latitude: null, longitude: null };
  const lat = latLong.match(/lat\s*:\s*(-?\d+(?:\.\d+)?)/i)?.[1];
  const lng = latLong.match(/long\s*:\s*(-?\d+(?:\.\d+)?)/i)?.[1];
  return {
    latitude: lat ? Number(lat) : null,
    longitude: lng ? Number(lng) : null,
  };
}

async function fetchNps(path, params, apiKey) {
  const url = new URL(`${npsBaseUrl}/${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const response = await fetch(url, {
    headers: {
      'X-Api-Key': apiKey,
      Accept: 'application/json',
    },
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    throw new Error(`NPS ${path} returned ${response.status}: ${text.slice(0, 200)}`);
  }

  return { url: url.toString(), json: await response.json() };
}

async function discoverNationalParks(apiKey) {
  const response = await fetchNps(
    'parks',
    {
      limit: '500',
      fields: 'images,addresses,contacts,entranceFees,operatingHours',
    },
    apiKey,
  );

  const parks = (response.json.data ?? [])
    .filter(isNationalParkUnit)
    .map((park) => ({
      code: park.parkCode,
      name: park.fullName,
      npsPark: park,
    }))
    .filter((park) => park.code && park.name)
    .sort((left, right) => left.name.localeCompare(right.name));

  return { url: response.url, parks };
}

function sourceSnapshotSql(parkCode, source, sourceUrl, status, payload) {
  return `INSERT INTO source_snapshots (park_code, source, source_url, status, payload_json)
VALUES (${sqlString(parkCode)}, ${sqlString(source)}, ${sqlString(sourceUrl)}, ${sqlString(status)}, ${sqlString(compactJson(payload))});`;
}

function summarizeItems(items, labelKey = 'title') {
  return {
    count: items.length,
    items: items.slice(0, 20).map((item) => ({
      id: item.id ?? null,
      title: item[labelKey] ?? item.name ?? item.title ?? null,
      category: item.category ?? null,
      status: item.status ?? null,
      url: item.url ?? item.reservationUrl ?? null,
    })),
  };
}

function parkSql(park, npsPark) {
  const latitude = Number(npsPark.latitude);
  const longitude = Number(npsPark.longitude);
  return `INSERT INTO parks (
  park_code,
  slug,
  nps_full_name,
  state_codes,
  latitude,
  longitude,
  nps_url,
  updated_at
) VALUES (
  ${sqlString(park.code)},
  ${sqlString(npsPark.parkCode ?? park.code)},
  ${sqlString(npsPark.fullName ?? park.name)},
  ${sqlString(npsPark.states ?? null)},
  ${sqlNumber(latitude)},
  ${sqlNumber(longitude)},
  ${sqlString(npsPark.url ?? null)},
  CURRENT_TIMESTAMP
) ON CONFLICT(park_code) DO UPDATE SET
  nps_full_name = excluded.nps_full_name,
  state_codes = excluded.state_codes,
  latitude = COALESCE(excluded.latitude, parks.latitude),
  longitude = COALESCE(excluded.longitude, parks.longitude),
  nps_url = excluded.nps_url,
  updated_at = CURRENT_TIMESTAMP;`;
}

function severityForAlert(alert) {
  const text = `${alert.title ?? ''} ${alert.category ?? ''} ${alert.description ?? ''}`.toLowerCase();
  if (/(closure|closed|do not enter|evacuation|suspended)/.test(text)) return 'closure';
  if (/(warning|danger|limited|delay|construction|congestion|watch|hazard)/.test(text)) return 'watch';
  return 'info';
}

function alertSql(parkCode, alert) {
  const id = alert.id ?? alert.url ?? `${parkCode}:${alert.title}`;
  return `INSERT INTO alerts (
  alert_id,
  park_code,
  category,
  title,
  description,
  url,
  effective_date,
  expires_date,
  payload_json
) VALUES (
  ${sqlString(stableId('nps', id))},
  ${sqlString(parkCode)},
  ${sqlString(alert.category ?? 'NPS alert')},
  ${sqlString(alert.title ?? 'NPS park alert')},
  ${sqlString(alert.description ?? null)},
  ${sqlString(alert.url ?? null)},
  ${sqlString(alert.lastIndexedDate ?? null)},
  NULL,
  ${sqlString(compactJson({ ...alert, derivedSeverity: severityForAlert(alert) }))}
) ON CONFLICT(alert_id) DO UPDATE SET
  category = excluded.category,
  title = excluded.title,
  description = excluded.description,
  url = excluded.url,
  effective_date = excluded.effective_date,
  last_indexed_at = CURRENT_TIMESTAMP,
  payload_json = excluded.payload_json;`;
}

function roadConditionSql(parkCode, alert) {
  const text = `${alert.title ?? ''} ${alert.category ?? ''} ${alert.description ?? ''}`;
  if (!/(road|entrance|route|highway|parking|traffic|construction|closure|closed|delay|shuttle)/i.test(text)) {
    return null;
  }

  const status = /closed|closure/i.test(text)
    ? 'closed'
    : /limited|delay|construction|parking|shuttle|traffic/i.test(text)
      ? 'limited'
      : 'open';
  const severity = severityForAlert(alert);
  return `INSERT INTO road_conditions (
  park_code,
  source,
  title,
  status,
  severity,
  url,
  effective_date,
  payload_json
) VALUES (
  ${sqlString(parkCode)},
  'NPS alerts',
  ${sqlString(alert.title ?? 'NPS road or access note')},
  ${sqlString(status)},
  ${sqlString(severity)},
  ${sqlString(alert.url ?? null)},
  ${sqlString(alert.lastIndexedDate ?? null)},
  ${sqlString(compactJson(alert))}
);`;
}

function webcamSql(parkCode, webcam) {
  const { latitude, longitude } = parseLatLong(webcam.latLong);
  const id = webcam.id ?? webcam.url ?? `${parkCode}:${webcam.title}`;
  const image = Array.isArray(webcam.images) ? webcam.images[0] : null;
  return `INSERT INTO webcams (
  webcam_id,
  park_code,
  title,
  status,
  image_url,
  page_url,
  latitude,
  longitude,
  payload_json
) VALUES (
  ${sqlString(stableId('webcam', id))},
  ${sqlString(parkCode)},
  ${sqlString(webcam.title ?? 'NPS webcam')},
  ${sqlString(webcam.status ?? null)},
  ${sqlString(image?.url ?? null)},
  ${sqlString(webcam.url ?? null)},
  ${sqlNumber(latitude)},
  ${sqlNumber(longitude)},
  ${sqlString(compactJson(webcam))}
) ON CONFLICT(webcam_id) DO UPDATE SET
  title = excluded.title,
  status = excluded.status,
  image_url = excluded.image_url,
  page_url = excluded.page_url,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  last_indexed_at = CURRENT_TIMESTAMP,
  payload_json = excluded.payload_json;`;
}

function campgroundSql(parkCode, campground) {
  const { latitude, longitude } = parseLatLong(campground.latLong);
  const totalSites = Number(campground.campsites?.totalSites);
  const id = campground.id ?? `${parkCode}:${campground.name}`;
  return `INSERT INTO campgrounds (
  facility_id,
  park_code,
  name,
  latitude,
  longitude,
  reservable,
  total_sites,
  source_updated_at,
  payload_json
) VALUES (
  ${sqlString(stableId('npscg', id))},
  ${sqlString(parkCode)},
  ${sqlString(campground.name ?? 'NPS campground')},
  ${sqlNumber(latitude)},
  ${sqlNumber(longitude)},
  ${campground.reservationUrl ? 1 : 0},
  ${sqlNumber(totalSites)},
  ${sqlString(campground.lastUpdatedDate ?? null)},
  ${sqlString(compactJson(campground))}
) ON CONFLICT(facility_id) DO UPDATE SET
  park_code = excluded.park_code,
  name = excluded.name,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  reservable = excluded.reservable,
  total_sites = COALESCE(excluded.total_sites, campgrounds.total_sites),
  source_updated_at = excluded.source_updated_at,
  payload_json = excluded.payload_json,
  updated_at = CURRENT_TIMESTAMP;`;
}

async function buildNpsSql({ useAllParks = false, parksOnly = false } = {}) {
  loadLocalEnv();
  const apiKey = process.env.NPS_API_KEY;
  if (!apiKey) throw new Error('Missing NPS_API_KEY');

  const statements = ['PRAGMA foreign_keys = ON;'];
  const summary = [];
  const discovered = useAllParks ? await discoverNationalParks(apiKey) : null;
  const parks = discovered?.parks ?? prototypeParks;

  if (discovered) {
    statements.push(sourceSnapshotSql(null, 'NPS national park discovery', discovered.url, 'live', {
      count: parks.length,
      parks: parks.map((park) => ({ code: park.code, name: park.name })),
    }));
  }

  for (const park of parks) {
    if (parksOnly && park.npsPark) {
      statements.push(parkSql(park, park.npsPark));
      statements.push(sourceSnapshotSql(park.code, 'NPS parks', discovered?.url ?? npsBaseUrl, 'live', {
        id: park.npsPark.id,
        parkCode: park.npsPark.parkCode,
        fullName: park.npsPark.fullName,
        states: park.npsPark.states,
        designation: park.npsPark.designation,
        url: park.npsPark.url,
        latitude: park.npsPark.latitude,
        longitude: park.npsPark.longitude,
        imageCount: park.npsPark.images?.length ?? 0,
        entranceFeeCount: park.npsPark.entranceFees?.length ?? 0,
      }));
      summary.push({
        park: park.name,
        alerts: 0,
        roadOrAccessNotes: 0,
        webcams: 0,
        activeWebcams: 0,
        campgrounds: 0,
        parksOnly: true,
      });
      continue;
    }

    const [parksResponse, alertsResponse, webcamsResponse, campgroundsResponse] = await Promise.all([
      fetchNps('parks', { parkCode: park.code, limit: '1', fields: 'images,addresses,contacts,entranceFees,operatingHours' }, apiKey),
      fetchNps('alerts', { parkCode: park.code, limit: '100' }, apiKey),
      fetchNps('webcams', { parkCode: park.code, limit: '100' }, apiKey),
      fetchNps('campgrounds', { parkCode: park.code, limit: '100' }, apiKey),
    ]);

    const npsPark = park.npsPark ?? parksResponse.json.data?.[0] ?? null;
    const alerts = alertsResponse.json.data ?? [];
    const webcams = webcamsResponse.json.data ?? [];
    const campgrounds = campgroundsResponse.json.data ?? [];

    if (npsPark) statements.push(parkSql(park, npsPark));
    statements.push(sourceSnapshotSql(park.code, 'NPS parks', parksResponse.url, 'live', npsPark ? {
      id: npsPark.id,
      parkCode: npsPark.parkCode,
      fullName: npsPark.fullName,
      states: npsPark.states,
      url: npsPark.url,
      latitude: npsPark.latitude,
      longitude: npsPark.longitude,
      imageCount: npsPark.images?.length ?? 0,
      entranceFeeCount: npsPark.entranceFees?.length ?? 0,
    } : null));
    statements.push(sourceSnapshotSql(park.code, 'NPS alerts', alertsResponse.url, 'live', summarizeItems(alerts)));
    statements.push(sourceSnapshotSql(park.code, 'NPS webcams', webcamsResponse.url, 'live', summarizeItems(webcams)));
    statements.push(sourceSnapshotSql(park.code, 'NPS campgrounds', campgroundsResponse.url, 'live', summarizeItems(campgrounds, 'name')));
    statements.push(...alerts.map((alert) => alertSql(park.code, alert)));
    statements.push(...alerts.map((alert) => roadConditionSql(park.code, alert)).filter(Boolean));
    statements.push(...webcams.map((webcam) => webcamSql(park.code, webcam)));
    statements.push(...campgrounds.map((campground) => campgroundSql(park.code, campground)));

    summary.push({
      park: park.name,
      alerts: alerts.length,
      roadOrAccessNotes: alerts.map((alert) => roadConditionSql(park.code, alert)).filter(Boolean).length,
      webcams: webcams.length,
      activeWebcams: webcams.filter((webcam) => String(webcam.status ?? '').toLowerCase() === 'active').length,
      campgrounds: campgrounds.length,
    });
  }

  return { sql: statements.join('\n\n'), summary };
}

function executeSql(sql, remote) {
  mkdirSync('output', { recursive: true });
  const sqlPath = join('output', 'national-parks-nps-ingest.sql');
  writeFileSync(sqlPath, sql);
  const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const result = spawnSync(
    npxCommand,
    ['wrangler', 'd1', 'execute', 'national-parks-trip-db', remote ? '--remote' : '--local', '--file', sqlPath],
    { stdio: 'pipe', encoding: 'utf8', shell: true },
  );

  if (result.status !== 0) {
    if (result.error) process.stderr.write(`${result.error.message}\n`);
    if (result.stderr) process.stderr.write(result.stderr);
    if (result.stdout) process.stderr.write(result.stdout);
    process.exit(result.status ?? 1);
  }
}

const args = new Set(process.argv.slice(2));
const remote = args.has('--remote');
const local = args.has('--local') || !remote;
const useAllParks = args.has('--all');
const parksOnly = args.has('--parks-only');
const { sql, summary } = await buildNpsSql({ useAllParks, parksOnly });

if (args.has('--print-sql')) {
  process.stdout.write(sql);
} else {
  executeSql(sql, remote && !local);
  process.stdout.write(
    JSON.stringify(
      {
        target: remote && !local ? 'remote' : 'local',
        parks: summary,
      },
      null,
      2,
    ),
  );
}
