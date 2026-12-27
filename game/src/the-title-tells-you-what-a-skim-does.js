// The first screen: the moth at full stretch in front of the lamp, a beam skimming its wing, the
// hook in one sentence, and what a skim does to the rest of the run. Every count in the bottom
// strip is read from the rules themselves.
import { drawLamp, drawGarden, drawSky } from './the-lamp-and-the-night-garden.js';
import { drawMoth } from './the-moth-is-drawn-by-its-wing-stage.js';
import { burnPath, fireball } from './beams-glow-and-warnings-are-dashed.js';
import { traceWord, wordWidth, writeWord } from './neon-letters-are-bent-from-tubes.js';
import { withCommas } from './the-hud-shows-score-clock-heat-and-charge.js';
import { RUN_SECONDS } from './sixty-seconds-end-the-run.js';
import { PHASES } from './the-night-burns-hotter-in-five-phases.js';
import { THROWN } from './every-danger-the-lamp-throws.js';
import { GIFTS } from './wide-wings-gather-nectar-dew-and-blossoms.js';
import { COMBO_CAP } from './skims-in-a-row-raise-the-combo.js';
import { WING_STAGES } from './skimming-a-beam-grows-your-wings.js';
import { RANKS } from './your-score-names-your-moth.js';

const TAU = Math.PI * 2;
const MOTH = { x: 926, y: 360, span: 346 };
const LAMP = { x: 926, y: 236, r: 158 };
/** The beam that skims the right wingtip, and the point where it does. */
const BEAM = { x0: 1120, y0: -40, x1: 1330, y1: 520 };
const TOUCH = { x: 1207, y: 192 };

export function countStrip() {
  return [
    [RUN_SECONDS, 'SECONDS'], [PHASES.length, 'PHASES'], [THROWN.length, 'HAZARDS'], [WING_STAGES, 'WING STAGES'],
    [Object.keys(GIFTS).length, 'PICKUPS'], [`×${COMBO_CAP}`, 'COMBO'], [RANKS.length, 'RANKS'],
  ];
}

/** Logo lettering: a fat glass tube with a lit rim, a dark core line and a white filament. */
export function drawLogoWord(ctx, text, x, y, size, [glow, from, to, core]) {
  const paint = ctx.createLinearGradient(0, y - size * 0.1, 0, y + size * 1.1);
  paint.addColorStop(0, from);
  paint.addColorStop(1, to);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  traceWord(ctx, text, x, y, size, 1);
  for (const [color, thick, alpha] of [
    [glow, 0.66, 0.1], [glow, 0.5, 0.2], ['#050518', 0.385, 0.96], [paint, 0.305, 1], [core, 0.12, 1], ['#ffffff', 0.054, 1],
  ]) {
    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = size * thick;
    ctx.stroke();
  }
  ctx.restore();
}

const COOL = ['#19b8ff', '#c8ffff', '#12a4ff', '#08357a'];
const WARM = ['#ff5a1f', '#fff0a0', '#ff4a24', '#7a1408'];

function skimSparks(ctx, clock) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  const flare = ctx.createRadialGradient(TOUCH.x, TOUCH.y, 0, TOUCH.x, TOUCH.y, 105);
  flare.addColorStop(0, 'rgba(255,255,235,1)');
  flare.addColorStop(0.18, 'rgba(255,225,120,0.75)');
  flare.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = flare;
  ctx.fillRect(TOUCH.x - 110, TOUCH.y - 110, 220, 220);
  for (let i = 0; i < 46; i += 1) {
    const life = (clock * 1.3 + i * 0.618) % 1;
    const angle = 1.93 + Math.sin(i * 12.9) * 1.25;
    const far = 26 + life * (110 + 90 * Math.abs(Math.sin(i * 7.7)));
    const long = 9 + 24 * (1 - life);
    const x = TOUCH.x + Math.cos(angle) * far;
    const y = TOUCH.y + Math.sin(angle) * far + life * life * 60;
    ctx.globalAlpha = 1 - life;
    ctx.strokeStyle = i % 3 === 0 ? '#9ff8ff' : '#ffe14d';
    ctx.lineWidth = 3.4 * (1 - life) + 1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * long, y + Math.sin(angle) * long);
    ctx.stroke();
  }
  ctx.restore();
}

/** A small picture for each effect: charge, combo, wings, danger. */
const ICONS = {
  charge(ctx) {
    ctx.strokeStyle = '#27dfff';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 11, -TAU / 4, TAU * 0.55);
    ctx.stroke();
    ctx.fillStyle = '#eaffff';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, TAU);
    ctx.fill();
  },
  combo(ctx) { writeWord(ctx, '×', 0, -13, 26, { color: '#ffe14d', align: 'center', weight: 0.2, glow: 0 }); },
  wings(ctx) { drawMoth(ctx, { x: 0, y: 2, span: 19, stage: 7, beat: 0 }); },
  cost(ctx) { fireball(ctx, 0, 0, 9); },
};

const EFFECTS = [
  ['charge', 'CHARGES YOUR NOVA', '#ffffff'],
  ['combo', 'RAISES YOUR COMBO', '#ffffff'],
  ['wings', 'WIDENS YOUR WINGS ALL RUN', '#8ff4ff'],
  ['cost', 'COST: A BIGGER BODY TO BURN', '#ff9a7a'],
];

function drawPanel(ctx, x, y) {
  writeWord(ctx, 'THIS SKIM:', x, y, 21, { color: '#ffe14d', weight: 0.19, glow: 0.12 });
  EFFECTS.forEach(([icon, words, color], i) => {
    const row = y + 44 + i * 35;
    ctx.save();
    ctx.translate(x + 14, row + 9);
    ICONS[icon](ctx);
    ctx.restore();
    writeWord(ctx, words, x + 46, row, 19.5, { color, weight: 0.17, glow: 0.1 });
  });
}

function drawStart(ctx, clock) {
  const pulse = 0.5 + 0.5 * Math.sin(clock * 4);
  ctx.save();
  ctx.translate(926, 662);
  ctx.beginPath();
  ctx.roundRect(-232, -36, 464, 72, 36);
  ctx.fillStyle = '#ffe14d';
  ctx.fill();
  ctx.strokeStyle = `rgba(255,225,77,${0.16 + 0.18 * pulse})`;
  ctx.lineWidth = 16;
  ctx.stroke();
  writeWord(ctx, 'PRESS SPACE TO FLY', 0, -13, 26, { color: '#1a0a2e', align: 'center', weight: 0.2, glow: 0 });
  writeWord(ctx, 'ARROWS FLY · SPACE NOVA', 0, 51, 20, { color: '#050518', align: 'center', weight: 0.6, glow: 0, alpha: 0.8 });
  writeWord(ctx, 'ARROWS FLY · SPACE NOVA', 0, 51, 20, { color: '#ffffff', align: 'center', weight: 0.18, glow: 0 });
  ctx.restore();
}

function drawCounts(ctx) {
  ctx.fillStyle = 'rgba(3,4,20,0.82)';
  ctx.fillRect(0, 744, 1280, 56);
  const size = 18;
  const parts = countStrip();
  const gap = 30;
  const widths = parts.map(([count, unit]) => wordWidth(String(count), size) + 10 + wordWidth(unit, size));
  let x = 640 - (widths.reduce((sum, wide) => sum + wide, 0) + gap * (parts.length - 1)) / 2;
  parts.forEach(([count, unit], i) => {
    const wide = writeWord(ctx, String(count), x, 763, size, { color: '#ffe14d', weight: 0.2, glow: 0 });
    writeWord(ctx, unit, x + wide + 10, 763, size, { color: '#cfe6ff', weight: 0.16, glow: 0 });
    x += widths[i] + gap;
  });
}

export function drawTitleScene(ctx, clock) {
  drawSky(ctx, { x: LAMP.x, y: LAMP.y, heat: 5, clock, rays: 0.13 });
  for (const [x, y] of [[1330, 690], [560, -60]]) {
    ctx.beginPath();
    ctx.moveTo(LAMP.x, LAMP.y);
    ctx.lineTo(x, y);
    burnPath(ctx, 17);
  }
  drawLamp(ctx, { ...LAMP, clock, rings: 5, glow: 0.4 });
  drawGarden(ctx, { tall: 170, base: 770, clock });
  const lift = 6 * Math.sin(clock * 1.6);
  drawMoth(ctx, { ...MOTH, y: MOTH.y + lift, stage: WING_STAGES, beat: clock * 3, fine: true });
  ctx.beginPath();
  ctx.moveTo(BEAM.x0, BEAM.y0);
  ctx.lineTo(BEAM.x1, BEAM.y1);
  ctx.lineCap = 'butt';
  burnPath(ctx, 30);
  skimSparks(ctx, clock);
}

export function drawTitleWords(ctx, clock, best) {
  const veil = ctx.createLinearGradient(0, 0, 640, 0);
  veil.addColorStop(0, 'rgba(4,4,22,0.78)');
  veil.addColorStop(0.7, 'rgba(4,4,22,0.4)');
  veil.addColorStop(1, 'rgba(4,4,22,0)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, 640, 800);
  drawLogoWord(ctx, 'NOVA', 70, 58, 138, COOL);
  drawLogoWord(ctx, 'MOTH', 70, 248, 138, WARM);
  writeWord(ctx, 'SKIM THE BEAMS.', 56, 436, 39, { color: '#ffffff', weight: 0.19, glow: 0.16 });
  writeWord(ctx, 'GROW YOUR WINGS.', 56, 491, 39, { color: '#ffe14d', weight: 0.19, glow: 0.16 });
  drawPanel(ctx, 56, 560);
  drawStart(ctx, clock);
  if (best > 0) {
    writeWord(ctx, `BEST ${withCommas(best)}`, 1244, 28, 18, { align: 'right', color: '#ffffff', glow: 0 });
  }
  writeWord(ctx, 'SKIM!', 1112, 56, 38, { color: '#12041f', align: 'right', weight: 0.5, glow: 0, alpha: 0.85 });
  writeWord(ctx, 'SKIM!', 1112, 56, 38, { color: '#ffe14d', align: 'right', weight: 0.21, glow: 0.2 });
  drawCounts(ctx);
}
