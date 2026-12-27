// The hook. A skim is a live danger passing inside your wingspan without touching your body.
// Every few skims the wings grow a stage, and they stay grown until the run ends.

/** Skims needed to reach wing stage 1, 2, 3 ... The last entry is the widest the wings get. */
export const SKIMS_PER_STAGE = [0, 4, 10, 18, 28, 40, 54];
export const WING_STAGES = SKIMS_PER_STAGE.length;

export function wingStage(skims) {
  let stage = 1;
  while (stage < WING_STAGES && skims >= SKIMS_PER_STAGE[stage]) stage += 1;
  return stage;
}

/** Half a wingspan, in pixels: how far away a beam can be and still count as a skim. */
export function wingReach(stage) {
  return 50 + 12 * stage;
}

/** Counts one skim and says whether it made the wings grow. */
export function growWings(night) {
  const before = wingStage(night.skims);
  night.skims += 1;
  const after = wingStage(night.skims);
  if (after === before) return false;
  night.events.push({ type: 'grow', x: night.moth.x, y: night.moth.y, stage: after });
  return true;
}
