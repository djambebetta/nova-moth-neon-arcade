// Sweep: one arm of light swings around the lamp. Outrun it near the lamp, or go behind it.
import { LAMP, alongRay, rayGap } from './the-arena.js';
import { between } from './the-same-seed-brings-the-same-night.js';
import { phaseAt } from './the-night-burns-hotter-in-five-phases.js';

const HALF = 10;
const TURN = 0.8;
const BURNS = 2.8;

export const sweep = {
  alone: true,
  throwAt(night) {
    const toMoth = Math.atan2(night.moth.y - LAMP.y, night.moth.x - LAMP.x);
    const turn = between(night, 0, 1) < 0.5 ? -TURN : TURN;
    return [{ kind: 'sweep', age: 0, warn: phaseAt(night.time).warning + 0.1, turn, angle: toMoth - Math.sign(turn) * 1.1 }];
  },
  step(danger, dt) {
    danger.age += dt;
    if (danger.age >= danger.warn) danger.angle += danger.turn * dt;
  },
  isLive: (danger) => danger.age >= danger.warn,
  isDone: (danger) => danger.age >= danger.warn + BURNS,
  gap: (danger, x, y) => rayGap(LAMP.x, LAMP.y, danger.angle, x, y) - HALF,
  pieces: (danger) => alongRay(LAMP.x, LAMP.y, danger.angle),
};
