PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS parking_observations (
  observation_id INTEGER PRIMARY KEY AUTOINCREMENT,
  park_code TEXT NOT NULL,
  lot_id TEXT,
  source TEXT NOT NULL,
  source_url TEXT,
  metric TEXT NOT NULL,
  status TEXT NOT NULL,
  numeric_value REAL,
  unit TEXT,
  confidence REAL NOT NULL DEFAULT 0,
  summary TEXT,
  observed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  raw_json TEXT,
  FOREIGN KEY (park_code) REFERENCES parks(park_code) ON DELETE CASCADE,
  FOREIGN KEY (lot_id) REFERENCES parking_lots(lot_id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_parking_observations_park_observed
  ON parking_observations (park_code, observed_at DESC);

CREATE INDEX IF NOT EXISTS idx_parking_observations_lot_observed
  ON parking_observations (lot_id, observed_at DESC);

CREATE INDEX IF NOT EXISTS idx_parking_observations_source_metric
  ON parking_observations (source, metric, status);
