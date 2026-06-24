PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS parks (
  park_code TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  nps_full_name TEXT NOT NULL,
  ridb_rec_area_id TEXT,
  state_codes TEXT,
  latitude REAL,
  longitude REAL,
  timezone TEXT,
  nps_url TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS source_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  park_code TEXT,
  source TEXT NOT NULL,
  source_url TEXT,
  status TEXT NOT NULL,
  fetched_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  etag TEXT,
  payload_json TEXT,
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS campgrounds (
  facility_id TEXT PRIMARY KEY,
  park_code TEXT NOT NULL,
  name TEXT NOT NULL,
  ridb_rec_area_id TEXT,
  latitude REAL,
  longitude REAL,
  reservable INTEGER NOT NULL DEFAULT 0,
  total_sites INTEGER,
  source_updated_at TEXT,
  payload_json TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS campground_availability (
  facility_id TEXT NOT NULL,
  stay_date TEXT NOT NULL,
  available_sites INTEGER,
  total_sites INTEGER,
  status_counts_json TEXT,
  fetched_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (facility_id, stay_date),
  FOREIGN KEY (facility_id) REFERENCES campgrounds(facility_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS alerts (
  alert_id TEXT PRIMARY KEY,
  park_code TEXT NOT NULL,
  category TEXT,
  title TEXT NOT NULL,
  description TEXT,
  url TEXT,
  effective_date TEXT,
  expires_date TEXT,
  last_indexed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  payload_json TEXT,
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS webcams (
  webcam_id TEXT PRIMARY KEY,
  park_code TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT,
  image_url TEXT,
  page_url TEXT,
  latitude REAL,
  longitude REAL,
  last_indexed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  payload_json TEXT,
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS road_conditions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  park_code TEXT NOT NULL,
  source TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT,
  severity TEXT,
  url TEXT,
  latitude REAL,
  longitude REAL,
  effective_date TEXT,
  expires_date TEXT,
  fetched_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  payload_json TEXT,
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS weather_forecasts (
  park_code TEXT NOT NULL,
  forecast_date TEXT NOT NULL,
  period_name TEXT NOT NULL,
  short_forecast TEXT,
  temperature INTEGER,
  temperature_unit TEXT,
  wind_speed TEXT,
  precipitation_probability INTEGER,
  source TEXT NOT NULL DEFAULT 'NOAA/NWS',
  fetched_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  payload_json TEXT,
  PRIMARY KEY (park_code, forecast_date, period_name),
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS visitor_stats_monthly (
  park_code TEXT NOT NULL,
  year INTEGER NOT NULL,
  month INTEGER NOT NULL,
  recreation_visits INTEGER,
  overnight_stays INTEGER,
  source TEXT NOT NULL DEFAULT 'NPS visitor stats',
  fetched_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (park_code, year, month),
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS crowd_forecasts (
  park_code TEXT NOT NULL,
  target_date TEXT NOT NULL,
  crowd_score INTEGER NOT NULL,
  label TEXT NOT NULL,
  advice TEXT NOT NULL,
  entrance_tip TEXT,
  confidence REAL NOT NULL DEFAULT 0,
  inputs_json TEXT,
  generated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (park_code, target_date),
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_source_snapshots_park_fetched
  ON source_snapshots (park_code, fetched_at DESC);

CREATE INDEX IF NOT EXISTS idx_campgrounds_park
  ON campgrounds (park_code);

CREATE INDEX IF NOT EXISTS idx_campground_availability_date
  ON campground_availability (stay_date, available_sites);

CREATE INDEX IF NOT EXISTS idx_alerts_park_dates
  ON alerts (park_code, effective_date, expires_date);

CREATE INDEX IF NOT EXISTS idx_webcams_park
  ON webcams (park_code);

CREATE INDEX IF NOT EXISTS idx_road_conditions_park_fetched
  ON road_conditions (park_code, fetched_at DESC);

CREATE INDEX IF NOT EXISTS idx_weather_forecasts_date
  ON weather_forecasts (forecast_date);

CREATE INDEX IF NOT EXISTS idx_crowd_forecasts_date
  ON crowd_forecasts (target_date, crowd_score DESC);
