// Three hearts. A burn takes one, drops the combo to x1 and spills half the charge. Wings stay.
export const HEARTS = 3;
const SAFE_SECONDS = 1.6;

export function burn(night) {
  if (night.safeFor > 0 || night.over) return false;
  night.hearts -= 1;
  night.burns += 1;
  night.combo = 1;
  night.warmFor = 0;
  night.charge = Math.floor(night.charge / 2);
  night.safeFor = SAFE_SECONDS;
  night.events.push({ type: 'burn', x: night.moth.x, y: night.moth.y, hearts: night.hearts });
  if (night.hearts === 0) endBurnt(night);
  return true;
}

function endBurnt(night) {
  night.over = 'burnt';
  night.events.push({ type: 'over', how: 'burnt' });
}
