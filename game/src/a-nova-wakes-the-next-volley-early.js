// The nova's price: a cleared sky does not stay clear. The lamp answers in under a second, and the
// ring that is still spreading passes straight through whatever was thrown after it left the moth.
export const WOKEN_IN = 0.9;

export function wakeNextVolley(night) {
  night.nextVolleyIn = Math.min(night.nextVolleyIn, WOKEN_IN);
}

export function outlivesNova(danger, nova) {
  return danger.bornAt >= nova.firedAt;
}
