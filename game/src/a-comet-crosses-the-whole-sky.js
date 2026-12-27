// Comet: its lane lights up first, then a ball of fire the size of a moth tears along it.
import { inArena } from './the-arena.js';
import { between } from './the-same-seed-brings-the-same-night.js';
import { phaseAt } from './the-night-burns-hotter-in-five-phases.js';

export const COMET_RADIUS = 32;
const SPEED = 820;
const START = 900;

export const comet = {
  throwAt(night) {
    const angle = between(night, -0.45, 0.45) + (between(night, 0, 1) < 0.5 ? 0 : Math.PI);
    const aside = between(night, -70, 70);
    const laneX = night.moth.x - Math.sin(angle) * aside;
    const laneY = night.moth.y + Math.cos(angle) * aside;
    return [{
      kind: 'comet', age: 0, warn: phaseAt(night.time).warning, angle, laneX, laneY,
      x: laneX - Math.cos(angle) * START, y: laneY - Math.sin(angle) * START, flown: 0,
    }];
  },
  step(danger, dt) {
    danger.age += dt;
    if (danger.age < danger.warn) return;
    danger.flown += SPEED * dt;
    danger.x += Math.cos(danger.angle) * SPEED * dt;
    danger.y += Math.sin(danger.angle) * SPEED * dt;
  },
  isLive: (danger) => danger.age >= danger.warn,
  isDone: (danger) => danger.flown >= START * 2.2,
  gap: (danger, x, y) => Math.hypot(x - danger.x, y - danger.y) - COMET_RADIUS,
  pieces(danger) {
    const found = [];
    for (let back = 0; back < 6; back += 1) {
      found.push([danger.x - Math.cos(danger.angle) * back * 34, danger.y - Math.sin(danger.angle) * back * 34]);
    }
    return found.filter(([x, y]) => inArena(x, y));
  },
};
