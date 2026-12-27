// Fifteen skims fill the nova. It never drains by itself, so when to spend it is your call.
export const FULL_CHARGE = 100;
export const CHARGE_PER_SKIM = 7;

export function addCharge(night, amount) {
  const wasFull = night.charge >= FULL_CHARGE;
  night.charge = Math.min(FULL_CHARGE, night.charge + amount);
  if (!wasFull && night.charge >= FULL_CHARGE) night.events.push({ type: 'ready', x: night.moth.x, y: night.moth.y });
}
