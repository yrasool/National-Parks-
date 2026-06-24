# Build Log

Real problems hit while building this project.

## 1. The UI sounded like a data dump

- **Problem:** the page showed internal fields like source counts and raw scores.
- **Fix:** the UI now shows visitor advice: arrival time, entrance suggestion, weather, parking, and risks.
- **Lesson:** users need a decision, not the pipeline's internal vocabulary.

## 2. "How many parks can we predict?"

- **Problem:** a row count is not the same as predictor quality.
- **Fix:** `scripts/analyze-national-parks-predictor-coverage.mjs` checks seasonal stability from NPS monthly visitation.
- **Lesson:** define the metric before claiming coverage.

## 3. Sequoia and Kings Canyon had the wrong join

- **Problem:** the app used `seki`, but NPS visitor data splits the parks as `sequ` and `kica`.
- **Fix:** the analysis script treats `seki` as a combined unit.
- **Lesson:** outliers usually mean a join problem before they mean a data-source problem.

## 4. API key present does not mean the feature is live

- **Problem:** local keys existed, but the page still showed fallback data.
- **Fix:** direct key tests were separated from D1/data-path tests.
- **Lesson:** test credentials and app wiring separately.

## 5. D1 was not being reached in local dev

- **Problem:** D1 had rows, but the API still returned fallback mode.
- **Root cause:** the local dev adapter did not expose the same Cloudflare bindings as the deploy target.
- **Fix:** `next.config.mjs` uses `initOpenNextCloudflareForDev()` from OpenNext.
- **Lesson:** match local bindings to the deployment adapter.

## 6. RIDB IDs were wrong

- **Problem:** some hardcoded RIDB RecArea IDs pointed to the wrong parks.
- **Fix:** verify IDs against RIDB before using them, then rerun the ingest.
- **Lesson:** source IDs should be verified, not trusted from memory.

## 7. Long API calls could hang the ingest

- **Problem:** a slow Recreation.gov request could block a long run.
- **Fix:** add request timeouts and let one source fail without stopping the whole refresh.
- **Lesson:** every unattended network call needs a timeout.

## 8. Traffic text is not the same as a sensor

- **Problem:** a park page may say "parking fills early" as general advice, not as a current condition.
- **Fix:** store parsed traffic and parking phrases with source, summary, confidence, and observed time.
- **Lesson:** confidence matters. Phrase-derived signals should not be treated like exact counts.

## 9. Exact gate counts are missing

- **Problem:** most parks do not publish live entrance counts.
- **Fix:** the app uses public proxy signals and exposes data gaps.
- **Lesson:** do not overclaim. This is a crowd-risk predictor, not a live gate counter.

## 10. Canvas markers were hard to click

- **Problem:** visual overlays sat above the Three.js canvas and intercepted pointer events.
- **Fix:** put the canvas in the correct z-index layer and avoid unnecessary per-frame work.
- **Lesson:** frontend latency is not only API latency. Hit testing and frame work matter too.
