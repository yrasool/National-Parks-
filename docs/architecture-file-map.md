# National Parks Crowd Predictor File Map

This project has three moving parts:

1. A Next.js app that shows the trip recommendation.
2. A D1-backed API that reads park condition data.
3. A Cloudflare Worker and local scripts that refresh or generate that data.

## Runtime Flow

Browser opens `/`.

`src/app/page.tsx` renders `src/components/NationalParksTripPlanner.tsx`.

`NationalParksTripPlanner.tsx` fetches `/api/prototype/national-parks`.

`src/app/api/prototype/national-parks/route.ts` reads D1 through `src/lib/db.ts`, combines helper data from `src/lib/*` and `src/data/*`, then returns a small prediction payload.

`src/lib/nationalParksTrip.ts` is the scoring brain. It turns weather, alerts, traffic, parking, camping, webcams, and visitation into text like "Try Arch Rock before 7:00 AM."

`workers/national-parks-refresh/src/index.ts` refreshes D1 from official live sources on a Cloudflare schedule.

## App Files

| File | Purpose | Connects To |
| --- | --- | --- |
| `src/app/page.tsx` | Home route. Loads the trip planner UI. | `NationalParksTripPlanner.tsx` |
| `src/app/layout.tsx` | HTML shell and metadata. | `globals.css` |
| `src/app/globals.css` | Global visual system, typography, page color, responsive styling. | Next app pages/components |
| `src/components/NationalParksTripPlanner.tsx` | Main user experience. Shows park selector, recommendation, weather, traffic, parking, camping, and visual field. | API route, `three`, app CSS |
| `src/app/api/prototype/national-parks/route.ts` | Server API used by the UI. Reads D1 first, uses fallbacks when needed, returns normalized park predictions. | `db.ts`, `nationalParksTrip.ts`, data helper modules |

## Predictor And Data Helper Files

| File | Purpose | Connects To |
| --- | --- | --- |
| `src/lib/nationalParksTrip.ts` | Scoring and recommendation logic. Combines all signals into crowd level, confidence, timing, and explanation. | API route, seeded park data |
| `src/lib/db.ts` | D1 database helper. Normalizes Cloudflare binding access and SQL reads. | API route, `PARKS_DB` |
| `src/lib/seededNationalParks.ts` | Seeded list of parks and baseline metadata. Generated from source scripts. | API route, predictor |
| `src/lib/parkFacts.ts` | Human facts and routing context used in the recommendation copy. | API route, UI copy |
| `src/lib/parkImages.ts` | Park image metadata used by the UI. | UI and API payload |
| `src/lib/parkReservations.ts` | Campground and reservation mapping helpers. | API route, RIDB data |
| `src/data/nationalParksVerifiedSnapshot.ts` | Static verified snapshot used when live D1 data is missing or unavailable. | API route fallback |

## Cloudflare Worker Files

| File | Purpose | Connects To |
| --- | --- | --- |
| `workers/national-parks-refresh/src/index.ts` | Scheduled refresh worker. Pulls official APIs/pages, parses signals, writes observations into D1. | NPS, weather.gov, RIDB, traffic APIs, D1 |
| `workers/national-parks-refresh/wrangler.toml` | Worker deployment config and D1 binding. | Cloudflare Worker deploy |
| `workers/national-parks-refresh/tsconfig.json` | TypeScript config for Worker code. | Worker type check |
| `workers/national-parks-refresh/package.json` | Worker scripts and dependencies. | Worker build/type check |
| `workers/national-parks-refresh/package-lock.json` | Locked Worker dependency versions. | npm install |

## Database Migrations

| File | Purpose | Connects To |
| --- | --- | --- |
| `migrations-national-parks/001_schema.sql` | Base D1 schema for parks, observations, weather, camping, traffic, parking, webcams, and source metadata. | `PARKS_DB`, API route, Worker |
| `migrations-national-parks/002_seed_prototype_parks.sql` | Initial park records. | D1 seed data |
| `migrations-national-parks/003_traffic_sources.sql` | Adds traffic source table. | Worker traffic ingestion |
| `migrations-national-parks/004_drive_nc_sources.sql` | Adds North Carolina DriveNC source records. | Great Smoky Mountains traffic |
| `migrations-national-parks/005_all_park_conditions_sources.sql` | Adds broader official park condition source records. | NPS condition parsing |
| `migrations-national-parks/006_new_england_compass_sources.sql` | Adds New England Compass source records. | Acadia/New England traffic |
| `migrations-national-parks/007_parking_lots.sql` | Adds parking lot geometry and metadata table. | Parking predictor |
| `migrations-national-parks/008_parking_observations.sql` | Adds parking observation table. | Worker parking writes, API parking reads |
| `migrations-national-parks/009_az511_sources.sql` | Adds Arizona 511 source records. | Arizona traffic ingestion |
| `migrations-national-parks/010_az511_arizona_sources.sql` | Adds more Arizona park traffic coverage. | Grand Canyon and Arizona parks |
| `migrations-national-parks/011_udot_utah_sources.sql` | Adds Utah UDOT source records. | Zion/Utah traffic and parking |

## Local Data Scripts

| File | Purpose | Connects To |
| --- | --- | --- |
| `scripts/ingest-national-parks-nps.mjs` | Pulls NPS API data such as alerts, roads, park records, and webcams. | NPS API, generated data |
| `scripts/ingest-national-parks-weather.mjs` | Pulls weather.gov forecast data. | NOAA/weather.gov, generated data |
| `scripts/ingest-national-parks-ridb.mjs` | Pulls RIDB/Recreation.gov recreation area, facility, and campground data. | RIDB API |
| `scripts/ingest-national-parks-visitation.mjs` | Pulls historic visitation data. | NPS visitor stats |
| `scripts/ridb-park-deep-dive.mjs` | Debug/exploration script for RIDB park and facility mapping. | RIDB API |
| `scripts/national-parks-source-audit.mjs` | Audits which parks have which source coverage. | docs, generated snapshots |
| `scripts/build-seeded-national-parks-module.mjs` | Builds `src/lib/seededNationalParks.ts` from source data. | seeded data module |
| `scripts/build-national-parks-verified-snapshot.mjs` | Builds `src/data/nationalParksVerifiedSnapshot.ts`. | API fallback snapshot |
| `scripts/analyze-national-parks-predictor-coverage.mjs` | Creates coverage summaries about which signals are available by park. | coverage docs |

## Project Configuration

| File | Purpose | Connects To |
| --- | --- | --- |
| `package.json` | Root app scripts and dependencies. | Next build, type check, local dev |
| `package-lock.json` | Locked root dependency versions. | npm install |
| `next.config.mjs` | Next.js config. | Next build |
| `tailwind.config.ts` | Tailwind content and theme config. | CSS build |
| `postcss.config.js` | PostCSS/Tailwind processing. | CSS build |
| `tsconfig.json` | Root TypeScript config. | App type check |
| `next-env.d.ts` | Next.js TypeScript declarations. | TypeScript compiler |
| `wrangler.toml` | Cloudflare app/D1 config. | Cloudflare deploy/runtime |
| `.env.example` | Safe example environment variables. | Local setup |
| `.gitignore` | Keeps secrets, generated folders, and dependencies out of Git. | Git |

## Documentation

| File | Purpose | Connects To |
| --- | --- | --- |
| `README.md` | Simple project overview, setup, folder guide, data source explanation, and known limits. | Human reader |
| `docs/project-map.md` | Plain architecture notes and data flow explanation. | Human reader |
| `docs/national-parks-build-log.md` | Build history and implementation notes. | Human reader |
| `docs/national-parks-crowd-predictor-coverage.md` | Coverage audit for APIs/signals by park. | Human reader |
| `docs/architecture-file-map.md` | This file. Detailed file-by-file map. | Human reader |
| `docs/architecture-diagram.svg` | Black-and-white structural diagram of the app, data flow, and files. | README/showcase |
| `docs/architecture-diagram.png` | Rendered preview of the SVG diagram for tools that do not display SVG. | Human reader |
