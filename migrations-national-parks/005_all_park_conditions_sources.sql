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
)
SELECT
  'nps-' || park_code || '-conditions-page',
  park_code,
  'official_park_page',
  nps_full_name || ' NPS conditions',
  'https://www.nps.gov/' || park_code || '/planyourvisit/conditions.htm',
  NULL,
  'Official NPS condition page for alerts, closures, road status, parking, and access guidance where published',
  'traffic_page',
  'high',
  'fetch_page',
  'Generic official conditions source seeded for all parks. Some parks may redirect or use a different page; failed refreshes will be recorded and can be overridden with a better source.'
FROM parks
WHERE park_code NOT IN (
  SELECT park_code
  FROM traffic_sources
  WHERE source_type = 'official_park_page'
)
ON CONFLICT(source_id) DO UPDATE SET
  name = excluded.name,
  url = excluded.url,
  coverage_label = excluded.coverage_label,
  signal_kind = excluded.signal_kind,
  reliability = excluded.reliability,
  refresh_strategy = excluded.refresh_strategy,
  active = 1,
  notes = excluded.notes,
  updated_at = CURRENT_TIMESTAMP;
