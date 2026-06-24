import fs from 'node:fs';
import path from 'node:path';

const YOSE = {
  code: 'yose',
  unitCode: 'YOSE',
  lat: 37.8651,
  lon: -119.5383,
  upperPinesFacilityId: '232447',
};

function readEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  return Object.fromEntries(
    fs
      .readFileSync(filePath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line) => {
        const index = line.indexOf('=');
        return [line.slice(0, index), line.slice(index + 1).replace(/^['"]|['"]$/g, '')];
      }),
  );
}

const localEnv = readEnvFile(path.join(process.cwd(), '.env.local'));

function envValue(name) {
  const value = process.env[name] ?? localEnv[name];
  if (!value || value.startsWith('your_')) return undefined;
  return value;
}

async function getJson(url, options = {}) {
  const started = Date.now();
  try {
    const response = await fetch(url, options);
    const text = await response.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // Some official downloads return CSV or HTML.
    }
    return {
      ok: response.ok,
      status: response.status,
      ms: Date.now() - started,
      contentType: response.headers.get('content-type'),
      json,
      text: json ? undefined : text,
    };
  } catch (error) {
    return {
      ok: false,
      status: 'ERR',
      ms: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

function firstOfNextMonth() {
  const date = new Date();
  date.setUTCMonth(date.getUTCMonth() + 1, 1);
  date.setUTCHours(0, 0, 0, 0);
  return date.toISOString().replace('.000Z', '.000Z');
}

function countAvailability(payload) {
  const campsites = payload?.campsites ?? {};
  const statusCounts = {};
  for (const campsite of Object.values(campsites)) {
    for (const status of Object.values(campsite.availabilities ?? {})) {
      statusCounts[status] = (statusCounts[status] ?? 0) + 1;
    }
  }
  return {
    campsiteCount: Object.keys(campsites).length,
    statusCounts,
  };
}

function parseCsvLine(line) {
  return line.match(/("[^"]*"|[^,]+)/g)?.map((value) => value.replace(/^"|"$/g, '')) ?? [];
}

async function probeNws() {
  const headers = {
    'User-Agent': envValue('NWS_USER_AGENT') ?? 'national-parks-crowd-predictor-source-audit',
    Accept: 'application/geo+json, application/json',
  };
  const point = await getJson(`https://api.weather.gov/points/${YOSE.lat},${YOSE.lon}`, { headers });
  const forecastUrl = point.json?.properties?.forecast;
  const hourlyUrl = point.json?.properties?.forecastHourly;
  const forecast = forecastUrl ? await getJson(forecastUrl, { headers }) : null;
  const alerts = await getJson(`https://api.weather.gov/alerts/active?point=${YOSE.lat},${YOSE.lon}`, { headers });
  const firstPeriod = forecast?.json?.properties?.periods?.[0];

  return {
    source: 'NOAA/NWS weather',
    status: point.ok && alerts.ok ? 'available-now' : 'failed',
    auth: 'no key; descriptive User-Agent recommended',
    pointStatus: point.status,
    forecastUrl,
    hourlyUrl,
    firstForecast: firstPeriod && {
      name: firstPeriod.name,
      temperature: firstPeriod.temperature,
      windSpeed: firstPeriod.windSpeed,
      precip: firstPeriod.probabilityOfPrecipitation?.value ?? null,
      shortForecast: firstPeriod.shortForecast,
    },
    activeWeatherAlerts: alerts.json?.features?.length ?? null,
  };
}

async function probeRecreationAvailability() {
  const startDate = encodeURIComponent(firstOfNextMonth());
  const result = await getJson(
    `https://www.recreation.gov/api/camps/availability/campground/${YOSE.upperPinesFacilityId}/month?start_date=${startDate}`,
    { headers: { 'User-Agent': 'national-parks-crowd-predictor-source-audit' } },
  );

  return {
    source: 'Recreation.gov campground month availability',
    status: result.ok ? 'available-now-undocumented' : 'failed',
    auth: 'no key observed for this endpoint',
    caveat: 'Useful live availability signal, but not the stable RIDB public-data API.',
    facility: 'Upper Pines Campground',
    facilityId: YOSE.upperPinesFacilityId,
    requestMonth: decodeURIComponent(startDate).slice(0, 10),
    httpStatus: result.status,
    ...countAvailability(result.json),
  };
}

async function probeVisitorStats() {
  const response = await fetch('https://irma.nps.gov/DataStore/DownloadFile/756959?Reference=2317666', {
    redirect: 'follow',
    headers: { 'User-Agent': 'national-parks-crowd-predictor-source-audit' },
  });
  const text = await response.text();
  const rows = [];

  for (const line of text.split(/\r?\n/).slice(1)) {
    if (!line.startsWith(`"${YOSE.unitCode}"`)) continue;
    const [unitCode, year, month, statistic, value] = parseCsvLine(line);
    if (statistic === 'TRV' || statistic === 'RecreationVisits') {
      rows.push({ unitCode, year: Number(year), month: Number(month), statistic, value: Number(value) });
    }
  }

  const latestYear = Math.max(...rows.map((row) => row.year));
  const latestRows = rows
    .filter((row) => row.year === latestYear)
    .sort((a, b) => a.month - b.month);

  return {
    source: 'NPS Visitor Use Statistics CSV',
    status: response.ok ? 'available-now' : 'failed',
    auth: 'none',
    httpStatus: response.status,
    bytes: text.length,
    unitCode: YOSE.unitCode,
    latestYear,
    monthlyVisits: Object.fromEntries(latestRows.map((row) => [row.month, row.value])),
  };
}

async function probeNpsApi() {
  const apiKey = envValue('NPS_API_KEY');
  if (!apiKey) {
    const noKey = await getJson(`https://developer.nps.gov/api/v1/alerts?parkCode=${YOSE.code}&limit=1`);
    return {
      source: 'NPS API',
      status: 'needs-user-key',
      auth: 'NPS_API_KEY',
      noKeyStatus: noKey.status,
      noKeyMessage: noKey.json?.error?.message,
      endpoints: ['/parks', '/alerts', '/webcams', '/campgrounds'],
    };
  }

  const headers = { 'X-Api-Key': apiKey };
  const [park, alerts, webcams, campgrounds] = await Promise.all([
    getJson(`https://developer.nps.gov/api/v1/parks?parkCode=${YOSE.code}&limit=1&fields=images,operatingHours`, { headers }),
    getJson(`https://developer.nps.gov/api/v1/alerts?parkCode=${YOSE.code}&limit=10`, { headers }),
    getJson(`https://developer.nps.gov/api/v1/webcams?parkCode=${YOSE.code}&limit=10`, { headers }),
    getJson(`https://developer.nps.gov/api/v1/campgrounds?parkCode=${YOSE.code}&limit=10`, { headers }),
  ]);

  return {
    source: 'NPS API',
    status: park.ok ? 'available-with-local-key' : 'failed-with-local-key',
    auth: 'NPS_API_KEY present locally',
    parkName: park.json?.data?.[0]?.fullName,
    alertCount: alerts.json?.data?.length ?? null,
    webcamCount: webcams.json?.data?.length ?? null,
    campgroundCount: campgrounds.json?.data?.length ?? null,
    firstAlert: alerts.json?.data?.[0]?.title,
  };
}

async function probeRidb() {
  const apiKey = envValue('RIDB_API_KEY') ?? envValue('RECREATION_GOV_API_KEY');
  if (!apiKey) {
    const noKey = await getJson('https://ridb.recreation.gov/api/v1/facilities?query=Yosemite&limit=1');
    return {
      source: 'RIDB / Recreation.gov stable public data API',
      status: 'needs-user-key',
      auth: 'RIDB_API_KEY or RECREATION_GOV_API_KEY',
      noKeyStatus: noKey.status,
      noKeyMessage: noKey.json?.error,
      endpoints: ['/facilities', '/facilities/{id}/campsites', '/campsites/{id}'],
    };
  }

  const result = await getJson('https://ridb.recreation.gov/api/v1/facilities?query=Yosemite&limit=5', {
    headers: { apikey: apiKey },
  });

  return {
    source: 'RIDB / Recreation.gov stable public data API',
    status: result.ok ? 'available-with-local-key' : 'failed-with-local-key',
    auth: 'RIDB key present locally',
    httpStatus: result.status,
    facilityCount: result.json?.RECDATA?.length ?? null,
    sampleFacilities: result.json?.RECDATA?.slice(0, 5).map((facility) => ({
      id: facility.FacilityID,
      name: facility.FacilityName,
      type: facility.FacilityTypeDescription,
    })),
  };
}

async function probeNpsGithubBoundary() {
  const result = await getJson(
    'https://raw.githubusercontent.com/nationalparkservice/data/gh-pages/base_data/boundaries/parks/yose.geojson',
    { headers: { 'User-Agent': 'national-parks-crowd-predictor-source-audit' } },
  );

  return {
    source: 'National Park Service GitHub data repo',
    status: result.ok ? 'available-now-secondary' : 'failed',
    auth: 'none',
    caveat: 'Repository README says this is not the official source for the data; use as a convenient map-geometry cache, not final authority.',
    repo: 'https://github.com/nationalparkservice/data',
    file: 'base_data/boundaries/parks/yose.geojson',
    httpStatus: result.status,
    bytes: result.text?.length ?? null,
    featureType: result.json?.type,
    unitCode: result.json?.properties?.UNIT_CODE,
    unitName: result.json?.properties?.UNIT_NAME,
    geometryType: result.json?.geometry?.type,
  };
}

const results = await Promise.all([
  probeNws(),
  probeRecreationAvailability(),
  probeVisitorStats(),
  probeNpsApi(),
  probeRidb(),
  probeNpsGithubBoundary(),
]);

console.log(JSON.stringify({ generatedAt: new Date().toISOString(), park: 'Yosemite', results }, null, 2));
