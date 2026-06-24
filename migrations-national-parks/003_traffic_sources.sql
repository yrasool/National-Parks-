PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS traffic_sources (
  source_id TEXT PRIMARY KEY,
  park_code TEXT NOT NULL,
  source_type TEXT NOT NULL,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  api_url TEXT,
  coverage_label TEXT,
  signal_kind TEXT NOT NULL,
  reliability TEXT NOT NULL DEFAULT 'medium',
  refresh_strategy TEXT NOT NULL DEFAULT 'fetch_page',
  active INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS traffic_observations (
  observation_id INTEGER PRIMARY KEY AUTOINCREMENT,
  source_id TEXT NOT NULL,
  park_code TEXT NOT NULL,
  observed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  metric TEXT NOT NULL,
  status TEXT NOT NULL,
  numeric_value REAL,
  unit TEXT,
  confidence REAL NOT NULL DEFAULT 0.5,
  summary TEXT,
  raw_json TEXT,
  FOREIGN KEY (source_id) REFERENCES traffic_sources(source_id) ON DELETE CASCADE,
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_traffic_sources_park
  ON traffic_sources (park_code, active, source_type);

CREATE INDEX IF NOT EXISTS idx_traffic_observations_source_time
  ON traffic_observations (source_id, observed_at DESC);

CREATE INDEX IF NOT EXISTS idx_traffic_observations_park_time
  ON traffic_observations (park_code, observed_at DESC);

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
    'nps-yose-traffic-page',
    'yose',
    'official_park_page',
    'Yosemite NPS traffic and travel tips',
    'https://www.nps.gov/yose/planyourvisit/traffic.htm',
    NULL,
    'Yosemite Valley approaches, parking, and entrance-delay guidance',
    'traffic_page',
    'high',
    'fetch_page',
    'Official narrative conditions and visitor guidance; not a numeric gate counter.'
  ),
  (
    'dot-ca-yose-quickmap',
    'yose',
    'state_dot',
    'Caltrans QuickMap',
    'https://quickmap.dot.ca.gov/',
    NULL,
    'California highway approaches to Yosemite',
    'road_conditions',
    'medium',
    'fetch_page',
    'State road incidents, closures, chain controls, cameras, and traffic layers near park approaches.'
  ),
  (
    'nps-arch-traffic-page',
    'arch',
    'official_park_page',
    'Arches NPS traffic and travel tips',
    'https://www.nps.gov/arch/planyourvisit/traffic.htm',
    NULL,
    'Entrance booth lines, temporary entry delays, and parking-fill guidance',
    'traffic_page',
    'high',
    'fetch_page',
    'Official page explicitly discusses long entrance lines, parking fill, and temporary entry delays.'
  ),
  (
    'dot-ut-arch-udot',
    'arch',
    'state_dot',
    'UDOT Traffic',
    'https://www.udottraffic.utah.gov/',
    NULL,
    'Moab and Arches approach roads',
    'road_conditions',
    'medium',
    'fetch_page',
    'Park page points visitors to Utah Department of Transportation traffic conditions around Moab and Arches.'
  ),
  (
    'nps-zion-conditions-page',
    'zion',
    'official_park_page',
    'Zion NPS conditions',
    'https://www.nps.gov/zion/planyourvisit/conditions.htm',
    NULL,
    'Shuttle, road, parking, and access condition guidance',
    'traffic_page',
    'high',
    'fetch_page',
    'Official park conditions page; useful for shuttle and access constraints.'
  ),
  (
    'dot-ut-zion-udot',
    'zion',
    'state_dot',
    'UDOT Traffic',
    'https://www.udottraffic.utah.gov/',
    NULL,
    'Springdale, SR-9, and Zion approaches',
    'road_conditions',
    'medium',
    'fetch_page',
    'State traffic map for roads leading into Zion.'
  ),
  (
    'nps-grca-roads-page',
    'grca',
    'official_park_page',
    'Grand Canyon NPS roads and shuttle conditions',
    'https://www.nps.gov/grca/planyourvisit/conditions.htm',
    NULL,
    'South Rim, North Rim, Desert View, and shuttle condition guidance',
    'traffic_page',
    'high',
    'fetch_page',
    'Official condition page for closures, shuttle operations, and rim access.'
  ),
  (
    'dot-az-grca-az511',
    'grca',
    'state_dot',
    'AZ 511',
    'https://www.az511.gov/',
    NULL,
    'Arizona highway approaches to Grand Canyon',
    'road_conditions',
    'medium',
    'fetch_page',
    'State traveler information for highway incidents and restrictions near park approaches.'
  ),
  (
    'nps-yell-roads-page',
    'yell',
    'official_park_page',
    'Yellowstone NPS roads',
    'https://www.nps.gov/yell/planyourvisit/parkroads.htm',
    NULL,
    'Yellowstone entrance roads, seasonal roads, and travel restrictions',
    'traffic_page',
    'high',
    'fetch_page',
    'Official Yellowstone road status and seasonal travel information.'
  ),
  (
    'dot-wy-yell-wyoroad',
    'yell',
    'state_dot',
    'WYDOT WyoRoad',
    'https://www.wyoroad.info/',
    NULL,
    'Wyoming approaches to Yellowstone',
    'road_conditions',
    'medium',
    'fetch_page',
    'WYDOT 511 road and travel information for Wyoming park approaches.'
  ),
  (
    'dot-mt-yell-mdt',
    'yell',
    'state_dot',
    'Montana 511 / MDT traveler information',
    'https://www.mdt.mt.gov/travinfo/',
    NULL,
    'Montana approaches to Yellowstone',
    'road_conditions',
    'medium',
    'fetch_page',
    'Montana traveler information includes Yellowstone-area travel links and reports.'
  ),
  (
    'nps-acad-transportation-page',
    'acad',
    'official_park_page',
    'Acadia NPS parking and transportation',
    'https://www.nps.gov/acad/parking.htm',
    NULL,
    'Mount Desert Island parking and access guidance',
    'traffic_page',
    'high',
    'fetch_page',
    'Official parking guidance; useful proxy for lot pressure and visitor access planning.'
  ),
  (
    'dot-me-acad-newengland511',
    'acad',
    'state_dot',
    'New England 511',
    'https://newengland511.org/',
    NULL,
    'Maine approaches to Acadia',
    'road_conditions',
    'medium',
    'fetch_page',
    'Regional 511 traveler information for Maine roads approaching Acadia.'
  ),
  (
    'nps-glac-roads-page',
    'glac',
    'official_park_page',
    'Glacier NPS road status',
    'https://www.nps.gov/glac/planyourvisit/directions.htm',
    NULL,
    'Glacier approaches and Going-to-the-Sun Road planning signals',
    'traffic_page',
    'high',
    'fetch_page',
    'Official park access and directions page; pair with Montana 511 and NPS alerts.'
  ),
  (
    'dot-mt-glac-mdt',
    'glac',
    'state_dot',
    'Montana 511 / MDT traveler information',
    'https://www.mdt.mt.gov/travinfo/',
    NULL,
    'Montana approaches to Glacier National Park',
    'road_conditions',
    'medium',
    'fetch_page',
    'State traveler information for highway conditions near Glacier.'
  ),
  (
    'nps-grsm-roads-page',
    'grsm',
    'official_park_page',
    'Great Smoky Mountains NPS road conditions',
    'https://www.nps.gov/grsm/planyourvisit/temproadclose.htm',
    NULL,
    'Seasonal and temporary road closures in Great Smoky Mountains',
    'traffic_page',
    'high',
    'fetch_page',
    'Official temporary road closure page for one of the highest-visitation parks.'
  ),
  (
    'dot-tn-grsm-smartway',
    'grsm',
    'state_dot',
    'Tennessee SmartWay',
    'https://smartway.tn.gov/',
    NULL,
    'Tennessee approaches to Great Smoky Mountains',
    'road_conditions',
    'medium',
    'fetch_page',
    'State traffic map for incidents and speeds on Tennessee approaches.'
  ),
  (
    'dot-nc-grsm-drivenc',
    'grsm',
    'state_dot',
    'DriveNC',
    'https://drivenc.gov/',
    NULL,
    'North Carolina approaches to Great Smoky Mountains',
    'road_conditions',
    'medium',
    'fetch_page',
    'North Carolina traveler information for roads approaching the park.'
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
  active = excluded.active,
  notes = excluded.notes,
  updated_at = CURRENT_TIMESTAMP;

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
  'webcam-estimate-' || park_code,
  park_code,
  'webcam_estimate',
  'NPS webcam-derived congestion estimate',
  'https://developer.nps.gov/api/v1/webcams?parkCode=' || park_code,
  NULL,
  'Official NPS webcams available for visual congestion estimation',
  'webcam_queue_or_parking_estimate',
  'low',
  'webcam_cv_later',
  'Placeholder source for computer-vision estimates from official NPS webcam images. Do not label as official counts.'
FROM (
  SELECT DISTINCT park_code
  FROM webcams
  WHERE image_url IS NOT NULL OR page_url IS NOT NULL
)
WHERE 1 = 1
ON CONFLICT(source_id) DO UPDATE SET
  url = excluded.url,
  coverage_label = excluded.coverage_label,
  active = 1,
  updated_at = CURRENT_TIMESTAMP;
