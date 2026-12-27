// The clock counts down from 60. Reach zero with a heart left and you have outflown the night.
import { payHearts } from './hearts-left-pay-at-dawn.js';

export const RUN_SECONDS = 60;

export function secondsLeft(night) {
  return Math.max(0, RUN_SECONDS - night.time);
}

export function runClock(night, dt) {
  night.time = Math.min(RUN_SECONDS, night.time + dt);
  if (night.time < RUN_SECONDS - 1e-9 || night.over) return;
  night.time = RUN_SECONDS;
  night.over = 'dawn';
  payHearts(night);
  night.events.push({ type: 'over', how: 'dawn' });
}
