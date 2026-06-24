import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const prototypeParks = [
  { code: 'yose', name: 'Yosemite National Park', lat: 37.8651, lon: -119.5383 },
  { code: 'zion', name: 'Zion National Park', lat: 37.2982, lon: -113.0263 },
  { code: 'yell', name: 'Yellowstone National Park', lat: 44.428, lon: -110.5885 },
  { code: 'grca', name: 'Grand Canyon National Park', lat: 36.2679, lon: -112.3535 },
  { code: 'acad', name: 'Acadia National Park', lat: 44.3386, lon: -68.2733 },
];

const nationalParkUnitCodes = new Set(['npsa', 'redw', 'seki']);

function isNationalParkUnit(park) {
  return /^National Park/i.test(park.designation ?? '') || nationalParkUnitCodes.has(park.parkCode);
}

function loadLocalEnv() {
  try {
    const text = readFileSync('.env.local', 'utf8');
    for (const line of text.split(/\r?\n/)) {
      const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
      if (match && !process.env[match[1]]) {
        process.env[match[1]] = match[2];
      }
    }
  } catch {
    // Local env is optional in Cloudflare/CI.
  }
}

function sqlString(value) {
  if (value === null || value === undefined) return 'NULL';
  return `'${String(value).replaceAll("'", "''")}'`;
}

function sqlNumber(value) {
  return Number.isFinite(value) ? String(value) : 'NULL';
}

function compactJson(value) {
  return JSON.stringify(value, (_key, item) => {
    if (item === null || item === undefined) return item;
    if (typeof item === 'string' && item.length > 3000) return `${item.slice(0, 3000)}...`;
    return item;
  });
}

function alertId(feature) {
  const raw = feature.id ?? feature.properties?.id ?? JSON.stringify(feature.properties ?? feature);
  return createHash('sha256').update(raw).digest('hex').slice(0, 32);
}

async function fetchJson(url, userAgent) {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/geo+json, application/json',
      'User-Agent': userAgent,
    },
  });

  if (!response.ok) {
    throw new Error(`${url} returned ${response.status}`);
  }

  return response.json();
}

async function fetchNpsParks(apiKey) {
  const url = new URL('https://developer.nps.gov/api/v1/parks');
  url.searchParams.set('limit', '500');
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'X-Api-Key': apiKey,
    },
  });

  if (!response.ok) {
    throw new Error(`NPS park discovery returned ${response.status}`);
  }

  const json = await response.json();
  return (json.data ?? [])
    .filter(isNationalParkUnit)
    .map((park) => ({
      code: park.parkCode,
      name: park.fullName,
      lat: Number(park.latitude),
      lon: Number(park.longitude),
    }))
    .filter((park) => park.code && park.name && Number.isFinite(park.lat) && Number.isFinite(park.lon))
    .sort((left, right) => left.name.localeCompare(right.name));
}

function sourceSnapshotSql(parkCode, source, sourceUrl, status, payload) {
  return `INSERT INTO source_snapshots (park_code, source, source_url, status, payload_json)
VALUES (${sqlString(parkCode)}, ${sqlString(source)}, ${sqlString(sourceUrl)}, ${sqlString(status)}, ${sqlString(compactJson(payload))});`;
}

function forecastSql(parkCode, period) {
  const forecastDate = String(period.startTime ?? '').slice(0, 10);
  return `INSERT INTO weather_forecasts (
  park_code,
  forecast_date,
  period_name,
  short_forecast,
  temperature,
  temperature_unit,
  wind_speed,
  precipitation_probability,
  source,
  payload_json
) VALUES (
  ${sqlString(parkCode)},
  ${sqlString(forecastDate || new Date().toISOString().slice(0, 10))},
  ${sqlString(period.name ?? 'Forecast period')},
  ${sqlString(period.shortForecast ?? null)},
  ${sqlNumber(period.temperature)},
  ${sqlString(period.temperatureUnit ?? null)},
  ${sqlString(period.windSpeed ?? null)},
  ${sqlNumber(period.probabilityOfPrecipitation?.value ?? null)},
  'NOAA/NWS',
  ${sqlString(compactJson(period))}
) ON CONFLICT(park_code, forecast_date, period_name) DO UPDATE SET
  short_forecast = excluded.short_forecast,
  temperature = excluded.temperature,
  temperature_unit = excluded.temperature_unit,
  wind_speed = excluded.wind_speed,
  precipitation_probability = excluded.precipitation_probability,
  fetched_at = CURRENT_TIMESTAMP,
  payload_json = excluded.payload_json;`;
}

function alertSql(parkCode, feature) {
  const props = feature.properties ?? {};
  const title = props.headline ?? props.event ?? 'NOAA/NWS weather alert';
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
  ${sqlString(alertId(feature))},
  ${sqlString(parkCode)},
  ${sqlString(`Weather: ${props.event ?? 'Alert'}`)},
  ${sqlString(title)},
  ${sqlString(props.description ?? props.instruction ?? null)},
  ${sqlString(props['@id'] ?? props.uri ?? feature.id ?? null)},
  ${sqlString(props.effective ?? props.sent ?? null)},
  ${sqlString(props.expires ?? props.ends ?? null)},
  ${sqlString(compactJson(feature))}
) ON CONFLICT(alert_id) DO UPDATE SET
  title = excluded.title,
  description = excluded.description,
  url = excluded.url,
  effective_date = excluded.effective_date,
  expires_date = excluded.expires_date,
  last_indexed_at = CURRENT_TIMESTAMP,
  payload_json = excluded.payload_json;`;
}

async function buildWeatherSql(useAllParks = false) {
  loadLocalEnv();
  const userAgent =
    process.env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor (your-email@example.com)';
  const parks = useAllParks
    ? await fetchNpsParks(process.env.NPS_API_KEY ?? '')
    : prototypeParks;
  const statements = ['PRAGMA foreign_keys = ON;'];
  const summary = [];

  for (const park of parks) {
    const pointUrl = `https://api.weather.gov/points/${park.lat.toFixed(4)},${park.lon.toFixed(4)}`;
    const alertsUrl = `https://api.weather.gov/alerts/active?point=${park.lat.toFixed(4)},${park.lon.toFixed(4)}`;
    try {
      const point = await fetchJson(pointUrl, userAgent);
      const forecastUrl = point.properties?.forecast;

      if (!forecastUrl) {
        throw new Error(`Missing forecast URL for ${park.name}`);
      }

      const [forecast, alerts] = await Promise.all([
        fetchJson(forecastUrl, userAgent),
        fetchJson(alertsUrl, userAgent),
      ]);

      const periods = (forecast.properties?.periods ?? []).slice(0, 14);
      const alertFeatures = alerts.features ?? [];

      statements.push(
        sourceSnapshotSql(park.code, 'NOAA/NWS point metadata', pointUrl, 'live', {
          forecast: forecastUrl,
          forecastHourly: point.properties?.forecastHourly,
          forecastGridData: point.properties?.forecastGridData,
          gridId: point.properties?.gridId,
          gridX: point.properties?.gridX,
          gridY: point.properties?.gridY,
          timeZone: point.properties?.timeZone,
        }),
      );
      statements.push(sourceSnapshotSql(park.code, 'NOAA/NWS forecast', forecastUrl, 'live', { periods }));
      statements.push(sourceSnapshotSql(park.code, 'NOAA/NWS active alerts', alertsUrl, 'live', { features: alertFeatures }));
      statements.push(...periods.map((period) => forecastSql(park.code, period)));
      statements.push(...alertFeatures.map((feature) => alertSql(park.code, feature)));

      summary.push({
        park: park.name,
        periods: periods.length,
        activeAlerts: alertFeatures.length,
        firstForecast: periods[0]?.shortForecast ?? null,
        firstTemperature: periods[0]?.temperature ?? null,
      });
    } catch (error) {
      statements.push(sourceSnapshotSql(park.code, 'NOAA/NWS forecast', pointUrl, 'failed', {
        error: error instanceof Error ? error.message : String(error),
      }));
      summary.push({
        park: park.name,
        periods: 0,
        activeAlerts: 0,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return { sql: statements.join('\n\n'), summary };
}

function executeSql(sql, remote) {
  mkdirSync('output', { recursive: true });
  const sqlPath = join('output', 'national-parks-weather-ingest.sql');
  writeFileSync(sqlPath, sql);
  const npxCommand = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const result = spawnSync(
    npxCommand,
    [
      'wrangler',
      'd1',
      'execute',
      'national-parks-trip-db',
      remote ? '--remote' : '--local',
      '--file',
      sqlPath,
    ],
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
const { sql, summary } = await buildWeatherSql(useAllParks);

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
