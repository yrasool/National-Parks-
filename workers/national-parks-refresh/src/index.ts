interface Env {
  PARKS_DB: D1Database;
  NPS_API_KEY?: string;
  RIDB_API_KEY?: string;
  NWS_USER_AGENT?: string;
  PARKS_REFRESH_SECRET?: string;
  DRIVE_NC_API_KEY?: string;
  AZ511_API_KEY?: string;
  UDOT_API_KEY?: string;
  WEATHER_REFRESH_LIMIT?: string;
  NPS_REFRESH_LIMIT?: string;
  RIDB_REFRESH_LIMIT?: string;
  TRAFFIC_REFRESH_LIMIT?: string;
  PARKING_REFRESH_LIMIT?: string;
}

interface ParkRow {
  park_code: string;
  nps_full_name: string;
  latitude: number | null;
  longitude: number | null;
}

interface NwsPointResponse {
  properties?: {
    forecast?: string;
    forecastHourly?: string;
    forecastGridData?: string;
    gridId?: string;
    gridX?: number;
    gridY?: number;
    timeZone?: string;
  };
}

interface NwsForecastPeriod {
  name?: string;
  startTime?: string;
  shortForecast?: string;
  temperature?: number;
  temperatureUnit?: string;
  windSpeed?: string;
  probabilityOfPrecipitation?: {
    value?: number | null;
  };
}

interface NwsForecastResponse {
  properties?: {
    periods?: NwsForecastPeriod[];
  };
}

interface NwsAlertFeature {
  id?: string;
  properties?: {
    id?: string;
    event?: string;
    headline?: string;
    description?: string;
    instruction?: string;
    effective?: string;
    sent?: string;
    expires?: string;
    ends?: string;
    uri?: string;
    '@id'?: string;
  };
}

interface NwsAlertsResponse {
  features?: NwsAlertFeature[];
}

interface NpsListResponse<T> {
  data?: T[];
}

interface NpsAlert {
  id?: string;
  parkCode?: string;
  title?: string;
  category?: string;
  description?: string;
  url?: string;
  lastIndexedDate?: string;
}

interface NpsWebcam {
  id?: string;
  parkCode?: string;
  title?: string;
  status?: string;
  url?: string;
  latLong?: string;
  images?: Array<{ url?: string }>;
}

interface NpsCampground {
  id?: string;
  parkCode?: string;
  name?: string;
  latLong?: string;
  reservationUrl?: string;
  lastUpdatedDate?: string;
  campsites?: {
    totalSites?: string;
  };
}

interface NpsParkingLot {
  id?: string;
  name?: string;
  description?: string;
  latitude?: number;
  longitude?: number;
  webcamUrl?: string;
  accessibility?: {
    totalSpaces?: number;
    numberofAdaSpaces?: number;
    numberOfOversizeVehicleSpaces?: number;
  };
  liveStatus?: {
    isActive?: boolean;
    occupancy?: string;
    estimatedWaitTimeInMinutes?: number | null;
    description?: string;
    expirationDate?: string;
  };
}

interface RidbListResponse<T> {
  METADATA?: {
    RESULTS?: {
      CURRENT_COUNT?: number;
      TOTAL_COUNT?: number;
    };
  };
  RECDATA?: T[];
}

interface RidbRecArea {
  RecAreaID?: string;
  RecAreaName?: string;
  OrgRecAreaID?: string;
  ParentOrgID?: string;
  RecAreaLatitude?: number;
  RecAreaLongitude?: number;
  LastUpdatedDate?: string;
}

interface RidbFacility {
  FacilityID?: string;
  FacilityName?: string;
  FacilityTypeDescription?: string;
  FacilityLatitude?: number;
  FacilityLongitude?: number;
  Reservable?: boolean;
  LastUpdatedDate?: string;
  ParentRecAreaID?: string;
  FacilityReservationURL?: string;
}

interface TrafficSourceRow {
  source_id: string;
  park_code: string;
  source_type: string;
  name: string;
  url: string;
  api_url: string | null;
  signal_kind: string;
  reliability: string;
  refresh_strategy: string;
}

interface ParsedTrafficSignal {
  metric: string;
  status: string;
  confidence: number;
  summary: string;
  matchedPhrase: string;
  snippet: string;
  roadName?: string;
  locationHint?: string;
}

interface DriveNcEvent {
  ID?: number;
  RoadwayName?: string;
  DirectionOfTravel?: string;
  Description?: string;
  Reported?: number;
  LastUpdated?: number;
  StartDate?: number;
  PlannedEndDate?: number | null;
  LanesAffected?: string;
  Latitude?: number;
  Longitude?: number;
  EventType?: string;
  EventSubType?: string;
  IsFullClosure?: boolean;
  Severity?: string;
  Comment?: string;
  County?: string;
  OriginalEventType?: string;
}

interface DriveNcCamera {
  Id?: number;
  Roadway?: string;
  Direction?: string;
  Latitude?: number;
  Longitude?: number;
  Location?: string;
  Views?: Array<{ Id?: number; Url?: string; Status?: string; Description?: string; VideoUrl?: string }>;
  County?: string;
}

interface DriveNcMessageSign {
  Id?: string;
  Name?: string;
  Roadway?: string;
  DirectionOfTravel?: string;
  Messages?: string[];
  Latitude?: number;
  Longitude?: number;
  LastUpdated?: number;
  County?: string;
}

interface DriveNcSpecialAlert {
  Id?: number;
  Message?: string;
  Notes?: string | null;
  StartTime?: number;
  EndTime?: number;
  LastUpdated?: number;
  Regions?: string[];
  HighImportance?: boolean;
}

interface DriveNcRoadCondition {
  Id?: number;
  LocationDescription?: string;
  'Overall for Public Display'?: string;
  Interstates?: string | null;
  'US/NC Routes'?: string | null;
  'Secondary Roads'?: string | null;
  AreaName?: string;
  LastUpdated?: number;
  County?: string;
}

interface Az511Event {
  ID?: number;
  Id?: number;
  RoadwayName?: string;
  Roadway?: string;
  DirectionOfTravel?: string;
  Description?: string;
  EventType?: string;
  EventSubType?: string;
  Latitude?: number;
  Longitude?: number;
  LastUpdated?: number;
  StartDate?: number;
  Reported?: number;
  LanesAffected?: string;
  IsFullClosure?: boolean;
  Severity?: string;
  County?: string;
  Location?: string;
}

interface Az511Camera {
  Id?: number;
  ID?: number;
  Roadway?: string;
  Direction?: string;
  Latitude?: number;
  Longitude?: number;
  Location?: string;
  Url?: string;
  ImageUrl?: string;
  VideoUrl?: string;
  Status?: string;
  Views?: Array<{ Id?: number; Url?: string; Status?: string; Description?: string; VideoUrl?: string }>;
}

interface Az511MessageSign {
  Id?: string | number;
  ID?: string | number;
  Name?: string;
  Roadway?: string;
  DirectionOfTravel?: string;
  Messages?: string[];
  Message?: string;
  Latitude?: number;
  Longitude?: number;
  LastUpdated?: number;
  Location?: string;
}

interface Az511Alert {
  Id?: number;
  ID?: number;
  Message?: string;
  Notes?: string | null;
  StartTime?: number;
  EndTime?: number;
  LastUpdated?: number;
  Regions?: string[];
  HighImportance?: boolean;
}

interface NewEnglandCompassRecord {
  id?: string;
  desc?: string;
  name?: string;
  status?: string;
  severity?: string;
  eventType?: string;
  roadway?: string;
  direction?: string;
  city?: string;
  county?: string;
  latitude?: number;
  longitude?: number;
  speed?: number;
  volume?: number;
  occupancy?: number;
  affectedLanesDescription?: string;
  timestamp?: string;
}

interface ArcGisParkingFeature {
  attributes?: {
    OBJECTID?: number;
    UNITCODE?: string;
    UNITNAME?: string;
    MAPLABEL?: string;
    LOTNAME?: string;
    LOTALTNAME?: string;
    OPENTOPUBLIC?: string;
    SEASONAL?: string;
    SEASDESC?: string;
    ACCESSNOTES?: string;
  };
  geometry?: {
    rings?: number[][][];
  };
}

interface ArcGisFeatureResponse<T> {
  features?: T[];
  exceededTransferLimit?: boolean;
}

type RefreshMode = 'weather' | 'nps' | 'ridb' | 'traffic' | 'parking' | 'all';

function jsonResponse(payload: unknown, init?: ResponseInit): Response {
  return new Response(JSON.stringify(payload, null, 2), {
    ...init,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...(init?.headers ?? {}),
    },
  });
}

function compactJson(value: unknown): string {
  const json = JSON.stringify(value, (_key, item) => {
    if (typeof item === 'string' && item.length > 800) return `${item.slice(0, 800)}...`;
    return item;
  });
  return json.length > 12000 ? `${json.slice(0, 12000)}..."}` : json;
}

function stableId(prefix: string, raw: unknown): string {
  let hash = 2166136261;
  const input = String(raw);
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `${prefix}_${Math.abs(hash).toString(36)}_${input.length.toString(36)}`;
}

function parseLimit(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, 80) : fallback;
}

function parseLatLong(latLong: string | undefined): { latitude: number | null; longitude: number | null } {
  const lat = latLong?.match(/lat\s*:\s*(-?\d+(?:\.\d+)?)/i)?.[1];
  const lng = latLong?.match(/long\s*:\s*(-?\d+(?:\.\d+)?)/i)?.[1];
  return {
    latitude: lat ? Number(lat) : null,
    longitude: lng ? Number(lng) : null,
  };
}

function weatherHeaders(env: Env): HeadersInit {
  return {
    accept: 'application/geo+json, application/json',
    'user-agent': env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor (your-email@example.com)',
  };
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    throw new Error(`${url} returned ${response.status}`);
  }
  return response.json() as Promise<T>;
}

async function selectRefreshParks(env: Env, source: string, limit: number): Promise<ParkRow[]> {
  const result = await env.PARKS_DB.prepare(
    `
    SELECT
      parks.park_code,
      parks.nps_full_name,
      parks.latitude,
      parks.longitude,
      MAX(source_snapshots.fetched_at) AS last_fetched_at
    FROM parks
    LEFT JOIN source_snapshots
      ON source_snapshots.park_code = parks.park_code
      AND source_snapshots.source = ?1
    WHERE parks.latitude IS NOT NULL
      AND parks.longitude IS NOT NULL
    GROUP BY parks.park_code
    ORDER BY last_fetched_at IS NOT NULL, last_fetched_at ASC, parks.nps_full_name ASC
    LIMIT ?2
    `,
  )
    .bind(source, limit)
    .all<ParkRow>();

  return result.results ?? [];
}

async function insertSourceSnapshot(
  env: Env,
  parkCode: string | null,
  source: string,
  sourceUrl: string,
  status: 'live' | 'failed',
  payload: unknown,
): Promise<void> {
  await env.PARKS_DB.prepare(
    `
    INSERT INTO source_snapshots (park_code, source, source_url, status, payload_json)
    VALUES (?1, ?2, ?3, ?4, ?5)
    `,
  )
    .bind(parkCode, source, sourceUrl, status, compactJson(payload))
    .run();
}

async function upsertWeatherPeriod(env: Env, parkCode: string, period: NwsForecastPeriod): Promise<void> {
  const forecastDate = String(period.startTime ?? '').slice(0, 10) || new Date().toISOString().slice(0, 10);
  await env.PARKS_DB.prepare(
    `
    INSERT INTO weather_forecasts (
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
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, 'NOAA/NWS', ?9)
    ON CONFLICT(park_code, forecast_date, period_name) DO UPDATE SET
      short_forecast = excluded.short_forecast,
      temperature = excluded.temperature,
      temperature_unit = excluded.temperature_unit,
      wind_speed = excluded.wind_speed,
      precipitation_probability = excluded.precipitation_probability,
      fetched_at = CURRENT_TIMESTAMP,
      payload_json = excluded.payload_json
    `,
  )
    .bind(
      parkCode,
      forecastDate,
      period.name ?? 'Forecast period',
      period.shortForecast ?? null,
      period.temperature ?? null,
      period.temperatureUnit ?? null,
      period.windSpeed ?? null,
      period.probabilityOfPrecipitation?.value ?? null,
      compactJson(period),
    )
    .run();
}

async function upsertWeatherAlert(env: Env, parkCode: string, feature: NwsAlertFeature): Promise<void> {
  const props = feature.properties ?? {};
  const alertId = stableId('nws', feature.id ?? props.id ?? JSON.stringify(props));
  const title = props.headline ?? props.event ?? 'NOAA/NWS weather alert';
  await env.PARKS_DB.prepare(
    `
    INSERT INTO alerts (
      alert_id,
      park_code,
      category,
      title,
      description,
      url,
      effective_date,
      expires_date,
      payload_json
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
    ON CONFLICT(alert_id) DO UPDATE SET
      title = excluded.title,
      description = excluded.description,
      url = excluded.url,
      effective_date = excluded.effective_date,
      expires_date = excluded.expires_date,
      last_indexed_at = CURRENT_TIMESTAMP,
      payload_json = excluded.payload_json
    `,
  )
    .bind(
      alertId,
      parkCode,
      `Weather: ${props.event ?? 'Alert'}`,
      title,
      props.description ?? props.instruction ?? null,
      props['@id'] ?? props.uri ?? feature.id ?? null,
      props.effective ?? props.sent ?? null,
      props.expires ?? props.ends ?? null,
      compactJson(feature),
    )
    .run();
}

async function refreshWeather(env: Env, limit = parseLimit(env.WEATHER_REFRESH_LIMIT, 24)) {
  const parks = await selectRefreshParks(env, 'NOAA/NWS forecast', limit);
  const results = [];

  for (const park of parks) {
    const lat = Number(park.latitude);
    const lon = Number(park.longitude);
    const pointUrl = `https://api.weather.gov/points/${lat.toFixed(4)},${lon.toFixed(4)}`;
    const alertsUrl = `https://api.weather.gov/alerts/active?point=${lat.toFixed(4)},${lon.toFixed(4)}`;

    try {
      const point = await fetchJson<NwsPointResponse>(pointUrl, { headers: weatherHeaders(env) });
      const forecastUrl = point.properties?.forecast;
      if (!forecastUrl) throw new Error('Missing forecast URL');

      const [forecast, alerts] = await Promise.all([
        fetchJson<NwsForecastResponse>(forecastUrl, { headers: weatherHeaders(env) }),
        fetchJson<NwsAlertsResponse>(alertsUrl, { headers: weatherHeaders(env) }),
      ]);

      const periods = (forecast.properties?.periods ?? []).slice(0, 14);
      const alertFeatures = alerts.features ?? [];

      await insertSourceSnapshot(env, park.park_code, 'NOAA/NWS point metadata', pointUrl, 'live', point.properties ?? {});
      await insertSourceSnapshot(env, park.park_code, 'NOAA/NWS forecast', forecastUrl, 'live', { periods });
      await insertSourceSnapshot(env, park.park_code, 'NOAA/NWS active alerts', alertsUrl, 'live', { features: alertFeatures });

      for (const period of periods) await upsertWeatherPeriod(env, park.park_code, period);
      for (const alert of alertFeatures) await upsertWeatherAlert(env, park.park_code, alert);

      results.push({
        parkCode: park.park_code,
        periods: periods.length,
        activeAlerts: alertFeatures.length,
        firstForecast: periods[0]?.shortForecast ?? null,
      });
    } catch (error) {
      await insertSourceSnapshot(env, park.park_code, 'NOAA/NWS forecast', pointUrl, 'failed', {
        error: error instanceof Error ? error.message : String(error),
      });
      results.push({
        parkCode: park.park_code,
        periods: 0,
        activeAlerts: 0,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return { mode: 'weather' as const, attempted: parks.length, results };
}

async function fetchNps<T>(path: string, parkCode: string, env: Env): Promise<{ url: string; data: T[] }> {
  if (!env.NPS_API_KEY) throw new Error('Missing NPS_API_KEY');
  const url = new URL(`https://developer.nps.gov/api/v1/${path}`);
  url.searchParams.set('parkCode', parkCode);
  url.searchParams.set('limit', '100');
  const json = await fetchJson<NpsListResponse<T>>(url.toString(), {
    headers: {
      accept: 'application/json',
      'x-api-key': env.NPS_API_KEY,
    },
  });
  return { url: url.toString(), data: json.data ?? [] };
}

function severityForAlert(alert: NpsAlert): string {
  const text = `${alert.title ?? ''} ${alert.category ?? ''} ${alert.description ?? ''}`.toLowerCase();
  if (/(closure|closed|do not enter|evacuation|suspended)/.test(text)) return 'closure';
  if (/(warning|danger|limited|delay|construction|congestion|watch|hazard)/.test(text)) return 'watch';
  return 'info';
}

async function upsertNpsAlert(env: Env, parkCode: string, alert: NpsAlert): Promise<void> {
  const alertId = stableId('nps', alert.id ?? alert.url ?? `${parkCode}:${alert.title}`);
  await env.PARKS_DB.prepare(
    `
    INSERT INTO alerts (
      alert_id,
      park_code,
      category,
      title,
      description,
      url,
      effective_date,
      expires_date,
      payload_json
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, NULL, ?8)
    ON CONFLICT(alert_id) DO UPDATE SET
      category = excluded.category,
      title = excluded.title,
      description = excluded.description,
      url = excluded.url,
      effective_date = excluded.effective_date,
      last_indexed_at = CURRENT_TIMESTAMP,
      payload_json = excluded.payload_json
    `,
  )
    .bind(
      alertId,
      parkCode,
      alert.category ?? 'NPS alert',
      alert.title ?? 'NPS park alert',
      alert.description ?? null,
      alert.url ?? null,
      alert.lastIndexedDate ?? null,
      compactJson({ ...alert, derivedSeverity: severityForAlert(alert) }),
    )
    .run();
}

async function insertRoadConditionFromAlert(env: Env, parkCode: string, alert: NpsAlert): Promise<boolean> {
  const text = `${alert.title ?? ''} ${alert.category ?? ''} ${alert.description ?? ''}`;
  if (!/(road|entrance|route|highway|parking|traffic|construction|closure|closed|delay|shuttle)/i.test(text)) {
    return false;
  }
  const status = /closed|closure/i.test(text)
    ? 'closed'
    : /limited|delay|construction|parking|shuttle|traffic/i.test(text)
      ? 'limited'
      : 'open';
  await env.PARKS_DB.prepare(
    `
    INSERT INTO road_conditions (
      park_code,
      source,
      title,
      status,
      severity,
      url,
      effective_date,
      payload_json
    ) VALUES (?1, 'NPS alerts', ?2, ?3, ?4, ?5, ?6, ?7)
    `,
  )
    .bind(
      parkCode,
      alert.title ?? 'NPS road or access note',
      status,
      severityForAlert(alert),
      alert.url ?? null,
      alert.lastIndexedDate ?? null,
      compactJson(alert),
    )
    .run();
  return true;
}

async function upsertWebcam(env: Env, parkCode: string, webcam: NpsWebcam): Promise<void> {
  const { latitude, longitude } = parseLatLong(webcam.latLong);
  const webcamId = stableId('webcam', webcam.id ?? webcam.url ?? `${parkCode}:${webcam.title}`);
  await env.PARKS_DB.prepare(
    `
    INSERT INTO webcams (
      webcam_id,
      park_code,
      title,
      status,
      image_url,
      page_url,
      latitude,
      longitude,
      payload_json
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
    ON CONFLICT(webcam_id) DO UPDATE SET
      title = excluded.title,
      status = excluded.status,
      image_url = excluded.image_url,
      page_url = excluded.page_url,
      latitude = excluded.latitude,
      longitude = excluded.longitude,
      last_indexed_at = CURRENT_TIMESTAMP,
      payload_json = excluded.payload_json
    `,
  )
    .bind(
      webcamId,
      parkCode,
      webcam.title ?? 'NPS webcam',
      webcam.status ?? null,
      webcam.images?.[0]?.url ?? null,
      webcam.url ?? null,
      latitude,
      longitude,
      compactJson(webcam),
    )
    .run();
}

async function upsertCampground(env: Env, parkCode: string, campground: NpsCampground): Promise<void> {
  const { latitude, longitude } = parseLatLong(campground.latLong);
  const campgroundId = stableId('npscg', campground.id ?? `${parkCode}:${campground.name}`);
  const totalSites = Number.parseInt(campground.campsites?.totalSites ?? '', 10);
  await env.PARKS_DB.prepare(
    `
    INSERT INTO campgrounds (
      facility_id,
      park_code,
      name,
      latitude,
      longitude,
      reservable,
      total_sites,
      source_updated_at,
      payload_json
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
    ON CONFLICT(facility_id) DO UPDATE SET
      park_code = excluded.park_code,
      name = excluded.name,
      latitude = excluded.latitude,
      longitude = excluded.longitude,
      reservable = excluded.reservable,
      total_sites = COALESCE(excluded.total_sites, campgrounds.total_sites),
      source_updated_at = excluded.source_updated_at,
      payload_json = excluded.payload_json,
      updated_at = CURRENT_TIMESTAMP
    `,
  )
    .bind(
      campgroundId,
      parkCode,
      campground.name ?? 'NPS campground',
      latitude,
      longitude,
      campground.reservationUrl ? 1 : 0,
      Number.isFinite(totalSites) ? totalSites : null,
      campground.lastUpdatedDate ?? null,
      compactJson(campground),
    )
    .run();
}

async function upsertParkingLot(env: Env, parkCode: string, parkingLot: NpsParkingLot): Promise<void> {
  const lotId = stableId('npsparking', parkingLot.id ?? `${parkCode}:${parkingLot.name}`);
  const liveStatus = parkingLot.liveStatus;
  const accessibility = parkingLot.accessibility;

  await env.PARKS_DB.prepare(
    `
    INSERT INTO parking_lots (
      lot_id,
      park_code,
      name,
      description,
      latitude,
      longitude,
      total_spaces,
      ada_spaces,
      oversized_spaces,
      webcam_url,
      live_status_active,
      live_status_occupancy,
      live_status_wait_minutes,
      live_status_description,
      live_status_expires_at,
      payload_json
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16)
    ON CONFLICT(lot_id) DO UPDATE SET
      park_code = excluded.park_code,
      name = excluded.name,
      description = excluded.description,
      latitude = excluded.latitude,
      longitude = excluded.longitude,
      total_spaces = COALESCE(excluded.total_spaces, parking_lots.total_spaces),
      ada_spaces = COALESCE(excluded.ada_spaces, parking_lots.ada_spaces),
      oversized_spaces = COALESCE(excluded.oversized_spaces, parking_lots.oversized_spaces),
      webcam_url = excluded.webcam_url,
      live_status_active = excluded.live_status_active,
      live_status_occupancy = excluded.live_status_occupancy,
      live_status_wait_minutes = excluded.live_status_wait_minutes,
      live_status_description = excluded.live_status_description,
      live_status_expires_at = excluded.live_status_expires_at,
      payload_json = excluded.payload_json,
      updated_at = CURRENT_TIMESTAMP
    `,
  )
    .bind(
      lotId,
      parkCode,
      parkingLot.name ?? 'NPS parking lot',
      parkingLot.description ?? null,
      parkingLot.latitude ?? null,
      parkingLot.longitude ?? null,
      accessibility?.totalSpaces ?? null,
      accessibility?.numberofAdaSpaces ?? null,
      accessibility?.numberOfOversizeVehicleSpaces ?? null,
      parkingLot.webcamUrl ?? null,
      liveStatus?.isActive === undefined ? null : liveStatus.isActive ? 1 : 0,
      liveStatus?.occupancy ?? null,
      liveStatus?.estimatedWaitTimeInMinutes ?? null,
      liveStatus?.description ?? null,
      liveStatus?.expirationDate ?? null,
      compactJson(parkingLot),
    )
    .run();
}

async function upsertExternalParkingLot(
  env: Env,
  parkCode: string,
  args: {
    idSeed: string;
    name: string;
    description?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    totalSpaces?: number | null;
    liveOccupancy?: string | null;
    statusDescription?: string | null;
    sourceUpdatedAt?: string | null;
    payload: unknown;
  },
): Promise<string> {
  const lotId = stableId('parking', `${parkCode}:${args.idSeed}`);
  await env.PARKS_DB.prepare(
    `
    INSERT INTO parking_lots (
      lot_id,
      park_code,
      name,
      description,
      latitude,
      longitude,
      total_spaces,
      live_status_active,
      live_status_occupancy,
      live_status_description,
      source_updated_at,
      payload_json
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)
    ON CONFLICT(lot_id) DO UPDATE SET
      park_code = excluded.park_code,
      name = excluded.name,
      description = COALESCE(excluded.description, parking_lots.description),
      latitude = COALESCE(excluded.latitude, parking_lots.latitude),
      longitude = COALESCE(excluded.longitude, parking_lots.longitude),
      total_spaces = COALESCE(excluded.total_spaces, parking_lots.total_spaces),
      live_status_active = excluded.live_status_active,
      live_status_occupancy = COALESCE(excluded.live_status_occupancy, parking_lots.live_status_occupancy),
      live_status_description = COALESCE(excluded.live_status_description, parking_lots.live_status_description),
      source_updated_at = COALESCE(excluded.source_updated_at, parking_lots.source_updated_at),
      payload_json = excluded.payload_json,
      updated_at = CURRENT_TIMESTAMP
    `,
  )
    .bind(
      lotId,
      parkCode,
      args.name,
      args.description ?? null,
      args.latitude ?? null,
      args.longitude ?? null,
      args.totalSpaces ?? null,
      args.liveOccupancy || args.statusDescription ? 1 : null,
      args.liveOccupancy ?? null,
      args.statusDescription ?? null,
      args.sourceUpdatedAt ?? null,
      compactJson(args.payload),
    )
    .run();
  return lotId;
}

async function insertParkingObservation(
  env: Env,
  args: {
    parkCode: string;
    lotId?: string | null;
    source: string;
    sourceUrl?: string | null;
    metric: string;
    status: string;
    numericValue?: number | null;
    unit?: string | null;
    confidence: number;
    summary: string;
    raw: unknown;
  },
): Promise<void> {
  await env.PARKS_DB.prepare(
    `
    DELETE FROM parking_observations
    WHERE park_code = ?1
      AND COALESCE(lot_id, '') = COALESCE(?2, '')
      AND source = ?3
      AND metric = ?4
      AND status = ?5
      AND COALESCE(summary, '') = COALESCE(?6, '')
      AND observed_at >= datetime('now', '-6 hours')
    `,
  )
    .bind(args.parkCode, args.lotId ?? null, args.source, args.metric, args.status, args.summary)
    .run();

  await env.PARKS_DB.prepare(
    `
    INSERT INTO parking_observations (
      park_code,
      lot_id,
      source,
      source_url,
      metric,
      status,
      numeric_value,
      unit,
      confidence,
      summary,
      raw_json
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11)
    `,
  )
    .bind(
      args.parkCode,
      args.lotId ?? null,
      args.source,
      args.sourceUrl ?? null,
      args.metric,
      args.status,
      args.numericValue ?? null,
      args.unit ?? null,
      args.confidence,
      args.summary,
      compactJson(args.raw),
    )
    .run();
}

async function refreshNps(env: Env, limit = parseLimit(env.NPS_REFRESH_LIMIT, 8)) {
  const parks = await selectRefreshParks(env, 'NPS alerts', limit);
  const results = [];

  for (const park of parks) {
    try {
      const [alerts, webcams, campgrounds, parkingLots] = await Promise.all([
        fetchNps<NpsAlert>('alerts', park.park_code, env),
        fetchNps<NpsWebcam>('webcams', park.park_code, env),
        fetchNps<NpsCampground>('campgrounds', park.park_code, env),
        fetchNps<NpsParkingLot>('parkinglots', park.park_code, env),
      ]);

      await insertSourceSnapshot(env, park.park_code, 'NPS alerts', alerts.url, 'live', {
        count: alerts.data.length,
        items: alerts.data.slice(0, 20).map((alert) => ({ id: alert.id, title: alert.title, category: alert.category })),
      });
      await insertSourceSnapshot(env, park.park_code, 'NPS webcams', webcams.url, 'live', {
        count: webcams.data.length,
        items: webcams.data.slice(0, 20).map((webcam) => ({ id: webcam.id, title: webcam.title, status: webcam.status })),
      });
      await insertSourceSnapshot(env, park.park_code, 'NPS campgrounds', campgrounds.url, 'live', {
        count: campgrounds.data.length,
        items: campgrounds.data.slice(0, 20).map((campground) => ({ id: campground.id, name: campground.name })),
      });
      await insertSourceSnapshot(env, park.park_code, 'NPS parking lots', parkingLots.url, 'live', {
        count: parkingLots.data.length,
        totalSpaces: parkingLots.data.reduce((sum, lot) => sum + Number(lot.accessibility?.totalSpaces ?? 0), 0),
        liveStatusCount: parkingLots.data.filter((lot) => lot.liveStatus?.occupancy || lot.liveStatus?.estimatedWaitTimeInMinutes !== null).length,
        items: parkingLots.data.slice(0, 20).map((lot) => ({
          id: lot.id,
          name: lot.name,
          totalSpaces: lot.accessibility?.totalSpaces,
          occupancy: lot.liveStatus?.occupancy,
          waitMinutes: lot.liveStatus?.estimatedWaitTimeInMinutes,
        })),
      });

      let roadOrAccessNotes = 0;
      for (const alert of alerts.data) {
        await upsertNpsAlert(env, park.park_code, alert);
        if (await insertRoadConditionFromAlert(env, park.park_code, alert)) roadOrAccessNotes += 1;
      }
      for (const webcam of webcams.data) await upsertWebcam(env, park.park_code, webcam);
      for (const campground of campgrounds.data) await upsertCampground(env, park.park_code, campground);
      for (const parkingLot of parkingLots.data) await upsertParkingLot(env, park.park_code, parkingLot);

      results.push({
        parkCode: park.park_code,
        alerts: alerts.data.length,
        roadOrAccessNotes,
        webcams: webcams.data.length,
        campgrounds: campgrounds.data.length,
        parkingLots: parkingLots.data.length,
      });
    } catch (error) {
      await insertSourceSnapshot(env, park.park_code, 'NPS alerts', `https://developer.nps.gov/api/v1/alerts?parkCode=${park.park_code}`, 'failed', {
        error: error instanceof Error ? error.message : String(error),
      });
      results.push({
        parkCode: park.park_code,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return { mode: 'nps' as const, attempted: parks.length, results };
}

const npsParkingPageUrls: Record<string, string> = {
  arch: 'https://www.nps.gov/arch/planyourvisit/traffic.htm',
  brca: 'https://www.nps.gov/brca/planyourvisit/parking-information.htm',
  gumo: 'https://www.nps.gov/gumo/planyourvisit/parking.htm',
  yose: 'https://www.nps.gov/yose/planyourvisit/traffic.htm',
};

const recreationTimedEntryPages: Record<string, Array<{ name: string; url: string }>> = {
  acad: [{ name: 'Cadillac Summit Road Vehicle Reservations', url: 'https://www.recreation.gov/timed-entry/400000' }],
};

function centroidFromRings(rings: number[][][] | undefined): { latitude: number | null; longitude: number | null } {
  const points = rings?.flat() ?? [];
  if (points.length === 0) return { latitude: null, longitude: null };
  const [longitudeSum, latitudeSum] = points.reduce(
    (sum, point) => [sum[0] + Number(point[0] ?? 0), sum[1] + Number(point[1] ?? 0)],
    [0, 0],
  );
  return {
    latitude: Number((latitudeSum / points.length).toFixed(6)),
    longitude: Number((longitudeSum / points.length).toFixed(6)),
  };
}

async function refreshArcGisParking(env: Env, park: ParkRow): Promise<Record<string, unknown>> {
  const url = new URL('https://mapservices.nps.gov/arcgis/rest/services/NationalDatasets/NPS_Public_ParkingLots/MapServer/0/query');
  url.searchParams.set('where', `UNITCODE='${park.park_code.toUpperCase()}'`);
  url.searchParams.set('outFields', 'OBJECTID,UNITCODE,UNITNAME,MAPLABEL,LOTNAME,LOTALTNAME,OPENTOPUBLIC,SEASONAL,SEASDESC,ACCESSNOTES');
  url.searchParams.set('returnGeometry', 'true');
  url.searchParams.set('outSR', '4326');
  url.searchParams.set('f', 'json');
  url.searchParams.set('resultRecordCount', '2000');

  const payload = await fetchJson<ArcGisFeatureResponse<ArcGisParkingFeature>>(url.toString(), {
    headers: {
      accept: 'application/json',
      'user-agent': env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor (your-email@example.com)',
    },
  });

  const features = payload.features ?? [];
  let mappedLots = 0;
  for (const feature of features) {
    const attributes = feature.attributes ?? {};
    const name = attributes.LOTNAME || attributes.LOTALTNAME || attributes.MAPLABEL || `Mapped parking area ${attributes.OBJECTID ?? ''}`.trim();
    const { latitude, longitude } = centroidFromRings(feature.geometry?.rings);
    await upsertExternalParkingLot(env, park.park_code, {
      idSeed: `arcgis:${attributes.OBJECTID ?? name}`,
      name,
      description: attributes.ACCESSNOTES ?? attributes.SEASDESC ?? 'NPS ArcGIS parking polygon.',
      latitude,
      longitude,
      liveOccupancy: null,
      statusDescription: attributes.OPENTOPUBLIC ? `Open to public: ${attributes.OPENTOPUBLIC}` : null,
      payload: { attributes, geometry: feature.geometry, source: 'NPS ArcGIS parking polygons' },
    });
    mappedLots += 1;
  }

  await insertSourceSnapshot(env, park.park_code, 'NPS ArcGIS parking polygons', url.toString(), 'live', {
    count: features.length,
    exceededTransferLimit: payload.exceededTransferLimit ?? false,
    sample: features.slice(0, 8).map((feature) => feature.attributes),
  });

  return { mappedLots, exceededTransferLimit: payload.exceededTransferLimit ?? false };
}

function parkingStatusFromText(text: string): string {
  if (/(?:^|\b)(?:full|filled|no parking available|unavailable|closed)(?:\b|$)/i.test(text)) return 'parking_full_signal';
  if (/(?:very busy|limited|sparse|few spaces|fills|fill early|busy)/i.test(text)) return 'parking_limited_signal';
  if (/(?:available|open|spaces available)/i.test(text)) return 'parking_available_signal';
  return 'parking_page_signal';
}

async function refreshNpsParkingPage(env: Env, park: ParkRow, pageUrl: string): Promise<Record<string, unknown>> {
  const response = await fetch(pageUrl, {
    headers: {
      accept: 'text/html,*/*;q=0.8',
      'user-agent': env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor (your-email@example.com)',
    },
  });
  const html = await response.text();
  const text = normalizePageText(html);
  const signals = parseTrafficSignals(
    {
      source_id: `nps-${park.park_code}-parking-page`,
      park_code: park.park_code,
      source_type: 'official_park_page',
      name: `${park.nps_full_name} parking page`,
      url: pageUrl,
      api_url: null,
      signal_kind: 'parking_page',
      reliability: 'high',
      refresh_strategy: 'fetch_page',
    },
    html,
  ).filter((signal) => signal.metric === 'parking_pressure' || /parking|busy|limited|full/i.test(signal.summary));

  const lotWidgetCount = (html.match(/class=["'][^"']*ParkingLot\b/gi) ?? []).length;
  const hasLiveStatusWidget = /ParkingLot__LiveStatus|Live Status/i.test(html);
  const hasBusyTimesWidget = /PredictedOccupancy|Check Busy Times/i.test(html);

  await insertSourceSnapshot(env, park.park_code, 'NPS parking page', pageUrl, response.ok ? 'live' : 'failed', {
    httpStatus: response.status,
    lotWidgetCount,
    hasLiveStatusWidget,
    hasBusyTimesWidget,
    bodySample: text.slice(0, 800),
  });

  if (response.ok) {
    await insertParkingObservation(env, {
      parkCode: park.park_code,
      source: 'NPS parking page',
      sourceUrl: pageUrl,
      metric: 'parking_page_widgets',
      status: hasLiveStatusWidget ? 'live_status_widget_present' : hasBusyTimesWidget ? 'busy_times_widget_present' : 'parking_page_reachable',
      numericValue: lotWidgetCount,
      unit: 'lot_widgets',
      confidence: hasLiveStatusWidget ? 0.62 : hasBusyTimesWidget ? 0.52 : 0.36,
      summary: hasLiveStatusWidget
        ? `${park.nps_full_name} publishes NPS parking lot live-status widgets.`
        : hasBusyTimesWidget
          ? `${park.nps_full_name} publishes NPS predicted busy-times parking widgets.`
          : `${park.nps_full_name} parking page is reachable for narrative parking guidance.`,
      raw: { pageUrl, lotWidgetCount, hasLiveStatusWidget, hasBusyTimesWidget },
    });
  }

  for (const signal of signals.slice(0, 5)) {
    await insertParkingObservation(env, {
      parkCode: park.park_code,
      source: 'NPS parking page',
      sourceUrl: pageUrl,
      metric: signal.metric,
      status: signal.status,
      confidence: signal.confidence,
      summary: signal.summary,
      raw: {
        matchedPhrase: signal.matchedPhrase,
        snippet: signal.snippet,
        parser: 'parking_page_phrase_v1',
      },
    });
  }

  return { httpStatus: response.status, lotWidgetCount, hasLiveStatusWidget, hasBusyTimesWidget, parsedSignals: signals.length };
}

function linesFromHtmlParagraphs(html: string): string[] {
  const lines: string[] = [];
  const paragraphPattern = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  for (const match of html.matchAll(paragraphPattern)) {
    const line = normalizePageText(match[1]);
    if (line) lines.push(line.replace(/[^\w\s:/&().-]/g, '').replace(/\s+/g, ' ').trim());
  }
  return lines.filter(Boolean);
}

async function refreshZionUdotParking(env: Env): Promise<Record<string, unknown>> {
  const parkCode = 'zion';
  const url = 'https://zionarea.udot.utah.gov/';
  const response = await fetch(url, {
    headers: {
      accept: 'text/html,*/*;q=0.8',
      'user-agent': env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor (your-email@example.com)',
    },
  });
  const html = await response.text();
  const lines = linesFromHtmlParagraphs(html);
  const parkingLines = lines.filter((line) => /parking update|full:|available:|zone [abc]|visitor center|public & private lots|\d{1,2}\/\d{1,2}/i.test(line));
  const latestTimestamp = parkingLines.find((line) => /\b\d{1,2}\/\d{1,2}\s+\d{1,2}:\d{2}\s*(?:am|pm)\b/i.test(line));
  let currentStatus: 'full' | 'available' | null = null;
  let observations = 0;

  await insertSourceSnapshot(env, parkCode, 'UDOT Zion parking feed', url, response.ok ? 'live' : 'failed', {
    httpStatus: response.status,
    latestTimestamp: latestTimestamp ?? null,
    lines: parkingLines.slice(0, 30),
  });

  for (const line of parkingLines) {
    if (/parking update/i.test(line)) continue;
    if (/full:/i.test(line)) {
      currentStatus = 'full';
      continue;
    }
    if (/available:/i.test(line)) {
      currentStatus = 'available';
    }
    if (!currentStatus || /\b\d{1,2}\/\d{1,2}\s+\d{1,2}:\d{2}/i.test(line)) continue;

    const cleaned = line.replace(/^available:\s*/i, '').replace(/^full:\s*/i, '').trim();
    if (!cleaned || cleaned.length < 3) continue;
    const isFull = currentStatus === 'full';
    const lotId = await upsertExternalParkingLot(env, parkCode, {
      idSeed: `udot:${cleaned.toLowerCase()}`,
      name: cleaned,
      liveOccupancy: isFull ? 'Full' : 'Available',
      statusDescription: latestTimestamp ? `UDOT Zion update ${latestTimestamp}` : 'UDOT Zion live parking feed',
      payload: { source: 'UDOT Zion parking feed', line, latestTimestamp },
    });
    await insertParkingObservation(env, {
      parkCode,
      lotId,
      source: 'UDOT Zion parking feed',
      sourceUrl: url,
      metric: 'live_parking_status',
      status: isFull ? 'parking_full_signal' : 'parking_available_signal',
      numericValue: isFull ? 1 : 0,
      unit: 'status_flag',
      confidence: 0.82,
      summary: `UDOT Zion reports ${isFull ? 'FULL' : 'AVAILABLE'}: ${cleaned}${latestTimestamp ? ` (${latestTimestamp})` : ''}.`,
      raw: { line, latestTimestamp, parser: 'zion_udot_paragraph_v1' },
    });
    observations += 1;
  }

  return { httpStatus: response.status, parkingLines: parkingLines.length, observations, latestTimestamp: latestTimestamp ?? null };
}

async function refreshTimedEntryProxy(env: Env, park: ParkRow, item: { name: string; url: string }): Promise<Record<string, unknown>> {
  const response = await fetch(item.url, {
    headers: {
      accept: 'text/html,*/*;q=0.8',
      'user-agent': env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor (your-email@example.com)',
    },
  });
  const html = await response.text();
  const text = normalizePageText(html);
  const reservationRequired = /vehicle reservations? (?:are )?required|timed entry|entry time/i.test(text);
  const availabilityText = text.match(/Availability:.*?(?=Limits:|Changes and Cancellations|Available Tickets|$)/i)?.[0] ?? '';
  const ticketCount = (html.match(/\/timed-entry\/\d+\/ticket\/\d+/g) ?? []).length;

  await insertSourceSnapshot(env, park.park_code, 'Recreation.gov timed-entry proxy', item.url, response.ok ? 'live' : 'failed', {
    httpStatus: response.status,
    name: item.name,
    reservationRequired,
    ticketCount,
    availabilityText: availabilityText.slice(0, 700),
  });

  if (response.ok) {
    await insertParkingObservation(env, {
      parkCode: park.park_code,
      source: 'Recreation.gov timed-entry proxy',
      sourceUrl: item.url,
      metric: 'timed_entry_pressure_proxy',
      status: reservationRequired ? 'reservation_required_signal' : 'reservation_page_reachable',
      numericValue: ticketCount,
      unit: 'ticket_types',
      confidence: reservationRequired ? 0.6 : 0.38,
      summary: reservationRequired
        ? `${item.name} requires vehicle reservations; this is a constrained-parking demand proxy, not a live lot count.`
        : `${item.name} timed-entry page is reachable, but no reservation-required phrase was parsed.`,
      raw: { name: item.name, reservationRequired, ticketCount, availabilityText: availabilityText.slice(0, 1200) },
    });
  }

  return { httpStatus: response.status, reservationRequired, ticketCount };
}

async function refreshWebcamParkingReadiness(env: Env, park: ParkRow): Promise<Record<string, unknown>> {
  const rows = await env.PARKS_DB.prepare(
    `
    SELECT webcam_id, title, status, image_url, page_url
    FROM webcams
    WHERE park_code = ?1
    ORDER BY lower(status) = 'active' DESC, title ASC
    LIMIT 20
    `,
  )
    .bind(park.park_code)
    .all<{ webcam_id: string; title: string; status: string | null; image_url: string | null; page_url: string | null }>();
  const webcams = rows.results ?? [];
  const likelyParkingViews = webcams.filter((webcam) => /parking|entrance|visitor center|road|traffic|gate/i.test(webcam.title));
  await insertParkingObservation(env, {
    parkCode: park.park_code,
    source: 'Webcam parking CV readiness',
    metric: 'webcam_cv_readiness',
    status: likelyParkingViews.length > 0 ? 'candidate_views_available' : webcams.length > 0 ? 'webcams_available' : 'no_webcams_indexed',
    numericValue: likelyParkingViews.length || webcams.length,
    unit: likelyParkingViews.length > 0 ? 'candidate_views' : 'webcams',
    confidence: likelyParkingViews.length > 0 ? 0.42 : webcams.length > 0 ? 0.26 : 0.1,
    summary:
      likelyParkingViews.length > 0
        ? `${likelyParkingViews.length} webcam view(s) may support later parking or queue computer vision.`
        : webcams.length > 0
          ? `${webcams.length} webcam(s) are indexed, but no obvious parking/entrance title was found.`
          : 'No webcams are indexed for parking computer-vision estimates yet.',
    raw: {
      candidateViews: likelyParkingViews.slice(0, 8),
      webcamCount: webcams.length,
      caveat: 'Readiness only. Vehicle counting/classification is not running in this pass.',
    },
  });
  return { webcamCount: webcams.length, candidateViews: likelyParkingViews.length };
}

async function cleanupOldParkingObservations(env: Env): Promise<void> {
  await env.PARKS_DB.prepare(
    `
    DELETE FROM parking_observations
    WHERE observed_at < datetime('now', '-21 days')
    `,
  ).run();
}

async function selectParkingRefreshParks(env: Env, limit: number): Promise<ParkRow[]> {
  const result = await env.PARKS_DB.prepare(
    `
    SELECT
      parks.park_code,
      parks.nps_full_name,
      parks.latitude,
      parks.longitude,
      MAX(source_snapshots.fetched_at) AS last_fetched_at
    FROM parks
    LEFT JOIN source_snapshots
      ON source_snapshots.park_code = parks.park_code
      AND source_snapshots.source = 'Parking refresh'
    WHERE parks.latitude IS NOT NULL
      AND parks.longitude IS NOT NULL
    GROUP BY parks.park_code
    ORDER BY
      CASE parks.park_code
        WHEN 'zion' THEN 0
        WHEN 'brca' THEN 1
        WHEN 'acad' THEN 2
        WHEN 'arch' THEN 3
        WHEN 'yose' THEN 4
        WHEN 'yell' THEN 5
        ELSE 9
      END ASC,
      last_fetched_at IS NOT NULL,
      last_fetched_at ASC,
      parks.nps_full_name ASC
    LIMIT ?1
    `,
  )
    .bind(limit)
    .all<ParkRow>();

  return result.results ?? [];
}

async function refreshParking(env: Env, limit = parseLimit(env.PARKING_REFRESH_LIMIT, 5)) {
  await cleanupOldParkingObservations(env);
  const parks = await selectParkingRefreshParks(env, limit);
  const results = [];

  for (const park of parks) {
    const detail: Record<string, unknown> = {};
    try {
      if (park.park_code === 'zion') detail.zionUdot = await refreshZionUdotParking(env);
      detail.arcgis = await refreshArcGisParking(env, park);
      const parkingPageUrl = npsParkingPageUrls[park.park_code];
      if (parkingPageUrl) detail.npsParkingPage = await refreshNpsParkingPage(env, park, parkingPageUrl);
      const timedEntries = recreationTimedEntryPages[park.park_code] ?? [];
      if (timedEntries.length) {
        detail.timedEntry = [];
        for (const item of timedEntries) (detail.timedEntry as unknown[]).push(await refreshTimedEntryProxy(env, park, item));
      }
      detail.webcamReadiness = await refreshWebcamParkingReadiness(env, park);
      await insertSourceSnapshot(env, park.park_code, 'Parking refresh', 'multiple parking sources', 'live', detail);
      results.push({ parkCode: park.park_code, status: 'ok', detail });
    } catch (error) {
      await insertSourceSnapshot(env, park.park_code, 'Parking refresh', 'multiple parking sources', 'failed', {
        error: error instanceof Error ? error.message : String(error),
        detail,
      });
      results.push({ parkCode: park.park_code, status: 'failed', error: error instanceof Error ? error.message : String(error), detail });
    }
  }

  return { mode: 'parking' as const, attempted: parks.length, results };
}

async function fetchRidb<T>(path: string, env: Env): Promise<{ url: string; data: T[]; total: number | null }> {
  if (!env.RIDB_API_KEY) throw new Error('Missing RIDB_API_KEY');
  const url = new URL(`https://ridb.recreation.gov/api/v1${path}`);
  const json = await fetchJson<RidbListResponse<T>>(url.toString(), {
    headers: {
      accept: 'application/json',
      apikey: env.RIDB_API_KEY,
    },
  });
  return {
    url: url.toString(),
    data: json.RECDATA ?? [],
    total: json.METADATA?.RESULTS?.TOTAL_COUNT ?? null,
  };
}

function normalizeName(value: string | undefined): string {
  return String(value ?? '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/\bnational parks?\b/g, '')
    .replace(/\bpreserve\b/g, '')
    .replace(/\s+/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .trim();
}

function ridbRecAreaScore(park: ParkRow, recArea: RidbRecArea): number {
  const parkName = normalizeName(park.nps_full_name);
  const recName = normalizeName(recArea.RecAreaName);
  let score = 0;
  if (recName === parkName) score += 80;
  if (recName.includes(parkName) || parkName.includes(recName)) score += 36;
  if (recArea.ParentOrgID === '128') score += 18;
  if (String(recArea.OrgRecAreaID ?? '').toLowerCase() === park.park_code.toLowerCase()) score += 24;
  if (park.latitude && park.longitude && recArea.RecAreaLatitude && recArea.RecAreaLongitude) {
    const miles = distanceMiles(Number(park.latitude), Number(park.longitude), Number(recArea.RecAreaLatitude), Number(recArea.RecAreaLongitude));
    if (miles <= 20) score += 20;
    else if (miles <= 75) score += 10;
    else score -= 15;
  }
  return score;
}

async function selectRidbRefreshParks(env: Env, limit: number): Promise<ParkRow[]> {
  return selectRefreshParks(env, 'RIDB recarea/facilities', limit);
}

async function upsertRidbRecAreaId(env: Env, parkCode: string, recAreaId: string): Promise<void> {
  await env.PARKS_DB.prepare(
    `
    UPDATE parks
    SET ridb_rec_area_id = ?2,
        updated_at = CURRENT_TIMESTAMP
    WHERE park_code = ?1
    `,
  )
    .bind(parkCode, recAreaId)
    .run();
}

async function upsertRidbFacility(env: Env, parkCode: string, recAreaId: string, facility: RidbFacility): Promise<boolean> {
  const type = String(facility.FacilityTypeDescription ?? '');
  const name = String(facility.FacilityName ?? 'RIDB facility');
  const isCamping =
    /campground|camping|campsite|rv/i.test(type) ||
    /campground|camping|campsite|rv/i.test(name);
  if (!isCamping) return false;

  await env.PARKS_DB.prepare(
    `
    INSERT INTO campgrounds (
      facility_id,
      park_code,
      name,
      ridb_rec_area_id,
      latitude,
      longitude,
      reservable,
      total_sites,
      source_updated_at,
      payload_json
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, NULL, ?8, ?9)
    ON CONFLICT(facility_id) DO UPDATE SET
      park_code = excluded.park_code,
      name = excluded.name,
      ridb_rec_area_id = excluded.ridb_rec_area_id,
      latitude = COALESCE(excluded.latitude, campgrounds.latitude),
      longitude = COALESCE(excluded.longitude, campgrounds.longitude),
      reservable = excluded.reservable,
      source_updated_at = excluded.source_updated_at,
      payload_json = excluded.payload_json,
      updated_at = CURRENT_TIMESTAMP
    `,
  )
    .bind(
      String(facility.FacilityID ?? stableId('ridbfacility', `${parkCode}:${name}`)),
      parkCode,
      name,
      recAreaId,
      facility.FacilityLatitude ?? null,
      facility.FacilityLongitude ?? null,
      facility.Reservable ? 1 : 0,
      facility.LastUpdatedDate ?? null,
      compactJson(facility),
    )
    .run();
  return true;
}

async function refreshRidb(env: Env, limit = parseLimit(env.RIDB_REFRESH_LIMIT, 10)) {
  const parks = await selectRidbRefreshParks(env, limit);
  const results = [];

  for (const park of parks) {
    const searchName = park.nps_full_name.replace(/\s+National Park(?: & Preserve)?$/i, '').replace(/\s+National Parks$/i, '');
    try {
      const recAreas = await fetchRidb<RidbRecArea>(`/recareas?query=${encodeURIComponent(searchName)}&limit=10`, env);
      const best = recAreas.data
        .map((recArea) => ({ recArea, score: ridbRecAreaScore(park, recArea) }))
        .sort((a, b) => b.score - a.score)[0];
      if (!best?.recArea.RecAreaID || best.score < 35) {
        await insertSourceSnapshot(env, park.park_code, 'RIDB recarea/facilities', recAreas.url, 'failed', {
          query: searchName,
          candidates: recAreas.data.map((recArea) => ({ id: recArea.RecAreaID, name: recArea.RecAreaName })),
          error: 'No confident RIDB recarea match',
        });
        results.push({ parkCode: park.park_code, matched: false, candidates: recAreas.data.length });
        continue;
      }

      const recAreaId = String(best.recArea.RecAreaID);
      const facilities = await fetchRidb<RidbFacility>(`/recareas/${recAreaId}/facilities?limit=100`, env);
      let campgroundCount = 0;
      for (const facility of facilities.data) {
        if (await upsertRidbFacility(env, park.park_code, recAreaId, facility)) campgroundCount += 1;
      }
      await upsertRidbRecAreaId(env, park.park_code, recAreaId);
      await insertSourceSnapshot(env, park.park_code, 'RIDB recarea/facilities', facilities.url, 'live', {
        recArea: {
          id: recAreaId,
          name: best.recArea.RecAreaName,
          score: best.score,
        },
        facilities: facilities.data.length,
        campgrounds: campgroundCount,
      });
      results.push({
        parkCode: park.park_code,
        recAreaId,
        recAreaName: best.recArea.RecAreaName,
        facilities: facilities.data.length,
        campgrounds: campgroundCount,
      });
    } catch (error) {
      await insertSourceSnapshot(env, park.park_code, 'RIDB recarea/facilities', 'https://ridb.recreation.gov/api/v1', 'failed', {
        query: searchName,
        error: error instanceof Error ? error.message : String(error),
      });
      results.push({ parkCode: park.park_code, error: error instanceof Error ? error.message : String(error) });
    }
  }

  return { mode: 'ridb' as const, attempted: parks.length, results };
}

async function selectTrafficSources(env: Env, limit: number): Promise<TrafficSourceRow[]> {
  const result = await env.PARKS_DB.prepare(
    `
    SELECT
      traffic_sources.source_id,
      traffic_sources.park_code,
      traffic_sources.source_type,
      traffic_sources.name,
      traffic_sources.url,
      traffic_sources.api_url,
      traffic_sources.signal_kind,
      traffic_sources.reliability,
      traffic_sources.refresh_strategy,
      MAX(traffic_observations.observed_at) AS last_observed_at
    FROM traffic_sources
    LEFT JOIN traffic_observations
      ON traffic_observations.source_id = traffic_sources.source_id
    WHERE traffic_sources.active = 1
    GROUP BY traffic_sources.source_id
    ORDER BY last_observed_at IS NOT NULL, last_observed_at ASC, traffic_sources.park_code ASC
    LIMIT ?1
    `,
  )
    .bind(limit)
    .all<TrafficSourceRow>();

  return result.results ?? [];
}

async function insertTrafficObservation(
  env: Env,
  source: TrafficSourceRow,
  args: {
    metric: string;
    status: string;
    numericValue?: number | null;
    unit?: string | null;
    confidence: number;
    summary: string;
    raw: unknown;
  },
): Promise<void> {
  await env.PARKS_DB.prepare(
    `
    DELETE FROM traffic_observations
    WHERE source_id = ?1
      AND metric = ?2
      AND status = ?3
      AND COALESCE(unit, '') = COALESCE(?4, '')
      AND COALESCE(summary, '') = COALESCE(?5, '')
      AND observed_at >= datetime('now', '-6 hours')
    `,
  )
    .bind(source.source_id, args.metric, args.status, args.unit ?? null, args.summary)
    .run();

  await env.PARKS_DB.prepare(
    `
    INSERT INTO traffic_observations (
      source_id,
      park_code,
      metric,
      status,
      numeric_value,
      unit,
      confidence,
      summary,
      raw_json
    ) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)
    `,
  )
    .bind(
      source.source_id,
      source.park_code,
      args.metric,
      args.status,
      args.numericValue ?? null,
      args.unit ?? null,
      args.confidence,
      args.summary,
      compactJson(args.raw),
    )
    .run();
}

async function cleanupOldObservations(env: Env): Promise<void> {
  await env.PARKS_DB.prepare(
    `
    DELETE FROM traffic_observations
    WHERE observed_at < datetime('now', '-21 days')
    `,
  ).run();

  await env.PARKS_DB.prepare(
    `
    DELETE FROM source_snapshots
    WHERE fetched_at < datetime('now', '-45 days')
      AND source IN ('NOAA/NWS point metadata', 'NOAA/NWS forecast', 'NOAA/NWS active alerts', 'NPS alerts', 'NPS webcams', 'NPS campgrounds', 'NPS parking lots')
    `,
  ).run();
}

async function refreshWebcamTrafficEstimate(env: Env, source: TrafficSourceRow): Promise<Record<string, unknown>> {
  const row = await env.PARKS_DB.prepare(
    `
    SELECT
      COUNT(*) AS webcam_count,
      SUM(CASE WHEN lower(status) = 'active' THEN 1 ELSE 0 END) AS active_webcam_count
    FROM webcams
    WHERE park_code = ?1
    `,
  )
    .bind(source.park_code)
    .first<{ webcam_count: number; active_webcam_count: number | null }>();

  const webcamCount = Number(row?.webcam_count ?? 0);
  const activeWebcamCount = Number(row?.active_webcam_count ?? 0);
  await insertTrafficObservation(env, source, {
    metric: 'webcam_estimate_readiness',
    status: webcamCount > 0 ? 'available' : 'unavailable',
    numericValue: activeWebcamCount,
    unit: 'active_webcams',
    confidence: webcamCount > 0 ? 0.35 : 0.1,
    summary:
      webcamCount > 0
        ? `${activeWebcamCount} active NPS webcams can support visual congestion estimates.`
        : 'No NPS webcams are currently indexed for this park.',
    raw: { webcamCount, activeWebcamCount, caveat: 'Readiness only; no computer vision count has been computed yet.' },
  });

  return { webcamCount, activeWebcamCount };
}

function unixTimeToIso(value: number | undefined | null): string | null {
  if (!value) return null;
  const date = new Date(value * 1000);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function distanceMiles(latA: number, lonA: number, latB: number, lonB: number): number {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const radiusMiles = 3958.8;
  const dLat = toRadians(latB - latA);
  const dLon = toRadians(lonB - lonA);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(latA)) * Math.cos(toRadians(latB)) * Math.sin(dLon / 2) ** 2;
  return radiusMiles * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const driveNcParkProfiles: Record<string, {
  maxMiles: number;
  counties: string[];
  roads: string[];
  regions: string[];
}> = {
  grsm: {
    maxMiles: 115,
    counties: ['Swain', 'Haywood', 'Jackson', 'Macon', 'Graham', 'Cherokee', 'Buncombe', 'Transylvania', 'Henderson'],
    roads: ['US-441', 'US 441', 'NC-28', 'NC 28', 'US-19', 'US 19', 'US-74', 'US 74', 'I-40', 'I 40'],
    regions: ['Western Mountains', 'Asheville'],
  },
};

function driveNcProfileFor(source: TrafficSourceRow) {
  return driveNcParkProfiles[source.park_code] ?? driveNcParkProfiles.grsm;
}

function driveNcTextMatches(source: TrafficSourceRow, text: string): boolean {
  const profile = driveNcProfileFor(source);
  const normalized = text.toLowerCase();
  return (
    profile.counties.some((county) => normalized.includes(county.toLowerCase())) ||
    profile.roads.some((road) => normalized.includes(road.toLowerCase())) ||
    profile.regions.some((region) => normalized.includes(region.toLowerCase()))
  );
}

function isNearPark(source: TrafficSourceRow, park: ParkRow | null, lat: number | undefined, lon: number | undefined): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  if (!park?.latitude || !park.longitude) return false;
  return distanceMiles(Number(park.latitude), Number(park.longitude), Number(lat), Number(lon)) <= driveNcProfileFor(source).maxMiles;
}

async function fetchDriveNc<T>(env: Env, path: string): Promise<{ url: string; data: T[] }> {
  if (!env.DRIVE_NC_API_KEY) throw new Error('Missing DRIVE_NC_API_KEY');
  const url = new URL(`https://www.drivenc.gov/api/${path}`);
  url.searchParams.set('key', env.DRIVE_NC_API_KEY);
  url.searchParams.set('format', 'json');
  const data = await fetchJson<T[]>(url.toString(), {
    headers: {
      accept: 'application/json',
      'user-agent': env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor (your-email@example.com)',
    },
  });
  url.searchParams.set('key', '[secret]');
  return { url: url.toString(), data };
}

async function selectPark(env: Env, parkCode: string): Promise<ParkRow | null> {
  return env.PARKS_DB.prepare(
    `
    SELECT park_code, nps_full_name, latitude, longitude
    FROM parks
    WHERE park_code = ?1
    `,
  )
    .bind(parkCode)
    .first<ParkRow>();
}

function driveNcEventStatus(event: DriveNcEvent): string {
  const text = `${event.EventType ?? ''} ${event.OriginalEventType ?? ''} ${event.Description ?? ''} ${event.LanesAffected ?? ''}`.toLowerCase();
  if (event.IsFullClosure || /full closure|all lanes|road closed|closed/.test(text)) return 'road_closed_signal';
  if (/crash|accident|incident/.test(text)) return 'incident_signal';
  if (/roadwork|construction|maintenance/.test(text)) return 'roadwork_signal';
  if (/lane|restriction|blocked|detour/.test(text)) return 'restriction_signal';
  return 'road_event_signal';
}

function driveNcEventConfidence(event: DriveNcEvent, source: TrafficSourceRow, park: ParkRow | null): number {
  let confidence = 0.66;
  if (isNearPark(source, park, event.Latitude, event.Longitude)) confidence += 0.16;
  if (driveNcTextMatches(source, `${event.RoadwayName ?? ''} ${event.Description ?? ''} ${event.County ?? ''}`)) confidence += 0.1;
  if (event.IsFullClosure) confidence += 0.06;
  return Math.min(0.92, Number(confidence.toFixed(2)));
}

function driveNcCameraMatches(source: TrafficSourceRow, park: ParkRow | null, camera: DriveNcCamera): boolean {
  return (
    isNearPark(source, park, camera.Latitude, camera.Longitude) ||
    driveNcTextMatches(source, `${camera.Roadway ?? ''} ${camera.Location ?? ''} ${camera.County ?? ''}`)
  );
}

function driveNcMessageMatches(source: TrafficSourceRow, park: ParkRow | null, sign: DriveNcMessageSign): boolean {
  const messages = (sign.Messages ?? []).join(' ');
  return (
    isNearPark(source, park, sign.Latitude, sign.Longitude) ||
    driveNcTextMatches(source, `${sign.Name ?? ''} ${sign.Roadway ?? ''} ${sign.County ?? ''} ${messages}`)
  );
}

function isActionableDriveNcMessage(message: string): boolean {
  return /(closed|closure|detour|delay|crash|accident|incident|construction|road\s*work|work zone|lane|blocked|flood|snow|ice|fog|wind|rockslide|mudslide|hazard|congestion|heavy traffic|slow traffic)/i.test(message);
}

async function refreshDriveNcSource(env: Env, source: TrafficSourceRow): Promise<Record<string, unknown>> {
  const park = await selectPark(env, source.park_code);
  const [events, cameras, signs, alerts, roadConditions] = await Promise.all([
    fetchDriveNc<DriveNcEvent>(env, 'v2/get/event'),
    fetchDriveNc<DriveNcCamera>(env, 'v2/get/cameras'),
    fetchDriveNc<DriveNcMessageSign>(env, 'v2/get/messagesigns'),
    fetchDriveNc<DriveNcSpecialAlert>(env, 'v2/get/alerts'),
    fetchDriveNc<DriveNcRoadCondition>(env, 'v3/get/roadconditions'),
  ]);

  const matchedEvents = events.data
    .filter((event) =>
      isNearPark(source, park, event.Latitude, event.Longitude) ||
      driveNcTextMatches(source, `${event.RoadwayName ?? ''} ${event.Description ?? ''} ${event.County ?? ''}`),
    )
    .slice(0, 12);
  const matchedCameras = cameras.data.filter((camera) => driveNcCameraMatches(source, park, camera));
  const activeCameras = matchedCameras.filter((camera) => (camera.Views ?? []).some((view) => view.Status === 'Enabled'));
  const matchedSigns = signs.data
    .filter((sign) => driveNcMessageMatches(source, park, sign))
    .filter((sign) => (sign.Messages ?? []).some((message) => message && message !== 'NO_MESSAGE' && isActionableDriveNcMessage(message)))
    .slice(0, 8);
  const matchedAlerts = alerts.data
    .filter((alert) => driveNcTextMatches(source, `${alert.Message ?? ''} ${alert.Notes ?? ''} ${(alert.Regions ?? []).join(' ')}`))
    .slice(0, 8);
  const matchedRoadConditions = roadConditions.data
    .filter((condition) => driveNcTextMatches(source, `${condition.County ?? ''} ${condition.AreaName ?? ''} ${condition.LocationDescription ?? ''}`))
    .filter((condition) => {
      const display = String(condition['Overall for Public Display'] ?? '').toLowerCase();
      return display && display !== 'no report';
    })
    .slice(0, 8);

  await insertSourceSnapshot(env, source.park_code, 'DriveNC traffic API', source.url, 'live', {
    urls: [events.url, cameras.url, signs.url, alerts.url, roadConditions.url],
    totals: {
      events: events.data.length,
      cameras: cameras.data.length,
      signs: signs.data.length,
      alerts: alerts.data.length,
      roadConditions: roadConditions.data.length,
    },
    matched: {
      events: matchedEvents.length,
      cameras: matchedCameras.length,
      signs: matchedSigns.length,
      alerts: matchedAlerts.length,
      roadConditions: matchedRoadConditions.length,
    },
  });

  await insertTrafficObservation(env, source, {
    metric: 'drive_nc_api_status',
    status: 'source_reachable',
    numericValue: matchedEvents.length + matchedSigns.length + matchedAlerts.length + matchedRoadConditions.length,
    unit: 'matched_records',
    confidence: 0.78,
    summary: `DriveNC refreshed ${matchedEvents.length} events, ${matchedSigns.length} sign messages, ${matchedAlerts.length} alerts, ${matchedRoadConditions.length} road condition rows, and ${activeCameras.length} active cameras near the park approaches.`,
    raw: { source: 'DriveNC', totals: { events: events.data.length, cameras: cameras.data.length, signs: signs.data.length, alerts: alerts.data.length, roadConditions: roadConditions.data.length } },
  });

  await insertTrafficObservation(env, source, {
    metric: 'drive_nc_camera_inventory',
    status: activeCameras.length > 0 ? 'available' : 'unavailable',
    numericValue: activeCameras.length,
    unit: 'active_cameras',
    confidence: activeCameras.length > 0 ? 0.56 : 0.22,
    summary: `${activeCameras.length} DriveNC cameras are near mapped park approach roads and can support later queue/parking image checks.`,
    raw: {
      cameraCount: matchedCameras.length,
      activeCameraCount: activeCameras.length,
      sample: activeCameras.slice(0, 8).map((camera) => ({
        id: camera.Id,
        roadway: camera.Roadway,
        location: camera.Location,
        county: camera.County,
        views: (camera.Views ?? []).slice(0, 2).map((view) => ({ id: view.Id, url: view.Url, status: view.Status })),
      })),
      caveat: 'Camera inventory only. Computer-vision vehicle counts are not computed in this pass.',
    },
  });

  for (const event of matchedEvents) {
    const status = driveNcEventStatus(event);
    await insertTrafficObservation(env, source, {
      metric: 'drive_nc_event',
      status,
      numericValue: event.ID ?? null,
      unit: 'structured_event',
      confidence: driveNcEventConfidence(event, source, park),
      summary: `${event.RoadwayName ?? 'DriveNC road'} ${event.DirectionOfTravel ?? ''}: ${event.Description ?? event.EventSubType ?? event.EventType ?? 'traffic event'}`.replace(/\s+/g, ' ').trim(),
      raw: {
        ...event,
        observedAt: unixTimeToIso(event.LastUpdated ?? event.Reported ?? event.StartDate),
        source: 'DriveNC Events API',
      },
    });
  }

  for (const sign of matchedSigns) {
    const message = (sign.Messages ?? []).filter((item) => item && item !== 'NO_MESSAGE').join(' / ');
    await insertTrafficObservation(env, source, {
      metric: 'drive_nc_message_sign',
      status: /closed|closure|detour/i.test(message) ? 'road_closed_signal' : 'sign_warning_signal',
      numericValue: null,
      unit: 'structured_message',
      confidence: 0.68,
      summary: `${sign.Name ?? sign.Roadway ?? 'DriveNC sign'}: ${message}`,
      raw: { ...sign, observedAt: unixTimeToIso(sign.LastUpdated), source: 'DriveNC Message Signs API' },
    });
  }

  for (const alert of matchedAlerts) {
    await insertTrafficObservation(env, source, {
      metric: 'drive_nc_special_alert',
      status: alert.HighImportance ? 'special_alert_high_signal' : 'special_alert_signal',
      numericValue: alert.Id ?? null,
      unit: 'structured_alert',
      confidence: alert.HighImportance ? 0.76 : 0.62,
      summary: `${alert.Message ?? 'DriveNC special alert'}${alert.Notes ? ` ${alert.Notes}` : ''}`.trim(),
      raw: { ...alert, observedAt: unixTimeToIso(alert.LastUpdated ?? alert.StartTime), source: 'DriveNC Special Alerts API' },
    });
  }

  for (const condition of matchedRoadConditions) {
    await insertTrafficObservation(env, source, {
      metric: 'drive_nc_road_condition',
      status: 'road_condition_signal',
      numericValue: condition.Id ?? null,
      unit: 'structured_condition',
      confidence: 0.58,
      summary: `${condition.County ?? condition.AreaName ?? 'DriveNC road condition'}: ${condition['Overall for Public Display'] ?? 'road condition report'}`,
      raw: { ...condition, observedAt: unixTimeToIso(condition.LastUpdated), source: 'DriveNC Snow & Ice API' },
    });
  }

  return {
    matchedEvents: matchedEvents.length,
    matchedCameras: matchedCameras.length,
    activeCameras: activeCameras.length,
    matchedSigns: matchedSigns.length,
    matchedAlerts: matchedAlerts.length,
    matchedRoadConditions: matchedRoadConditions.length,
  };
}

const az511ParkProfiles: Record<string, {
  maxMiles: number;
  counties: string[];
  places: string[];
  roads: string[];
}> = {
  grca: {
    maxMiles: 180,
    counties: ['Coconino', 'Mohave', 'Yavapai'],
    places: ['Grand Canyon', 'Tusayan', 'Williams', 'Valle', 'Cameron', 'Flagstaff', 'Desert View', 'South Rim', 'North Rim'],
    roads: ['AZ-64', 'AZ 64', 'SR-64', 'SR 64', 'State Route 64', 'US-180', 'US 180', 'I-40', 'I 40', 'US-89', 'US 89', 'AZ-67', 'AZ 67', 'SR-67', 'SR 67'],
  },
  pefo: {
    maxMiles: 95,
    counties: ['Apache', 'Navajo'],
    places: ['Petrified Forest', 'Painted Desert', 'Holbrook', 'Adamana', 'Chambers', 'Joseph City', 'Sun Valley'],
    roads: ['I-40', 'I 40', 'US-180', 'US 180', 'AZ-77', 'AZ 77', 'State Route 77', 'Painted Desert Road', 'Petrified Forest Road'],
  },
  sagu: {
    maxMiles: 80,
    counties: ['Pima'],
    places: ['Saguaro', 'Tucson', 'Rincon', 'Tucson Mountain', 'Red Hills', 'Gates Pass', 'Picture Rocks', 'Vail'],
    roads: ['I-10', 'I 10', 'I-19', 'I 19', 'AZ-86', 'AZ 86', 'SR-86', 'SR 86', 'Kinney Road', 'Sandario Road', 'Picture Rocks Road', 'Speedway Boulevard', 'Broadway Boulevard', 'Houghton Road', 'Old Spanish Trail', 'Tanque Verde Road', 'Gates Pass Road'],
  },
};

function az511ProfileFor(source: TrafficSourceRow) {
  return az511ParkProfiles[source.park_code] ?? az511ParkProfiles.grca;
}

function az511TextMatches(source: TrafficSourceRow, text: string): boolean {
  const profile = az511ProfileFor(source);
  const normalized = text.toLowerCase();
  return (
    profile.counties.some((county) => normalized.includes(county.toLowerCase())) ||
    profile.places.some((place) => normalized.includes(place.toLowerCase())) ||
    profile.roads.some((road) => normalized.includes(road.toLowerCase()))
  );
}

function isNearAz511Park(source: TrafficSourceRow, park: ParkRow | null, lat: number | undefined, lon: number | undefined): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  if (!park?.latitude || !park.longitude) return false;
  return distanceMiles(Number(park.latitude), Number(park.longitude), Number(lat), Number(lon)) <= az511ProfileFor(source).maxMiles;
}

async function fetchAz511<T>(env: Env, path: string): Promise<{ url: string; data: T[] }> {
  if (!env.AZ511_API_KEY) throw new Error('Missing AZ511_API_KEY');
  const url = new URL(`https://az511.com/api/v2/get/${path}`);
  url.searchParams.set('key', env.AZ511_API_KEY);
  url.searchParams.set('format', 'json');
  const data = await fetchJson<T[]>(url.toString(), {
    headers: {
      accept: 'application/json',
      'user-agent': env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor (your-email@example.com)',
    },
  });
  url.searchParams.set('key', '[secret]');
  return { url: url.toString(), data };
}

function az511UnixTimeToIso(value: number | undefined | null): string | null {
  if (!value) return null;
  const milliseconds = value > 10_000_000_000 ? value : value * 1000;
  const date = new Date(milliseconds);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function az511EventStatus(event: Az511Event): string {
  const text = `${event.EventType ?? ''} ${event.EventSubType ?? ''} ${event.Description ?? ''} ${event.LanesAffected ?? ''} ${event.Severity ?? ''}`.toLowerCase();
  if (event.IsFullClosure || /full closure|all lanes|road closed|closed/.test(text)) return 'road_closed_signal';
  if (/delay|congestion|slow traffic|heavy traffic|backed up|queue/.test(text)) return 'congestion_signal';
  if (/lane|restriction|blocked|detour|crash|accident|incident|construction|road\s*work|work zone|hazard/.test(text)) return 'restriction_signal';
  return 'road_event_signal';
}

function az511EventConfidence(event: Az511Event, source: TrafficSourceRow, park: ParkRow | null): number {
  let confidence = 0.66;
  if (isNearAz511Park(source, park, event.Latitude, event.Longitude)) confidence += 0.16;
  if (az511TextMatches(source, `${event.RoadwayName ?? ''} ${event.Roadway ?? ''} ${event.Description ?? ''} ${event.County ?? ''} ${event.Location ?? ''}`)) confidence += 0.1;
  if (event.IsFullClosure) confidence += 0.06;
  return Math.min(0.92, Number(confidence.toFixed(2)));
}

function az511MessageText(sign: Az511MessageSign): string {
  return [...(sign.Messages ?? []), sign.Message ?? '']
    .filter((message) => message && message !== 'NO_MESSAGE')
    .join(' / ')
    .trim();
}

function isActionableAz511Message(message: string): boolean {
  return /(closed|closure|detour|delay|crash|accident|incident|construction|road\s*work|work zone|lane|blocked|flood|snow|ice|fog|wind|dust|rockslide|mudslide|hazard|congestion|heavy traffic|slow traffic)/i.test(message);
}

async function refreshAz511Source(env: Env, source: TrafficSourceRow): Promise<Record<string, unknown>> {
  const park = await selectPark(env, source.park_code);
  const parkName = park?.nps_full_name?.replace(/\s+National Park$/i, '') ?? source.name ?? source.park_code.toUpperCase();
  const [events, cameras, signs, alerts] = await Promise.all([
    fetchAz511<Az511Event>(env, 'event'),
    fetchAz511<Az511Camera>(env, 'cameras'),
    fetchAz511<Az511MessageSign>(env, 'messagesigns'),
    fetchAz511<Az511Alert>(env, 'alerts'),
  ]);

  const matchedEvents = events.data
    .filter((event) =>
      isNearAz511Park(source, park, event.Latitude, event.Longitude) ||
      az511TextMatches(source, `${event.RoadwayName ?? ''} ${event.Roadway ?? ''} ${event.Description ?? ''} ${event.County ?? ''} ${event.Location ?? ''}`),
    )
    .slice(0, 12);
  const matchedCameras = cameras.data.filter((camera) =>
    isNearAz511Park(source, park, camera.Latitude, camera.Longitude) ||
    az511TextMatches(source, `${camera.Roadway ?? ''} ${camera.Location ?? ''}`),
  );
  const activeCameras = matchedCameras.filter((camera) => {
    const status = String(camera.Status ?? '').toLowerCase();
    return status === '' || status === 'enabled' || status === 'active' || (camera.Views ?? []).some((view) => String(view.Status ?? '').toLowerCase() === 'enabled');
  });
  const matchedSigns = signs.data
    .filter((sign) =>
      isNearAz511Park(source, park, sign.Latitude, sign.Longitude) ||
      az511TextMatches(source, `${sign.Name ?? ''} ${sign.Roadway ?? ''} ${sign.Location ?? ''} ${az511MessageText(sign)}`),
    )
    .filter((sign) => isActionableAz511Message(az511MessageText(sign)))
    .slice(0, 8);
  const matchedAlerts = alerts.data
    .filter((alert) => az511TextMatches(source, `${alert.Message ?? ''} ${alert.Notes ?? ''} ${(alert.Regions ?? []).join(' ')}`))
    .slice(0, 8);

  await insertSourceSnapshot(env, source.park_code, 'AZ 511 traffic API', source.url, 'live', {
    urls: [events.url, cameras.url, signs.url, alerts.url],
    totals: {
      events: events.data.length,
      cameras: cameras.data.length,
      signs: signs.data.length,
      alerts: alerts.data.length,
    },
    matched: {
      events: matchedEvents.length,
      cameras: matchedCameras.length,
      signs: matchedSigns.length,
      alerts: matchedAlerts.length,
    },
  });

  await insertTrafficObservation(env, source, {
    metric: 'az511_api_status',
    status: 'source_reachable',
    numericValue: matchedEvents.length + matchedSigns.length + matchedAlerts.length,
    unit: 'matched_records',
    confidence: 0.78,
    summary: `AZ 511 refreshed ${matchedEvents.length} events, ${matchedSigns.length} sign messages, ${matchedAlerts.length} alerts, and ${activeCameras.length} active cameras near mapped ${parkName} approaches.`,
    raw: { source: 'AZ 511', totals: { events: events.data.length, cameras: cameras.data.length, signs: signs.data.length, alerts: alerts.data.length } },
  });

  await insertTrafficObservation(env, source, {
    metric: 'az511_camera_inventory',
    status: activeCameras.length > 0 ? 'available' : 'unavailable',
    numericValue: activeCameras.length,
    unit: 'active_cameras',
    confidence: activeCameras.length > 0 ? 0.56 : 0.22,
    summary: `${activeCameras.length} AZ 511 cameras are near mapped park approach roads and can support later queue/parking image checks.`,
    raw: {
      cameraCount: matchedCameras.length,
      activeCameraCount: activeCameras.length,
      sample: activeCameras.slice(0, 8).map((camera) => ({
        id: camera.Id ?? camera.ID,
        roadway: camera.Roadway,
        location: camera.Location,
        url: camera.Url ?? camera.ImageUrl ?? camera.VideoUrl,
      })),
      caveat: 'Camera inventory only. Computer-vision vehicle counts are not computed in this pass.',
    },
  });

  for (const event of matchedEvents) {
    await insertTrafficObservation(env, source, {
      metric: 'az511_event',
      status: az511EventStatus(event),
      numericValue: event.Id ?? event.ID ?? null,
      unit: 'structured_event',
      confidence: az511EventConfidence(event, source, park),
      summary: `${event.RoadwayName ?? event.Roadway ?? 'AZ 511 road'} ${event.DirectionOfTravel ?? ''}: ${event.Description ?? event.EventSubType ?? event.EventType ?? 'traffic event'}`.replace(/\s+/g, ' ').trim(),
      raw: {
        ...event,
        observedAt: az511UnixTimeToIso(event.LastUpdated ?? event.Reported ?? event.StartDate),
        source: 'AZ 511 Events API',
      },
    });
  }

  for (const sign of matchedSigns) {
    const message = az511MessageText(sign);
    await insertTrafficObservation(env, source, {
      metric: 'az511_message_sign',
      status: /closed|closure|detour/i.test(message) ? 'road_closed_signal' : /delay|slow|congestion|heavy traffic/i.test(message) ? 'congestion_signal' : 'restriction_signal',
      numericValue: null,
      unit: 'structured_message',
      confidence: 0.68,
      summary: `${sign.Name ?? sign.Roadway ?? 'AZ 511 sign'}: ${message}`,
      raw: { ...sign, observedAt: az511UnixTimeToIso(sign.LastUpdated), source: 'AZ 511 Message Signs API' },
    });
  }

  for (const alert of matchedAlerts) {
    const message = `${alert.Message ?? ''} ${alert.Notes ?? ''}`.trim();
    await insertTrafficObservation(env, source, {
      metric: 'az511_alert',
      status: isActionableAz511Message(message) ? 'restriction_signal' : 'road_event_signal',
      numericValue: alert.Id ?? alert.ID ?? null,
      unit: 'structured_alert',
      confidence: alert.HighImportance ? 0.76 : 0.62,
      summary: message || 'AZ 511 alert',
      raw: { ...alert, observedAt: az511UnixTimeToIso(alert.LastUpdated ?? alert.StartTime), source: 'AZ 511 Alerts API' },
    });
  }

  return {
    matchedEvents: matchedEvents.length,
    matchedCameras: matchedCameras.length,
    activeCameras: activeCameras.length,
    matchedSigns: matchedSigns.length,
    matchedAlerts: matchedAlerts.length,
  };
}

const udotParkProfiles: Record<string, {
  maxMiles: number;
  counties: string[];
  places: string[];
  roads: string[];
}> = {
  arch: {
    maxMiles: 95,
    counties: ['Grand', 'San Juan'],
    places: ['Arches', 'Moab', 'Spanish Valley', 'Thompson Springs', 'Crescent Junction'],
    roads: ['US-191', 'US 191', 'UT-128', 'UT 128', 'SR-128', 'SR 128', 'I-70', 'I 70', 'Potash Road', 'Arches Entrance Road'],
  },
  brca: {
    maxMiles: 95,
    counties: ['Garfield', 'Kane', 'Iron'],
    places: ['Bryce Canyon', 'Bryce', 'Tropic', 'Panguitch', 'Red Canyon', 'Cannonville'],
    roads: ['UT-12', 'UT 12', 'SR-12', 'SR 12', 'UT-63', 'UT 63', 'SR-63', 'SR 63', 'US-89', 'US 89', 'UT-20', 'UT 20'],
  },
  cany: {
    maxMiles: 110,
    counties: ['Grand', 'San Juan', 'Wayne'],
    places: ['Canyonlands', 'Moab', 'Monticello', 'Green River', 'Spanish Valley', 'Island in the Sky', 'Needles'],
    roads: ['US-191', 'US 191', 'UT-313', 'UT 313', 'SR-313', 'SR 313', 'UT-211', 'UT 211', 'SR-211', 'SR 211', 'I-70', 'I 70'],
  },
  care: {
    maxMiles: 115,
    counties: ['Wayne', 'Garfield', 'Sevier', 'Emery'],
    places: ['Capitol Reef', 'Torrey', 'Fruita', 'Hanksville', 'Bicknell', 'Loa'],
    roads: ['UT-24', 'UT 24', 'SR-24', 'SR 24', 'UT-12', 'UT 12', 'SR-12', 'SR 12', 'UT-72', 'UT 72', 'SR-72', 'SR 72'],
  },
  zion: {
    maxMiles: 95,
    counties: ['Washington', 'Kane', 'Iron'],
    places: ['Zion', 'Springdale', 'Hurricane', 'La Verkin', 'Virgin', 'Rockville', 'Kanab', 'Mount Carmel'],
    roads: ['UT-9', 'UT 9', 'SR-9', 'SR 9', 'State Route 9', 'I-15', 'I 15', 'US-89', 'US 89', 'Kolob Terrace Road', 'Zion-Mount Carmel'],
  },
};

function udotProfileFor(source: TrafficSourceRow) {
  return udotParkProfiles[source.park_code] ?? udotParkProfiles.zion;
}

function udotTextMatches(source: TrafficSourceRow, text: string): boolean {
  const profile = udotProfileFor(source);
  const normalized = text.toLowerCase();
  return (
    profile.counties.some((county) => normalized.includes(county.toLowerCase())) ||
    profile.places.some((place) => normalized.includes(place.toLowerCase())) ||
    profile.roads.some((road) => normalized.includes(road.toLowerCase()))
  );
}

function isNearUdotPark(source: TrafficSourceRow, park: ParkRow | null, lat: number | undefined, lon: number | undefined): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  if (!park?.latitude || !park.longitude) return false;
  return distanceMiles(Number(park.latitude), Number(park.longitude), Number(lat), Number(lon)) <= udotProfileFor(source).maxMiles;
}

async function fetchUdot<T>(env: Env, path: string): Promise<{ url: string; data: T[] }> {
  if (!env.UDOT_API_KEY) throw new Error('Missing UDOT_API_KEY');
  const url = new URL(`https://www.udottraffic.utah.gov/api/v2/get/${path}`);
  url.searchParams.set('key', env.UDOT_API_KEY);
  url.searchParams.set('format', 'json');
  const data = await fetchJson<T[]>(url.toString(), {
    headers: {
      accept: 'application/json',
      'user-agent': env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor (your-email@example.com)',
    },
  });
  url.searchParams.set('key', '[secret]');
  return { url: url.toString(), data };
}

function udotEventStatus(event: Az511Event): string {
  const text = `${event.EventType ?? ''} ${event.EventSubType ?? ''} ${event.Description ?? ''} ${event.LanesAffected ?? ''} ${event.Severity ?? ''}`.toLowerCase();
  if (event.IsFullClosure || /full closure|all lanes|road closed|closed/.test(text)) return 'road_closed_signal';
  if (/delay|congestion|slow traffic|heavy traffic|backed up|queue/.test(text)) return 'congestion_signal';
  if (/lane|restriction|blocked|detour|crash|accident|incident|construction|road\s*work|work zone|hazard/.test(text)) return 'restriction_signal';
  return 'road_event_signal';
}

function udotEventConfidence(event: Az511Event, source: TrafficSourceRow, park: ParkRow | null): number {
  let confidence = 0.66;
  if (isNearUdotPark(source, park, event.Latitude, event.Longitude)) confidence += 0.16;
  if (udotTextMatches(source, `${event.RoadwayName ?? ''} ${event.Roadway ?? ''} ${event.Description ?? ''} ${event.County ?? ''} ${event.Location ?? ''}`)) confidence += 0.1;
  if (event.IsFullClosure) confidence += 0.06;
  return Math.min(0.92, Number(confidence.toFixed(2)));
}

function udotMessageText(sign: Az511MessageSign): string {
  return [...(sign.Messages ?? []), sign.Message ?? '']
    .filter((message) => message && message !== 'NO_MESSAGE')
    .join(' / ')
    .trim();
}

function isActionableUdotMessage(message: string): boolean {
  return /(closed|closure|detour|delay|crash|accident|incident|construction|road\s*work|work zone|lane|blocked|flood|snow|ice|fog|wind|dust|rockslide|mudslide|hazard|congestion|heavy traffic|slow traffic)/i.test(message);
}

async function refreshUdotSource(env: Env, source: TrafficSourceRow): Promise<Record<string, unknown>> {
  const park = await selectPark(env, source.park_code);
  const parkName = park?.nps_full_name?.replace(/\s+National Park$/i, '') ?? source.name ?? source.park_code.toUpperCase();
  const [events, cameras, signs, alerts, mountainPasses] = await Promise.all([
    fetchUdot<Az511Event>(env, 'event'),
    fetchUdot<Az511Camera>(env, 'cameras'),
    fetchUdot<Az511MessageSign>(env, 'messagesigns'),
    fetchUdot<Az511Alert>(env, 'alerts'),
    fetchUdot<Record<string, unknown>>(env, 'mountainpasses'),
  ]);

  const matchedEvents = events.data
    .filter((event) =>
      isNearUdotPark(source, park, event.Latitude, event.Longitude) ||
      udotTextMatches(source, `${event.RoadwayName ?? ''} ${event.Roadway ?? ''} ${event.Description ?? ''} ${event.County ?? ''} ${event.Location ?? ''}`),
    )
    .slice(0, 12);
  const matchedCameras = cameras.data.filter((camera) =>
    isNearUdotPark(source, park, camera.Latitude, camera.Longitude) ||
    udotTextMatches(source, `${camera.Roadway ?? ''} ${camera.Location ?? ''}`),
  );
  const activeCameras = matchedCameras.filter((camera) => {
    const status = String(camera.Status ?? '').toLowerCase();
    return status === '' || status === 'enabled' || status === 'active' || (camera.Views ?? []).some((view) => String(view.Status ?? '').toLowerCase() === 'enabled');
  });
  const matchedSigns = signs.data
    .filter((sign) =>
      isNearUdotPark(source, park, sign.Latitude, sign.Longitude) ||
      udotTextMatches(source, `${sign.Name ?? ''} ${sign.Roadway ?? ''} ${sign.Location ?? ''} ${udotMessageText(sign)}`),
    )
    .filter((sign) => isActionableUdotMessage(udotMessageText(sign)))
    .slice(0, 8);
  const matchedAlerts = alerts.data
    .filter((alert) => udotTextMatches(source, `${alert.Message ?? ''} ${alert.Notes ?? ''} ${(alert.Regions ?? []).join(' ')}`))
    .slice(0, 8);
  const matchedMountainPasses = mountainPasses.data
    .filter((pass) => udotTextMatches(source, Object.values(pass).join(' ')))
    .slice(0, 8);

  await insertSourceSnapshot(env, source.park_code, 'UDOT Traffic API', source.url, 'live', {
    urls: [events.url, cameras.url, signs.url, alerts.url, mountainPasses.url],
    totals: {
      events: events.data.length,
      cameras: cameras.data.length,
      signs: signs.data.length,
      alerts: alerts.data.length,
      mountainPasses: mountainPasses.data.length,
    },
    matched: {
      events: matchedEvents.length,
      cameras: matchedCameras.length,
      signs: matchedSigns.length,
      alerts: matchedAlerts.length,
      mountainPasses: matchedMountainPasses.length,
    },
  });

  await insertTrafficObservation(env, source, {
    metric: 'udot_api_status',
    status: 'source_reachable',
    numericValue: matchedEvents.length + matchedSigns.length + matchedAlerts.length + matchedMountainPasses.length,
    unit: 'matched_records',
    confidence: 0.8,
    summary: `UDOT refreshed ${matchedEvents.length} events, ${matchedSigns.length} sign messages, ${matchedAlerts.length} alerts, ${matchedMountainPasses.length} mountain pass rows, and ${activeCameras.length} active cameras near mapped ${parkName} approaches.`,
    raw: { source: 'UDOT Traffic', totals: { events: events.data.length, cameras: cameras.data.length, signs: signs.data.length, alerts: alerts.data.length, mountainPasses: mountainPasses.data.length } },
  });

  await insertTrafficObservation(env, source, {
    metric: 'udot_camera_inventory',
    status: activeCameras.length > 0 ? 'available' : 'unavailable',
    numericValue: activeCameras.length,
    unit: 'active_cameras',
    confidence: activeCameras.length > 0 ? 0.58 : 0.22,
    summary: `${activeCameras.length} UDOT cameras are near mapped park approach roads and can support later queue/parking image checks.`,
    raw: {
      cameraCount: matchedCameras.length,
      activeCameraCount: activeCameras.length,
      sample: activeCameras.slice(0, 8).map((camera) => ({
        id: camera.Id ?? camera.ID,
        roadway: camera.Roadway,
        location: camera.Location,
        url: camera.Url ?? camera.ImageUrl ?? camera.VideoUrl,
      })),
      caveat: 'Camera inventory only. Computer-vision vehicle counts are not computed in this pass.',
    },
  });

  for (const event of matchedEvents) {
    await insertTrafficObservation(env, source, {
      metric: 'udot_event',
      status: udotEventStatus(event),
      numericValue: event.Id ?? event.ID ?? null,
      unit: 'structured_event',
      confidence: udotEventConfidence(event, source, park),
      summary: `${event.RoadwayName ?? event.Roadway ?? 'UDOT road'} ${event.DirectionOfTravel ?? ''}: ${event.Description ?? event.EventSubType ?? event.EventType ?? 'traffic event'}`.replace(/\s+/g, ' ').trim(),
      raw: {
        ...event,
        observedAt: az511UnixTimeToIso(event.LastUpdated ?? event.Reported ?? event.StartDate),
        source: 'UDOT Events API',
      },
    });
  }

  for (const sign of matchedSigns) {
    const message = udotMessageText(sign);
    await insertTrafficObservation(env, source, {
      metric: 'udot_message_sign',
      status: /closed|closure|detour/i.test(message) ? 'road_closed_signal' : /delay|slow|congestion|heavy traffic/i.test(message) ? 'congestion_signal' : 'restriction_signal',
      numericValue: null,
      unit: 'structured_message',
      confidence: 0.7,
      summary: `${sign.Name ?? sign.Roadway ?? 'UDOT sign'}: ${message}`,
      raw: { ...sign, observedAt: az511UnixTimeToIso(sign.LastUpdated), source: 'UDOT Message Signs API' },
    });
  }

  for (const alert of matchedAlerts) {
    const message = `${alert.Message ?? ''} ${alert.Notes ?? ''}`.trim();
    await insertTrafficObservation(env, source, {
      metric: 'udot_alert',
      status: isActionableUdotMessage(message) ? 'restriction_signal' : 'road_event_signal',
      numericValue: alert.Id ?? alert.ID ?? null,
      unit: 'structured_alert',
      confidence: alert.HighImportance ? 0.78 : 0.64,
      summary: message || 'UDOT alert',
      raw: { ...alert, observedAt: az511UnixTimeToIso(alert.LastUpdated ?? alert.StartTime), source: 'UDOT Alerts API' },
    });
  }

  return {
    matchedEvents: matchedEvents.length,
    matchedCameras: matchedCameras.length,
    activeCameras: activeCameras.length,
    matchedSigns: matchedSigns.length,
    matchedAlerts: matchedAlerts.length,
    matchedMountainPasses: matchedMountainPasses.length,
  };
}

const newEnglandCompassProfiles: Record<string, {
  maxMiles: number;
  counties: string[];
  cities: string[];
  roads: string[];
}> = {
  acad: {
    maxMiles: 65,
    counties: ['Hancock', 'Penobscot', 'Waldo', 'Knox'],
    cities: ['Bar Harbor', 'Ellsworth', 'Trenton', 'Mount Desert', 'Southwest Harbor', 'Bangor', 'Brewer', 'Bucksport', 'Belfast', 'Camden'],
    roads: ['ME-3', 'ME 3', 'RT 3', 'Route 3', 'ME-102', 'ME 102', 'ME-198', 'ME 198', 'US-1', 'US 1', 'US-1A', 'US 1A', 'I-395', 'I 395', 'I-95', 'I 95'],
  },
};

function newEnglandCompassProfileFor(source: TrafficSourceRow) {
  return newEnglandCompassProfiles[source.park_code] ?? newEnglandCompassProfiles.acad;
}

function decodeXmlText(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function xmlBlocks(xml: string, tagName: string): string[] {
  const blocks: string[] = [];
  const pattern = new RegExp(`<${tagName}\\b[\\s\\S]*?<\\/${tagName}>`, 'gi');
  for (const match of xml.matchAll(pattern)) {
    blocks.push(match[0]);
  }
  return blocks;
}

function xmlAttribute(block: string, attrName: string): string | undefined {
  const openTag = block.match(/^<[^>]+>/)?.[0] ?? '';
  const pattern = new RegExp(`\\b${attrName}=["']([^"']+)["']`, 'i');
  return decodeXmlText(openTag.match(pattern)?.[1] ?? '');
}

function xmlText(block: string, tagName: string): string | undefined {
  const pattern = new RegExp(`<${tagName}\\b[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const value = block.match(pattern)?.[1];
  if (value === undefined) return undefined;
  const decoded = decodeXmlText(value);
  return decoded || undefined;
}

function xmlNumber(block: string, tagName: string): number | undefined {
  const value = Number(xmlText(block, tagName));
  return Number.isFinite(value) ? value : undefined;
}

function newEnglandCoordinate(block: string, tagName: 'lat' | 'lon'): number | undefined {
  const value = xmlNumber(block, tagName);
  if (value === undefined || !Number.isFinite(value)) return undefined;
  return Math.abs(value) > 180 ? Number((value / 1_000_000).toFixed(6)) : value;
}

function newEnglandCompassTextMatches(source: TrafficSourceRow, text: string): boolean {
  const profile = newEnglandCompassProfileFor(source);
  const normalized = text.toLowerCase();
  const cityMatch = profile.cities.some((city) => normalized.includes(city.toLowerCase()));
  const strongRoadMatch = profile.roads
    .filter((road) => !/^i[- ]?95$/i.test(road))
    .some((road) => normalized.includes(road.toLowerCase()));
  const i95Mile = normalized.match(/\bi[- ]?95\b[^\d]{0,20}(?:mile\s*)?(\d{2,3})\b/);
  const i95MileNumber = i95Mile ? Number(i95Mile[1]) : null;
  const i95ApproachMatch =
    /\bi[- ]?95\b/.test(normalized) &&
    ((i95MileNumber !== null && i95MileNumber >= 175 && i95MileNumber <= 195) ||
      /\b(bangor|brewer|hermon|holden|veazie|orono|old town)\b/.test(normalized));
  const countyContextMatch =
    profile.counties.some((county) => normalized.includes(county.toLowerCase())) &&
    (cityMatch || strongRoadMatch || i95ApproachMatch);

  return cityMatch || strongRoadMatch || i95ApproachMatch || countyContextMatch;
}

function isNearNewEnglandPark(source: TrafficSourceRow, park: ParkRow | null, lat: number | undefined, lon: number | undefined): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  if (!park?.latitude || !park.longitude) return false;
  return distanceMiles(Number(park.latitude), Number(park.longitude), Number(lat), Number(lon)) <= newEnglandCompassProfileFor(source).maxMiles;
}

function parseNewEnglandIncident(block: string): NewEnglandCompassRecord {
  return {
    id: xmlAttribute(block, 'id'),
    desc: xmlText(block, 'desc'),
    severity: xmlText(block, 'severity'),
    eventType: xmlText(block, 'eventType'),
    status: xmlText(block, 'status'),
    roadway: xmlText(block, 'roadway'),
    direction: xmlText(block, 'direction'),
    city: xmlText(block, 'city'),
    county: xmlText(block, 'county'),
    latitude: newEnglandCoordinate(block, 'lat'),
    longitude: newEnglandCoordinate(block, 'lon'),
    timestamp: xmlText(block, 'updateTime') ?? xmlText(block, 'timestamp'),
  };
}

function parseNewEnglandLaneClosure(block: string): NewEnglandCompassRecord {
  return {
    ...parseNewEnglandIncident(block),
    affectedLanesDescription: xmlText(block, 'affectedLanesDescription'),
  };
}

function parseNewEnglandTrafficCondition(block: string): NewEnglandCompassRecord {
  const id = xmlAttribute(block, 'id');
  return {
    id,
    name: id,
    roadway: xmlText(block, 'roadway') ?? id,
    direction: xmlText(block, 'direction'),
    speed: xmlNumber(block, 'speed'),
    volume: xmlNumber(block, 'volume'),
    occupancy: xmlNumber(block, 'occupancy'),
    timestamp: xmlText(block, 'timestamp'),
  };
}

function parseNewEnglandCamera(block: string): NewEnglandCompassRecord {
  return {
    id: xmlAttribute(block, 'id'),
    name: xmlText(block, 'name'),
    status: xmlText(block, 'status'),
    roadway: xmlText(block, 'roadway'),
    direction: xmlText(block, 'direction'),
    latitude: newEnglandCoordinate(block, 'lat'),
    longitude: newEnglandCoordinate(block, 'lon'),
    timestamp: xmlText(block, 'updateTime') ?? xmlText(block, 'timestamp'),
  };
}

function newEnglandRecordMatches(source: TrafficSourceRow, park: ParkRow | null, record: NewEnglandCompassRecord): boolean {
  return (
    isNearNewEnglandPark(source, park, record.latitude, record.longitude) ||
    newEnglandCompassTextMatches(
      source,
      `${record.id ?? ''} ${record.name ?? ''} ${record.desc ?? ''} ${record.roadway ?? ''} ${record.city ?? ''} ${record.county ?? ''}`,
    )
  );
}

function newEnglandEventStatus(record: NewEnglandCompassRecord): string {
  const text = `${record.eventType ?? ''} ${record.desc ?? ''} ${record.status ?? ''} ${record.affectedLanesDescription ?? ''}`.toLowerCase();
  if (/all lanes closed|road closed|bridge (?:will be )?closed|closed to traffic|full closure/.test(text)) return 'road_closed_signal';
  if (/crash|collision|accident/.test(text)) return 'incident_signal';
  if (/construction|roadwork|maintenance|bridge|paving/.test(text)) return 'roadwork_signal';
  if (/lane closures?|one-lane|lane|restriction|blocked|detour|alternating/.test(text)) return 'restriction_signal';
  return 'road_event_signal';
}

function newEnglandConfidence(record: NewEnglandCompassRecord, source: TrafficSourceRow, park: ParkRow | null): number {
  let confidence = 0.66;
  if (isNearNewEnglandPark(source, park, record.latitude, record.longitude)) confidence += 0.14;
  if (newEnglandCompassTextMatches(source, `${record.roadway ?? ''} ${record.city ?? ''} ${record.county ?? ''}`)) confidence += 0.08;
  if (/closed|closure|crash|construction/i.test(`${record.eventType ?? ''} ${record.desc ?? ''}`)) confidence += 0.04;
  return Math.min(0.9, Number(confidence.toFixed(2)));
}

async function fetchNewEnglandCompass(dataType: string): Promise<{ url: string; text: string }> {
  const url = new URL('https://nec-por.ne-compass.com/NEC.XmlDataPortal/api/c2c');
  url.searchParams.set('dataTypes', dataType);
  url.searchParams.set('networks', 'Maine');
  const response = await fetch(url.toString(), {
    headers: {
      accept: 'application/xml,text/xml;q=0.9,*/*;q=0.8',
      'user-agent': 'national-parks-crowd-predictor (your-email@example.com)',
    },
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`New England Compass ${dataType} returned HTTP ${response.status}`);
  return { url: url.toString(), text };
}

async function refreshNewEnglandCompassSource(env: Env, source: TrafficSourceRow): Promise<Record<string, unknown>> {
  const park = await selectPark(env, source.park_code);
  await env.PARKS_DB.prepare(
    `
    DELETE FROM traffic_observations
    WHERE source_id = ?1
      AND metric LIKE 'necompass_%'
    `,
  )
    .bind(source.source_id)
    .run();

  const [incidentXml, laneClosureXml, trafficXml, cameraXml] = await Promise.all([
    fetchNewEnglandCompass('incidentData'),
    fetchNewEnglandCompass('laneClosureData'),
    fetchNewEnglandCompass('trafficCondData'),
    fetchNewEnglandCompass('cctvStatusData'),
  ]);

  const incidents = xmlBlocks(incidentXml.text, 'incident').map(parseNewEnglandIncident);
  const laneClosures = xmlBlocks(laneClosureXml.text, 'laneClosure').map(parseNewEnglandLaneClosure);
  const trafficConditions = xmlBlocks(trafficXml.text, 'trafficCond').map(parseNewEnglandTrafficCondition);
  const cameras = xmlBlocks(cameraXml.text, 'cctvStatus').map(parseNewEnglandCamera);

  const matchedIncidents = incidents.filter((record) => newEnglandRecordMatches(source, park, record)).slice(0, 12);
  const matchedLaneClosures = laneClosures.filter((record) => newEnglandRecordMatches(source, park, record)).slice(0, 12);
  const matchedTrafficConditions = trafficConditions
    .filter((record) => newEnglandRecordMatches(source, park, record))
    .filter((record) => Number.isFinite(record.speed))
    .slice(0, 12);
  const matchedCameras = cameras.filter((record) => newEnglandRecordMatches(source, park, record));
  const activeCameras = matchedCameras.filter((record) => /online|available|enabled/i.test(record.status ?? ''));

  await insertSourceSnapshot(env, source.park_code, 'New England Compass Maine API', source.url, 'live', {
    urls: [incidentXml.url, laneClosureXml.url, trafficXml.url, cameraXml.url],
    totals: {
      incidents: incidents.length,
      laneClosures: laneClosures.length,
      trafficConditions: trafficConditions.length,
      cameras: cameras.length,
    },
    matched: {
      incidents: matchedIncidents.length,
      laneClosures: matchedLaneClosures.length,
      trafficConditions: matchedTrafficConditions.length,
      cameras: matchedCameras.length,
    },
  });

  await insertTrafficObservation(env, source, {
    metric: 'necompass_api_status',
    status: 'source_reachable',
    numericValue: matchedIncidents.length + matchedLaneClosures.length + matchedTrafficConditions.length,
    unit: 'matched_records',
    confidence: 0.78,
    summary: `New England Compass refreshed ${matchedIncidents.length} incidents, ${matchedLaneClosures.length} lane closures, ${matchedTrafficConditions.length} speed rows, and ${activeCameras.length} active cameras near Acadia approaches.`,
    raw: {
      source: 'New England Compass / MaineDOT',
      totals: {
        incidents: incidents.length,
        laneClosures: laneClosures.length,
        trafficConditions: trafficConditions.length,
        cameras: cameras.length,
      },
    },
  });

  await insertTrafficObservation(env, source, {
    metric: 'necompass_camera_inventory',
    status: activeCameras.length > 0 ? 'available' : 'unavailable',
    numericValue: activeCameras.length,
    unit: 'active_cameras',
    confidence: activeCameras.length > 0 ? 0.58 : 0.22,
    summary: `${activeCameras.length} MaineDOT cameras are near mapped Acadia approach roads and can support later queue/parking image checks.`,
    raw: {
      cameraCount: matchedCameras.length,
      activeCameraCount: activeCameras.length,
      sample: activeCameras.slice(0, 8),
      caveat: 'Camera inventory only. Computer-vision vehicle counts are not computed in this pass.',
    },
  });

  for (const incident of matchedIncidents) {
    await insertTrafficObservation(env, source, {
      metric: 'necompass_incident',
      status: newEnglandEventStatus(incident),
      numericValue: null,
      unit: 'structured_incident',
      confidence: newEnglandConfidence(incident, source, park),
      summary: `${incident.roadway ?? incident.city ?? 'MaineDOT incident'}: ${incident.desc ?? incident.eventType ?? 'traffic incident'}`.replace(/\s+/g, ' ').trim(),
      raw: { ...incident, source: 'New England Compass incidentData' },
    });
  }

  for (const laneClosure of matchedLaneClosures) {
    await insertTrafficObservation(env, source, {
      metric: 'necompass_lane_closure',
      status: newEnglandEventStatus(laneClosure),
      numericValue: null,
      unit: 'structured_lane_closure',
      confidence: newEnglandConfidence(laneClosure, source, park),
      summary: `${laneClosure.roadway ?? laneClosure.city ?? 'MaineDOT lane closure'}: ${laneClosure.desc ?? laneClosure.affectedLanesDescription ?? 'lane closure'}`.replace(/\s+/g, ' ').trim(),
      raw: { ...laneClosure, source: 'New England Compass laneClosureData' },
    });
  }

  for (const condition of matchedTrafficConditions) {
    const speed = Number(condition.speed);
    await insertTrafficObservation(env, source, {
      metric: 'necompass_traffic_condition',
      status: speed < 45 ? 'slow_traffic_signal' : 'traffic_speed_signal',
      numericValue: speed,
      unit: 'mph',
      confidence: speed < 45 ? 0.62 : 0.5,
      summary: `${condition.roadway ?? condition.id ?? 'MaineDOT detector'} reports ${speed} mph${condition.direction ? ` ${condition.direction}` : ''}.`,
      raw: { ...condition, source: 'New England Compass trafficCondData' },
    });
  }

  return {
    matchedIncidents: matchedIncidents.length,
    matchedLaneClosures: matchedLaneClosures.length,
    matchedTrafficConditions: matchedTrafficConditions.length,
    matchedCameras: matchedCameras.length,
    activeCameras: activeCameras.length,
  };
}

function normalizePageText(htmlOrText: string): string {
  return htmlOrText
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function snippetForMatch(text: string, index: number): string {
  const start = Math.max(0, index - 160);
  const end = Math.min(text.length, index + 220);
  return text.slice(start, end).trim();
}

function firstMatch(text: string, patterns: RegExp[]): { phrase: string; index: number } | null {
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    if (match?.[0] !== undefined && match.index >= 0) {
      return { phrase: match[0], index: match.index };
    }
  }
  return null;
}

function extractRoadName(snippet: string): string | undefined {
  const roadMatch = snippet.match(/\b([A-Z][A-Za-z0-9.' -]{2,45}\s(?:Road|Rd\.?|Highway|Hwy\.?|Route|Entrance|Drive|Pass|Loop|Boulevard|Blvd\.?|Trailhead|Parking|Lot))\b/);
  return roadMatch?.[1]?.replace(/\s+/g, ' ').trim();
}

function extractLocationHint(snippet: string): string | undefined {
  const locationMatch = snippet.match(/\b(?:near|at|between|from|to|approaching)\s+([A-Z][A-Za-z0-9.' -]{2,50})/);
  return locationMatch?.[1]?.replace(/\s+/g, ' ').trim();
}

function confidenceForSource(source: TrafficSourceRow, base: number, snippet: string): number {
  let confidence = base;
  if (source.source_type === 'state_dot') confidence -= 0.12;
  if (source.source_type === 'webcam_estimate') confidence -= 0.18;
  if (source.source_type === 'official_park_page') confidence += 0.04;
  if (!new RegExp(source.park_code, 'i').test(snippet) && source.source_type === 'state_dot') confidence -= 0.08;
  if (snippet.length > 340) confidence -= 0.04;
  return Math.max(0.15, Math.min(0.92, Number(confidence.toFixed(2))));
}

function parseTrafficSignals(source: TrafficSourceRow, rawText: string): ParsedTrafficSignal[] {
  const text = normalizePageText(rawText);
  const rules: Array<{
    metric: string;
    status: string;
    confidence: number;
    label: string;
    patterns: RegExp[];
  }> = [
    {
      metric: 'parking_pressure',
      status: 'parking_full_signal',
      confidence: 0.74,
      label: 'parking pressure',
      patterns: [
        /\bparking (?:lots? )?(?:is |are |can be |may be )?(?:full|filled|unavailable)\b/i,
        /\b(?:lots?|parking areas?) (?:fill|fills|filled|are full|become full)\b/i,
        /\bno parking (?:is )?available\b/i,
        /\bparking is limited\b/i,
      ],
    },
    {
      metric: 'entry_delay',
      status: 'entry_delay_signal',
      confidence: 0.72,
      label: 'entry delays',
      patterns: [
        /\btemporary (?:entry|entrance) delays?\b/i,
        /\b(?:entry|entrance) (?:delays?|lines?|queues?|wait times?)\b/i,
        /\blong lines? (?:at|to enter|entering)\b/i,
        /\bvehicle entries may be temporarily delayed\b/i,
        /\bmetering\b/i,
      ],
    },
    {
      metric: 'road_closure',
      status: 'road_closed_signal',
      confidence: 0.8,
      label: 'road closures',
      patterns: [
        /\broad(?:s)? (?:is |are |remain )?closed\b/i,
        /\bclosed to (?:all )?(?:vehicles?|traffic)\b/i,
        /\btemporary road closures?\b/i,
        /\broad closures?\b/i,
        /\b(?:route|highway|entrance) (?:is |are )?closed\b/i,
      ],
    },
    {
      metric: 'access_restriction',
      status: 'restriction_signal',
      confidence: 0.68,
      label: 'access restrictions',
      patterns: [
        /\brestrictions? (?:are )?(?:in effect|apply)\b/i,
        /\bchain controls?\b/i,
        /\blimited access\b/i,
        /\bone lane\b/i,
        /\balternating traffic\b/i,
        /\bshuttle[- ]only\b/i,
        /\breservation required\b/i,
        /\bpermit required\b/i,
      ],
    },
    {
      metric: 'traffic_congestion',
      status: 'congestion_signal',
      confidence: 0.62,
      label: 'traffic congestion',
      patterns: [
        /\btraffic (?:delays?|congestion|is heavy|backs? up)\b/i,
        /\bheavy traffic\b/i,
        /\bexpect delays\b/i,
        /\bslow traffic\b/i,
        /\bhigh visitation\b/i,
        /\b(?:crowded|busy) (?:conditions|parking|roads?)\b/i,
      ],
    },
  ];

  const signals: ParsedTrafficSignal[] = [];
  for (const rule of rules) {
    const match = firstMatch(text, rule.patterns);
    if (!match) continue;
    const snippet = snippetForMatch(text, match.index);
    const roadName = extractRoadName(snippet);
    const locationHint = extractLocationHint(snippet);
    const where = roadName ? ` on ${roadName}` : locationHint ? ` near ${locationHint}` : '';
    signals.push({
      metric: rule.metric,
      status: rule.status,
      confidence: confidenceForSource(source, rule.confidence, snippet),
      summary: `${source.name} mentions ${rule.label}${where}: "${match.phrase}".`,
      matchedPhrase: match.phrase,
      snippet,
      roadName,
      locationHint,
    });
  }

  if (signals.length === 0 && source.source_type === 'official_park_page') {
    signals.push({
      metric: 'traffic_page_parse',
      status: 'no_explicit_signal_found',
      confidence: 0.35,
      summary: `${source.name} was reachable, but no explicit parking, entry-delay, road-closure, restriction, or congestion phrase was detected.`,
      matchedPhrase: '',
      snippet: text.slice(0, 300),
    });
  }

  return signals;
}

async function refreshFetchableTrafficSource(env: Env, source: TrafficSourceRow): Promise<Record<string, unknown>> {
  const targetUrl = source.api_url ?? source.url;
  const startedAt = Date.now();
  const response = await fetch(targetUrl, {
    headers: {
      accept: 'text/html,application/json;q=0.9,*/*;q=0.8',
      'user-agent': env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor (your-email@example.com)',
    },
  });
  const contentType = response.headers.get('content-type');
  const text = await response.text();
  const normalizedText = normalizePageText(text);
  const bodySample = normalizedText.slice(0, 700);
  const elapsedMs = Date.now() - startedAt;
  const reachable = response.ok;
  const parsedSignals = reachable ? parseTrafficSignals(source, text) : [];

  await insertTrafficObservation(env, source, {
    metric: source.signal_kind,
    status: reachable ? 'source_reachable' : 'source_error',
    numericValue: response.status,
    unit: 'http_status',
    confidence: reachable ? (source.reliability === 'high' ? 0.65 : 0.45) : 0.2,
    summary: reachable
      ? `${source.name} refreshed; ${parsedSignals.length} traffic signal${parsedSignals.length === 1 ? '' : 's'} parsed.`
      : `${source.name} returned HTTP ${response.status}.`,
    raw: {
      url: targetUrl,
      httpStatus: response.status,
      contentType,
      elapsedMs,
      bodySample,
      parsedSignalCount: parsedSignals.length,
      caveat: 'Signals are phrase-derived unless this source later provides a numeric API field.',
    },
  });

  for (const signal of parsedSignals) {
    await insertTrafficObservation(env, source, {
      metric: signal.metric,
      status: signal.status,
      numericValue: null,
      unit: 'phrase_match',
      confidence: signal.confidence,
      summary: signal.summary,
      raw: {
        url: targetUrl,
        matchedPhrase: signal.matchedPhrase,
        snippet: signal.snippet,
        roadName: signal.roadName ?? null,
        locationHint: signal.locationHint ?? null,
        parser: 'keyword_phrase_v1',
        caveat: 'This is a text-derived traffic signal, not an official numeric parking or entrance count.',
      },
    });
  }

  return {
    httpStatus: response.status,
    contentType,
    elapsedMs,
    parsedSignalCount: parsedSignals.length,
    signals: parsedSignals.map((signal) => ({ metric: signal.metric, status: signal.status })),
  };
}

async function refreshTraffic(env: Env, limit = parseLimit(env.TRAFFIC_REFRESH_LIMIT, 12)) {
  await cleanupOldObservations(env);
  const sources = await selectTrafficSources(env, limit);
  const results = [];

  for (const source of sources) {
    try {
      const detail =
        source.refresh_strategy === 'drive_nc_api'
          ? await refreshDriveNcSource(env, source)
          : source.refresh_strategy === 'udot_api'
          ? await refreshUdotSource(env, source)
          : source.refresh_strategy === 'az511_api'
          ? await refreshAz511Source(env, source)
          : source.refresh_strategy === 'new_england_compass_api'
          ? await refreshNewEnglandCompassSource(env, source)
          : source.refresh_strategy === 'webcam_cv_later'
          ? await refreshWebcamTrafficEstimate(env, source)
          : await refreshFetchableTrafficSource(env, source);
      results.push({
        sourceId: source.source_id,
        parkCode: source.park_code,
        sourceType: source.source_type,
        status: 'ok',
        detail,
      });
    } catch (error) {
      await insertTrafficObservation(env, source, {
        metric: source.signal_kind,
        status: 'refresh_failed',
        confidence: 0.1,
        summary: error instanceof Error ? error.message : String(error),
        raw: { error: error instanceof Error ? error.message : String(error), url: source.api_url ?? source.url },
      });
      results.push({
        sourceId: source.source_id,
        parkCode: source.park_code,
        sourceType: source.source_type,
        status: 'failed',
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return { mode: 'traffic' as const, attempted: sources.length, results };
}

async function runRefresh(env: Env, mode: RefreshMode, limitOverride?: number) {
  const startedAt = new Date().toISOString();
  const weather = mode === 'weather' || mode === 'all'
    ? await refreshWeather(env, limitOverride ?? parseLimit(env.WEATHER_REFRESH_LIMIT, 24))
    : null;
  const nps = mode === 'nps' || mode === 'all'
    ? await refreshNps(env, limitOverride ?? parseLimit(env.NPS_REFRESH_LIMIT, 8))
    : null;
  const ridb = mode === 'ridb' || mode === 'all'
    ? await refreshRidb(env, limitOverride ?? parseLimit(env.RIDB_REFRESH_LIMIT, 10))
    : null;
  const parking = mode === 'parking' || mode === 'all'
    ? await refreshParking(env, limitOverride ?? parseLimit(env.PARKING_REFRESH_LIMIT, 5))
    : null;
  const traffic = mode === 'traffic' || mode === 'all'
    ? await refreshTraffic(env, limitOverride ?? parseLimit(env.TRAFFIC_REFRESH_LIMIT, 12))
    : null;
  return {
    ok: true,
    startedAt,
    finishedAt: new Date().toISOString(),
    weather,
    nps,
    ridb,
    parking,
    traffic,
  };
}

export default {
  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    const hour = new Date(controller.scheduledTime).getUTCHours();
    const mode: RefreshMode = hour % 12 === 0 ? 'all' : hour % 6 === 3 ? 'ridb' : hour % 4 === 1 ? 'parking' : hour % 2 === 0 ? 'traffic' : 'weather';
    ctx.waitUntil(runRefresh(env, mode));
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/health') {
      return jsonResponse({ ok: true, service: 'national-parks-refresh' });
    }

    if (url.pathname !== '/refresh') {
      return jsonResponse({ ok: false, error: 'Not found' }, { status: 404 });
    }

    if (env.PARKS_REFRESH_SECRET) {
      const provided = request.headers.get('x-refresh-secret') ?? url.searchParams.get('secret');
      if (provided !== env.PARKS_REFRESH_SECRET) {
        return jsonResponse({ ok: false, error: 'Unauthorized' }, { status: 401 });
      }
    }

    const modeParam = url.searchParams.get('mode');
    const mode: RefreshMode =
      modeParam === 'nps' || modeParam === 'ridb' || modeParam === 'traffic' || modeParam === 'parking' || modeParam === 'all' ? modeParam : 'weather';
    const limitParam = url.searchParams.get('limit');
    const limitOverride = limitParam ? parseLimit(limitParam, 24) : undefined;
    return jsonResponse(await runRefresh(env, mode, limitOverride));
  },
} satisfies ExportedHandler<Env>;
