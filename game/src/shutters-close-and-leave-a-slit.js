// Shutters: two walls of light slide in from opposite sides and stop with a slit between them.
import { ARENA, VIEW } from './the-arena.js';
import { between } from './the-same-seed-brings-the-same-night.js';
import { phaseAt } from './the-night-burns-hotter-in-five-phases.js';

const CLOSES = 0.7;
const HOLDS = 0.6;
const OPENS = 0.4;
const HALF_SLIT = 105;

export const shutters = {
  alone: true,
  throwAt(night) {
    const upright = between(night, 0, 1) < 0.5;
    const at = upright ? night.moth.x : night.moth.y;
    const low = (upright ? ARENA.left : ARENA.top) + 130;
    const high = (upright ? ARENA.right : ARENA.bottom) - 130;
    const slit = Math.min(high, Math.max(low, at + between(night, -200, 200)));
    const danger = { kind: 'shutters', age: 0, warn: phaseAt(night.time).warning + 0.15, upright, slit, low: 0, high: 0 };
    place(danger);
    return [danger];
  },
  step(danger, dt) {
    danger.age += dt;
    place(danger);
  },
  isLive: (danger) => danger.age >= danger.warn,
  isDone: (danger) => danger.age >= danger.warn + CLOSES + HOLDS + OPENS,
  gap(danger, x, y) {
    const at = danger.upright ? x : y;
    return Math.max(0, Math.min(at - danger.low, danger.high - at));
  },
  pieces(danger) {
    const found = [];
    for (let along = 160; along < (danger.upright ? 700 : 1240); along += 110) {
      for (const edge of [danger.low, danger.high]) found.push(danger.upright ? [edge, along] : [along, edge]);
    }
    return found;
  },
};

/** Where the two walls stand: outside, sliding in, holding at the slit, or sliding out again. */
function place(danger) {
  const t = danger.age - danger.warn;
  let shut = 0;
  if (t > 0) shut = Math.min(1, t / CLOSES);
  if (t > CLOSES + HOLDS) shut = Math.max(0, 1 - (t - CLOSES - HOLDS) / OPENS);
  const far = danger.upright ? VIEW.width : VIEW.height;
  danger.low = (danger.slit - HALF_SLIT) * shut;
  danger.high = far - (far - danger.slit - HALF_SLIT) * shut;
}

export function slitOf(danger) {
  return [danger.slit - HALF_SLIT, danger.slit + HALF_SLIT];
}
