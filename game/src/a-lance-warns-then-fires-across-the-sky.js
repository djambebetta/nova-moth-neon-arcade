// Lance: a dashed line marks where it will be, then the whole line burns for half a second.
// From CROSSFIRE on they come in crossing pairs, and in LAST LIGHT in threes.
import { ARENA, alongLine } from './the-arena.js';
import { between } from './the-same-seed-brings-the-same-night.js';
import { heatAt, phaseAt } from './the-night-burns-hotter-in-five-phases.js';

const HALF = 9;
const BURNS = 0.6;

export const lance = {
  throwAt(night) {
    const heat = heatAt(night.time);
    const beams = heat >= 5 ? 3 : heat >= 3 ? 2 : 1;
    const first = between(night, 0, Math.PI);
    const thrown = [];
    for (let i = 0; i < beams; i += 1) {
      const angle = first + (i * Math.PI) / beams + between(night, -0.2, 0.2);
      // Aimed beside the moth, not at it: standing still is a skim or a burn, moving decides which.
      const aside = between(night, 20, 110) * (between(night, 0, 1) < 0.5 ? -1 : 1);
      thrown.push({
        kind: 'lance', age: 0, warn: phaseAt(night.time).warning + i * 0.16, angle,
        x: night.moth.x - Math.sin(angle) * aside, y: night.moth.y + Math.cos(angle) * aside,
      });
    }
    return thrown;
  },
  step(danger, dt) { danger.age += dt; },
  isLive: (danger) => danger.age >= danger.warn,
  isDone: (danger) => danger.age >= danger.warn + BURNS,
  gap(danger, x, y) {
    return Math.abs((x - danger.x) * Math.sin(danger.angle) - (y - danger.y) * Math.cos(danger.angle)) - HALF;
  },
  pieces: (danger) => alongLine(danger.x, danger.y, danger.angle, ARENA.goldEvery),
};
