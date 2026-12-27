// Careful flying is worth something too: every heart still lit at dawn pays 5,000.
export const POINTS_PER_HEART = 5000;

export function payHearts(night) {
  night.heartPay = night.hearts * POINTS_PER_HEART;
  night.score += night.heartPay;
}
