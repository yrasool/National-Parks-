INSERT INTO parks (
  park_code,
  slug,
  nps_full_name,
  ridb_rec_area_id,
  state_codes,
  latitude,
  longitude,
  timezone,
  nps_url
) VALUES
  ('yose', 'yosemite', 'Yosemite National Park', '2991', 'CA', 37.8651, -119.5383, 'America/Los_Angeles', 'https://www.nps.gov/yose/index.htm'),
  ('zion', 'zion', 'Zion National Park', '2994', 'UT', 37.2982, -113.0263, 'America/Denver', 'https://www.nps.gov/zion/index.htm'),
  ('yell', 'yellowstone', 'Yellowstone National Park', '2988', 'WY,MT,ID', 44.4280, -110.5885, 'America/Denver', 'https://www.nps.gov/yell/index.htm'),
  ('grca', 'grand-canyon', 'Grand Canyon National Park', '2733', 'AZ', 36.2679, -112.3535, 'America/Phoenix', 'https://www.nps.gov/grca/index.htm'),
  ('acad', 'acadia', 'Acadia National Park', '2554', 'ME', 44.3386, -68.2733, 'America/New_York', 'https://www.nps.gov/acad/index.htm')
ON CONFLICT(park_code) DO UPDATE SET
  slug = excluded.slug,
  nps_full_name = excluded.nps_full_name,
  ridb_rec_area_id = excluded.ridb_rec_area_id,
  state_codes = excluded.state_codes,
  latitude = excluded.latitude,
  longitude = excluded.longitude,
  timezone = excluded.timezone,
  nps_url = excluded.nps_url,
  updated_at = CURRENT_TIMESTAMP;

INSERT INTO campgrounds (
  facility_id,
  park_code,
  name,
  ridb_rec_area_id,
  reservable,
  total_sites
) VALUES
  ('232447', 'yose', 'Upper Pines', '2991', 1, 240),
  ('232446', 'yose', 'Wawona', '2991', 1, 99),
  ('232451', 'yose', 'Hodgdon Meadow', '2991', 1, 108),
  ('232445', 'zion', 'Watchman Campground', '2994', 1, 176),
  ('272266', 'zion', 'South Campground', '2994', 1, 117),
  ('259305', 'yell', 'Madison Campground', '2988', 1, 278),
  ('259303', 'yell', 'Grant Village Campground', '2988', 1, 430),
  ('247571', 'yell', 'Mammoth Campground', '2988', 1, 85),
  ('232490', 'grca', 'Mather Campground', '2733', 1, 327),
  ('258825', 'grca', 'Desert View Campground', '2733', 1, 49),
  ('232508', 'acad', 'Blackwoods Campground', '2554', 1, 281),
  ('234674', 'acad', 'Seawall Campground', '2554', 1, 214)
ON CONFLICT(facility_id) DO UPDATE SET
  park_code = excluded.park_code,
  name = excluded.name,
  ridb_rec_area_id = excluded.ridb_rec_area_id,
  reservable = excluded.reservable,
  total_sites = excluded.total_sites,
  updated_at = CURRENT_TIMESTAMP;
