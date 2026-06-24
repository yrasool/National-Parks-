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
) VALUES
  (
    'dot-az-pefo-az511',
    'pefo',
    'state_dot',
    'AZ 511',
    'https://www.az511.gov/',
    'https://az511.com/api/v2/get',
    'I-40, US-180, Holbrook, Painted Desert, and Petrified Forest approaches',
    'road_conditions',
    'medium',
    'az511_api',
    'Structured AZ 511 API for events, alerts, signs, and cameras near Petrified Forest approach roads.'
  ),
  (
    'dot-az-sagu-az511',
    'sagu',
    'state_dot',
    'AZ 511',
    'https://www.az511.gov/',
    'https://az511.com/api/v2/get',
    'Tucson, Rincon Mountain, Tucson Mountain, I-10, and west/east district approaches',
    'road_conditions',
    'medium',
    'az511_api',
    'Structured AZ 511 API for events, alerts, signs, and cameras near Saguaro approach roads.'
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

UPDATE traffic_sources
SET
  api_url = 'https://az511.com/api/v2/get',
  refresh_strategy = 'az511_api',
  coverage_label = 'South Rim, North Rim, Desert View, Tusayan, AZ-64, AZ-67, US-180, US-89, and I-40 approaches',
  notes = 'Structured AZ 511 API for events, alerts, signs, and cameras near Grand Canyon approach roads.',
  active = 1,
  updated_at = CURRENT_TIMESTAMP
WHERE source_id = 'dot-az-grca-az511';
