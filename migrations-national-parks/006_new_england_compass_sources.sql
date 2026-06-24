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
  'dot-me-acad-necompass-api',
  'acad',
  'state_dot_api',
  'New England Compass MaineDOT API',
  'https://nec-por.ne-compass.com/DeveloperPortal',
  'https://nec-por.ne-compass.com/NEC.XmlDataPortal/api/c2c?dataTypes=incidentData&networks=Maine',
  'Maine approaches to Acadia, including ME-3, ME-102, ME-198, US-1, US-1A, I-395, and the Bangor/Ellsworth/Bar Harbor corridor',
  'incidents_laneclosures_traffic_cameras',
  'high',
  'new_england_compass_api',
  'Structured New England Compass / MaineDOT XML adapter. Uses incidents, lane closures, traffic speeds, and camera status where available.'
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
