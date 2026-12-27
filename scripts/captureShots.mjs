// Captures both screenshot sets listed in shots.json, each picture twice from a fresh page, and
// fails if the two differ by a byte, if the page logs an error, or if it asks for anything off its
// own origin. Writes screenshots-3/, screenshots-4/ and the chosen set again as screenshots/.
//   CHROME=/path/to/chrome node scripts/captureShots.mjs [three|four]
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ENTRY, launch, serveGame } from './headlessChrome.mjs';

const QUALITY = 82;
const MOST_BYTES = 240 * 1024;
const shots = JSON.parse(readFileSync(join(ENTRY, 'shots.json'), 'utf8'));
const chosen = process.argv[2] ?? shots.chosen;
if (!Array.isArray(shots[chosen])) throw new Error(`No shot set called ${chosen}`);

const site = await serveGame();
const chrome = await launch(site.origin);

async function capture(query) {
  const page = await chrome.openPage(`${site.origin}/index.html${query}`);
  await page.until('window.__shotReady === true');
  const image = await page.jpeg(QUALITY);
  if (page.problems.length > 0) throw new Error(`${query}: ${page.problems.join('; ')}`);
  await page.close();
  return image;
}

try {
  const taken = new Map();
  for (const { name, query } of [...shots.three, ...shots.four]) {
    if (taken.has(query)) continue;
    const first = await capture(query);
    const second = await capture(query);
    if (!first.equals(second)) throw new Error(`${name}: two captures of ${query} differ`);
    if (first.length > MOST_BYTES) throw new Error(`${name}: ${first.length} bytes, over ${MOST_BYTES}`);
    taken.set(query, first);
    console.log(`${query.padEnd(24)} ${first.length} bytes, twice identical`);
  }
  for (const [folder, set] of [['screenshots-3', shots.three], ['screenshots-4', shots.four], ['screenshots', shots[chosen]]]) {
    const path = join(ENTRY, folder);
    rmSync(path, { recursive: true, force: true });
    mkdirSync(path);
    for (const { name, query } of set) writeFileSync(join(path, name), taken.get(query));
  }
  console.log(`screenshots/ holds the "${chosen}" set`);
} finally {
  await chrome.close();
  site.close();
}
