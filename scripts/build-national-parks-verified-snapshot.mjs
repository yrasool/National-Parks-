import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

function query(command) {
  const sql = command.replace(/\s+/g, ' ').trim().replace(/"/g, '\\"');
  const raw = execSync(
    `npx wrangler d1 execute national-parks-trip-db --remote --json --command "${sql}"`,
    { encoding: 'utf8' },
  );
  const jsonStart = raw.indexOf('[');
  if (jsonStart === -1) throw new Error(`Wrangler did not return JSON: ${raw.slice(0, 300)}`);
  const parsed = JSON.parse(raw.slice(jsonStart));
  return parsed[0]?.results ?? [];
}

const trafficRows = query(`
SELECT * FROM (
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
  WHERE traffic_observations.observed_at >= datetime('now', '-7 days')
    AND traffic_observations.status IN (
      'road_closed_signal',
      'parking_full_signal',
      'entry_delay_signal',
      'congestion_signal',
      'restriction_signal',
      'reservation_required_signal'
    )
) WHERE rn = 1
ORDER BY park_code ASC, confidence DESC, observed_at DESC
`);

const parkingSignalRows = query(`
SELECT * FROM (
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
  WHERE observed_at >= datetime('now', '-7 days')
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
ORDER BY park_code ASC, confidence DESC, observed_at DESC
`);

const parkingLotRows = query(`
SELECT * FROM (
  SELECT
    park_code,
    name,
    total_spaces,
    ada_spaces,
    oversized_spaces,
    live_status_active,
    live_status_occupancy,
    live_status_wait_minutes,
    live_status_description,
    ROW_NUMBER() OVER (
      PARTITION BY park_code
      ORDER BY COALESCE(total_spaces, 0) DESC, name ASC
    ) AS rn
  FROM parking_lots
) WHERE rn <= 6
ORDER BY park_code ASC, COALESCE(total_spaces, 0) DESC, name ASC
`);

function grouped(rows, mapRow) {
  return rows.reduce((map, row) => {
    const code = row.park_code;
    if (!map[code]) map[code] = [];
    map[code].push(mapRow(row));
    return map;
  }, {});
}

const snapshot = {
  generatedAt: new Date().toISOString(),
  trafficSignalsByPark: grouped(trafficRows, (row) => ({
    metric: row.metric,
    status: row.status,
    confidence: row.confidence,
    summary: row.summary ?? `${row.metric}: ${row.status}`,
    observedAt: row.observed_at,
    sourceName: row.source_name ?? undefined,
  })),
  parkingSignalsByPark: grouped(parkingSignalRows, (row) => ({
    metric: row.metric,
    status: row.status,
    confidence: row.confidence,
    summary: row.summary ?? `${row.metric}: ${row.status}`,
    observedAt: row.observed_at,
    sourceName: row.source_name ?? undefined,
  })),
  parkingLotsByPark: grouped(parkingLotRows, (row) => ({
    name: row.name,
    totalSpaces: row.total_spaces ?? 0,
    adaSpaces: row.ada_spaces ?? undefined,
    oversizedSpaces: row.oversized_spaces ?? undefined,
    liveOccupancy: row.live_status_occupancy || undefined,
    waitMinutes: row.live_status_wait_minutes ?? undefined,
    statusDescription: row.live_status_description || undefined,
    hasLiveStatus: Boolean(
      row.live_status_active ||
        row.live_status_occupancy ||
        row.live_status_wait_minutes !== null ||
        row.live_status_description,
    ),
  })),
};

const outputPath = resolve('src/data/nationalParksVerifiedSnapshot.ts');
mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(
  outputPath,
  `import type { ParkParkingLot, ParkTrafficSignal } from '@/lib/nationalParksTrip';\n\n` +
    `type VerifiedSnapshot = {\n` +
    `  generatedAt: string;\n` +
    `  trafficSignalsByPark: Record<string, ParkTrafficSignal[]>;\n` +
    `  parkingSignalsByPark: Record<string, ParkTrafficSignal[]>;\n` +
    `  parkingLotsByPark: Record<string, ParkParkingLot[]>;\n` +
    `};\n\n` +
    `export const nationalParksVerifiedSnapshot = ${JSON.stringify(snapshot, null, 2)} satisfies VerifiedSnapshot;\n`,
);

console.log(
  JSON.stringify(
    {
      outputPath,
      trafficParks: Object.keys(snapshot.trafficSignalsByPark).length,
      parkingSignalParks: Object.keys(snapshot.parkingSignalsByPark).length,
      parkingLotParks: Object.keys(snapshot.parkingLotsByPark).length,
    },
    null,
    2,
  ),
);
