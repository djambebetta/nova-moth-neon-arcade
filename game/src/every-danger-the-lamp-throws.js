// The lamp's whole arsenal by name. Each danger answers the same questions: is it live, is it done,
// how far is its edge from a point, and where does it break into gold.
import { lance } from './a-lance-warns-then-fires-across-the-sky.js';
import { sweep } from './a-sweep-turns-around-the-lamp.js';
import { halo } from './a-halo-leaves-one-gap.js';
import { ember, spiral } from './embers-spiral-out-of-the-lamp.js';
import { flare } from './a-flare-bursts-into-embers.js';
import { comet } from './a-comet-crosses-the-whole-sky.js';
import { shutters } from './shutters-close-and-leave-a-slit.js';
import { wire } from './a-live-wire-drifts-between-two-coils.js';

export const DANGERS = { lance, sweep, halo, spiral, ember, flare, comet, shutters, wire };

/** The ones the lamp throws itself; embers only ever come out of a spiral or a flare. */
export const THROWN = Object.keys(DANGERS).filter((name) => DANGERS[name].throwAt);

export function stepDangers(night, dt) {
  const thrown = [];
  for (const danger of night.dangers) DANGERS[danger.kind].step(danger, dt, thrown);
  for (const danger of thrown) danger.bornAt = night.time;
  night.dangers = night.dangers.filter((danger) => !DANGERS[danger.kind].isDone(danger)).concat(thrown);
}
