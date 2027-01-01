// Four things along the top, large enough to read at a glance: the score with its combo, the seconds
// left, the level, and the hearts. The nova's charge is not here but on the circle round the moth, so
// your eyes stay on the wings; only once it is full does its key show, under the clock. The caller's
// line runs along the bottom. In the sky under the clock a red plate counts down to the next danger;
// it is painted with the world, beneath everything that burns, warns or pays.
import { POD_BURNS_FROM } from './a-flare-bursts-into-embers.js';
import { HEARTS } from './a-burn-costs-a-heart-and-the-combo.js';
import { FULL_CHARGE } from './skims-charge-the-nova.js';
import { STAYS_WARM } from './skims-in-a-row-raise-the-combo.js';
import { PHASES, heatAt } from './the-night-burns-hotter-in-five-phases.js';
import { secondsLeft } from './sixty-seconds-end-the-run.js';
import { wordWidth, writeWord } from './neon-letters-are-bent-from-tubes.js';
import { wingReach, wingStage } from './skimming-a-beam-grows-your-wings.js';

const LABEL = '#a9d4ff';

export function withCommas(value) {
  return String(value).replace(/\B(?=(\d{3})+$)/g, ',');
}

const LIT = ['#27dfff', '#d6ffff'];
const SPENT = ['rgba(10,20,60,0.6)', 'rgba(130,190,255,0.4)'];

export function drawHeart(ctx, x, y, size, [fill, edge]) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(0, 0.42);
  ctx.bezierCurveTo(-0.75, -0.05, -0.42, -0.62, 0, -0.24);
  ctx.bezierCurveTo(0.42, -0.62, 0.75, -0.05, 0, 0.42);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3 / size;
  ctx.strokeStyle = edge;
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function shade(ctx) {
  const top = ctx.createLinearGradient(0, 0, 0, 160);
  top.addColorStop(0, 'rgba(3,4,20,0.94)');
  top.addColorStop(0.75, 'rgba(3,4,20,0.7)');
  top.addColorStop(1, 'rgba(3,4,20,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, 1280, 160);
}

function drawScore(ctx, night) {
  const label = writeWord(ctx, 'SCORE', 32, 40, 36, { color: LABEL, weight: 0.18, glow: 0 });
  writeWord(ctx, withCommas(night.score), 32 + label + 18, 20, 56, { color: '#ffffff', weight: 0.165, glow: 0 });
  const wide = writeWord(ctx, `×${night.combo} COMBO`, 32, 94, 38, { color: '#ffe14d', weight: 0.2, glow: 0 });
  // The line under it shrinks as the combo cools: skim again before it is gone.
  ctx.fillStyle = 'rgba(255,225,77,0.22)';
  ctx.fillRect(32, 142, wide, 6);
  ctx.fillStyle = '#ffe14d';
  ctx.fillRect(32, 142, wide * Math.min(1, night.warmFor / STAYS_WARM), 6);
}

function drawClock(ctx, night) {
  const left = Math.ceil(secondsLeft(night));
  const digits = wordWidth(String(left), 66);
  const from = 668 - (digits + 14 + wordWidth('SEC', 36)) / 2;
  writeWord(ctx, String(left), from, 20, 66, { color: left <= 10 ? '#ff6a5e' : '#ffffff', weight: 0.16, glow: 0 });
  writeWord(ctx, 'SEC', from + digits + 14, 50, 36, { color: LABEL, weight: 0.18, glow: 0 });
}

function drawLives(ctx, night) {
  for (let i = 0; i < HEARTS; i += 1) drawHeart(ctx, 1218 - i * 60, 48, 54, HEARTS - 1 - i < night.hearts ? LIT : SPENT);
  const wide = writeWord(ctx, `${heatAt(night.time)}/${PHASES.length}`, 1248, 94, 38, { align: 'right', color: '#ffffff', weight: 0.2, glow: 0 });
  writeWord(ctx, 'LEVEL', 1248 - wide - 16, 95, 36, { align: 'right', color: LABEL, weight: 0.18, glow: 0 });
}

/** Only while the nova is ready: the key that fires it. It stays under the clock, higher than a skim's
 *  payoff can rise, so the two never run into each other. */
export const READY = { words: 'SPACE: NOVA', x: 668, y: 103, size: 32 };

function drawReady(ctx, night) {
  if (night.charge < FULL_CHARGE || night.nova) return;
  const { words, x, y, size } = READY;
  writeWord(ctx, words, x, y, size, { align: 'center', color: '#0a0418', weight: 0.5, glow: 0, alpha: 0.85 });
  writeWord(ctx, words, x, y, size, { align: 'center', color: '#ffffff', weight: 0.2, glow: 0 });
}

/** What the countdown calls each danger. Live wires and embers give no warning, so they have no name here. */
const WARNS_AS = { lance: 'BEAM', sweep: 'BEAM', halo: 'HALO', comet: 'COMET', shutters: 'WALLS', spiral: 'EMBERS', flare: 'FLARE' };

/** The warning closest to burning and the seconds it has left, or null when nothing is on its way. */
export function nextDanger(night) {
  let next = null;
  for (const { kind, age, warn } of night.dangers) {
    if (!WARNS_AS[kind]) continue;
    // A flare's pod burns before it bursts.
    const left = (kind === 'flare' ? POD_BURNS_FROM : warn) - age;
    if (left > 0 && (!next || left < next.left)) next = { words: WARNS_AS[kind], left };
  }
  return next;
}

/** The space a floating number takes up: its title, if it has one, stands 46 above its digits. */
export function numberBox({ x, y, size, title }) {
  return { x: Math.min(1160, Math.max(120, x)), top: title ? y - 46 : y, bottom: y + size };
}

const PLATE = { x: 668, top: 166, bottom: 228, clear: 244, pad: 22, size: 38 };

/** The countdown plate as it will be drawn, or null: it stays away from any floating number and the moth. */
export function placeNext(night, fx) {
  const next = nextDanger(night);
  if (!next) return null;
  const words = `${next.words} IN ${Math.max(0.1, next.left).toFixed(1)} SEC`;
  const half = wordWidth(words, PLATE.size) / 2 + PLATE.pad;
  const { x, y } = night.moth;
  const reach = wingReach(wingStage(night.skims));
  if (y - reach < PLATE.clear && Math.abs(x - PLATE.x) < half + reach + 20) return null;
  if (fx.numbers.map(numberBox).some((box) => box.top < PLATE.clear && Math.abs(box.x - PLATE.x) < half + 130)) return null;
  return { words, x: PLATE.x, half, top: PLATE.top, bottom: PLATE.bottom };
}

export function drawNext(ctx, night, fx) {
  const plate = placeNext(night, fx);
  if (!plate) return;
  ctx.fillStyle = '#e8182c';
  ctx.beginPath();
  ctx.roundRect(plate.x - plate.half, plate.top, plate.half * 2, plate.bottom - plate.top, 14);
  ctx.fill();
  writeWord(ctx, plate.words, plate.x, plate.top + 12, PLATE.size, { align: 'center', color: '#ffffff', weight: 0.21, glow: 0 });
}

/** The caller's line, as large as the width allows. */
export function drawCall(ctx, words, y = 734, most = 42, color = '#fff3b0') {
  if (!words) return;
  const size = Math.min(most, (most * 1200) / wordWidth(words, most));
  const wide = wordWidth(words, size);
  const plate = ctx.createLinearGradient(640 - wide / 2 - 90, 0, 640 + wide / 2 + 90, 0);
  plate.addColorStop(0, 'rgba(3,4,20,0)');
  plate.addColorStop(0.12, 'rgba(3,4,20,0.86)');
  plate.addColorStop(0.88, 'rgba(3,4,20,0.86)');
  plate.addColorStop(1, 'rgba(3,4,20,0)');
  ctx.fillStyle = plate;
  ctx.fillRect(640 - wide / 2 - 90, y - 18, wide + 180, size + 36);
  writeWord(ctx, words, 640, y, size, { align: 'center', color, weight: 0.19, glow: 0 });
}

export function drawHud(ctx, night) {
  shade(ctx);
  drawScore(ctx, night);
  drawClock(ctx, night);
  drawLives(ctx, night);
  drawReady(ctx, night);
  // What a hit would cost is said larger than the rest, in the colour of what hurts.
  if (night.call.stake) drawCall(ctx, night.call.words, 728, 52, '#ff8672');
  else drawCall(ctx, night.call.words);
}
