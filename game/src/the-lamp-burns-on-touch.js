// The lamp sits in the middle of everything. Fly into it and it burns you and throws you back.
import { LAMP } from './the-arena.js';
import { burn } from './a-burn-costs-a-heart-and-the-combo.js';
import { isBurning } from './wider-wings-make-you-a-bigger-target.js';

export function touchLamp(night) {
  const moth = night.moth;
  const dx = moth.x - LAMP.x;
  const dy = moth.y - LAMP.y;
  const far = Math.hypot(dx, dy) || 1;
  if (!isBurning(night, far - LAMP.r)) return;
  moth.vx = (dx / far) * 520;
  moth.vy = (dy / far || -1) * 520;
  burn(night);
}
