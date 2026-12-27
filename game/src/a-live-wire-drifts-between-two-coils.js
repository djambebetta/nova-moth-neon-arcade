// Live wire: two coils drift across the sky, slowly turning, with a crackling wire between them.
import { LAMP, inArena } from './the-arena.js';
import { between } from './the-same-seed-brings-the-same-night.js';

const SPEED = 190;
const HALF_LENGTH = 120;
const HALF = 9;
const TURN = 0.9;

export function wireEnds(danger) {
  const dx = Math.cos(danger.angle) * HALF_LENGTH;
  const dy = Math.sin(danger.angle) * HALF_LENGTH;
  return [danger.x - dx, danger.y - dy, danger.x + dx, danger.y + dy];
}

export const wire = {
  throwAt(night) {
    const fromLeft = night.moth.x > LAMP.x;
    return [{
      kind: 'wire', age: 0, x: fromLeft ? -110 : 1390, y: between(night, 200, 640),
      vx: fromLeft ? SPEED : -SPEED, angle: between(night, 0, Math.PI), turn: between(night, 0, 1) < 0.5 ? -TURN : TURN,
    }];
  },
  step(danger, dt) {
    danger.age += dt;
    danger.x += danger.vx * dt;
    danger.angle += danger.turn * dt;
  },
  isLive: () => true,
  isDone: (danger) => danger.x < -120 || danger.x > 1400,
  gap(danger, x, y) {
    const along = (x - danger.x) * Math.cos(danger.angle) + (y - danger.y) * Math.sin(danger.angle);
    const near = Math.min(HALF_LENGTH, Math.max(-HALF_LENGTH, along));
    return Math.hypot(x - danger.x - Math.cos(danger.angle) * near, y - danger.y - Math.sin(danger.angle) * near) - HALF;
  },
  pieces(danger) {
    const [ax, ay, bx, by] = wireEnds(danger);
    return [0, 0.25, 0.5, 0.75, 1].map((t) => [ax + (bx - ax) * t, ay + (by - ay) * t]).filter(([x, y]) => inArena(x, y));
  },
};
