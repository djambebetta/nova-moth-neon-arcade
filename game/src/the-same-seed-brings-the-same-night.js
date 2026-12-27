// All chance in the run comes from one number kept in the night itself (a mulberry32 step), so the
// same seed and the same key presses always play out the same way.
export function roll(night) {
  night.dice = (night.dice + 0x6d2b79f5) | 0;
  let t = Math.imul(night.dice ^ (night.dice >>> 15), 1 | night.dice);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function between(night, low, high) {
  return low + roll(night) * (high - low);
}

export function pick(night, list) {
  return list[Math.floor(roll(night) * list.length)];
}
