// Behind ?shot=title|play|nova|over. The play, nova and over scenes start a fresh night and fly it
// through the ordinary rules; this pilot only presses keys. It looks half a second ahead along each
// of nine directions, refuses the ones that burn and prefers the ones that skim. A scene ends at the
// first moment that shows what it is meant to show, and that frame is the screenshot.
import { DANGERS } from './every-danger-the-lamp-throws.js';
import { newNight, stepNight } from './one-night-one-run.js';
import { ARENA, LAMP, inArena } from './the-arena.js';
import { FLY_SPEED } from './the-moth-glides-where-you-point.js';
import { bodyRadius } from './wider-wings-make-you-a-bigger-target.js';
import { wingReach, wingStage } from './skimming-a-beam-grows-your-wings.js';
import { FULL_CHARGE } from './skims-charge-the-nova.js';
import { heatAt } from './the-night-burns-hotter-in-five-phases.js';

const LOOK_EVERY = 1 / 20;
const DIRECTIONS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

export function createPilot({ lookAhead = 0.75, thinkEvery = 5, novaWhen = (night) => night.dangers.length >= 5 } = {}) {
  let choice = DIRECTIONS[0];
  let tick = 0;
  return function press(night) {
    if (tick % thinkEvery === 0) choice = bestDirection(night, lookAhead);
    tick += 1;
    return { across: choice[0], down: choice[1], nova: night.charge >= FULL_CHARGE && novaWhen(night) };
  };
}

function bestDirection(night, lookAhead) {
  const stage = wingStage(night.skims);
  const body = bodyRadius(stage) + 7;
  const reach = wingReach(stage);
  const ghosts = night.dangers.map((danger) => ({ ...danger }));
  const paths = DIRECTIONS.map(([across, down]) => {
    const long = Math.hypot(across, down) || 1;
    return { across, down, vx: (across / long) * FLY_SPEED, vy: (down / long) * FLY_SPEED, worth: 0, x: 0, y: 0 };
  });
  for (let t = LOOK_EVERY; t <= lookAhead; t += LOOK_EVERY) {
    const thrown = [];
    for (const ghost of ghosts) DANGERS[ghost.kind].step(ghost, LOOK_EVERY, thrown);
    ghosts.push(...thrown);
    for (const path of paths) {
      path.x = Math.min(ARENA.right, Math.max(ARENA.left, night.moth.x + path.vx * t));
      path.y = Math.min(ARENA.bottom, Math.max(ARENA.top, night.moth.y + path.vy * t));
      if (Math.hypot(path.x - LAMP.x, path.y - LAMP.y) < LAMP.r + body) path.worth -= 60 * (1.2 - t);
      for (const ghost of ghosts) {
        const kind = DANGERS[ghost.kind];
        if (!kind.isLive(ghost) || kind.isDone(ghost)) continue;
        const gap = kind.gap(ghost, path.x, path.y);
        if (gap < body) path.worth -= 60 * (1.2 - t);
        else if (gap < reach && !(ghost.skimAgainAt > night.time + t)) path.worth += 1;
      }
    }
  }
  let best = paths[0];
  for (const path of paths) {
    for (const gift of night.gifts) path.worth += 1.5 * Math.max(0, 1 - Math.hypot(gift.x - path.x, gift.y - path.y) / 500);
    path.worth -= Math.hypot(path.x - LAMP.x, (path.y - LAMP.y) * 1.4) / 400;
    if (path.worth > best.worth) best = path;
  }
  return [best.across, best.down];
}

const isLive = (danger) => DANGERS[danger.kind].isLive(danger);
const liveKinds = (night) => new Set(night.dangers.filter(isLive).map((danger) => danger.kind));

/** What is burning, warning and in the way on the picture, for the play scene and for its test. */
export function density(night) {
  const { moth, dangers } = night;
  const live = dangers.filter((danger) => isLive(danger) && (danger.kind !== 'ember' || inArena(danger.x, danger.y)));
  return {
    live: live.length,
    embers: live.filter((danger) => danger.kind === 'ember').length,
    kinds: new Set(live.map((danger) => danger.kind)).size,
    /** Lances and comets still dashed, but far enough along to stand out. */
    warnings: dangers.filter((danger) => ['lance', 'comet'].includes(danger.kind) && !isLive(danger) && danger.age > 0.2).length,
    fromLamp: Math.hypot(moth.x - LAMP.x, moth.y - LAMP.y),
  };
}

function isCrowded(night) {
  const seen = density(night);
  return seen.live >= 10 && seen.embers >= 6 && seen.kinds >= 3 && seen.warnings >= 1 && seen.fromLamp > 215;
}

/** What each scene waits for. Every clause is something the finished picture has to show. */
export const MOMENTS = {
  play: (night) => heatAt(night.time) >= 4 && night.combo >= 8 && night.hearts >= 2 && night.safeFor === 0 && !night.nova
    && night.events.some((event) => event.type === 'skim') && isCrowded(night)
    && night.call.words.startsWith('COMBO') && night.moth.y > 280 && night.moth.y < 640,
  nova: (night) => heatAt(night.time) >= 4 && night.nova !== null && night.nova.r > 300 && night.nova.r < 430
    && night.nova.shattered >= 5 && liveKinds(night).size >= 1,
  over: (night) => night.over !== null,
};

/** Frames the scene runs on after its moment, keys held, so sparks and numbers are in the air. */
const AFTER = { play: 5, nova: 0, over: 0 };

export function stageShot(name, seed, onStep = () => {}) {
  const night = newNight(seed);
  const press = createPilot();
  const isTheMoment = MOMENTS[name];
  let after = -1;
  while (!night.over && after !== 0) {
    stepNight(night, press(night));
    onStep(night);
    if (after > 0) after -= 1;
    else if (isTheMoment(night)) after = AFTER[name];
  }
  return night;
}
