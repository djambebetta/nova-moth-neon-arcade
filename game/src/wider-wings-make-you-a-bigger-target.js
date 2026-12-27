// The price of the hook: the body that burns grows with the wings that skim.
import { wingStage } from './skimming-a-beam-grows-your-wings.js';

export function bodyRadius(stage) {
  return 9 + 2 * stage;
}

/** True when a danger whose edge is `gap` pixels from the moth's centre is touching its body. */
export function isBurning(night, gap) {
  return gap < bodyRadius(wingStage(night.skims));
}
