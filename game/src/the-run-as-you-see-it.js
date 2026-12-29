// Paints one frame: the world with a bloom pass over it, then crisp words on top. The stage is
// 1280 x 800 and is scaled to fit any window.
import { VIEW } from './the-arena.js';
import { drawRun } from './everything-in-the-sky-is-drawn-at-its-true-size.js';
import { drawNumbers } from './sparks-fly-off-every-skim.js';
import { drawHud } from './the-hud-shows-score-clock-level-and-hearts.js';
import { drawTitleScene, drawTitleWords } from './the-title-tells-you-what-a-skim-does.js';
import { drawOverScene, drawOverWords } from './the-game-over-screen-adds-up-the-run.js';
import { writeWord } from './neon-letters-are-bent-from-tubes.js';
import { LOOKS } from './a-slow-machine-gets-a-lighter-picture.js';

/** Past this many pixels per point the bloom costs more than the eye can see. */
const SHARPEST = 1.5;

export function createPainter(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const blooms = [4, 12].map((shrink) => ({ shrink, canvas: document.createElement('canvas') }));
  let scale = 1;
  let left = 0;
  let top = 0;

  function fit(pixels) {
    const density = Math.min(SHARPEST, window.devicePixelRatio || 1) * pixels;
    const width = Math.max(1, Math.round(window.innerWidth * density));
    const height = Math.max(1, Math.round(window.innerHeight * density));
    if (canvas.width === width && canvas.height === height) return;
    canvas.width = width;
    canvas.height = height;
    scale = Math.min(width / VIEW.width, height / VIEW.height);
    left = Math.round((width - VIEW.width * scale) / 2);
    top = Math.round((height - VIEW.height * scale) / 2);
    for (const bloom of blooms) {
      bloom.canvas.width = Math.ceil(width / bloom.shrink);
      bloom.canvas.height = Math.ceil(height / bloom.shrink);
    }
  }

  /** Bright things bleed: the frame is shrunk, darkened by squaring it, and added back soft. A run gets
   *  less of it than the title, so the edges of what burns stay sharp. */
  function bloom([tight, wide] = [0.34, 0.42]) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    blooms.forEach(({ canvas: small }, i) => {
      const s = small.getContext('2d');
      s.globalCompositeOperation = 'copy';
      s.imageSmoothingQuality = 'high';
      s.drawImage(i === 0 ? canvas : blooms[i - 1].canvas, 0, 0, small.width, small.height);
      s.globalCompositeOperation = 'multiply';
      s.drawImage(small, 0, 0);
    });
    blooms.forEach(({ canvas: small }, i) => {
      ctx.globalAlpha = [tight, wide][i];
      ctx.drawImage(small, 0, 0, canvas.width, canvas.height);
    });
    ctx.restore();
  }

  function draw({ screen, night, fx, clock, best, isBest, look = LOOKS[0] }) {
    fit(look.pixels);
    const glow = look.bloom ? bloom : () => {};
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#040616';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale, 0, 0, scale, left, top);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, VIEW.width, VIEW.height);
    ctx.clip();
    if (screen === 'title') {
      drawTitleScene(ctx, clock);
      glow();
      drawTitleWords(ctx, clock, best);
    } else if (screen === 'over') {
      drawOverScene(ctx, night, fx);
      glow();
      drawOverWords(ctx, night, clock, best, isBest);
    } else {
      drawRun(ctx, night, fx);
      glow([0.2, 0.14]);
      drawNumbers(ctx, fx);
      drawHud(ctx, night);
      if (screen === 'paused') drawPaused(ctx);
    }
    ctx.restore();
  }
  return { draw };
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(3,4,20,0.7)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  writeWord(ctx, 'PAUSED', 640, 330, 80, { align: 'center', color: '#8ff4ff' });
  writeWord(ctx, 'SPACE: BACK TO THE NIGHT', 640, 460, 26, { align: 'center', color: '#ffffff' });
}
