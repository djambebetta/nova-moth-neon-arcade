// The strip along the top: score and combo on the left, the clock and the five phases in the
// middle, hearts and nova charge on the right. The caller's line runs along the bottom.
import { HEARTS } from './a-burn-costs-a-heart-and-the-combo.js';
import { FULL_CHARGE } from './skims-charge-the-nova.js';
import { STAYS_WARM } from './skims-in-a-row-raise-the-combo.js';
import { PHASES, heatAt } from './the-night-burns-hotter-in-five-phases.js';
import { RUN_SECONDS, secondsLeft } from './sixty-seconds-end-the-run.js';
import { wordWidth, writeWord } from './neon-letters-are-bent-from-tubes.js';

export const HEAT_COLORS = ['#5fd4ff', '#ffe14d', '#ffab3d', '#ff7a3a', '#ff4545'];

export function withCommas(value) {
  return String(value).replace(/\B(?=(\d{3})+$)/g, ',');
}

export function drawHeart(ctx, x, y, size, lit) {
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
  ctx.strokeStyle = lit ? '#d6ffff' : 'rgba(130,190,255,0.4)';
  ctx.fillStyle = lit ? '#27dfff' : 'rgba(10,20,60,0.6)';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function shade(ctx) {
  const top = ctx.createLinearGradient(0, 0, 0, 150);
  top.addColorStop(0, 'rgba(3,4,20,0.92)');
  top.addColorStop(0.7, 'rgba(3,4,20,0.6)');
  top.addColorStop(1, 'rgba(3,4,20,0)');
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, 1280, 150);
}

function drawScore(ctx, night) {
  writeWord(ctx, 'SCORE', 36, 18, 16, { color: '#8fc7ff', glow: 0 });
  writeWord(ctx, withCommas(night.score), 36, 44, 44, { color: '#ffffff', weight: 0.18 });
  const hot = night.combo >= 8;
  writeWord(ctx, `×${night.combo}`, 36, 107, 36, { color: hot ? '#ffe14d' : '#ffffff', weight: 0.2 });
  writeWord(ctx, 'COMBO', 128, 107, 18, { color: '#8fc7ff', glow: 0 });
  ctx.fillStyle = 'rgba(120,180,255,0.22)';
  ctx.fillRect(128, 135, 120, 8);
  ctx.fillStyle = '#ffe14d';
  ctx.fillRect(128, 135, 120 * Math.min(1, night.warmFor / STAYS_WARM), 8);
}

function drawClock(ctx, night) {
  const heat = heatAt(night.time);
  const color = HEAT_COLORS[heat - 1];
  const left = Math.ceil(secondsLeft(night));
  writeWord(ctx, String(left), 640, 18, 62, { align: 'center', color: left <= 10 ? '#ff6a5e' : '#ffffff', weight: 0.17 });
  writeWord(ctx, 'SECONDS', 708, 32, 18, { color: '#cfe6ff', glow: 0 });
  writeWord(ctx, 'LEFT', 708, 60, 18, { color: '#cfe6ff', glow: 0 });
  for (let i = 0; i < PHASES.length; i += 1) {
    const from = PHASES[i].from;
    const to = PHASES[i + 1]?.from ?? RUN_SECONDS;
    const x = 460 + i * 73;
    ctx.fillStyle = 'rgba(120,180,255,0.22)';
    ctx.fillRect(x, 94, 68, 9);
    ctx.fillStyle = HEAT_COLORS[i];
    ctx.fillRect(x, 94, 68 * Math.min(1, Math.max(0, (night.time - from) / (to - from))), 9);
  }
  const phase = `HEAT ${heat}: ${PHASES[heat - 1].name}`;
  writeWord(ctx, phase, 640, 114, 24, { align: 'center', color: '#050414', weight: 0.75, glow: 0, alpha: 0.85 });
  writeWord(ctx, phase, 640, 114, 24, { align: 'center', color, weight: 0.18, glow: 0 });
}

function drawLives(ctx, night) {
  for (let i = 0; i < HEARTS; i += 1) drawHeart(ctx, 1222 - i * 50, 46, 44, HEARTS - 1 - i < night.hearts);
  const full = night.charge >= FULL_CHARGE;
  const pulse = full ? 0.75 + 0.25 * Math.sin(night.time * 12) : 1;
  ctx.fillStyle = 'rgba(120,180,255,0.2)';
  ctx.fillRect(1004, 88, 240, 14);
  ctx.fillStyle = full ? `rgba(255,255,255,${pulse})` : '#27dfff';
  ctx.fillRect(1004, 88, 240 * (night.charge / FULL_CHARGE), 14);
  writeWord(ctx, full ? 'SPACE: NOVA' : `NOVA ${night.charge}%`, 1244, 114, 24, { align: 'right', color: full ? '#ffffff' : '#8ff4ff', weight: 0.18, glow: 0.15 });
}

/** The caller's line, as large as the width allows. */
export function drawCall(ctx, words, y = 738, most = 37) {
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
  writeWord(ctx, words, 640, y, size, { align: 'center', color: '#fff3b0', weight: 0.18, glow: 0.12 });
}

export function drawHud(ctx, night) {
  shade(ctx);
  drawScore(ctx, night);
  drawClock(ctx, night);
  drawLives(ctx, night);
  drawCall(ctx, night.call.words);
}
