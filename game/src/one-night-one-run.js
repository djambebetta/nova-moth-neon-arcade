// A run from first flap to game over: the state, and the order the rules are applied in each
// sixtieth of a second. The rules themselves live in the files imported here.
import { DANGERS, stepDangers } from './every-danger-the-lamp-throws.js';
import { throwVolleys } from './the-lamp-picks-the-next-volley.js';
import { HEARTS, burn } from './a-burn-costs-a-heart-and-the-combo.js';
import { isBurning } from './wider-wings-make-you-a-bigger-target.js';
import { wingReach, wingStage } from './skimming-a-beam-grows-your-wings.js';
import { skim } from './a-closer-skim-pays-more.js';
import { coolCombo } from './skims-in-a-row-raise-the-combo.js';
import { fireNova, spreadNova } from './a-nova-turns-every-beam-to-gold.js';
import { gatherGold } from './gold-flies-to-you-and-pays-the-combo.js';
import { driftGifts } from './wide-wings-gather-nectar-dew-and-blossoms.js';
import { announcePhase } from './the-night-burns-hotter-in-five-phases.js';
import { runClock } from './sixty-seconds-end-the-run.js';
import { touchLamp } from './the-lamp-burns-on-touch.js';
import { fly } from './the-moth-glides-where-you-point.js';
import { callOut } from './the-caller-says-what-just-happened.js';

export const STEP = 1 / 60;

export function newNight(seed) {
  return {
    seed, dice: seed | 0, time: 0, over: null,
    moth: { x: 640, y: 610, vx: 0, vy: 0 },
    score: 0, combo: 1, bestCombo: 1, warmFor: 0, skims: 0, charge: 0, hearts: HEARTS, safeFor: 0,
    novas: 0, shattered: 0, burns: 0, goldCaught: 0, gathered: 0, volleys: 0, heartPay: 0,
    nova: null, dangers: [], gold: [], gifts: [],
    nextVolleyIn: 1.6, lastThrow: '', nextGiftIn: 2.5, blossomHeat: 0,
    call: { words: '', weight: 0, left: 0 },
    events: [],
  };
}

/** Advances the run by one step. `keys` is { across: -1|0|1, down: -1|0|1, nova: boolean }. */
export function stepNight(night, keys) {
  night.events = [];
  if (night.over) return;
  const before = night.time;
  runClock(night, STEP);
  if (!night.over) {
    announcePhase(night, before);
    night.safeFor = Math.max(0, night.safeFor - STEP);
    fly(night.moth, keys.across, keys.down, STEP);
    if (keys.nova) fireNova(night);
    throwVolleys(night, STEP);
    stepDangers(night, STEP);
    spreadNova(night, STEP);
    meetDangers(night);
    touchLamp(night);
    gatherGold(night, STEP);
    driftGifts(night, STEP);
    coolCombo(night, STEP);
  }
  callOut(night, STEP);
}

/** Touching burns; passing inside the wingspan is a skim. While safe after a burn, neither counts. */
function meetDangers(night) {
  if (night.safeFor > 0) return;
  const { x, y } = night.moth;
  for (const danger of night.dangers) {
    const kind = DANGERS[danger.kind];
    if (!kind.isLive(danger)) continue;
    const gap = kind.gap(danger, x, y);
    if (isBurning(night, gap)) {
      burn(night);
      return;
    }
    const reach = wingReach(wingStage(night.skims));
    if (gap < reach && !(danger.skimAgainAt > night.time)) skim(night, danger, gap, nearestEdge(kind, danger, x, y, gap));
  }
}

/** Where the sparks fly: walk from the moth down the slope of the gap to the danger's edge. */
function nearestEdge(kind, danger, x, y, gap) {
  const e = 1;
  const gx = kind.gap(danger, x + e, y) - kind.gap(danger, x - e, y);
  const gy = kind.gap(danger, x, y + e) - kind.gap(danger, x, y - e);
  const steep = Math.hypot(gx, gy) || 1;
  return { x: x - (gx / steep) * gap, y: y - (gy / steep) * gap };
}
