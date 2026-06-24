import { readFileSync, writeFileSync } from 'node:fs';

const text = readFileSync('output/national-parks-nps-ingest.sql', 'utf8');
const rows = [];
const pattern =
  /VALUES \(\s*'([^']+)',\s*'[^']+',\s*'((?:''|[^'])*)',\s*'((?:''|[^'])*)',\s*([\d.-]+|NULL),\s*([\d.-]+|NULL),\s*'((?:''|[^'])*)'/g;

let match;
while ((match = pattern.exec(text))) {
  rows.push({
    code: match[1],
    name: match[2].replaceAll("''", "'"),
    states: match[3].replaceAll("''", "'"),
    lat: match[4] === 'NULL' ? null : Number(match[4]),
    lon: match[5] === 'NULL' ? null : Number(match[5]),
    url: match[6].replaceAll("''", "'"),
  });
}

const output = `export interface SeededNationalParkRow {
  code: string;
  name: string;
  states: string;
  lat: number | null;
  lon: number | null;
  url: string;
}

export const seededNationalParks: SeededNationalParkRow[] = ${JSON.stringify(rows, null, 2)};
`;

writeFileSync('src/lib/seededNationalParks.ts', output);
process.stdout.write(`${rows.length}\n`);
