PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS parking_lots (
  lot_id TEXT PRIMARY KEY,
  park_code TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  latitude REAL,
  longitude REAL,
  total_spaces INTEGER,
  ada_spaces INTEGER,
  oversized_spaces INTEGER,
  webcam_url TEXT,
  live_status_active INTEGER,
  live_status_occupancy TEXT,
  live_status_wait_minutes INTEGER,
  live_status_description TEXT,
  live_status_expires_at TEXT,
  source_updated_at TEXT,
  payload_json TEXT,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_parking_lots_park
  ON parking_lots (park_code);

CREATE INDEX IF NOT EXISTS idx_parking_lots_live_status
  ON parking_lots (park_code, live_status_active, live_status_occupancy);
