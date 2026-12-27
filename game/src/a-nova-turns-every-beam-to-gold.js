// Space with a full charge: a ring leaves the moth, and every danger already in the sky breaks
// into gold as it is reached.
import { FULL_CHARGE } from './skims-charge-the-nova.js';
import { outlivesNova, wakeNextVolley } from './a-nova-wakes-the-next-volley-early.js';
import { DANGERS } from './every-danger-the-lamp-throws.js';
import { dropGold } from './gold-flies-to-you-and-pays-the-combo.js';

const RING_SPEED = 1500;
const RING_END = 1500;
const SAFE_SECONDS = 1.1;
export const POINTS_PER_SHATTER = 200;

export function fireNova(night) {
  if (night.charge < FULL_CHARGE || night.nova) return false;
  night.charge = 0;
  night.novas += 1;
  night.nova = { x: night.moth.x, y: night.moth.y, r: 0, shattered: 0, firedAt: night.time };
  night.safeFor = Math.max(night.safeFor, SAFE_SECONDS);
  night.events.push({ type: 'nova', x: night.moth.x, y: night.moth.y });
  wakeNextVolley(night);
  return true;
}

export function spreadNova(night, dt) {
  const nova = night.nova;
  if (!nova) return;
  nova.r += RING_SPEED * dt;
  night.dangers = night.dangers.filter((danger) => {
    const kind = DANGERS[danger.kind];
    const reached = !outlivesNova(danger, nova) && kind.gap(danger, nova.x, nova.y) <= nova.r;
    if (!reached) return true;
    const points = POINTS_PER_SHATTER * night.combo;
    night.score += points;
    nova.shattered += 1;
    night.shattered += 1;
    for (const [x, y] of kind.pieces(danger)) dropGold(night, x, y);
    night.events.push({ type: 'shatter', danger, count: nova.shattered });
    return false;
  });
  if (nova.r >= RING_END) night.nova = null;
}
