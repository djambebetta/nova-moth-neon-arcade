// Flare: a pod lights up, burns for most of a second, then bursts into a ring of embers. Leave
// before it does.
import { ARENA, LAMP } from './the-arena.js';
import { between } from './the-same-seed-brings-the-same-night.js';
import { heatAt } from './the-night-burns-hotter-in-five-phases.js';
import { makeEmber } from './embers-spiral-out-of-the-lamp.js';

const SWELLS = 1.25;
const SPEED = 260;
const TURNS = 0.2;
export const POD_RADIUS = 20;
export const POD_BURNS_FROM = 0.4;

/** Which way each ember of the burst will fly. */
export function burstAngles(danger) {
  return Array.from({ length: danger.embers }, (_, i) => (i * Math.PI * 2) / danger.embers + TURNS);
}

export const flare = {
  throwAt(night) {
    let x;
    let y;
    do {
      x = between(night, ARENA.left + 60, ARENA.right - 60);
      y = between(night, ARENA.top + 50, ARENA.bottom - 50);
    } while (Math.hypot(x - LAMP.x, y - LAMP.y) < 170 || Math.hypot(x - night.moth.x, y - night.moth.y) < 150);
    return [{ kind: 'flare', age: 0, warn: SWELLS, x, y, embers: 7 + heatAt(night.time) }];
  },
  step(danger, dt, thrown) {
    danger.age += dt;
    if (danger.age < danger.warn) return;
    for (const angle of burstAngles(danger)) thrown.push(makeEmber(danger.x, danger.y, angle, SPEED));
  },
  isLive: (danger) => danger.age >= POD_BURNS_FROM,
  isDone: (danger) => danger.age >= danger.warn,
  gap: (danger, x, y) => Math.hypot(x - danger.x, y - danger.y) - POD_RADIUS,
  pieces: (danger) => [[danger.x - 14, danger.y], [danger.x + 14, danger.y], [danger.x, danger.y - 14]],
};
