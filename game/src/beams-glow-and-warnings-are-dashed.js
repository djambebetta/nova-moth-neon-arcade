// How dangers look. The promise to the player: dashed and thin is a warning, solid and white-hot
// burns. Everything that hurts is red to white; nothing else in the game is.
import { ARENA, LAMP, VIEW } from './the-arena.js';
import { DANGERS } from './every-danger-the-lamp-throws.js';
import { EMBER_RADIUS } from './embers-spiral-out-of-the-lamp.js';
import { COMET_RADIUS } from './a-comet-crosses-the-whole-sky.js';
import { wireEnds } from './a-live-wire-drifts-between-two-coils.js';
import { POD_BURNS_FROM, POD_RADIUS, burstAngles } from './a-flare-bursts-into-embers.js';
import { slitOf } from './shutters-close-and-leave-a-slit.js';

const TAU = Math.PI * 2;
export const HOT = [['rgba(255,30,40,0.10)', 5.6], ['rgba(255,40,40,0.22)', 3.3], ['#ff2d2d', 1.9], ['#ff8a3c', 1.15], ['#fff6dc', 0.55]];

/** A dark line round whatever burns or warns, so red stands out on the bright sky of a run. */
const EDGE = 'rgba(28,2,44,0.6)';

/** `beam` is the layers of a beam, `tail` the [length, width, colour] strokes behind an ember. The widest
 *  haze is left off both, so a beam ends close to where it burns. The game-over sky is dark and needs no edge. */
const IN_A_RUN = { beam: [[EDGE, 2.9], ...HOT.slice(1)], tail: [[36, 21, EDGE], [40, 10, '#e0203c'], [24, 14, '#ff4030']] };
const ONCE_OVER = { beam: HOT.slice(1), tail: [[40, 9, 'rgba(255,45,45,0.4)'], [24, 13, 'rgba(255,60,45,0.75)']] };

/** Strokes the current path as a burning beam `thick` pixels across. */
export function burnPath(ctx, thick, layers) {
  ctx.save();
  for (const [color, scale] of layers) {
    ctx.globalCompositeOperation = scale > 2 && color !== EDGE ? 'lighter' : 'source-over';
    ctx.strokeStyle = color;
    ctx.lineWidth = thick * scale * 0.55;
    ctx.stroke();
  }
  ctx.restore();
}

/** Only a run has warnings: the game-over picture leaves them out. */
function warnPath(ctx, ready, clock, width = 7) {
  ctx.save();
  ctx.strokeStyle = `rgba(255,50,70,${0.08 + 0.14 * ready})`;
  ctx.lineWidth = 26 * ready + 4;
  ctx.stroke();
  ctx.setLineDash([22, 14]);
  ctx.lineDashOffset = -clock * 90;
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = width + 5;
  ctx.stroke();
  ctx.strokeStyle = '#ff9a88';
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

/** The "!" triangle that marks where a danger is about to be: red, like all that hurts. */
function warnSign(ctx, x, y, clock) {
  const size = 27 + 2.5 * Math.sin(clock * 14);
  ctx.save();
  ctx.translate(Math.min(1235, Math.max(45, x)), Math.min(700, Math.max(150, y)));
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size, size * 0.75);
  ctx.lineTo(-size, size * 0.75);
  ctx.closePath();
  ctx.fillStyle = '#e8182c';
  ctx.strokeStyle = '#e8182c';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineCap = 'round';
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(0, -size * 0.45);
  ctx.lineTo(0, size * 0.15);
  ctx.moveTo(0, size * 0.5);
  ctx.lineTo(0, size * 0.52);
  ctx.stroke();
  ctx.restore();
}

function line(ctx, x, y, angle, from, to) {
  ctx.beginPath();
  ctx.moveTo(x + Math.cos(angle) * from, y + Math.sin(angle) * from);
  ctx.lineTo(x + Math.cos(angle) * to, y + Math.sin(angle) * to);
}

export function fireball(ctx, x, y, r) {
  const fire = ctx.createRadialGradient(x, y, 0, x, y, r * 1.9);
  fire.addColorStop(0, '#fffbe8');
  fire.addColorStop(0.32, '#ffb04a');
  fire.addColorStop(0.53, '#ff3030');
  fire.addColorStop(0.6, 'rgba(255,40,50,0.35)');
  fire.addColorStop(1, 'rgba(255,30,60,0)');
  ctx.fillStyle = fire;
  ctx.beginPath();
  ctx.arc(x, y, r * 1.9, 0, TAU);
  ctx.fill();
}

const PAINT = {
  lance(ctx, d, clock, look) {
    line(ctx, d.x, d.y, d.angle, -1500, 1500);
    if (d.age >= d.warn) return burnPath(ctx, 18, look.beam);
    warnPath(ctx, d.age / d.warn, clock);
    return warnSign(ctx, d.x, d.y, clock);
  },
  sweep(ctx, d, clock, look) {
    line(ctx, LAMP.x, LAMP.y, d.angle, LAMP.r, 1100);
    if (d.age >= d.warn) return burnPath(ctx, 20, look.beam);
    warnPath(ctx, d.age / d.warn, clock);
    // Chevrons show which way it is about to turn.
    ctx.strokeStyle = '#ff9a88';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 1; i <= 3; i += 1) {
      const a = d.angle + Math.sign(d.turn) * (0.09 * i + 0.03 * Math.sin(clock * 9));
      const back = Math.sign(d.turn) * 0.04;
      ctx.moveTo(LAMP.x + Math.cos(a - back) * 205, LAMP.y + Math.sin(a - back) * 205);
      ctx.lineTo(LAMP.x + Math.cos(a) * 225, LAMP.y + Math.sin(a) * 225);
      ctx.lineTo(LAMP.x + Math.cos(a - back) * 245, LAMP.y + Math.sin(a - back) * 245);
    }
    return ctx.stroke();
  },
  halo(ctx, d, clock, look) {
    ctx.beginPath();
    if (d.age >= d.warn) {
      ctx.arc(LAMP.x, LAMP.y, d.r, d.opening + d.half, d.opening - d.half + TAU);
      return burnPath(ctx, 16, look.beam);
    }
    ctx.arc(LAMP.x, LAMP.y, LAMP.r + 34 * (d.age / d.warn), d.opening + d.half, d.opening - d.half + TAU);
    return warnPath(ctx, d.age / d.warn, clock, 4);
  },
  spiral(ctx, d, clock) {
    if (d.age >= d.warn) return;
    ctx.beginPath();
    ctx.arc(LAMP.x, LAMP.y, LAMP.r + 24, 0, TAU);
    warnPath(ctx, d.age / d.warn, clock * 3, 5);
  },
  ember(ctx, d, clock, look) {
    // A short tail back along its flight, so it reads as a shot and not as a dot to collect.
    const speed = Math.hypot(d.vx, d.vy) || 1;
    ctx.save();
    ctx.lineCap = 'round';
    for (const [long, wide, color] of look.tail) {
      ctx.strokeStyle = color;
      ctx.lineWidth = wide;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - (d.vx / speed) * long, d.y - (d.vy / speed) * long);
      ctx.stroke();
    }
    ctx.restore();
    fireball(ctx, d.x, d.y, EMBER_RADIUS);
  },
  flare(ctx, d, clock, look) {
    if (d.age < POD_BURNS_FROM) {
      ctx.beginPath();
      ctx.arc(d.x, d.y, POD_RADIUS + 8, 0, TAU);
      warnPath(ctx, d.age / POD_BURNS_FROM, clock, 4);
      return;
    }
    // Live: a solid pod at the size that burns, with dashes only where its embers are about to go.
    const swell = Math.min(1, (d.age - POD_BURNS_FROM) / (d.warn - POD_BURNS_FROM));
    ctx.beginPath();
    for (const a of burstAngles(d)) {
      ctx.moveTo(d.x + Math.cos(a) * 40, d.y + Math.sin(a) * 40);
      ctx.lineTo(d.x + Math.cos(a) * (46 + 50 * swell), d.y + Math.sin(a) * (46 + 50 * swell));
    }
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = '#ff9a88';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
    fireball(ctx, d.x, d.y, POD_RADIUS + 1.5 * Math.sin(clock * 30));
    ctx.beginPath();
    ctx.arc(d.x, d.y, POD_RADIUS - 4, 0, TAU);
    burnPath(ctx, 8, look.beam);
  },
  comet(ctx, d, clock) {
    if (d.age < d.warn) {
      line(ctx, d.laneX, d.laneY, d.angle, -1500, 1500);
      warnPath(ctx, 1.6 * (d.age / d.warn), clock);
      warnSign(ctx, d.laneX - Math.cos(d.angle) * 560, d.laneY - Math.sin(d.angle) * 560, clock);
      return;
    }
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.rotate(d.angle);
    const tail = ctx.createLinearGradient(-330, 0, 20, 0);
    tail.addColorStop(0, 'rgba(255,30,60,0)');
    tail.addColorStop(0.6, 'rgba(255,50,40,0.55)');
    tail.addColorStop(1, '#ffb04a');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(6, -COMET_RADIUS);
    ctx.quadraticCurveTo(-120, -COMET_RADIUS * 0.8, -330, -6 * Math.sin(clock * 20));
    ctx.quadraticCurveTo(-120, COMET_RADIUS * 0.8, 6, COMET_RADIUS);
    ctx.fill();
    ctx.restore();
    fireball(ctx, d.x, d.y, COMET_RADIUS);
  },
  shutters(ctx, d, clock, look) {
    const warning = d.age < d.warn;
    const edges = warning ? slitOf(d) : [d.low, d.high];
    const far = d.upright ? VIEW.width : VIEW.height;
    ctx.fillStyle = warning ? `rgba(255,40,50,${0.05 + 0.1 * (d.age / d.warn)})` : 'rgba(255,30,45,0.2)';
    for (const [from, to] of [[0, edges[0]], [edges[1], far]]) {
      if (d.upright) ctx.fillRect(from, 0, to - from, VIEW.height);
      else ctx.fillRect(0, from, VIEW.width, to - from);
    }
    for (const edge of edges) {
      ctx.beginPath();
      if (d.upright) { ctx.moveTo(edge, 0); ctx.lineTo(edge, VIEW.height); } else { ctx.moveTo(0, edge); ctx.lineTo(VIEW.width, edge); }
      if (warning) warnPath(ctx, d.age / d.warn, clock);
      else burnPath(ctx, 14, look.beam);
    }
  },
  wire(ctx, d, clock, look) {
    const [ax, ay, bx, by] = wireEnds(d);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    for (let i = 1; i < 9; i += 1) {
      const t = i / 9;
      const off = 9 * Math.sin(i * 2.4 + Math.floor(clock * 20) * 1.9);
      ctx.lineTo(ax + (bx - ax) * t - Math.sin(d.angle) * off, ay + (by - ay) * t + Math.cos(d.angle) * off);
    }
    ctx.lineTo(bx, by);
    ctx.lineJoin = 'round';
    burnPath(ctx, 13, look.beam);
    fireball(ctx, ax, ay, 15);
    fireball(ctx, bx, by, 15);
  },
};

export function drawDangers(ctx, night) {
  ctx.lineCap = 'butt';
  const { dangers, time } = night;
  const look = night.over ? ONCE_OVER : IN_A_RUN;
  const isLive = (danger) => DANGERS[danger.kind].isLive(danger);
  for (const danger of dangers) if (!isLive(danger)) PAINT[danger.kind](ctx, danger, time, look);
  for (const danger of dangers) if (isLive(danger)) PAINT[danger.kind](ctx, danger, time, look);
}

/** The lit frame that shows how far the moth can fly. Its top stays just under the HUD. */
export function drawBounds(ctx) {
  ctx.strokeStyle = 'rgba(170,190,255,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(ARENA.left - 30, ARENA.top - 4, ARENA.right - ARENA.left + 60, ARENA.bottom - ARENA.top + 34, 26);
  ctx.stroke();
}
