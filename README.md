# National Parks Crowd Predictor

A small trip-planning app for crowded national parks.

It combines:

- historic NPS visitation
- NPS alerts, webcams, roads, and campground data
- NOAA/NWS weather
- Recreation.gov / RIDB campground data
- state DOT traffic feeds
- NPS parking lot data and parking status signals

The goal is simple:

> Tell a visitor when a park is likely to be crowded, what makes the trip risky, and what to try instead.

Example output:

> Yosemite is likely slammed this weekend. Try Arch Rock before 7:00 AM.

## What This Is Not

This is not a true live gate counter.

Most parks do not publish exact live entrance wait times or exact parking occupancy. The app uses the best public signals available and shows missing-data caveats when the signal is weak.

## How It Works

The app is built around one rule:

> The website should read fast. Slow public APIs should refresh in the background.

Architecture diagram:

![Architecture diagram](docs/architecture-diagram.svg)

Flow:

```txt
public APIs
  -> Cloudflare Worker refresh job
  -> Cloudflare D1 tables
  -> Next.js API route
  -> predictor scoring
  -> visitor-facing UI
```

If D1 is not available, the API falls back to a bundled verified snapshot so the page still opens.

## Main Folders

```txt
src/app/
  Next.js app routes.

src/app/page.tsx
  Opens the park predictor at the site root.

src/app/api/prototype/national-parks/route.ts
  API route used by the UI.
  Reads PARKS_DB first.
  Falls back to direct/fallback data if D1 is missing.

src/components/
  React UI.

src/components/NationalParksTripPlanner.tsx
  Main page component.
  Shows the forecast, park shelf, Three.js signal field, weather, parking, roads, and advice.

src/lib/
  Main project logic and supporting data helpers.

src/lib/nationalParksTrip.ts
  Predictor model.
  Turns park data into score, crowd band, confidence, risks, and advice.

src/lib/seededNationalParks.ts
  Seed list for all national parks.

src/lib/parkImages.ts
  NPS image URLs used by the UI.

src/lib/parkFacts.ts
  Simple fee, hours, and activity facts.

src/lib/parkReservations.ts
  Timed-entry and permit notes for parks that need them.

src/lib/db.ts
  Cloudflare D1 binding helper.

src/data/
  Bundled data used when live D1 data is not available.

src/data/nationalParksVerifiedSnapshot.ts
  Verified fallback snapshot.

migrations-national-parks/
  D1 schema and seed migrations.

workers/national-parks-refresh/
  Cloudflare Worker that refreshes live sources into D1.

scripts/
  One-off ingest and audit scripts.

docs/
  Build notes, data coverage, and project maps.
```

## Important Files

### `src/lib/nationalParksTrip.ts`

This is the main predictor.

It looks at:

- month and weekend timing
- historic annual visits
- campground scarcity
- alerts and road closures
- weather friction
- parking inventory and parking signals
- traffic observations

Then it returns:

- `score`
- `band`: `quiet`, `moderate`, `busy`, or `slammed`
- `confidence`: `low`, `medium`, or `high`
- `headline`
- `arrivalWindow`
- `conditionNote`
- `risks`
- `alternatives`

### `src/app/api/prototype/national-parks/route.ts`

This is the data bridge between D1 and the UI.

It:

1. tries to read from `PARKS_DB`
2. loads the latest rows for each park
3. groups rows by park
4. builds `NationalParkTrip` objects
5. runs `estimateTripIntel`
6. returns JSON to the frontend

### `workers/national-parks-refresh/src/index.ts`

This Worker updates D1.

It refreshes:

- weather
- NPS alerts
- NPS webcams
- NPS campgrounds
- NPS parking lots
- RIDB campgrounds
- Recreation.gov availability
- traffic sources
- parking observations

It can run on a cron schedule or through `/refresh`.

### `migrations-national-parks/`

These files define the database.

Important tables:

- `parks`
- `visitor_stats_monthly`
- `weather_forecasts`
- `alerts`
- `webcams`
- `campgrounds`
- `campground_availability`
- `traffic_sources`
- `traffic_observations`
- `parking_lots`
- `parking_observations`

## Local Setup

Install dependencies:

```bash
npm install
```

Run the app:

```bash
npm run dev
```

Open:

```txt
http://localhost:3000
```

The page works without API keys because it has fallback data.

## Environment Variables

Create `.env.local` from `.env.example` if you want live local API calls:

```txt
NPS_API_KEY=
RIDB_API_KEY=
NWS_USER_AGENT=national-parks-crowd-predictor (your-email@example.com)
```

Do not commit real keys.

For the refresh Worker, set secrets with Wrangler:

```bash
wrangler secret put NPS_API_KEY
wrangler secret put RIDB_API_KEY
wrangler secret put AZ511_API_KEY
wrangler secret put UDOT_API_KEY
wrangler secret put PARKS_REFRESH_SECRET
```

## Cloudflare Setup

1. Create a D1 database.
2. Put its ID in `wrangler.toml`.
3. Put the same D1 ID in `workers/national-parks-refresh/wrangler.toml`.
4. Run the migrations.
5. Deploy the app.
6. Deploy the refresh Worker.

Run D1 migrations locally:

```bash
npm run parks:db:migrate:local
```

Run D1 migrations on Cloudflare:

```bash
npm run parks:db:migrate
```

Build for Cloudflare:

```bash
npm run cf:build
```

Deploy the app:

```bash
npm run cf:deploy
```

Deploy the Worker:

```bash
npm run worker:deploy
```

## Known Limits

- Exact live gate counts are usually not public.
- Parking data is uneven across parks.
- Traffic data is strongest where a state DOT API is connected.
- Webcam computer vision is not finished.
- The score is a heuristic model, not a trained model.
- Some live sources are text pages, so parsing can be noisy.

## Why The Project Is Built This Way

Calling every API on page load would be slow and fragile.

The app avoids that by reading D1 first and refreshing sources in the background.

That makes the site faster, reduces rate-limit problems, and lets the UI show old-but-useful data when one source fails.
