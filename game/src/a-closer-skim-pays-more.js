// A skim at the wingtip pays 100; one that nearly scorches the body pays 200. Then the combo.
import { bodyRadius } from './wider-wings-make-you-a-bigger-target.js';
import { growWings, wingReach, wingStage } from './skimming-a-beam-grows-your-wings.js';
import { CHARGE_PER_SKIM, addCharge } from './skims-charge-the-nova.js';
import { raiseCombo } from './skims-in-a-row-raise-the-combo.js';

const BASE = 100;
/** Seconds before the same danger can be skimmed again. */
export const SKIM_AGAIN_AFTER = 0.8;

export function skimPoints(stage, gap) {
  const body = bodyRadius(stage);
  const closeness = 1 - Math.min(1, Math.max(0, (gap - body) / (wingReach(stage) - body)));
  return Math.round((BASE * (1 + closeness)) / 10) * 10;
}

export function skim(night, danger, gap, spark) {
  danger.skimAgainAt = night.time + SKIM_AGAIN_AFTER;
  raiseCombo(night);
  const points = skimPoints(wingStage(night.skims), gap) * night.combo;
  night.score += points;
  addCharge(night, CHARGE_PER_SKIM);
  night.events.push({ type: 'skim', x: spark.x, y: spark.y, points, combo: night.combo });
  growWings(night);
}
