// Checks the rules of the game without a browser: node scripts/ruleTest.mjs
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { STEP, newNight, stepNight } from '../game/src/one-night-one-run.js';
import { DANGERS, THROWN } from '../game/src/every-danger-the-lamp-throws.js';
import { PHASES, heatAt } from '../game/src/the-night-burns-hotter-in-five-phases.js';
import { SKIMS_PER_STAGE, WING_STAGES, wingReach, wingStage } from '../game/src/skimming-a-beam-grows-your-wings.js';
import { bodyRadius } from '../game/src/wider-wings-make-you-a-bigger-target.js';
import { CHARGE_PER_SKIM, FULL_CHARGE } from '../game/src/skims-charge-the-nova.js';
import { COMBO_CAP } from '../game/src/skims-in-a-row-raise-the-combo.js';
import { skimPoints } from '../game/src/a-closer-skim-pays-more.js';
import { POINTS_PER_SHATTER } from '../game/src/a-nova-turns-every-beam-to-gold.js';
import { WOKEN_IN, outlivesNova } from '../game/src/a-nova-wakes-the-next-volley-early.js';
import { POD_BURNS_FROM, POD_RADIUS } from '../game/src/a-flare-bursts-into-embers.js';
import { GOLD_POINTS, dropGold } from '../game/src/gold-flies-to-you-and-pays-the-combo.js';
import { HEARTS } from '../game/src/a-burn-costs-a-heart-and-the-combo.js';
import { POINTS_PER_HEART } from '../game/src/hearts-left-pay-at-dawn.js';
import { rankFor } from '../game/src/your-score-names-your-moth.js';
import { LAMP } from '../game/src/the-arena.js';
import { createPilot, stageShot, threats } from '../game/src/a-scripted-moth-flies-the-screenshots.js';
import { newSparks, stepSparks } from '../game/src/sparks-fly-off-every-skim.js';
import { READY } from '../game/src/the-hud-shows-score-clock-level-and-hearts.js';
import { countStrip } from '../game/src/the-title-tells-you-what-a-skim-does.js';
import { verdict } from '../game/src/the-game-over-screen-adds-up-the-run.js';

const STILL = { across: 0, down: 0, nova: false };
const NOVA = { ...STILL, nova: true };
let passed = 0;
function test(name, check) {
  check();
  passed += 1;
  console.log(`ok ${passed} ${name}`);
}

/** A night with nothing in it and no volley due, for looking at one rule at a time. */
function quiet() {
  const night = newNight(1);
  Object.assign(night, { nextVolleyIn: 999, nextGiftIn: 999 });
  Object.assign(night.moth, { x: 300, y: 300 });
  return night;
}
/** A lance already burning, `gap` pixels from the moth to its edge. */
const lanceAt = (night, gap) => ({ kind: 'lance', age: 1, warn: 1, angle: 0, x: 0, y: night.moth.y - gap - 9 });
const run = (night, seconds, keys = STILL) => { for (let i = 0; i < Math.round(seconds / STEP); i += 1) stepNight(night, keys); };

test('the clock ends the run at exactly 60 seconds, and hearts pay', () => {
  const night = quiet();
  run(night, 59.9);
  assert.equal(night.over, null);
  run(night, 0.2);
  assert.equal(night.over, 'dawn');
  assert.equal(night.time, 60);
  assert.equal(night.score, HEARTS * POINTS_PER_HEART);
  assert.match(verdict(night), /^3 HEARTS LEFT AT DAWN PAID 15,000$/);
});

test('nothing moves after the run is over', () => {
  const night = quiet();
  run(night, 61);
  const frozen = JSON.stringify(night);
  run(night, 1, { across: 1, down: 0, nova: true });
  assert.equal(JSON.stringify(night), frozen);
});

test('the five phases come in order, each faster, with less warning, and all dangers get used', () => {
  assert.deepEqual([0, 12, 24, 36, 48].map(heatAt), [1, 2, 3, 4, 5]);
  for (let i = 1; i < PHASES.length; i += 1) {
    assert.ok(PHASES[i].every < PHASES[i - 1].every);
    assert.ok(PHASES[i].warning < PHASES[i - 1].warning);
  }
  assert.deepEqual([...new Set(PHASES.flatMap((phase) => phase.throws))].sort(), [...THROWN].sort());
});

test('the lamp really throws more as the night goes on', () => {
  const thrown = PHASES.map(() => 0);
  for (let seed = 1; seed <= 30; seed += 1) {
    const night = newNight(seed);
    while (night.time < 59.9) {
      night.hearts = HEARTS;
      const before = night.volleys;
      stepNight(night, STILL);
      thrown[heatAt(night.time) - 1] += night.volleys - before;
    }
  }
  for (let i = 1; i < thrown.length; i += 1) assert.ok(thrown[i] > thrown[i - 1], thrown.join());
});

test('a skim scores, charges the nova, raises the combo and counts toward wider wings', () => {
  const night = quiet();
  night.dangers.push(lanceAt(night, 40));
  stepNight(night, STILL);
  assert.equal(night.skims, 1);
  assert.equal(night.combo, 2);
  assert.equal(night.charge, CHARGE_PER_SKIM);
  assert.equal(night.score, skimPoints(1, 40) * 2);
  assert.equal(night.hearts, HEARTS);
});

test('a warning neither burns nor pays', () => {
  const night = quiet();
  night.dangers.push({ ...lanceAt(night, -9), age: 0, warn: 5 });
  run(night, 1);
  assert.equal(night.skims, 0);
  assert.equal(night.hearts, HEARTS);
});

test('a closer skim pays more, from 100 to 200', () => {
  assert.equal(skimPoints(1, wingReach(1)), 100);
  assert.equal(skimPoints(1, bodyRadius(1)), 200);
  assert.ok(skimPoints(3, 30) > skimPoints(3, 60));
});

test('wings grow at the listed skims, stay grown after a burn, and grow the body that burns', () => {
  SKIMS_PER_STAGE.forEach((skims, i) => assert.equal(wingStage(skims), i + 1));
  assert.equal(wingStage(9999), WING_STAGES);
  const gap = (bodyRadius(1) + bodyRadius(WING_STAGES)) / 2;
  const small = quiet();
  small.dangers.push(lanceAt(small, gap));
  stepNight(small, STILL);
  assert.equal(small.burns, 0);
  const wide = quiet();
  wide.skims = SKIMS_PER_STAGE.at(-1);
  wide.dangers.push(lanceAt(wide, gap));
  stepNight(wide, STILL);
  assert.equal(wide.burns, 1);
  assert.equal(wingStage(wide.skims), WING_STAGES);
});

test('the combo stops at its cap and cools when you stop skimming', () => {
  const night = quiet();
  for (let i = 0; i < COMBO_CAP + 5; i += 1) {
    night.dangers = [lanceAt(night, 50)];
    stepNight(night, STILL);
  }
  assert.equal(night.combo, COMBO_CAP);
  night.dangers = [];
  run(night, 2);
  assert.equal(night.combo, COMBO_CAP);
  run(night, 10);
  assert.equal(night.combo, 1);
});

test('a burn costs a heart, the combo and half the charge, then leaves a moment of safety', () => {
  const night = quiet();
  Object.assign(night, { combo: 7, warmFor: 2, charge: 80 });
  night.dangers.push(lanceAt(night, 0));
  run(night, 0.5);
  assert.equal(night.hearts, HEARTS - 1);
  assert.equal(night.combo, 1);
  assert.equal(night.charge, 40);
});

test('the stake on screen is true: at full combo a wing skim keeps it, a body hit loses it', () => {
  const night = quiet();
  for (let i = 0; i < COMBO_CAP; i += 1) {
    night.dangers = [lanceAt(night, 50)];
    stepNight(night, STILL);
    night.call.left = 0; // Let the skim speak over "wings grew".
  }
  night.dangers = [lanceAt(night, bodyRadius(wingStage(night.skims)) + 5)];
  stepNight(night, STILL);
  assert.equal(night.combo, COMBO_CAP, 'a beam across the wing, just clear of the body, costs nothing');
  assert.equal(night.hearts, HEARTS);
  assert.equal(night.call.words, `KEEP BODY CLEAR OR LOSE ×${COMBO_CAP}`);
  assert.equal(night.call.stake, true);
  night.dangers = [lanceAt(night, bodyRadius(wingStage(night.skims)) - 1)];
  stepNight(night, STILL);
  assert.equal(night.burns, 1);
  assert.equal(night.combo, 1, 'the combo is back to x1');
  assert.equal(night.call.stake, false, 'and the line no longer promises a combo that is gone');
});

test('the third burn ends the run early', () => {
  const night = quiet();
  for (let i = 0; i < HEARTS; i += 1) {
    night.safeFor = 0;
    night.dangers = [lanceAt(night, 0)];
    stepNight(night, STILL);
  }
  assert.equal(night.over, 'burnt');
  assert.ok(night.time < 1);
  assert.match(verdict(night), /^THE LAMP GOT YOU WITH 60 SECONDS LEFT$/);
});

test('the lamp itself burns and throws the moth back', () => {
  const night = quiet();
  Object.assign(night.moth, { x: LAMP.x - 60, y: LAMP.y });
  stepNight(night, STILL);
  assert.equal(night.burns, 1);
  assert.ok(night.moth.vx < 0);
});

test('Space does nothing until the nova is full', () => {
  const night = quiet();
  night.charge = FULL_CHARGE - 1;
  stepNight(night, NOVA);
  assert.equal(night.novas, 0);
});

test('a nova shatters every danger into gold, spends the charge and wakes the next volley', () => {
  const night = quiet();
  Object.assign(night, { charge: FULL_CHARGE, combo: 4, warmFor: 5 });
  night.dangers.push(lanceAt(night, 200), DANGERS.halo.throwAt(night)[0]);
  stepNight(night, NOVA);
  assert.equal(night.novas, 1);
  assert.equal(night.charge, 0);
  assert.ok(night.nextVolleyIn <= WOKEN_IN);
  night.nextVolleyIn = 999;
  for (let i = 0; i < 60 && night.nova; i += 1) stepNight(night, STILL);
  assert.equal(night.dangers.length, 0);
  assert.equal(night.shattered, 2);
  assert.ok(night.score >= 2 * POINTS_PER_SHATTER * 4);
  run(night, 2);
  assert.ok(night.goldCaught > 5);
  assert.equal(night.gold.length, 0);
});

test('a nova never touches what the lamp throws after it fired: a beam on its way, or an ember just spat', () => {
  const night = quiet();
  Object.assign(night, { charge: FULL_CHARGE, nextVolleyIn: 0.2 });
  night.dangers.push(lanceAt(night, 200), { kind: 'flare', age: 1.2, warn: 1.25, x: 800, y: 400, embers: 8 });
  stepNight(night, NOVA);
  const nova = night.nova;
  while (night.nova) stepNight(night, STILL);
  assert.ok(nova.r >= 1500, 'the ring crossed the whole sky');
  const left = night.dangers;
  assert.equal(night.shattered, 1, 'only the lance was there to break when the ring came by');
  assert.equal(left.filter((danger) => danger.kind === 'ember').length, 8);
  assert.ok(left.some((danger) => danger.kind !== 'ember'), 'the woken volley is still coming');
  assert.ok(left.every((danger) => outlivesNova(danger, nova)));
});

test('the opening is gentle: one danger at a time, no spiral for seven seconds, no burn in five for a moth that stands still', () => {
  for (let seed = 1; seed <= 100; seed += 1) {
    const night = newNight(seed);
    while (night.time < 7 - STEP) {
      stepNight(night, STILL);
      assert.ok(night.dangers.length <= 1 && night.dangers.every((danger) => danger.kind === 'lance'));
      if (night.time < 5) assert.equal(night.burns, 0);
    }
  }
});

test('a flare pod burns exactly while it is drawn solid', () => {
  const pod = { kind: 'flare', age: 0, warn: 1.25, x: 300, y: 300, embers: 8 };
  assert.equal(DANGERS.flare.isLive({ ...pod, age: POD_BURNS_FROM - 0.01 }), false);
  assert.equal(DANGERS.flare.isLive({ ...pod, age: POD_BURNS_FROM }), true);
  assert.equal(Math.round(DANGERS.flare.gap(pod, 300 + POD_RADIUS, 300)), 0);
});

test('gold pays its worth times the combo', () => {
  const night = quiet();
  Object.assign(night, { combo: 5, warmFor: 9 });
  dropGold(night, night.moth.x + 80, night.moth.y);
  run(night, 1);
  assert.equal(night.score, GOLD_POINTS * 5);
});

test('nectar pays, dew charges, a blossom heals, and wider wings gather from further away', () => {
  const night = quiet();
  Object.assign(night, { hearts: 1, combo: 2, warmFor: 9 });
  const { x, y } = night.moth;
  night.gifts.push({ kind: 'nectar', x, y, age: 0 }, { kind: 'dew', x, y, age: 0 }, { kind: 'blossom', x, y, age: 0 });
  stepNight(night, STILL);
  assert.deepEqual([night.score, night.charge, night.hearts], [600, 25, 2]);
  const far = (skims) => {
    const other = quiet();
    other.skims = skims;
    other.gifts.push({ kind: 'dew', x: x + 100, y, age: 0 });
    stepNight(other, STILL);
    return other.gathered;
  };
  assert.deepEqual([far(0), far(SKIMS_PER_STAGE.at(-1))], [0, 1]);
});

test('every danger goes live, can be skimmed or slipped, and goes away', () => {
  for (const kind of THROWN) {
    const night = quiet();
    night.time = 50;
    let live = false;
    night.dangers.push(...DANGERS[kind].throwAt(night));
    for (let t = 0; t < 14 && night.dangers.length > 0; t += STEP) {
      night.dangers = night.dangers.filter((danger) => {
        const thrown = [];
        DANGERS[danger.kind].step(danger, STEP, thrown);
        live ||= DANGERS[danger.kind].isLive(danger) || thrown.length > 0;
        assert.ok(Number.isFinite(DANGERS[danger.kind].gap(danger, 500, 300)));
        return !DANGERS[danger.kind].isDone(danger);
      });
    }
    assert.ok(live, `${kind} never went live`);
    assert.equal(night.dangers.length, 0, `${kind} never went away`);
  }
});

function fly(seed, skill) {
  const night = newNight(seed);
  const press = createPilot(skill);
  while (!night.over) stepNight(night, press(night));
  return night;
}

test('the same seed and the same keys give the same run; another seed does not', () => {
  assert.equal(JSON.stringify(fly(9)), JSON.stringify(fly(9)));
  assert.notEqual(JSON.stringify(fly(9)), JSON.stringify(fly(10)));
});

test('skill pays: a careful pilot outscores and outlives a careless one', () => {
  const total = (skill) => Array.from({ length: 30 }, (_, i) => fly(i + 1, skill))
    .reduce((sum, night) => [sum[0] + night.score, sum[1] + night.time], [0, 0]);
  const careful = total({});
  const careless = total({ lookAhead: 0.3, thinkEvery: 14 });
  assert.ok(careful[0] > careless[0] * 1.2 && careful[1] > careless[1] * 1.2);
});

test('no skim payoff runs into the nova prompt, however long the nova is held back', () => {
  let ready = 0;
  for (let seed = 1; seed <= 20; seed += 1) {
    const night = newNight(seed);
    const fx = newSparks();
    const press = createPilot({ novaWhen: () => false });
    while (!night.over) {
      stepNight(night, press(night));
      stepSparks(fx, night, STEP);
      if (night.charge < FULL_CHARGE) continue;
      ready += 1;
      // A number's place is the top of its digits; its title stands 46 above that.
      for (const { y, title } of fx.numbers) assert.ok(y - (title ? 46 : 0) > READY.y + READY.size, `a number at ${Math.round(y)}`);
    }
  }
  assert.ok(ready > 5000, 'the prompt was up for long enough to tell');
});

test('a restart is a fresh night', () => {
  fly(3);
  const again = newNight(3);
  assert.deepEqual([again.score, again.hearts, again.combo, again.skims, again.time, again.over], [0, HEARTS, 1, 0, 0, null]);
});

test('ranks rise with score', () => {
  assert.deepEqual([0, 40000, 120000, 250000, 450000].map((score) => rankFor(score).place), [1, 2, 3, 4, 5]);
  assert.equal(rankFor(450000).next, null);
});

const { three, four } = JSON.parse(readFileSync(new URL('../shots.json', import.meta.url), 'utf8'));
for (const { name, query } of new Map([...three, ...four].map((shot) => [shot.query, shot])).values()) {
  const params = new URLSearchParams(query);
  const scene = params.get('shot');
  const seed = Number(params.get('seed'));
  if (scene === 'title') continue;
  test(`the ${scene} screenshot (${name}, seed ${seed}) reaches its moment by the rules`, () => {
    const night = stageShot(scene, seed);
    assert.equal(JSON.stringify(night), JSON.stringify(stageShot(scene, seed)));
    if (scene === 'play') {
      assert.equal(night.over, null);
      assert.ok(night.combo > 1 && night.score > 0 && night.hearts > 0);
      // Counted on the captured frame itself, not on the moment that chose it.
      // Upper limits keep the clutter out; lower limits keep the danger in.
      const seen = threats(night);
      assert.ok(heatAt(night.time) >= 4, 'level 4 or 5');
      assert.ok(seen.beams === 2 && seen.beamKinds === 2, `${seen.beams} live beams of ${seen.beamKinds} kinds, not 2 of 2`);
      assert.equal(seen.warnings, 1, 'one dashed warning');
      assert.ok(seen.embers >= 3 && seen.embers <= 9, `${seen.embers} embers, not 3 to 9`);
      assert.ok(seen.emberSpread < 320, `the embers are one group, ${Math.round(seen.emberSpread)} px wide`);
      assert.ok(seen.emberGap > 170, 'and that group is away from the moth');
      const skimmed = seen.alongWing.filter((out) => out < 0.85);
      assert.equal(skimmed.length, 1, 'one beam lies on a wing');
      assert.ok(skimmed[0] >= 0.5, `it is on the outer half, clear of the body, not ${skimmed[0].toFixed(2)} of the way out`);
      // Wings reach sideways, so a level beam as far away crosses the tails under the body instead.
      const { x, y } = night.moth;
      const [beam] = night.dangers.filter((danger) => danger.kind !== 'ember' && DANGERS[danger.kind].isLive(danger))
        .sort((a, b) => DANGERS[a.kind].gap(a, x, y) - DANGERS[b.kind].gap(b, x, y));
      const gap = (across) => DANGERS[beam.kind].gap(beam, x + across, y);
      const sideways = Math.abs(gap(1) - gap(-1)) / 2;
      assert.ok(sideways > 0.9, `the beam is beside the body, across a wing, not above or below it (${sideways.toFixed(2)})`);
      assert.ok(seen.fromLamp > 230, 'the moth is clear of the lamp');
      assert.ok(night.gifts.length <= 1 && night.gold.length === 0 && night.nova === null);
      assert.ok(night.combo >= 10 && night.hearts >= 2);
      assert.ok(night.charge < FULL_CHARGE, 'the nova is still charging');
      assert.equal(night.safeFor, 0, 'the moth is not blinking after a burn');
      assert.equal(night.call.words, `KEEP BODY CLEAR OR LOSE ×${night.combo}`);
    } else if (scene === 'nova') {
      assert.equal(night.over, null);
      assert.ok(night.nova.r > 200 && night.nova.shattered >= 5 && night.gold.length > 0);
      assert.match(night.call.words, /^NOVA TURNED \d+ THREATS TO GOLD$/);
    } else assert.ok(night.over);
  });
}

test('every file in game/src is reached by the imports that start at index.html', () => {
  const game = new URL('../game/', import.meta.url);
  const page = readFileSync(new URL('index.html', game), 'utf8');
  const waiting = [...page.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(([, path]) => new URL(path, game).href);
  const reached = new Set();
  while (waiting.length > 0) {
    const url = waiting.pop();
    if (reached.has(url)) continue;
    reached.add(url);
    const text = readFileSync(new URL(url), 'utf8');
    for (const [, path] of text.matchAll(/^(?:import|export)\s(?:[^;]*?\sfrom\s)?'([^']+)'/gm)) waiting.push(new URL(path, url).href);
  }
  const unreached = readdirSync(new URL('src/', game)).filter((name) => !reached.has(new URL(`src/${name}`, game).href));
  assert.deepEqual(unreached, []);
});

test('the counts printed on the title screen are the ones in counts.json', () => {
  const counts = JSON.parse(readFileSync(new URL('../counts.json', import.meta.url), 'utf8'));
  assert.equal(countStrip(), `${counts.seconds} SECONDS · ${counts.phases} LEVELS · ${counts.hazards} HAZARDS`);
});

console.log(`${passed} rule tests passed`);
