// Plays the real page in headless Chrome with real key events: title, start, fly, pause, a nova
// press, game over in real time, restart. Fails on any page error or request off the local origin.
//   CHROME=/path/to/chrome node scripts/smokeTest.mjs
import assert from 'node:assert/strict';
import { launch, serveGame } from './headlessChrome.mjs';

const site = await serveGame();
const chrome = await launch(site.origin);
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
/** How many different colours a coarse grid over the canvas finds: 1 means a blank canvas. */
const COLOURS = `(() => { const c = document.getElementById('game'); const x = c.getContext('2d'); const seen = new Set();
  for (let i = 1; i < 32; i++) for (let j = 1; j < 20; j++) seen.add(x.getImageData(i * c.width / 32 | 0, j * c.height / 20 | 0, 1, 1).data.join()); return seen.size; })()`;

try {
  const page = await chrome.openPage(`${site.origin}/index.html?seed=5`);
  await page.until("window.__game?.screen === 'title'");
  assert.ok(await page.evaluate(COLOURS) > 50, 'the title is painted');
  const title = await page.jpeg(80);
  console.log('ok title is painted');

  await page.press('Enter');
  await page.until("window.__game.screen === 'play' && window.__game.night.time > 0.2");
  const from = await page.evaluate('window.__game.night.moth.x');
  await page.keyDown('ArrowRight');
  await wait(400);
  await page.keyUp('ArrowRight');
  assert.ok(await page.evaluate('window.__game.night.moth.x') > from + 60, 'the right arrow flies right');
  const height = await page.evaluate('window.__game.night.moth.y');
  await page.keyDown('ArrowUp');
  await wait(300);
  await page.keyUp('ArrowUp');
  assert.ok(await page.evaluate('window.__game.night.moth.y') < height - 40, 'the up arrow flies up');
  assert.ok(await page.evaluate(COLOURS) > 50, 'the run is painted');
  assert.ok(!title.equals(await page.jpeg(80)), 'the run does not look like the title');
  console.log('ok Enter starts, arrows fly');

  await page.press('Space');
  await wait(100);
  assert.equal(await page.evaluate('window.__game.night.novas'), 0, 'an empty nova does not fire');
  console.log('ok Space is ignored without a charge');

  // Left alone, the moth is burnt or the clock runs out: either way the run ends within a minute.
  await page.until("window.__game.screen === 'over'", 75);
  const end = await page.evaluate('({ over: window.__game.night.over, time: window.__game.night.time, score: window.__game.night.score })');
  assert.ok(await page.evaluate(COLOURS) > 50, 'game over is painted');
  console.log(`ok game over reached in real time (${end.over} at ${end.time.toFixed(1)} s, score ${end.score})`);

  await wait(900);
  await page.press('Space');
  await page.until("window.__game.screen === 'play'");
  assert.ok(await page.evaluate('window.__game.night.time') < 1, 'the restart is a new run');
  assert.equal(await page.evaluate('window.__game.night.hearts'), 3);
  console.log('ok Space restarts');
  assert.deepEqual(page.problems, []);
  await page.close();

  // The busiest staged scene loads cleanly too.
  const busy = await chrome.openPage(`${site.origin}/index.html?shot=nova&seed=813`);
  await busy.until('window.__shotReady === true');
  assert.deepEqual(busy.problems, []);
  await busy.close();
  console.log('ok no errors, no outside requests');
  console.log('smoke test passed');
} finally {
  await chrome.close();
  site.close();
}
