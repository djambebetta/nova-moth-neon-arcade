// Counts what a run can really contain and writes counts.json. Each number comes from the rules'
// own data, and is then proven reachable: scripted players of two skill levels fly seeded runs, and
// anything the rules list that never turned up in play is an error, not a count.
//   node scripts/counts.mjs           writes counts.json
//   node scripts/counts.mjs --check   writes nothing, and fails if counts.json is out of date
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PHASES, heatAt } from '../game/src/the-night-burns-hotter-in-five-phases.js';
import { THROWN } from '../game/src/every-danger-the-lamp-throws.js';
import { GIFTS } from '../game/src/wide-wings-gather-nectar-dew-and-blossoms.js';
import { COMBO_CAP } from '../game/src/skims-in-a-row-raise-the-combo.js';
import { WING_STAGES, wingStage } from '../game/src/skimming-a-beam-grows-your-wings.js';
import { RANKS, rankFor } from '../game/src/your-score-names-your-moth.js';
import { RUN_SECONDS } from '../game/src/sixty-seconds-end-the-run.js';
import { newNight, stepNight } from '../game/src/one-night-one-run.js';
import { createPilot } from '../game/src/a-scripted-moth-flies-the-screenshots.js';

const RUNS = 80;
const seen = { phases: new Set(), hazards: new Set(), pickups: new Set(), wingStages: new Set(), ranks: new Set(), combo: 0, seconds: 0 };

for (let seed = 1; seed <= RUNS; seed += 1) {
  for (const skill of [{}, { lookAhead: 0.3, thinkEvery: 14 }, { lookAhead: 0.1, thinkEvery: 40 }]) {
    const night = newNight(seed);
    const press = createPilot(skill);
    while (!night.over) {
      stepNight(night, press(night));
      seen.phases.add(heatAt(night.time));
      seen.wingStages.add(wingStage(night.skims));
      for (const danger of night.dangers) seen.hazards.add(danger.kind);
      for (const event of night.events) if (event.type === 'gift') seen.pickups.add(event.kind);
    }
    seen.combo = Math.max(seen.combo, night.bestCombo);
    seen.seconds = Math.max(seen.seconds, night.time);
    seen.ranks.add(rankFor(night.score).place);
  }
}

const reached = (listed, found, what) => {
  const missing = listed.filter((item) => !found.has(item));
  if (missing.length > 0) throw new Error(`${what} never reached in play: ${missing.join(', ')}`);
  return listed.length;
};
const upTo = (n) => Array.from({ length: n }, (_, i) => i + 1);
if (seen.combo !== COMBO_CAP) throw new Error(`combo cap ${COMBO_CAP} never reached (best ${seen.combo})`);
if (seen.seconds !== RUN_SECONDS) throw new Error('no run lasted the full clock');

const counts = {
  seconds: RUN_SECONDS,
  phases: reached(upTo(PHASES.length), seen.phases, 'phase'),
  hazards: reached(THROWN, seen.hazards, 'hazard'),
  wingStages: reached(upTo(WING_STAGES), seen.wingStages, 'wing stage'),
  pickups: reached(Object.keys(GIFTS), seen.pickups, 'pickup'),
  combo: COMBO_CAP,
  ranks: reached(upTo(RANKS.length), seen.ranks, 'rank'),
  names: { phases: PHASES.map((phase) => phase.name), hazards: THROWN, pickups: Object.keys(GIFTS), ranks: RANKS.map((rank) => rank.name) },
  provenBy: `${RUNS * 3} scripted runs over seeds 1-${RUNS}`,
};
const file = join(resolve(fileURLToPath(new URL('..', import.meta.url))), 'counts.json');
const text = `${JSON.stringify(counts, null, 2)}\n`;
if (!process.argv.includes('--check')) writeFileSync(file, text);
else if (readFileSync(file, 'utf8') !== text) throw new Error('counts.json is out of date: run node scripts/counts.mjs');
else console.log('counts.json is up to date');
console.log(JSON.stringify(counts));
