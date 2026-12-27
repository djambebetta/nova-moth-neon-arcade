// Flight: arrows set a direction, the moth eases into it, and lets go just as softly.
import { ARENA } from './the-arena.js';

export const FLY_SPEED = 440;
const EASE = 12;

export function fly(moth, across, down, dt) {
  const long = Math.hypot(across, down) || 1;
  const ease = Math.min(1, EASE * dt);
  moth.vx += ((across / long) * FLY_SPEED - moth.vx) * ease;
  moth.vy += ((down / long) * FLY_SPEED - moth.vy) * ease;
  moth.x = Math.min(ARENA.right, Math.max(ARENA.left, moth.x + moth.vx * dt));
  moth.y = Math.min(ARENA.bottom, Math.max(ARENA.top, moth.y + moth.vy * dt));
}
