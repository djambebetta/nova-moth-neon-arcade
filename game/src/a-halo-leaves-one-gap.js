// Halo: a ring of fire grows out of the lamp with a single opening. The opening narrows with heat.
import { LAMP, inArena } from './the-arena.js';
import { between } from './the-same-seed-brings-the-same-night.js';
import { heatAt, phaseAt } from './the-night-burns-hotter-in-five-phases.js';

const HALF = 8;
const GROWS = 250;
const END = 780;

export function angleBetween(a, b) {
  return Math.atan2(Math.sin(a - b), Math.cos(a - b));
}

export const halo = {
  throwAt(night) {
    const toMoth = Math.atan2(night.moth.y - LAMP.y, night.moth.x - LAMP.x);
    const aside = between(night, 0.25, 0.8) * (between(night, 0, 1) < 0.5 ? -1 : 1);
    return [{
      kind: 'halo', age: 0, warn: phaseAt(night.time).warning, r: LAMP.r,
      opening: toMoth + aside, half: 0.56 - 0.04 * heatAt(night.time),
    }];
  },
  step(danger, dt) {
    danger.age += dt;
    if (danger.age >= danger.warn) danger.r += GROWS * dt;
  },
  isLive: (danger) => danger.age >= danger.warn,
  isDone: (danger) => danger.r >= END,
  gap(danger, x, y) {
    const dx = x - LAMP.x;
    const dy = y - LAMP.y;
    const off = angleBetween(Math.atan2(dy, dx), danger.opening);
    if (Math.abs(off) >= danger.half) return Math.abs(Math.hypot(dx, dy) - danger.r) - HALF;
    const lip = danger.opening + Math.sign(off || 1) * danger.half;
    return Math.hypot(dx - Math.cos(lip) * danger.r, dy - Math.sin(lip) * danger.r) - HALF;
  },
  pieces(danger) {
    const found = [];
    for (let a = danger.half; a < Math.PI * 2 - danger.half; a += 0.35) {
      found.push([LAMP.x + Math.cos(danger.opening + a) * danger.r, LAMP.y + Math.sin(danger.opening + a) * danger.r]);
    }
    return found.filter(([x, y]) => inArena(x, y));
  },
};
