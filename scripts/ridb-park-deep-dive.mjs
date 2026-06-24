import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_PARK = {
  label: 'Yosemite',
  recAreaId: '2991',
  campgroundFacilityId: '232447',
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
const ridbApiKey = process.env.RIDB_API_KEY ?? process.env.RECREATION_GOV_API_KEY ?? localEnv.RIDB_API_KEY ?? localEnv.RECREATION_GOV_API_KEY;

if (!ridbApiKey || ridbApiKey.startsWith('your_')) {
  console.error('Missing RIDB_API_KEY or RECREATION_GOV_API_KEY in .env.local/process.env');
  process.exit(1);
}

async function ridb(pathname, params = {}) {
  const url = new URL(`https://ridb.recreation.gov/api/v1${pathname}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value));
  }

  const started = Date.now();
  const response = await fetch(url, {
    headers: { apikey: ridbApiKey, Accept: 'application/json' },
  });
  const text = await response.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // Keep text sample in error result.
  }

  return {
    url: url.toString().replace(ridbApiKey, '***'),
    ok: response.ok,
    status: response.status,
    ms: Date.now() - started,
    json,
    text: json ? undefined : text.slice(0, 500),
  };
}

function records(result) {
  if (Array.isArray(result?.json?.RECDATA)) return result.json.RECDATA;
  if (Array.isArray(result?.json)) return result.json;
  if (result?.json && typeof result.json === 'object') return [result.json];
  return [];
}

function metadata(result) {
  return result?.json?.METADATA ?? null;
}

function pick(object, keys) {
  return Object.fromEntries(keys.map((key) => [key, object?.[key]]).filter(([, value]) => value !== undefined && value !== null && value !== ''));
}

function summarizeRecArea(recArea) {
  return pick(recArea, [
    'RecAreaID',
    'RecAreaName',
    'RecAreaDescription',
    'RecAreaDirections',
    'RecAreaPhone',
    'RecAreaEmail',
    'RecAreaReservationURL',
    'RecAreaMapURL',
    'RecAreaLatitude',
    'RecAreaLongitude',
    'LastUpdatedDate',
  ]);
}

function summarizeFacility(facility) {
  return pick(facility, [
    'FacilityID',
    'FacilityName',
    'FacilityTypeDescription',
    'ParentRecAreaID',
    'Reservable',
    'FacilityLatitude',
    'FacilityLongitude',
    'FacilityPhone',
    'FacilityEmail',
    'FacilityReservationURL',
    'LastUpdatedDate',
    'Keywords',
  ]);
}

function summarizeCampsite(campsite) {
  return pick(campsite, [
    'CampsiteID',
    'CampsiteName',
    'CampsiteType',
    'TypeOfUse',
    'Loop',
    'CampsiteAccessible',
    'CampsiteLatitude',
    'CampsiteLongitude',
  ]);
}

function summarizeActivity(activity) {
  return pick(activity, ['ActivityID', 'ActivityName', 'ActivityParentID']);
}

function summarizeMedia(media) {
  return pick(media, ['EntityMediaID', 'Title', 'Description', 'MediaType', 'URL', 'Credits', 'IsPrimary', 'IsPreview']);
}

function summarizeLink(link) {
  return pick(link, ['EntityLinkID', 'Title', 'Description', 'URL', 'LinkType']);
}

function summarizeAddress(address) {
  return pick(address, ['AddressID', 'AddressType', 'AddressLine1', 'City', 'PostalCode', 'StateCode', 'CountryCode']);
}

function summarizeEvent(event) {
  return pick(event, ['EventID', 'EventName', 'EventStartDate', 'EventEndDate', 'EventDescription']);
}

function summarizePermitEntrance(permitEntrance) {
  return pick(permitEntrance, ['PermitEntranceID', 'PermitEntranceName', 'FacilityID', 'District', 'Town', 'PermitEntranceType']);
}

function summarizeTour(tour) {
  return pick(tour, ['TourID', 'TourName', 'FacilityID', 'TourType', 'TourDuration']);
}

function summarizeAttribute(attribute) {
  return pick(attribute, ['AttributeID', 'AttributeName', 'AttributeValue', 'AttributeType']);
}

async function section(name, pathname, params = {}, summarize = (item) => item) {
  const result = await ridb(pathname, params);
  const resultRecords = records(result);
  return {
    name,
    endpoint: pathname,
    ok: result.ok,
    status: result.status,
    ms: result.ms,
    metadata: metadata(result),
    count: resultRecords.length,
    total: result.json?.METADATA?.RESULTS?.TOTAL_COUNT ?? resultRecords.length,
    sample: resultRecords.slice(0, 10).map(summarize),
  };
}

async function tryReservations(facilityId) {
  const today = new Date();
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 1));
  const end = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + 1, 7));
  const dateStart = start.toISOString().slice(0, 10);
  const dateEnd = end.toISOString().slice(0, 10);
  const variants = [
    { facilityId, startDate: dateStart, endDate: dateEnd },
    { facilityID: facilityId, startDate: dateStart, endDate: dateEnd },
    { FacilityID: facilityId, StartDate: dateStart, EndDate: dateEnd },
  ];

  const attempts = [];
  for (const params of variants) {
    const result = await ridb('/reservations', params);
    attempts.push({
      params,
      ok: result.ok,
      status: result.status,
      metadata: metadata(result),
      count: records(result).length,
      sample: records(result).slice(0, 3),
      error: result.json?.error ?? result.text,
    });
  }
  return attempts;
}

const park = DEFAULT_PARK;

const recArea = await section('recArea', `/recareas/${park.recAreaId}`, {}, summarizeRecArea);
const recAreaActivities = await section('recAreaActivities', `/recareas/${park.recAreaId}/activities`, { limit: 100 }, summarizeActivity);
const recAreaFacilities = await section('recAreaFacilities', `/recareas/${park.recAreaId}/facilities`, { limit: 100 }, summarizeFacility);
const recAreaAddresses = await section('recAreaAddresses', `/recareas/${park.recAreaId}/recareaaddresses`, { limit: 50 }, summarizeAddress);
const recAreaLinks = await section('recAreaLinks', `/recareas/${park.recAreaId}/links`, { limit: 50 }, summarizeLink);
const recAreaMedia = await section('recAreaMedia', `/recareas/${park.recAreaId}/media`, { limit: 50 }, summarizeMedia);
const recAreaEvents = await section('recAreaEvents', `/recareas/${park.recAreaId}/events`, { limit: 50 }, summarizeEvent);

const facilities = recAreaFacilities.sample;
const campgrounds = facilities.filter((facility) => /campground/i.test(facility.FacilityTypeDescription ?? facility.FacilityName ?? ''));
const permits = facilities.filter((facility) => /permit/i.test(facility.FacilityTypeDescription ?? facility.FacilityName ?? ''));

const primaryFacilityId = park.campgroundFacilityId;
const facility = await section('primaryFacility', `/facilities/${primaryFacilityId}`, {}, summarizeFacility);
const facilityActivities = await section('primaryFacilityActivities', `/facilities/${primaryFacilityId}/activities`, { limit: 100 }, summarizeActivity);
const facilityAddresses = await section('primaryFacilityAddresses', `/facilities/${primaryFacilityId}/facilityaddresses`, { limit: 50 }, summarizeAddress);
const facilityLinks = await section('primaryFacilityLinks', `/facilities/${primaryFacilityId}/links`, { limit: 50 }, summarizeLink);
const facilityMedia = await section('primaryFacilityMedia', `/facilities/${primaryFacilityId}/media`, { limit: 50 }, summarizeMedia);
const facilityEvents = await section('primaryFacilityEvents', `/facilities/${primaryFacilityId}/events`, { limit: 50 }, summarizeEvent);
const facilityCampsites = await section('primaryFacilityCampsites', `/facilities/${primaryFacilityId}/campsites`, { limit: 25 }, summarizeCampsite);
const facilityPermitEntrances = await section('primaryFacilityPermitEntrances', `/facilities/${primaryFacilityId}/permitentrances`, { limit: 50 }, summarizePermitEntrance);
const facilityTours = await section('primaryFacilityTours', `/facilities/${primaryFacilityId}/tours`, { limit: 50 }, summarizeTour);

const firstCampsiteId = facilityCampsites.sample[0]?.CampsiteID;
const firstCampsite = firstCampsiteId ? await section('firstCampsite', `/campsites/${firstCampsiteId}`, {}, summarizeCampsite) : null;
const firstCampsiteAttributes = firstCampsiteId
  ? await section('firstCampsiteAttributes', `/campsites/${firstCampsiteId}/attributes`, { limit: 100 }, summarizeAttribute)
  : null;

const reservations = await tryReservations(primaryFacilityId);

const output = {
  generatedAt: new Date().toISOString(),
  park,
  keyStatus: 'RIDB key loaded locally',
  usefulIds: {
    yosemiteRecAreaId: park.recAreaId,
    upperPinesFacilityId: primaryFacilityId,
    firstCampsiteId,
  },
  highLevel: {
    recAreaName: recArea.sample[0]?.RecAreaName,
    activityNames: recAreaActivities.sample.map((activity) => activity.ActivityName).filter(Boolean),
    facilityCountUnderRecArea: recAreaFacilities.total,
    campgroundSample: campgrounds.slice(0, 12),
    permitFacilitySample: permits.slice(0, 12),
    mediaSample: recAreaMedia.sample.slice(0, 6),
    linksSample: recAreaLinks.sample.slice(0, 6),
  },
  sections: [
    recArea,
    recAreaActivities,
    recAreaFacilities,
    recAreaAddresses,
    recAreaLinks,
    recAreaMedia,
    recAreaEvents,
    facility,
    facilityActivities,
    facilityAddresses,
    facilityLinks,
    facilityMedia,
    facilityEvents,
    facilityCampsites,
    facilityPermitEntrances,
    facilityTours,
    firstCampsite,
    firstCampsiteAttributes,
  ].filter(Boolean),
  reservations,
};

const outDir = path.join(process.cwd(), 'data', 'national-parks');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'ridb-yosemite-deep-dive.json');
fs.writeFileSync(outPath, `${JSON.stringify(output, null, 2)}\n`);

console.log(JSON.stringify({
  wrote: outPath,
  recArea: output.highLevel.recAreaName,
  activityCount: recAreaActivities.total,
  facilityCount: recAreaFacilities.total,
  primaryFacilityCampsiteCount: facilityCampsites.total,
  mediaCount: recAreaMedia.total,
  linkCount: recAreaLinks.total,
  eventCount: recAreaEvents.total,
  reservationAttempts: reservations.map((attempt) => ({ params: attempt.params, status: attempt.status, count: attempt.count })),
}, null, 2));
