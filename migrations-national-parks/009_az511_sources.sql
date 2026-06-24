UPDATE traffic_sources
SET
  api_url = 'https://az511.com/api/v2/get',
  refresh_strategy = 'az511_api',
  notes = 'Structured AZ 511 API for events, alerts, signs, and cameras near Grand Canyon approach roads.'
WHERE source_id = 'dot-az-grca-az511';
