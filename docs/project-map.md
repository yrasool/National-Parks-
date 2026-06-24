# Project Map

This is the short map for studying the code.

## Entry Points

| File | Purpose |
| --- | --- |
| `src/app/page.tsx` | Renders the main UI at `/`. |
| `src/components/NationalParksTripPlanner.tsx` | Main browser UI. |
| `src/app/api/prototype/national-parks/route.ts` | JSON API used by the browser. |
| `workers/national-parks-refresh/src/index.ts` | Cloudflare Worker for scheduled refresh. |

## Data Flow

```txt
NPS / NOAA / RIDB / Recreation.gov / DOT feeds
  -> refresh Worker
  -> D1 tables
  -> API route
  -> predictor
  -> UI
```

## Predictor Flow

```txt
NationalParkTrip
  -> estimateTripIntel()
  -> score + band + confidence
  -> headline + arrival advice + risks
```

## Main Types

Defined in `src/lib/nationalParksTrip.ts`:

- `NationalParkTrip`
- `ParkWeather`
- `ParkTrafficSignal`
- `ParkParkingLot`
- `ParkCampground`
- `ParkTripIntel`

## Database Groups

| Tables | Meaning |
| --- | --- |
| `parks`, `visitor_stats_monthly` | Base park data and historic demand. |
| `weather_forecasts`, `alerts`, `road_conditions` | Current trip conditions. |
| `campgrounds`, `campground_availability` | Camping supply and scarcity. |
| `traffic_sources`, `traffic_observations` | DOT and official traffic signals. |
| `parking_lots`, `parking_observations` | Parking inventory and parking status signals. |
| `source_snapshots` | Last refresh status for each source. |

## Where To Start Reading

1. `README.md`
2. `src/lib/nationalParksTrip.ts`
3. `src/app/api/prototype/national-parks/route.ts`
4. `workers/national-parks-refresh/src/index.ts`
5. `migrations-national-parks/001_schema.sql`

## What To Be Careful With

- Do not commit `.env.local`.
- Do not put API keys in `wrangler.toml`.
- Do not say this has true live entrance counts.
- Do not treat phrase matches as exact traffic measurements.
- Do not call every public API from the user request path.
