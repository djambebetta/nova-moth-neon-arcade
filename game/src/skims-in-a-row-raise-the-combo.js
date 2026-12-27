// Each skim adds one to the combo, which multiplies everything you earn. Stop skimming and it
// cools, one step at a time.
export const COMBO_CAP = 12;
export const STAYS_WARM = 2.6;
const COOLS_EVERY = 0.45;

export function raiseCombo(night) {
  night.combo = Math.min(COMBO_CAP, night.combo + 1);
  night.bestCombo = Math.max(night.bestCombo, night.combo);
  night.warmFor = STAYS_WARM;
}

export function coolCombo(night, dt) {
  if (night.combo === 1) return;
  night.warmFor -= dt;
  if (night.warmFor > 0) return;
  night.combo -= 1;
  night.warmFor = night.combo === 1 ? 0 : COOLS_EVERY;
}
