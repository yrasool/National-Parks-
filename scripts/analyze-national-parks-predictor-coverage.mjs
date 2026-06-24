// Analyzes how many National Parks can have a trustworthy crowd predictor,
// based on the real NPS Visitor Use Statistics monthly data.
//
//   node scripts/analyze-national-parks-predictor-coverage.mjs
//
// Writes:
//   output/national-parks-predictor-coverage.json   (full per-park data)
//   docs/national-parks-crowd-predictor-coverage.md  (human report)
//
// The crowd predictor's core input is the seasonal demand curve (monthlyCrowdIndex),
// derived from monthly Recreation Visits. A park is "predictable" only if its
// seasonal SHAPE repeats year over year. We measure that directly.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const VISITOR_STATS_CSV_URL = 'https://irma.nps.gov/DataStore/DownloadFile/756959?Reference=2317666';

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let quoted = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (char === '"' && quoted && next === '"') {
      current += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  values.push(current);
  return values;
}

function loadSeededParks() {
  const text = readFileSync('src/lib/seededNationalParks.ts', 'utf8');
  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  const arrayLiteral = text.slice(start, end + 1);
  try {
    return JSON.parse(arrayLiteral);
  } catch {
    // Fallback: regex extract the fields we need.
    const parks = [];
    const re = /"code":\s*"([^"]+)"[\s\S]*?"name":\s*"([^"]+)"[\s\S]*?"states":\s*"([^"]*)"[\s\S]*?"lat":\s*([0-9.\-]+|null)[\s\S]*?"lon":\s*([0-9.\-]+|null)/g;
    let match;
    while ((match = re.exec(arrayLiteral)) !== null) {
      parks.push({
        code: match[1],
        name: match[2],
        states: match[3],
        lat: match[4] === 'null' ? null : Number(match[4]),
        lon: match[5] === 'null' ? null : Number(match[5]),
      });
    }
    return parks;
  }
}

// Pearson correlation between two equal-length vectors.
function pearson(a, b) {
  const n = a.length;
  const meanA = a.reduce((s, v) => s + v, 0) / n;
  const meanB = b.reduce((s, v) => s + v, 0) / n;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < n; i += 1) {
    const da = a[i] - meanA;
    const db = b[i] - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  if (denA === 0 || denB === 0) return 0;
  return num / Math.sqrt(denA * denB);
}

function classify(metrics) {
  const { completeYears, yearsWith10Plus, stability, totalMonths } = metrics;
  if (totalMonths < 12) return 'insufficient';
  if (completeYears >= 3 && stability >= 0.85) return 'strong';
  if (yearsWith10Plus >= 2 && stability >= 0.7) return 'good';
  if (totalMonths >= 12) return 'basic';
  return 'insufficient';
}

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

async function main() {
  const parks = loadSeededParks();
  const parkByCode = new Map(parks.map((p) => [p.code.toLowerCase(), p]));
  process.stdout.write(`Seeded National Parks: ${parks.length}\n`);
  process.stdout.write(`Downloading NPS Visitor Use Statistics CSV (~72 MB)…\n`);

  const response = await fetch(VISITOR_STATS_CSV_URL, {
    redirect: 'follow',
    headers: { 'user-agent': 'national-parks-crowd-predictor-coverage' },
  });
  if (!response.ok) throw new Error(`Visitor stats CSV returned ${response.status}`);
  const text = await response.text();
  const lines = text.split(/\r?\n/);
  const header = parseCsvLine(lines[0]).map((v) => v.trim());
  const unitIndex = header.findIndex((n) => /^unit/i.test(n));
  const yearIndex = header.findIndex((n) => /^year$/i.test(n));
  const monthIndex = header.findIndex((n) => /^month$/i.test(n));
  const statisticIndex = header.findIndex((n) => /statistic/i.test(n));
  const valueIndex = header.findIndex((n) => /value/i.test(n));

  // Some seeded parks use NPS's combined administrative code, but the CSV reports
  // their component units separately. Map components -> seeded code and sum them.
  const COMBINED_UNITS = { seki: ['sequ', 'kica'] };
  const aliasToSeeded = new Map();
  for (const [seeded, parts] of Object.entries(COMBINED_UNITS)) {
    if (parkByCode.has(seeded)) for (const part of parts) aliasToSeeded.set(part, seeded);
  }

  // parkCode -> Map(year -> number[12])
  const byPark = new Map();
  for (let li = 1; li < lines.length; li += 1) {
    const line = lines[li];
    if (!line) continue;
    const row = parseCsvLine(line);
    const rawCode = String(row[unitIndex] ?? '').toLowerCase();
    const code = aliasToSeeded.get(rawCode) ?? rawCode;
    if (!parkByCode.has(code)) continue;
    const statistic = String(row[statisticIndex] ?? '');
    if (statistic !== 'TRV' && statistic !== 'RecreationVisits') continue;
    const year = Number(row[yearIndex]);
    const month = Number(row[monthIndex]);
    const visits = Number(row[valueIndex]);
    if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12 || !Number.isFinite(visits)) continue;
    if (!byPark.has(code)) byPark.set(code, new Map());
    const years = byPark.get(code);
    if (!years.has(year)) years.set(year, new Array(12).fill(null));
    const arr = years.get(year);
    // Additive so combined units sum; non-combined units have a single writer.
    arr[month - 1] = (arr[month - 1] ?? 0) + visits;
  }

  const results = parks.map((park) => {
    const code = park.code.toLowerCase();
    const years = byPark.get(code) ?? new Map();
    const yearKeys = Array.from(years.keys()).sort((a, b) => a - b);
    let totalMonths = 0;
    let completeYears = 0;
    let yearsWith10Plus = 0;
    const completeCurves = [];
    for (const y of yearKeys) {
      const arr = years.get(y);
      const present = arr.filter((v) => v !== null);
      totalMonths += present.length;
      if (present.length === 12) {
        completeYears += 1;
        const sum = arr.reduce((s, v) => s + v, 0);
        if (sum > 0) completeCurves.push(arr.map((v) => v / sum));
      }
      if (present.length >= 10) yearsWith10Plus += 1;
    }

    // Seasonal stability: correlate each complete year's normalized curve to the multi-year average.
    let stability = 0;
    let avgCurve = null;
    if (completeCurves.length >= 2) {
      avgCurve = new Array(12).fill(0);
      for (const c of completeCurves) for (let m = 0; m < 12; m += 1) avgCurve[m] += c[m] / completeCurves.length;
      const rs = completeCurves.map((c) => pearson(c, avgCurve));
      stability = rs.reduce((s, v) => s + v, 0) / rs.length;
    } else if (completeCurves.length === 1) {
      avgCurve = completeCurves[0];
      stability = 1; // single year: shape is exact but unvalidated; tiering still needs >=3 years for "strong"
    }

    const latestYear = yearKeys.length ? yearKeys[yearKeys.length - 1] : null;
    const latestArr = latestYear !== null ? years.get(latestYear) : null;
    const latestAnnual = latestArr ? latestArr.reduce((s, v) => s + (v ?? 0), 0) : 0;
    const peakMonth = avgCurve ? MONTH_LABELS[avgCurve.indexOf(Math.max(...avgCurve))] : null;

    const metrics = { completeYears, yearsWith10Plus, stability, totalMonths };
    const tier = classify(metrics);

    return {
      code: park.code,
      name: park.name.replace(/ National Park.*$/i, ''),
      states: park.states,
      hasCoords: park.lat !== null && park.lon !== null,
      firstYear: yearKeys[0] ?? null,
      latestYear,
      yearsOfHistory: yearKeys.length,
      completeYears,
      totalMonths,
      latestAnnualVisits: Math.round(latestAnnual),
      seasonalStability: Number(stability.toFixed(3)),
      peakMonth,
      tier,
    };
  });

  const tierOrder = ['strong', 'good', 'basic', 'insufficient'];
  const counts = Object.fromEntries(tierOrder.map((t) => [t, results.filter((r) => r.tier === t).length]));
  const forecastable = counts.strong + counts.good + counts.basic;
  const weatherReady = results.filter((r) => r.hasCoords).length;

  // ---- write JSON ----
  mkdirSync('output', { recursive: true });
  writeFileSync(
    join('output', 'national-parks-predictor-coverage.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), totals: { parks: parks.length, ...counts, forecastable, weatherReady }, parks: results }, null, 2),
  );

  // ---- write markdown report ----
  const sorted = [...results].sort(
    (a, b) => tierOrder.indexOf(a.tier) - tierOrder.indexOf(b.tier) || b.seasonalStability - a.seasonalStability,
  );
  const tierLabel = { strong: 'Strong', good: 'Good', basic: 'Basic', insufficient: 'Insufficient' };
  const rows = sorted
    .map(
      (r) =>
        `| ${r.name} | ${r.states} | ${tierLabel[r.tier]} | ${r.completeYears} | ${r.yearsOfHistory} | ${r.seasonalStability} | ${r.peakMonth ?? '—'} | ${r.latestAnnualVisits.toLocaleString()} |`,
    )
    .join('\n');

  const md = `# National Parks crowd predictor — data coverage

_Generated ${new Date().toISOString()} from NPS Visitor Use Statistics (monthly Recreation Visits, 1979–present)._

## Headline

Of **${parks.length}** designated National Parks, **${forecastable}** have enough real
monthly visitation history to drive a crowd predictor. Weather (NOAA, via lat/lon)
is available for **${weatherReady}/${parks.length}**.

| Tier | Parks | What it means |
| --- | --- | --- |
| **Strong** | ${counts.strong} | ≥3 complete years, seasonal shape repeats (r ≥ 0.85). Trustworthy month-by-month. |
| **Good** | ${counts.good} | ≥2 solid years, r ≥ 0.70. Reliable seasonal call. |
| **Basic** | ${counts.basic} | Some monthly data but sparse/noisy. Seasonal-only, lower confidence. |
| **Insufficient** | ${counts.insufficient} | <12 months or no recreation-visit rows. Generic guidance only. |

**Seasonal stability** = mean Pearson correlation between each complete year's
normalized 12-month visit curve and the park's multi-year average curve. 1.0 = the
crowd rhythm is identical every year (highly predictable); low = erratic.

## What raises a park's tier

Every forecastable park already gets the seasonal curve + NOAA weather. The live
layers below need API keys, not more public data:

- **Campground scarcity** — \`RIDB_API_KEY\` (Recreation.gov / RIDB).
- **Alerts, webcams, closures** — \`NPS_API_KEY\`.
- **Road / parking text signals** — parsed from official + DOT pages (snapshot pipeline).

## Per-park breakdown

| Park | State | Tier | Complete yrs | Yrs of data | Seasonal stability | Peak month | Latest annual visits |
| --- | --- | --- | --- | --- | --- | --- | --- |
${rows}
`;

  mkdirSync('docs', { recursive: true });
  writeFileSync(join('docs', 'national-parks-crowd-predictor-coverage.md'), md);

  // ---- stdout summary ----
  process.stdout.write('\n=== Crowd predictor coverage ===\n');
  process.stdout.write(`Parks analyzed:        ${parks.length}\n`);
  process.stdout.write(`Weather-ready (coords): ${weatherReady}\n`);
  process.stdout.write(`Forecastable total:     ${forecastable}\n`);
  for (const t of tierOrder) process.stdout.write(`  ${tierLabel[t].padEnd(13)} ${counts[t]}\n`);
  const shortfalls = results.filter((r) => r.tier === 'insufficient' || r.tier === 'basic');
  if (shortfalls.length) {
    process.stdout.write('\nParks below "Good":\n');
    for (const r of shortfalls) {
      process.stdout.write(`  ${r.name.padEnd(28)} ${r.tier.padEnd(12)} ${r.totalMonths} months, ${r.yearsOfHistory} yrs\n`);
    }
  }
  process.stdout.write('\nWrote output/national-parks-predictor-coverage.json and docs/national-parks-crowd-predictor-coverage.md\n');
}

main().catch((error) => {
  process.stderr.write(`${error?.stack || error}\n`);
  process.exit(1);
});
