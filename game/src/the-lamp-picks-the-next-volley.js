// The lamp throws on a beat set by the phase, never repeats its last throw when it has a choice,
// and keeps the big set pieces (sweep, spiral, shutters) one at a time so there is always a way out.
// Some dangers also wait a while before their first throw, to let a new pilot find the arrows.
import { DANGERS } from './every-danger-the-lamp-throws.js';
import { phaseAt } from './the-night-burns-hotter-in-five-phases.js';
import { pick } from './the-same-seed-brings-the-same-night.js';

export function throwVolleys(night, dt) {
  night.nextVolleyIn -= dt;
  if (night.nextVolleyIn > 0) return;
  const phase = phaseAt(night.time);
  const allowed = phase.throws.filter((name) => {
    if (night.time < (DANGERS[name].notBefore ?? 0)) return false;
    if (DANGERS[name].alone && night.dangers.some((danger) => danger.kind === name)) return false;
    return name !== night.lastThrow;
  });
  const name = pick(night, allowed.length > 0 ? allowed : ['lance']);
  for (const danger of DANGERS[name].throwAt(night)) night.dangers.push({ ...danger, bornAt: night.time });
  night.lastThrow = name;
  night.volleys += 1;
  night.nextVolleyIn += phase.every;
}
