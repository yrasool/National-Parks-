PRAGMA foreign_keys = ON;

INSERT INTO traffic_sources (
  source_id,
  park_code,
  source_type,
  name,
  url,
  api_url,
  coverage_label,
  signal_kind,
  reliability,
  refresh_strategy,
  notes
) VALUES (
  'dot-nc-grsm-drivenc-api',
  'grsm',
  'state_dot_api',
  'DriveNC traffic API',
  'https://www.drivenc.gov/developers/doc',
  'https://www.drivenc.gov/api/v2/get/event',
  'North Carolina approaches to Great Smoky Mountains, including US-441, US-19, US-74, NC-28, and I-40 gateway roads',
  'road_events_cameras_signs',
  'high',
  'drive_nc_api',
  'Structured DriveNC API adapter. Uses events, cameras, message signs, special alerts, and road conditions where available.'
)
ON CONFLICT(source_id) DO UPDATE SET
  park_code = excluded.park_code,
  source_type = excluded.source_type,
  name = excluded.name,
  url = excluded.url,
  api_url = excluded.api_url,
  coverage_label = excluded.coverage_label,
  signal_kind = excluded.signal_kind,
  reliability = excluded.reliability,
  refresh_strategy = excluded.refresh_strategy,
  active = 1,
  notes = excluded.notes,
  updated_at = CURRENT_TIMESTAMP;
