// Spiral: the lamp spins and spits embers from two or more arms. Slip between the arms.
import { LAMP, inArena, outOfSight } from './the-arena.js';
import { between } from './the-same-seed-brings-the-same-night.js';
import { heatAt } from './the-night-burns-hotter-in-five-phases.js';

const WARN = 0.6;
const SPITS_FOR = 1.7;
const EVERY = 0.17;
const SPEED = 235;

export const EMBER_RADIUS = 10;

export function makeEmber(x, y, angle, speed) {
  return { kind: 'ember', age: 0, x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed };
}

export const ember = {
  step(danger, dt) {
    danger.age += dt;
    danger.x += danger.vx * dt;
    danger.y += danger.vy * dt;
  },
  isLive: () => true,
  isDone: (danger) => outOfSight(danger.x, danger.y),
  gap: (danger, x, y) => Math.hypot(x - danger.x, y - danger.y) - EMBER_RADIUS,
  pieces: (danger) => (inArena(danger.x, danger.y) ? [[danger.x, danger.y]] : []),
};

export const spiral = {
  alone: true,
  notBefore: 7,
  throwAt(night) {
    return [{
      kind: 'spiral', age: 0, warn: WARN, spat: 0, arms: heatAt(night.time) >= 4 ? 3 : 2,
      angle: between(night, 0, Math.PI * 2), turn: between(night, 0, 1) < 0.5 ? -0.34 : 0.34,
    }];
  },
  step(danger, dt, thrown) {
    danger.age += dt;
    while (danger.age >= danger.warn + danger.spat * EVERY && danger.spat * EVERY < SPITS_FOR) {
      for (let arm = 0; arm < danger.arms; arm += 1) {
        const angle = danger.angle + danger.spat * danger.turn + (arm * Math.PI * 2) / danger.arms;
        thrown.push(makeEmber(LAMP.x + Math.cos(angle) * LAMP.r, LAMP.y + Math.sin(angle) * LAMP.r, angle, SPEED));
      }
      danger.spat += 1;
    }
  },
  isLive: () => false,
  isDone: (danger) => danger.age >= danger.warn + SPITS_FOR,
  gap: (danger, x, y) => Math.hypot(x - LAMP.x, y - LAMP.y),
  pieces: () => [],
};
