import { NextResponse } from 'next/server';
import {
  buildParksPayload,
  estimateTripIntel,
  fallbackParks,
  type AlertSeverity,
  type CampgroundStatus,
  type NationalParkTrip,
  type ParkAlert,
  type ParkCampground,
  type ParkParkingLot,
  type ParkSourceFreshness,
  type ParkTrafficSignal,
  type ParkTripSource,
  type ParkWeather,
} from '@/lib/nationalParksTrip';
import { getParksDB } from '@/lib/db';
import { seededNationalParks } from '@/lib/seededNationalParks';
import { nationalParksVerifiedSnapshot } from '@/data/nationalParksVerifiedSnapshot';

export const dynamic = 'force-dynamic';

type NpsListResponse<T> = {
  data?: T[];
};

type NpsAlert = {
  title?: string;
  category?: string;
  description?: string;
  lastIndexedDate?: string;
};

type NpsWebcam = {
  status?: string;
};

type NpsCampground = {
  name?: string;
  campsites?: {
    totalSites?: string;
  };
};

type RidbSingleResponse<T> = T;

type RidbListResponse<T> = {
  METADATA?: {
    RESULTS?: {
      CURRENT_COUNT?: number;
      TOTAL_COUNT?: number;
    };
  };
  RECDATA?: T[];
};

type RidbFacility = {
  FacilityID?: string;
  FacilityName?: string;
  FacilityTypeDescription?: string;
  LastUpdatedDate?: string;
};

type RecreationAvailabilityResponse = {
  campsites?: Record<
    string,
    {
      availabilities?: Record<string, string>;
    }
  >;
};

type NwsPointsResponse = {
  properties?: {
    forecast?: string;
  };
};

type NwsForecastPeriod = {
  name?: string;
  temperature?: number;
  probabilityOfPrecipitation?: {
    value?: number | null;
  };
  windSpeed?: string;
  shortForecast?: string;
};

type NwsForecastResponse = {
  properties?: {
    periods?: NwsForecastPeriod[];
  };
};

const npsSourceUrl = 'https://www.nps.gov/subjects/developer/get-started.htm';
const recreationSourceUrl = 'https://www.recreation.gov/use-our-data';
const weatherSourceUrl = 'https://www.weather.gov/documentation/services-web-api';
const visitationSourceUrl = 'https://irma.nps.gov/Stats/';
const trafficSourceUrl = 'https://www.nps.gov/';

type ParkRow = {
  park_code: string;
  nps_full_name: string;
  state_codes: string | null;
  latitude: number | null;
  longitude: number | null;
  nps_url: string | null;
};

type WeatherRow = {
  park_code: string;
  period_name: string;
  short_forecast: string | null;
  temperature: number | null;
  wind_speed: string | null;
  precipitation_probability: number | null;
  fetched_at: string;
};

type AlertRow = {
  park_code: string;
  title: string;
  category: string | null;
  effective_date: string | null;
  payload_json: string | null;
};

type CampgroundRow = {
  park_code: string;
  facility_id: string;
  name: string;
  total_sites: number | null;
  reservable: number | null;
};

type ParkingLotRow = {
  park_code: string;
  lot_id: string;
  name: string;
  total_spaces: number | null;
  ada_spaces: number | null;
  oversized_spaces: number | null;
  live_status_active: number | null;
  live_status_occupancy: string | null;
  live_status_wait_minutes: number | null;
  live_status_description: string | null;
};

type RoadRow = {
  park_code: string;
  title: string;
  status: string | null;
  severity: string | null;
  fetched_at: string;
};

type TrafficSignalRow = {
  park_code: string;
  metric: string;
  status: string;
  confidence: number;
  summary: string | null;
  observed_at: string;
  source_name: string | null;
};

type ParkingSignalRow = {
  park_code: string;
  metric: string;
  status: string;
  confidence: number;
  summary: string | null;
  observed_at: string;
  source_name: string | null;
};

type SourceSnapshotRow = {
  park_code: string;
  source: string;
  status: string;
  source_url: string | null;
  fetched_at: string;
  payload_json: string | null;
};

type VisitorMonthRow = {
  park_code: string;
  year: number;
  month: number;
  recreation_visits: number | null;
};

type AvailabilityRow = {
  facility_id: string;
  stay_date: string;
  available_sites: number | null;
  total_sites: number | null;
};

function asSeverity(alert: NpsAlert): AlertSeverity {
  const haystack = `${alert.title ?? ''} ${alert.category ?? ''} ${alert.description ?? ''}`.toLowerCase();
  if (/(closed|closure|do not enter|suspended|evacuation)/.test(haystack)) return 'closure';
  if (/(warning|danger|limited|expect delays|congestion|watch)/.test(haystack)) return 'watch';
  return 'info';
}

function parseWindMph(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const matches = value.match(/\d+/g);
  if (!matches?.length) return fallback;
  return Math.max(...matches.map(Number).filter((item) => Number.isFinite(item)));
}

function liveSource(name: string, detail: string, url: string): ParkTripSource {
  return { name, detail, url, status: 'live' };
}

function fallbackSource(name: string, detail: string, url: string): ParkTripSource {
  return { name, detail, url, status: 'fallback' };
}

function sqlIn(values: string[]): string {
  return values.map(() => '?').join(',');
}

function parsePayloadJson(value: string | null): Record<string, unknown> {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return parsed && typeof parsed === 'object' ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

function freshnessDetail(row: SourceSnapshotRow | undefined): string {
  if (!row) return 'No Cloudflare snapshot has landed yet.';
  const fetchedAt = new Date(row.fetched_at);
  if (Number.isNaN(fetchedAt.getTime())) return `Latest status: ${row.status}.`;
  const hours = Math.max(0, Math.round((Date.now() - fetchedAt.getTime()) / 3600000));
  return `${row.status === 'live' ? 'Live snapshot' : 'Last attempt'} ${hours}h ago.`;
}

function sourceStatusFromSnapshots(
  snapshots: SourceSnapshotRow[],
  match: (source: string) => boolean,
  liveName: string,
  liveDetail: string,
  fallbackDetail: string,
  url: string,
): ParkTripSource {
  const row = snapshots.find((snapshot) => match(snapshot.source));
  if (row?.status === 'live') return liveSource(liveName, `${liveDetail} ${freshnessDetail(row)}`, row.source_url ?? url);
  return fallbackSource(liveName, fallbackDetail, row?.source_url ?? url);
}

function toSourceFreshness(rows: SourceSnapshotRow[]): ParkSourceFreshness[] {
  return rows.slice(0, 8).map((row) => ({
    source: row.source,
    status: row.status === 'live' ? 'live' : 'failed',
    fetchedAt: row.fetched_at,
    detail: freshnessDetail(row),
    url: row.source_url ?? undefined,
  }));
}

function weatherFromRows(rows: WeatherRow[], fallback: ParkWeather): ParkWeather {
  const first = rows[0];
  const low = rows.find((row) => /night|tonight/i.test(row.period_name)) ?? rows[1];
  return {
    label: first?.short_forecast ?? fallback.label,
    highF: Math.round(first?.temperature ?? fallback.highF),
    lowF: Math.round(low?.temperature ?? fallback.lowF),
    precipChance: Math.round(first?.precipitation_probability ?? fallback.precipChance),
    windMph: parseWindMph(first?.wind_speed ?? undefined, fallback.windMph),
  };
}

function alertSeverity(row: AlertRow): AlertSeverity {
  const payload = parsePayloadJson(row.payload_json);
  const derived = payload.derivedSeverity;
  if (derived === 'closure' || derived === 'watch' || derived === 'info') return derived;
  return asSeverity({
    title: row.title,
    category: row.category ?? undefined,
    description: typeof payload.description === 'string' ? payload.description : undefined,
  });
}

function campgroundStatus(openSites: number, totalSites: number): CampgroundStatus {
  if (totalSites <= 0) return 'seasonal';
  if (openSites === 0) return 'sold-out';
  if (openSites / totalSites < 0.12) return 'scarce';
  return 'available';
}

function visitorMonthlyIndex(rows: VisitorMonthRow[], fallback: number[]): { annual: number; monthly: number[]; hasLiveStats: boolean } {
  if (rows.length < 6) return { annual: 0, monthly: fallback, hasLiveStats: false };
  const byMonth = new Map(rows.map((row) => [row.month, row.recreation_visits ?? 0]));
  const visits = Array.from({ length: 12 }, (_, index) => byMonth.get(index + 1) ?? 0);
  const max = Math.max(...visits, 1);
  return {
    annual: visits.reduce((sum, value) => sum + value, 0),
    monthly: visits.map((value) => Number((value / max).toFixed(2))),
    hasLiveStats: true,
  };
}

function genericEntrances(park: ParkRow) {
  return [
    {
      name: 'Main entrance',
      strategy: `Use the official ${park.nps_full_name} conditions page before committing to the approach.`,
      bestBefore: '8:00 AM',
    },
  ];
}

function cleanParkName(name: string): string {
  return name
    .replace(/ National Park(?: & Preserve)?$/i, '')
    .replace(/ National Parks$/i, '')
    .trim();
}

function fallbackForPark(row: ParkRow): NationalParkTrip {
  const representative = fallbackParks[Math.abs(row.park_code.split('').reduce((sum, char) => sum + char.charCodeAt(0), 0)) % fallbackParks.length];
  return {
    code: row.park_code,
    name: cleanParkName(row.nps_full_name),
    state: row.state_codes ?? 'US',
    region: row.state_codes ? `${row.state_codes} national park` : 'National park',
    lat: row.latitude ?? representative.lat,
    lon: row.longitude ?? representative.lon,
    imageUrl: representative.imageUrl,
    imageCredit: `${representative.imageCredit} / representative image until NPS media ingest is added`,
    historicAnnualVisits: 500000,
    monthlyCrowdIndex: [0.18, 0.2, 0.28, 0.42, 0.58, 0.78, 1, 0.92, 0.68, 0.46, 0.28, 0.2],
    primaryActivity: 'Park conditions, roads, weather, camping, and crowd timing',
    entrances: genericEntrances(row),
    roads: [
      {
        name: 'Primary access roads',
        status: 'open',
        note: 'Specific entrance and road names still need park-level enrichment.',
      },
    ],
    alerts: [],
    campgrounds: [],
    weather: { label: 'Forecast loading', highF: 70, lowF: 45, precipChance: 20, windMph: 10 },
    webcamsOnline: 0,
    sourceStatuses: [],
  };
}

function seededFallbackParks(): NationalParkTrip[] {
  const fallbackByCode = new Map(fallbackParks.map((park) => [park.code, park]));
  return seededNationalParks.map((park) => {
    const fallback = fallbackByCode.get(park.code);
    if (fallback) return fallback;
    return fallbackForPark({
      park_code: park.code,
      nps_full_name: park.name,
      state_codes: park.states,
      latitude: park.lat,
      longitude: park.lon,
      nps_url: park.url,
    });
  });
}

function webcamCountFromSnapshots(rows: SourceSnapshotRow[], fallback: number): number {
  const row = rows.find((source) => source.source === 'NPS webcams');
  const payload = parsePayloadJson(row?.status === 'live' ? row.payload_json ?? null : null);
  const count = typeof payload.count === 'number' ? payload.count : null;
  return count ?? fallback;
}

async function buildD1Payload(): Promise<Response | null> {
  const db = getParksDB();
  const parksResult = await db.prepare(
    `SELECT park_code, nps_full_name, state_codes, latitude, longitude, nps_url
     FROM parks
     ORDER BY nps_full_name ASC`
  ).all<ParkRow>();
  const parkRowsList = parksResult.results ?? [];
  if (parkRowsList.length === 0) return null;

  const parkCodes = parkRowsList.map((park) => park.park_code);
  const placeholders = sqlIn(parkCodes);
  const [weatherResult, alertsResult, campgroundResult, parkingResult, parkingSignalResult, roadResult, trafficResult, sourceResult, visitorResult, availabilityResult] =
    await Promise.all([
      db.prepare(
        `SELECT * FROM (
          SELECT weather_forecasts.*, ROW_NUMBER() OVER (
            PARTITION BY park_code ORDER BY fetched_at DESC, forecast_date ASC, period_name ASC
          ) AS rn
          FROM weather_forecasts
          WHERE park_code IN (${placeholders})
        ) WHERE rn <= 3`
      ).bind(...parkCodes).all<WeatherRow>(),
      db.prepare(
        `SELECT * FROM (
          SELECT alerts.*, ROW_NUMBER() OVER (
            PARTITION BY park_code ORDER BY last_indexed_at DESC
          ) AS rn
          FROM alerts
          WHERE park_code IN (${placeholders})
        ) WHERE rn <= 5`
      ).bind(...parkCodes).all<AlertRow>(),
      db.prepare(
        `SELECT park_code, facility_id, name, total_sites, reservable
         FROM campgrounds
         WHERE park_code IN (${placeholders})
         ORDER BY reservable DESC, total_sites DESC`
      ).bind(...parkCodes).all<CampgroundRow>(),
      db.prepare(
        `SELECT park_code, lot_id, name, total_spaces, ada_spaces, oversized_spaces, live_status_active, live_status_occupancy, live_status_wait_minutes, live_status_description
         FROM parking_lots
         WHERE park_code IN (${placeholders})
         ORDER BY COALESCE(total_spaces, 0) DESC, name ASC`
      ).bind(...parkCodes).all<ParkingLotRow>(),
      db.prepare(
        `SELECT * FROM (
          SELECT
            park_code,
            metric,
            status,
            confidence,
            summary,
            observed_at,
            source AS source_name,
            ROW_NUMBER() OVER (
              PARTITION BY park_code, metric, status, COALESCE(summary, '')
              ORDER BY observed_at DESC
            ) AS rn
          FROM parking_observations
          WHERE park_code IN (${placeholders})
            AND observed_at >= datetime('now', '-7 days')
            AND status IN (
              'parking_available_signal',
              'parking_full_signal',
              'parking_limited_signal',
              'reservation_required_signal',
              'live_status_widget_present',
              'busy_times_widget_present',
              'entry_delay_signal',
              'congestion_signal'
            )
        ) WHERE rn = 1
        ORDER BY confidence DESC, observed_at DESC`
      ).bind(...parkCodes).all<ParkingSignalRow>(),
      db.prepare(
        `SELECT * FROM (
          SELECT road_conditions.*, ROW_NUMBER() OVER (
            PARTITION BY park_code ORDER BY fetched_at DESC
          ) AS rn
          FROM road_conditions
          WHERE park_code IN (${placeholders})
        ) WHERE rn <= 4`
      ).bind(...parkCodes).all<RoadRow>(),
      db.prepare(
        `SELECT * FROM (
          SELECT
            traffic_observations.park_code,
            traffic_observations.metric,
            traffic_observations.status,
            traffic_observations.confidence,
            traffic_observations.summary,
            traffic_observations.observed_at,
            traffic_sources.name AS source_name,
            ROW_NUMBER() OVER (
              PARTITION BY traffic_observations.park_code, traffic_observations.metric, traffic_observations.status
              ORDER BY traffic_observations.observed_at DESC
            ) AS rn
          FROM traffic_observations
          LEFT JOIN traffic_sources ON traffic_sources.source_id = traffic_observations.source_id
          WHERE traffic_observations.park_code IN (${placeholders})
            AND traffic_observations.observed_at >= datetime('now', '-7 days')
            AND traffic_observations.status IN (
              'road_closed_signal',
              'parking_full_signal',
              'entry_delay_signal',
              'congestion_signal',
              'restriction_signal',
              'reservation_required_signal'
            )
        ) WHERE rn = 1`
      ).bind(...parkCodes).all<TrafficSignalRow>(),
      db.prepare(
        `SELECT * FROM (
          SELECT source_snapshots.*, ROW_NUMBER() OVER (
            PARTITION BY park_code, source ORDER BY fetched_at DESC
          ) AS rn
          FROM source_snapshots
          WHERE park_code IN (${placeholders})
        ) WHERE rn = 1
        ORDER BY fetched_at DESC`
      ).bind(...parkCodes).all<SourceSnapshotRow>(),
      db.prepare(
        `SELECT visitor_stats_monthly.*
         FROM visitor_stats_monthly
         JOIN (
           SELECT park_code, MAX(year) AS year
           FROM visitor_stats_monthly
           WHERE park_code IN (${placeholders})
           GROUP BY park_code
         ) latest
           ON latest.park_code = visitor_stats_monthly.park_code
          AND latest.year = visitor_stats_monthly.year`
      ).bind(...parkCodes).all<VisitorMonthRow>(),
      db.prepare(
        `SELECT facility_id, stay_date, available_sites, total_sites
         FROM campground_availability
         WHERE stay_date >= date('now')`
      ).all<AvailabilityRow>(),
    ]);

  const groupByPark = <T extends { park_code: string }>(rows: T[] | undefined) => {
    const map = new Map<string, T[]>();
    for (const row of rows ?? []) map.set(row.park_code, [...(map.get(row.park_code) ?? []), row]);
    return map;
  };

  const weatherByPark = groupByPark(weatherResult.results);
  const alertsByPark = groupByPark(alertsResult.results);
  const campgroundsByPark = groupByPark(campgroundResult.results);
  const parkingByPark = groupByPark(parkingResult.results);
  const parkingSignalsByPark = groupByPark(parkingSignalResult.results);
  const roadsByPark = groupByPark(roadResult.results);
  const trafficByPark = groupByPark(trafficResult.results);
  const sourcesByPark = groupByPark(sourceResult.results);
  const visitorsByPark = groupByPark(visitorResult.results);
  const fallbackByCode = new Map(fallbackParks.map((park) => [park.code, park]));

  // Best upcoming-night availability per campground facility, from live Recreation.gov data.
  const availabilityByFacility = new Map<string, { bestOpen: number; total: number; nights: number }>();
  for (const row of availabilityResult.results ?? []) {
    const current = availabilityByFacility.get(row.facility_id) ?? { bestOpen: 0, total: 0, nights: 0 };
    current.bestOpen = Math.max(current.bestOpen, row.available_sites ?? 0);
    current.total = Math.max(current.total, row.total_sites ?? 0);
    current.nights += 1;
    availabilityByFacility.set(row.facility_id, current);
  }

  const parks = parkRowsList.map((row): NationalParkTrip => {
    const fallback = fallbackByCode.get(row.park_code) ?? fallbackForPark(row);
    const sourceRows = sourcesByPark.get(row.park_code) ?? [];
    const visitorStats = visitorMonthlyIndex(visitorsByPark.get(row.park_code) ?? [], fallback.monthlyCrowdIndex);
    // Prefer reservable campgrounds with live availability, then the largest.
    const sortedCampgrounds = [...(campgroundsByPark.get(row.park_code) ?? [])].sort((a, b) => {
      const aLive = availabilityByFacility.has(a.facility_id) ? 1 : 0;
      const bLive = availabilityByFacility.has(b.facility_id) ? 1 : 0;
      if (aLive !== bLive) return bLive - aLive;
      if ((a.reservable ?? 0) !== (b.reservable ?? 0)) return (b.reservable ?? 0) - (a.reservable ?? 0);
      return (b.total_sites ?? 0) - (a.total_sites ?? 0);
    });
    // Dedupe the same physical campground (NPS metadata + RIDB facility), keeping
    // the higher-ranked entry (live/reservable wins because of the sort above).
    const seenCampgroundNames = new Set<string>();
    const dbCampgrounds = sortedCampgrounds
      .filter((campground) => {
        const key = campground.name.toLowerCase().replace(/\bcampground\b/g, '').replace(/[^a-z0-9]/g, '').trim();
        if (!key || seenCampgroundNames.has(key)) return false;
        seenCampgroundNames.add(key);
        return true;
      })
      .slice(0, 4);
    const campgrounds = dbCampgrounds.length
      ? dbCampgrounds.map((campground) => {
          const live = availabilityByFacility.get(campground.facility_id);
          const totalSites = live?.total || campground.total_sites || 0;
          const openSites = live
            ? live.bestOpen
            : totalSites > 0
              ? Math.max(0, Math.round(totalSites * 0.08))
              : 0;
          const availabilityDetail = live
            ? `Live Recreation.gov: best upcoming night has ${live.bestOpen} of ${totalSites} sites open (${live.nights} nights checked).`
            : campground.reservable
              ? 'Reservable on Recreation.gov; live availability refreshes per RIDB sync.'
              : 'NPS campground metadata.';
          return {
            name: campground.name,
            ridbFacilityId: /^\d+$/.test(campground.facility_id) ? campground.facility_id : undefined,
            openSites,
            totalSites,
            status: campgroundStatus(openSites, totalSites),
            availabilityDetail,
          };
        })
      : fallback.campgrounds;
    const parkingLots: ParkParkingLot[] = (parkingByPark.get(row.park_code) ?? []).slice(0, 6).map((lot) => ({
      name: lot.name,
      totalSpaces: lot.total_spaces ?? 0,
      adaSpaces: lot.ada_spaces ?? undefined,
      oversizedSpaces: lot.oversized_spaces ?? undefined,
      liveOccupancy: lot.live_status_occupancy || undefined,
      waitMinutes: lot.live_status_wait_minutes ?? undefined,
      statusDescription: lot.live_status_description || undefined,
      hasLiveStatus: Boolean(lot.live_status_active || lot.live_status_occupancy || lot.live_status_wait_minutes !== null || lot.live_status_description),
    }));
    const parkingSignals: ParkTrafficSignal[] = (parkingSignalsByPark.get(row.park_code) ?? []).slice(0, 8).map((signal) => ({
      metric: signal.metric,
      status: signal.status,
      confidence: signal.confidence,
      summary: signal.summary ?? `${signal.metric}: ${signal.status}`,
      observedAt: signal.observed_at,
      sourceName: signal.source_name ?? undefined,
    }));
    const trafficSignals: ParkTrafficSignal[] = (trafficByPark.get(row.park_code) ?? []).map((signal) => ({
      metric: signal.metric,
      status: signal.status,
      confidence: signal.confidence,
      summary: signal.summary ?? `${signal.metric}: ${signal.status}`,
      observedAt: signal.observed_at,
      sourceName: signal.source_name ?? undefined,
    }));
    const dataGaps = [
      !visitorStats.hasLiveStats ? 'historic visitor stats not ingested for this park yet' : null,
      trafficSignals.length === 0 ? 'no parsed traffic text signal in the latest D1 snapshot' : null,
      parkingLots.length === 0 ? 'official NPS parking lot inventory not indexed for this park yet' : null,
      parkingSignals.length === 0 ? 'no live parking/proxy observation has been indexed for this park yet' : null,
      parkingLots.some((lot) => lot.hasLiveStatus)
        ? null
        : 'parking inventory is indexed, but live occupancy is not populated for this park',
      'true gate counts are not public for this park',
      !fallbackByCode.has(row.park_code) ? 'entrance-specific strategy is generic until park enrichment is added' : null,
    ].filter(Boolean) as string[];
    const alertRows = alertsByPark.get(row.park_code) ?? [];
    const roadRows = roadsByPark.get(row.park_code) ?? [];

    return {
      ...fallback,
      name: cleanParkName(row.nps_full_name) || fallback.name,
      state: row.state_codes ?? fallback.state,
      lat: row.latitude ?? fallback.lat,
      lon: row.longitude ?? fallback.lon,
      historicAnnualVisits: visitorStats.annual || fallback.historicAnnualVisits,
      monthlyCrowdIndex: visitorStats.monthly,
      entrances: fallback.entrances.length ? fallback.entrances : genericEntrances(row),
      roads: [
        ...fallback.roads,
        ...roadRows.slice(0, 2).map((road) => ({
          name: road.title,
          status: road.status === 'closed' ? 'closed' as const : road.status === 'limited' ? 'limited' as const : 'open' as const,
          note: `${road.severity ?? 'info'} from live traffic/access feed.`,
        })),
      ],
      alerts: alertRows.length
        ? alertRows.map((alert) => ({
            title: alert.title,
            category: alert.category ?? 'Park alert',
            severity: alertSeverity(alert),
            updatedAt: alert.effective_date ?? 'D1 live snapshot',
          }))
        : fallback.alerts,
      campgrounds,
      parkingLots,
      parkingSignals,
      weather: weatherFromRows(weatherByPark.get(row.park_code) ?? [], fallback.weather),
      webcamsOnline: webcamCountFromSnapshots(sourceRows, fallback.webcamsOnline),
      sourceStatuses: [
        sourceStatusFromSnapshots(sourceRows, (source) => source === 'NPS alerts' || source === 'NPS webcams' || source === 'NPS campgrounds', 'NPS alerts and webcams', 'Cloudflare D1 has NPS snapshots.', 'Waiting for NPS refresh snapshot.', npsSourceUrl),
        sourceStatusFromSnapshots(sourceRows, (source) => source === 'NPS parking lots', 'NPS parking lots', parkingLots.length ? `${parkingLots.length} official parking lots indexed.` : 'NPS parking snapshot is live but empty for this park.', 'Waiting for NPS parking lot refresh.', npsSourceUrl),
        parkingSignals.length
          ? liveSource('Parking signals', `${parkingSignals.length} live parking/proxy signal(s) indexed.`, trafficSourceUrl)
          : fallbackSource('Parking signals', 'Waiting for UDOT/NPS page/Recreation.gov parking refresh.', trafficSourceUrl),
        visitorStats.hasLiveStats
          ? liveSource('Historic visitation', `Latest NPS visitor stats year: ${visitorsByPark.get(row.park_code)?.[0]?.year}.`, visitationSourceUrl)
          : fallbackSource('Historic visitation', 'Monthly pressure curve still uses seeded fallback until all visitor stats are ingested.', visitationSourceUrl),
        sourceStatusFromSnapshots(sourceRows, (source) => source.includes('RIDB') || source.includes('Recreation'), 'Recreation.gov camping', 'Camping data is backed by D1/RIDB snapshots.', 'RIDB expansion is still in progress for this park.', recreationSourceUrl),
        sourceStatusFromSnapshots(sourceRows, (source) => source.startsWith('NOAA/NWS forecast'), 'Weather', 'NOAA/NWS forecast is cached in Cloudflare D1.', 'Waiting for weather refresh snapshot.', weatherSourceUrl),
        trafficSignals.length
          ? liveSource('Traffic signals', `${trafficSignals.length} parsed traffic signal(s) from official/DOT pages.`, trafficSourceUrl)
          : fallbackSource('Traffic signals', 'No parsed traffic phrase in the latest snapshot.', trafficSourceUrl),
      ],
      trafficSignals,
      sourceFreshness: toSourceFreshness(sourceRows),
      dataGaps,
    };
  });

  return NextResponse.json({
    ...buildParksPayload(parks),
    mode: 'd1-first',
    summary: parks.map((park) => ({
      parkCode: park.code,
      intel: estimateTripIntel(park),
    })),
  });
}

function nextMonthStartDate(): string {
  const date = new Date();
  date.setUTCMonth(date.getUTCMonth() + 1, 1);
  date.setUTCHours(0, 0, 0, 0);
  return date.toISOString();
}

async function fetchNpsList<T>(path: string, parkCodes: string[], apiKey: string): Promise<Map<string, T[]>> {
  const params = new URLSearchParams({
    parkCode: parkCodes.join(','),
    limit: '200',
  });
  const response = await fetch(`https://developer.nps.gov/api/v1/${path}?${params.toString()}`, {
    headers: { 'X-Api-Key': apiKey },
    next: { revalidate: 900 },
  });

  if (!response.ok) {
    throw new Error(`NPS ${path} returned ${response.status}`);
  }

  const payload = (await response.json()) as NpsListResponse<T & { parkCode?: string }>;
  const byPark = new Map<string, T[]>();
  for (const item of payload.data ?? []) {
    const parkCode = item.parkCode;
    if (!parkCode) continue;
    byPark.set(parkCode, [...(byPark.get(parkCode) ?? []), item]);
  }
  return byPark;
}

async function fetchWeather(park: NationalParkTrip): Promise<ParkWeather> {
  const headers = {
    'User-Agent': process.env.NWS_USER_AGENT ?? 'national-parks-crowd-predictor',
    Accept: 'application/geo+json, application/json',
  };
  const pointsResponse = await fetch(`https://api.weather.gov/points/${park.lat.toFixed(4)},${park.lon.toFixed(4)}`, {
    headers,
    next: { revalidate: 1800 },
  });

  if (!pointsResponse.ok) {
    throw new Error(`NWS points returned ${pointsResponse.status}`);
  }

  const points = (await pointsResponse.json()) as NwsPointsResponse;
  if (!points.properties?.forecast) {
    throw new Error('NWS forecast URL missing');
  }

  const forecastResponse = await fetch(points.properties.forecast, {
    headers,
    next: { revalidate: 1800 },
  });

  if (!forecastResponse.ok) {
    throw new Error(`NWS forecast returned ${forecastResponse.status}`);
  }

  const forecast = (await forecastResponse.json()) as NwsForecastResponse;
  const periods = forecast.properties?.periods ?? [];
  const daytime = periods.find((period) => period.name?.toLowerCase().includes('today')) ?? periods[0];
  const tonight = periods.find((period) => period.name?.toLowerCase().includes('tonight')) ?? periods[1];

  return {
    label: daytime?.shortForecast ?? park.weather.label,
    highF: Math.round(daytime?.temperature ?? park.weather.highF),
    lowF: Math.round(tonight?.temperature ?? park.weather.lowF),
    precipChance: Math.round(daytime?.probabilityOfPrecipitation?.value ?? park.weather.precipChance),
    windMph: parseWindMph(daytime?.windSpeed, park.weather.windMph),
  };
}

async function fetchRidbJson<T>(path: string, apiKey: string): Promise<T> {
  const response = await fetch(`https://ridb.recreation.gov/api/v1${path}`, {
    headers: { apikey: apiKey },
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`RIDB ${path} returned ${response.status}`);
  }

  return (await response.json()) as T;
}

async function fetchRecreationAvailability(facilityId: string): Promise<RecreationAvailabilityResponse> {
  const params = new URLSearchParams({ start_date: nextMonthStartDate() });
  const response = await fetch(
    `https://www.recreation.gov/api/camps/availability/campground/${facilityId}/month?${params.toString()}`,
    {
      headers: { 'User-Agent': 'national-parks-crowd-predictor' },
      next: { revalidate: 1800 },
    },
  );

  if (!response.ok) {
    throw new Error(`Recreation.gov availability ${facilityId} returned ${response.status}`);
  }

  return (await response.json()) as RecreationAvailabilityResponse;
}

function mapNpsAlerts(alerts: NpsAlert[], fallbackAlerts: ParkAlert[]): ParkAlert[] {
  if (alerts.length === 0) return fallbackAlerts;
  return alerts.slice(0, 5).map((alert) => ({
    title: alert.title ?? 'NPS park alert',
    category: alert.category ?? 'Park alert',
    severity: asSeverity(alert),
    updatedAt: alert.lastIndexedDate ?? 'NPS live feed',
  }));
}

function mapNpsCampgrounds(campgrounds: NpsCampground[], fallbackCampgrounds: ParkCampground[]): ParkCampground[] {
  if (campgrounds.length === 0) return fallbackCampgrounds;
  return campgrounds.slice(0, 4).map((campground, index) => {
    const totalSites = Number(campground.campsites?.totalSites ?? fallbackCampgrounds[index]?.totalSites ?? 80);
    const status: CampgroundStatus = totalSites > 160 ? 'scarce' : 'available';
    return {
      name: campground.name ?? fallbackCampgrounds[index]?.name ?? 'Park campground',
      status,
      openSites: status === 'scarce' ? Math.max(1, Math.round(totalSites * 0.08)) : Math.round(totalSites * 0.22),
      totalSites,
    };
  });
}

function availabilityCounts(payload: RecreationAvailabilityResponse): {
  statusCounts: Record<string, number>;
  campsiteCount: number;
  openSiteEstimate: number;
} {
  const counts: Record<string, number> = {};
  let openSiteEstimate = 0;
  const campsites = Object.values(payload.campsites ?? {});

  for (const campsite of campsites) {
    const statuses = Object.values(campsite.availabilities ?? {});
    if (statuses.some((status) => status === 'Available')) openSiteEstimate += 1;
    for (const status of statuses) {
      counts[status] = (counts[status] ?? 0) + 1;
    }
  }

  return {
    statusCounts: counts,
    campsiteCount: campsites.length,
    openSiteEstimate,
  };
}

function statusFromAvailability(openSites: number, totalSites: number, fallback: CampgroundStatus): CampgroundStatus {
  if (totalSites <= 0) return fallback;
  if (openSites === 0) return 'sold-out';
  if (openSites / totalSites < 0.12) return 'scarce';
  return 'available';
}

async function mapRidbCampgrounds(
  campgrounds: ParkCampground[],
  apiKey: string | undefined,
): Promise<{ campgrounds: ParkCampground[]; live: boolean }> {
  if (!apiKey) return { campgrounds, live: false };

  try {
    const nextCampgrounds = await Promise.all(
      campgrounds.map(async (campground): Promise<ParkCampground> => {
        if (!campground.ridbFacilityId) return campground;

        const [facility, campsites, availability] = await Promise.all([
          fetchRidbJson<RidbSingleResponse<RidbFacility>>(`/facilities/${campground.ridbFacilityId}`, apiKey),
          fetchRidbJson<RidbListResponse<unknown>>(`/facilities/${campground.ridbFacilityId}/campsites?limit=1`, apiKey),
          fetchRecreationAvailability(campground.ridbFacilityId).catch(() => null),
        ]);

        const availabilitySummary = availability ? availabilityCounts(availability) : null;
        const totalSites =
          campsites.METADATA?.RESULTS?.TOTAL_COUNT ??
          availabilitySummary?.campsiteCount ??
          campground.totalSites;
        const usableTotalSites = totalSites > 0 ? totalSites : campground.totalSites;
        const openSites =
          availabilitySummary && availabilitySummary.campsiteCount > 0
            ? Math.min(availabilitySummary.openSiteEstimate, usableTotalSites)
            : campground.openSites;
        const status = statusFromAvailability(openSites, usableTotalSites, campground.status);
        const availabilityDetail =
          availabilitySummary && Object.keys(availabilitySummary.statusCounts).length > 0
            ? Object.entries(availabilitySummary.statusCounts)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([label, count]) => `${count} ${label}`)
                .join(', ')
            : `RIDB lists ${totalSites} campsite records`;

        return {
          ...campground,
          name: facility.FacilityName?.replace(/\s+/g, ' ').replace(/ campground$/i, '') ?? campground.name,
          openSites,
          totalSites: usableTotalSites,
          status,
          availabilityDetail,
        };
      }),
    );

    return { campgrounds: nextCampgrounds, live: true };
  } catch {
    return { campgrounds, live: false };
  }
}

export async function GET() {
  try {
    const d1Payload = await buildD1Payload();
    if (d1Payload) return d1Payload;
  } catch {
    // Local Next dev does not always expose Cloudflare bindings; fall back to direct live/fallback reads.
  }

  const baseParks = seededFallbackParks();
  const liveFallbackCodes = fallbackParks.map((park) => park.code);
  const npsApiKey = process.env.NPS_API_KEY;
  const ridbApiKey = process.env.RIDB_API_KEY ?? process.env.RECREATION_GOV_API_KEY;

  let npsAlertsByPark = new Map<string, NpsAlert[]>();
  let npsWebcamsByPark = new Map<string, NpsWebcam[]>();
  let npsCampgroundsByPark = new Map<string, NpsCampground[]>();
  let npsLive = false;

  if (npsApiKey) {
    try {
      const [alerts, webcams, campgrounds] = await Promise.all([
        fetchNpsList<NpsAlert>('alerts', liveFallbackCodes, npsApiKey),
        fetchNpsList<NpsWebcam>('webcams', liveFallbackCodes, npsApiKey),
        fetchNpsList<NpsCampground>('campgrounds', liveFallbackCodes, npsApiKey),
      ]);
      npsAlertsByPark = alerts;
      npsWebcamsByPark = webcams;
      npsCampgroundsByPark = campgrounds;
      npsLive = true;
    } catch {
      npsLive = false;
    }
  }

  const parks = await Promise.all(
    baseParks.map(async (park): Promise<NationalParkTrip> => {
      const hasLivePrototypeFeeds = liveFallbackCodes.includes(park.code);
      let weather = park.weather;
      let weatherLive = false;
      if (hasLivePrototypeFeeds) {
        try {
          weather = await fetchWeather(park);
          weatherLive = true;
        } catch {
          weatherLive = false;
        }
      }

      const liveWebcams = npsWebcamsByPark
        .get(park.code)
        ?.filter((webcam) => webcam.status?.toLowerCase() === 'active').length;

      const npsCampgrounds = mapNpsCampgrounds(npsCampgroundsByPark.get(park.code) ?? [], park.campgrounds);
      const ridbCampgroundResult = await mapRidbCampgrounds(npsCampgrounds, ridbApiKey);
      const verifiedTrafficSignals = nationalParksVerifiedSnapshot.trafficSignalsByPark[park.code] ?? [];
      const verifiedParkingSignals = nationalParksVerifiedSnapshot.parkingSignalsByPark[park.code] ?? [];
      const verifiedParkingLots = nationalParksVerifiedSnapshot.parkingLotsByPark[park.code] ?? park.parkingLots ?? [];

      const sourceStatuses: ParkTripSource[] = [
        npsLive && hasLivePrototypeFeeds
          ? liveSource('NPS alerts and webcams', 'Live NPS alert, webcam, and campground metadata is active.', npsSourceUrl)
          : fallbackSource('NPS alerts and webcams', hasLivePrototypeFeeds ? 'Set NPS_API_KEY to activate live NPS pulls.' : 'D1/production refresh will enrich alerts and webcams for this park.', npsSourceUrl),
        fallbackSource(
          'Historic visitation',
          'Monthly pressure curve modeled from NPS visitor-use patterns.',
          'https://home.nps.gov/subjects/socialscience/visitor-use-statistics-dashboard.htm',
        ),
        ridbCampgroundResult.live
          ? liveSource('Recreation.gov camping', 'RIDB campground metadata and Recreation.gov month availability are active.', recreationSourceUrl)
          : fallbackSource('Recreation.gov camping', 'Set RIDB_API_KEY to replace sample availability.', recreationSourceUrl),
        weatherLive
          ? liveSource('Weather', 'NOAA/NWS forecast refreshed by the Cloudflare route.', weatherSourceUrl)
          : fallbackSource('Weather', 'Using bundled forecast fallback.', weatherSourceUrl),
        verifiedTrafficSignals.length
          ? liveSource('Traffic signals', `${verifiedTrafficSignals.length} verified traffic signal(s) from the latest Cloudflare snapshot.`, trafficSourceUrl)
          : fallbackSource('Traffic signals', 'No verified traffic signal in the latest Cloudflare snapshot for this park.', trafficSourceUrl),
        verifiedParkingSignals.length || verifiedParkingLots.length
          ? liveSource(
              'Parking signals',
              `${verifiedParkingSignals.length} parking/proxy signal(s), ${verifiedParkingLots.length} indexed lot(s) from the latest Cloudflare snapshot.`,
              trafficSourceUrl,
            )
          : fallbackSource('Parking signals', 'No verified parking signal in the latest Cloudflare snapshot for this park.', trafficSourceUrl),
      ];

      return {
        ...park,
        alerts: mapNpsAlerts(npsAlertsByPark.get(park.code) ?? [], park.alerts),
        campgrounds: ridbCampgroundResult.campgrounds,
        webcamsOnline: liveWebcams ?? park.webcamsOnline,
        weather,
        sourceStatuses,
        trafficSignals: verifiedTrafficSignals,
        parkingSignals: verifiedParkingSignals,
        parkingLots: verifiedParkingLots,
        dataGaps: [
          verifiedTrafficSignals.length ? null : 'no verified traffic signal in the local Cloudflare snapshot for this park',
          verifiedParkingSignals.length || verifiedParkingLots.length ? null : 'no verified parking signal in the local Cloudflare snapshot for this park',
        ].filter(Boolean) as string[],
      };
    }),
  );

  return NextResponse.json({
    ...buildParksPayload(parks),
    generatedAt: nationalParksVerifiedSnapshot.generatedAt,
    mode: 'verified-snapshot-fallback',
    summary: parks.map((park) => ({
      parkCode: park.code,
      intel: estimateTripIntel(park),
    })),
  });
}
