// The first screen: the moth at full stretch in front of the lamp, a beam skimming its wing, and the
// whole game in three short lines: what your wings do, what a skim earns, what your body must avoid.
// The counts along the bottom are read from the rules themselves.
import { drawLamp, drawGarden, drawSky } from './the-lamp-and-the-night-garden.js';
import { drawMoth } from './the-moth-is-drawn-by-its-wing-stage.js';
import { HOT, burnPath } from './beams-glow-and-warnings-are-dashed.js';
import { traceWord, writeWord } from './neon-letters-are-bent-from-tubes.js';
import { withCommas } from './the-hud-shows-score-clock-level-and-hearts.js';
import { RUN_SECONDS } from './sixty-seconds-end-the-run.js';
import { PHASES } from './the-night-burns-hotter-in-five-phases.js';
import { THROWN } from './every-danger-the-lamp-throws.js';
import { WING_STAGES } from './skimming-a-beam-grows-your-wings.js';

const HOOK = [['WINGS SKIM THE BEAMS.', '#ffffff'], ['SKIMS GROW YOUR WINGS.', '#ffe14d'], ['BODY HITS BURN YOU.', '#ff8060']];
const MOTH = { x: 926, y: 360, span: 346 };
const LAMP = { x: 926, y: 236, r: 158 };
/** The beam that skims the right wingtip, and the point where it does. */
const BEAM = { x0: 1120, y0: -40, x1: 1330, y1: 520 };
const TOUCH = { x: 1207, y: 192 };

export function countStrip() {
  return `${RUN_SECONDS} SECONDS · ${PHASES.length} LEVELS · ${THROWN.length} HAZARDS`;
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

function drawStart(ctx, clock) {
  const pulse = 0.5 + 0.5 * Math.sin(clock * 4);
  ctx.beginPath();
  ctx.roundRect(56, 640, 540, 78, 39);
  ctx.fillStyle = '#ffe14d';
  ctx.fill();
  ctx.strokeStyle = `rgba(255,225,77,${0.16 + 0.18 * pulse})`;
  ctx.lineWidth = 16;
  ctx.stroke();
  writeWord(ctx, 'PRESS SPACE TO FLY', 326, 663, 32, { color: '#1a0a2e', align: 'center', weight: 0.2, glow: 0 });
}

/** The size of the night on the left, the keys on the right. */
function drawFoot(ctx) {
  ctx.fillStyle = 'rgba(3,4,20,0.86)';
  ctx.fillRect(0, 744, 1280, 56);
  writeWord(ctx, countStrip(), 56, 760, 24, { color: '#ffe14d', weight: 0.19, glow: 0 });
  writeWord(ctx, 'ARROWS FLY · SPACE NOVA', 1236, 760, 24, { color: '#ffffff', align: 'right', weight: 0.19, glow: 0 });
}

export function drawTitleScene(ctx, clock) {
  drawSky(ctx, { x: LAMP.x, y: LAMP.y, heat: 5, clock, rays: 0.13 });
  for (const [x, y] of [[1330, 690], [560, -60]]) {
    ctx.beginPath();
    ctx.moveTo(LAMP.x, LAMP.y);
    ctx.lineTo(x, y);
    burnPath(ctx, 17, HOT);
  }
  drawLamp(ctx, { ...LAMP, clock, rings: 5, glow: 0.4 });
  drawGarden(ctx, { tall: 170, base: 770, clock });
  const lift = 6 * Math.sin(clock * 1.6);
  drawMoth(ctx, { ...MOTH, y: MOTH.y + lift, stage: WING_STAGES, beat: clock * 3, fine: true });
  ctx.beginPath();
  ctx.moveTo(BEAM.x0, BEAM.y0);
  ctx.lineTo(BEAM.x1, BEAM.y1);
  ctx.lineCap = 'butt';
  burnPath(ctx, 30, HOT);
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
  HOOK.forEach(([words, color], i) => {
    writeWord(ctx, words, 56, 440 + i * 64, 44, { color: '#050518', weight: 0.5, glow: 0, alpha: 0.7 });
    writeWord(ctx, words, 56, 440 + i * 64, 44, { color, weight: 0.2, glow: 0.12 });
  });
  drawStart(ctx, clock);
  if (best > 0) {
    writeWord(ctx, `BEST ${withCommas(best)}`, 1244, 28, 18, { align: 'right', color: '#ffffff', glow: 0 });
  }
  writeWord(ctx, 'SKIM!', 1112, 56, 38, { color: '#12041f', align: 'right', weight: 0.5, glow: 0, alpha: 0.85 });
  writeWord(ctx, 'SKIM!', 1112, 56, 38, { color: '#ffe14d', align: 'right', weight: 0.21, glow: 0.2 });
  drawFoot(ctx);
}
