// Three things drift down for the moth, and anything inside the wingspan is gathered:
// nectar pays 300 x combo, dew adds a quarter charge, a blossom gives back a lost heart.
import { ARENA, LAMP } from './the-arena.js';
import { HEARTS } from './a-burn-costs-a-heart-and-the-combo.js';
import { addCharge } from './skims-charge-the-nova.js';
import { heatAt } from './the-night-burns-hotter-in-five-phases.js';
import { between } from './the-same-seed-brings-the-same-night.js';
import { wingReach, wingStage } from './skimming-a-beam-grows-your-wings.js';

const EVERY = 3.2;
const LASTS = 5.5;

export const GIFTS = {
  nectar: { gather(night) { const points = 300 * night.combo; night.score += points; return `+${points}`; } },
  dew: { gather(night) { addCharge(night, 25); return '+25 NOVA'; } },
  blossom: { gather(night) { night.hearts = Math.min(HEARTS, night.hearts + 1); return '+1 HEART'; } },
};

function nextGift(night) {
  const heat = heatAt(night.time);
  if (night.hearts < HEARTS && night.blossomHeat < heat) {
    night.blossomHeat = heat; // At most one blossom a phase.
    return 'blossom';
  }
  return between(night, 0, 1) < 0.6 ? 'nectar' : 'dew';
}

export function driftGifts(night, dt) {
  night.nextGiftIn -= dt;
  if (night.nextGiftIn <= 0) {
    night.nextGiftIn += EVERY;
    const side = between(night, 0, 1) < 0.5 ? -1 : 1;
    const x = LAMP.x + side * between(night, 150, ARENA.right - LAMP.x - 60);
    night.gifts.push({ kind: nextGift(night), x, y: between(night, ARENA.top + 40, ARENA.bottom - 110), age: 0 });
  }
  const reach = wingReach(wingStage(night.skims));
  night.gifts = night.gifts.filter((gift) => {
    gift.age += dt;
    gift.y += 12 * dt;
    if (Math.hypot(gift.x - night.moth.x, gift.y - night.moth.y) < reach) {
      const label = GIFTS[gift.kind].gather(night);
      night.gathered += 1;
      night.events.push({ type: 'gift', kind: gift.kind, x: gift.x, y: gift.y, label });
      return false;
    }
    return gift.age < LASTS;
  });
}
