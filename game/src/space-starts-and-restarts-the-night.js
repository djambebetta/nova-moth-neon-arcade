// Title, run, pause, game over and round again: Space (or Enter) moves the game along. This file
// joins the screens, the keys, the sounds and the clock; what happens inside a run is up to the rules.
import { STEP, newNight, stepNight } from './one-night-one-run.js';
import { stageShot } from './a-scripted-moth-flies-the-screenshots.js';
import { newSparks, stepSparks } from './sparks-fly-off-every-skim.js';
import { createPainter } from './the-run-as-you-see-it.js';
import { createFrameWatch } from './a-slow-machine-gets-a-lighter-picture.js';
import { listen } from './arrows-fly-and-space-fires.js';
import { createSounds } from './every-rule-has-its-own-sound.js';
import { keepBest, loadBest } from './the-best-score-is-kept.js';

/** A stalled tab drops time instead of replaying it all at once. */
const LONGEST_FRAME = 0.1;
/** The moment of the title animation, and of the game-over one, that ?shot= paints. */
const SHOT_CLOCK = 2.6;
const REST_BEFORE_RESTART = 0.7;

const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const painter = createPainter(document.getElementById('game'));
const status = document.getElementById('status');

/** ?shot=title|play|nova|over: play the scene out by the rules, paint it, raise the flag. */
function paintShot(name) {
  const fx = newSparks();
  const night = name === 'title' ? null : stageShot(name, seedParam || 1, (now) => stepSparks(fx, now, STEP));
  const screen = name === 'title' ? 'title' : night.over ? 'over' : 'play';
  painter.draw({ screen, night, fx, clock: SHOT_CLOCK, best: night?.score ?? 0, isBest: true });
  window.__game = { screen, night };
  requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; }));
}

function playGame() {
  const keys = listen(window);
  const sounds = createSounds();
  const lookFor = createFrameWatch();
  let screen = 'title';
  let night = null;
  let fx = newSparks();
  let best = loadBest();
  let isBest = false;
  let clock = 0;
  let owed = 0;
  let overFor = 0;
  let novaPressed = false;
  let last = performance.now();
  const say = (words) => { status.textContent = words; };

  function start() {
    night = newNight(Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 2 ** 31));
    fx = newSparks();
    owed = 0;
    novaPressed = false;
    screen = 'play';
    say('Playing. Sixty seconds, three hearts.');
  }

  function finish() {
    screen = 'over';
    overFor = 0;
    isBest = night.score > best;
    if (isBest) {
      best = night.score;
      keepBest(best);
    }
    say(`Game over. Score ${night.score}. Best ${best}. Press Space to fly again.`);
  }

  function handle(pressed) {
    if (pressed.size > 0) sounds.wake();
    if (pressed.has('KeyM')) sounds.toggle();
    const go = pressed.has('Space') || pressed.has('Enter');
    if (screen === 'play') {
      if (pressed.has('KeyP') || pressed.has('Escape')) screen = 'paused';
      else if (go) novaPressed = true;
    } else if (screen === 'paused') {
      if (go || pressed.has('KeyP') || pressed.has('Escape')) screen = 'play';
    } else if (go && (screen === 'title' || overFor > REST_BEFORE_RESTART)) start();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const passed = Math.min(LONGEST_FRAME, (now - last) / 1000);
    last = now;
    clock += passed;
    overFor += passed;
    handle(keys.takePresses());
    if (screen === 'play') owed += passed;
    while (screen === 'play' && owed >= STEP) {
      stepNight(night, { ...keys.direction(), nova: novaPressed });
      novaPressed = false;
      stepSparks(fx, night, STEP);
      sounds.hear(night.events);
      owed -= STEP;
      if (night.over) finish();
    }
    painter.draw({ screen, night, fx, clock, best, isBest, look: lookFor(passed) });
    window.__game = { screen, night };
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'play') screen = 'paused'; });
  say('Nova Moth. Press Space to fly.');
  requestAnimationFrame(frame);
}

export function openTheNight() {
  if (params.get('shot')) paintShot(params.get('shot'));
  else playGame();
}
