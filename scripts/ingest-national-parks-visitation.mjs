import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const VISITOR_STATS_CSV_URL = 'https://irma.nps.gov/DataStore/DownloadFile/756959?Reference=2317666';

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (char === '"' && quoted && next === '"') {
      current += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current);
  return values;
}

function sqlString(value) {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value).replaceAll("'", "''")}'`;
}

function sqlNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? String(Math.round(number)) : 'NULL';
}

async function fetchParkCodesFromNps() {
  const response = await fetch('https://developer.nps.gov/api/v1/parks?limit=500', {
    headers: {
      accept: 'application/json',
      'x-api-key': process.env.NPS_API_KEY ?? '',
    },
  }).catch(() => null);

  if (!response?.ok) return null;
  const json = await response.json();
  return new Set(
    (json.data ?? [])
      .filter((park) => /^National Park/i.test(park.designation ?? '') || ['npsa', 'redw', 'seki'].includes(park.parkCode))
      .map((park) => String(park.parkCode).toLowerCase()),
  );
}

function loadLocalEnv() {
  try {
    const text = readFileSync('.env.local', 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2];
    }
  } catch {
    // Optional.
  }
}

async function buildVisitationSql() {
  loadLocalEnv();
  const parkCodes = await fetchParkCodesFromNps();
  const response = await fetch(VISITOR_STATS_CSV_URL, {
    redirect: 'follow',
    headers: { 'user-agent': 'national-parks-crowd-predictor-visitation-ingest' },
  });

  if (!response.ok) throw new Error(`Visitor stats CSV returned ${response.status}`);
  const text = await response.text();
  const lines = text.split(/\r?\n/).filter(Boolean);
  const header = parseCsvLine(lines[0]).map((value) => value.trim());
  const unitIndex = header.findIndex((name) => /^unit/i.test(name));
  const yearIndex = header.findIndex((name) => /^year$/i.test(name));
  const monthIndex = header.findIndex((name) => /^month$/i.test(name));
  const statisticIndex = header.findIndex((name) => /statistic/i.test(name));
  const valueIndex = header.findIndex((name) => /value/i.test(name));
  const byParkMonth = new Map();

  for (const line of lines.slice(1)) {
    const row = parseCsvLine(line);
    const unitCode = String(row[unitIndex] ?? '').toLowerCase();
    if (!unitCode || (parkCodes && !parkCodes.has(unitCode))) continue;

    const statistic = String(row[statisticIndex] ?? '');
    if (statistic !== 'TRV' && statistic !== 'RecreationVisits') continue;

    const year = Number(row[yearIndex]);
    const month = Number(row[monthIndex]);
    const visits = Number(row[valueIndex]);
    if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(visits)) continue;

    byParkMonth.set(`${unitCode}:${year}:${month}`, {
      parkCode: unitCode,
      year,
      month,
      visits,
    });
  }

  const statements = ['PRAGMA foreign_keys = ON;'];
  for (const row of byParkMonth.values()) {
    statements.push(
      `INSERT INTO visitor_stats_monthly (park_code, year, month, recreation_visits, overnight_stays, source)
VALUES (${sqlString(row.parkCode)}, ${sqlNumber(row.year)}, ${sqlNumber(row.month)}, ${sqlNumber(row.visits)}, NULL, 'NPS Visitor Use Statistics CSV')
ON CONFLICT(park_code, year, month) DO UPDATE SET
  recreation_visits = excluded.recreation_visits,
  source = excluded.source,
  fetched_at = CURRENT_TIMESTAMP;`,
    );
  }

  return {
    sql: statements.join('\n\n'),
    summary: {
      rows: byParkMonth.size,
      parks: new Set(Array.from(byParkMonth.values()).map((row) => row.parkCode)).size,
    },
  };
}

function executeSql(sql, remote) {
  mkdirSync('output', { recursive: true });
  const sqlPath = join('output', 'national-parks-visitation-ingest.sql');
  writeFileSync(sqlPath, sql);
  const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const result = spawnSync(
    npxCommand,
    ['wrangler', 'd1', 'execute', 'national-parks-trip-db', remote ? '--remote' : '--local', '--file', sqlPath],
    { stdio: 'pipe', shell: false, encoding: 'utf8' },
  );
  if (result.status !== 0) {
    process.stderr.write(result.stderr || result.stdout || 'Wrangler D1 execute failed.\n');
    process.exit(result.status ?? 1);
  }
}

const args = new Set(process.argv.slice(2));
const remote = args.has('--remote');
const local = args.has('--local') || !remote;
const { sql, summary } = await buildVisitationSql();

if (args.has('--print-sql')) {
  process.stdout.write(sql);
} else {
  executeSql(sql, remote && !local);
  process.stdout.write(`${JSON.stringify({ target: remote && !local ? 'remote' : 'local', ...summary }, null, 2)}\n`);
}
