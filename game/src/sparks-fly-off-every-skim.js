// Everything that is only for the eye: sparks, floating numbers, the shake after a burn. It reads
// the run's events and never writes to the run, so it cannot change what happens.
import { roll } from './the-same-seed-brings-the-same-night.js';
import { LAMP } from './the-arena.js';
import { DANGERS } from './every-danger-the-lamp-throws.js';
import { writeWord } from './neon-letters-are-bent-from-tubes.js';
import { withCommas } from './the-hud-shows-score-clock-level-and-hearts.js';
import { wingReach, wingStage } from './skimming-a-beam-grows-your-wings.js';

const MOST_SPARKS = 420;

export function newSparks() {
  return { dice: 7, sparks: [], numbers: [], trail: [], glint: null, shake: 0, flash: 0, beat: 0, bank: 0 };
}

function scatter(fx, x, y, count, speed, color, life = 0.5) {
  for (let i = 0; i < count && fx.sparks.length < MOST_SPARKS; i += 1) {
    const angle = roll(fx) * Math.PI * 2;
    const fast = speed * (0.3 + 0.7 * roll(fx));
    fx.sparks.push({ x, y, vx: Math.cos(angle) * fast, vy: Math.sin(angle) * fast, age: 0, life: life * (0.5 + 0.5 * roll(fx)), color });
  }
}

/** A new number climbs clear of any still on screen near it, and the oldest go when it gets busy. */
function popNumber(fx, x, y, text, color, size) {
  let free = Math.max(190, y);
  for (const other of [...fx.numbers].sort((a, b) => b.y - a.y)) {
    if (Math.abs(other.x - x) < 170 && Math.abs(other.y - free) < size + 12) free = other.y - size - 14;
  }
  if (free < 185) return;
  fx.numbers.push({ x, y: free, text, color, size, age: 0 });
  if (fx.numbers.length > 5) fx.numbers.shift();
}

/** Half the room "WING SKIM" over its points takes up, and how near the edges its middle may go. At
 *  the top that leaves it the height it climbs before it fades, short of the nova prompt. */
const LABEL = { wide: 112, tall: 56, left: 140, right: 1140, top: 232, bottom: 630 };

const CORNERS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

/** Room for the label at (x, y): inside the sky and not over the lamp. */
function hasRoom(x, y) {
  const besideLamp = Math.max(0, Math.abs(x - LAMP.x) - LABEL.wide);
  const aboveLamp = Math.max(0, Math.abs(y - LAMP.y) - LABEL.tall);
  return x >= LABEL.left && x <= LABEL.right && y >= LABEL.top && y <= LABEL.bottom && Math.hypot(besideLamp, aboveLamp) > LAMP.r;
}

/** The payoff sits past the wing that skimmed, clear of moth and beam; if there is no room, past the
 *  other wing, or off a corner of the moth. Only the newest is shown: the total is in the score. */
function popSkim(fx, event, moth, skims) {
  const away = Math.hypot(event.x - moth.x, event.y - moth.y) || 1;
  const dx = (event.x - moth.x) / away;
  const dy = (event.y - moth.y) / away;
  const span = wingReach(wingStage(skims));
  const reach = span + Math.abs(dx) * LABEL.wide + Math.abs(dy) * LABEL.tall;
  const spots = [[dx * reach, dy * reach], [-dx * reach, -dy * reach]]
    .concat(CORNERS.map(([right, down]) => [right * (span * 0.7 + LABEL.wide * 0.75), down * (span * 0.7 + LABEL.tall * 0.75)]))
    .map(([right, down]) => [moth.x + right, moth.y + down]);
  const [x, y] = spots.find((spot) => hasRoom(...spot)) ?? spots[1];
  // The star goes on the beam itself, a little outside the edge that came closest to the body.
  fx.glint = { x: event.x + dx * 16, y: event.y + dy * 16, age: 0 };
  fx.numbers = fx.numbers.filter((number) => !number.title);
  fx.numbers.push({
    x: Math.min(LABEL.right, Math.max(LABEL.left, x)), y: Math.min(LABEL.bottom, Math.max(LABEL.top, y)),
    title: 'WING SKIM', text: `+${withCommas(event.points)}`, color: '#ffe14d', size: 34 + Math.min(18, event.combo * 1.5), age: 0,
  });
}

const SHOW = {
  skim(fx, event, { moth, skims }) {
    scatter(fx, event.x, event.y, 14, 620, '#fff0a0', 0.45);
    popSkim(fx, event, moth, skims);
  },
  grow(fx, event) {
    scatter(fx, event.x, event.y, 40, 480, '#8ffbff', 0.8);
  },
  nova(fx, event) {
    scatter(fx, event.x, event.y, 70, 1100, '#d8ffff', 0.8);
    fx.flash = 0.35;
    fx.shake = Math.max(fx.shake, 0.35);
  },
  shatter(fx, event) {
    for (const [x, y] of DANGERS[event.danger.kind].pieces(event.danger)) scatter(fx, x, y, 5, 330, '#ffd23f', 0.6);
  },
  burn(fx, event) {
    scatter(fx, event.x, event.y, 60, 700, '#ff5a3c', 0.8);
    fx.shake = 0.5;
    // A payoff still in the air must not look like the pay for being hit.
    fx.numbers = fx.numbers.filter((number) => !number.title);
    fx.glint = null;
  },
  gift(fx, event) {
    scatter(fx, event.x, event.y, 16, 260, '#7dffa8', 0.6);
    popNumber(fx, event.x, event.y - 20, event.label, '#7dffa8', 28);
  },
};

export function stepSparks(fx, night, dt) {
  for (const event of night.events) SHOW[event.type]?.(fx, event, night);
  fx.beat += dt * (9 + Math.hypot(night.moth.vx, night.moth.vy) * 0.022);
  fx.bank += (night.moth.vx * 0.00075 - fx.bank) * Math.min(1, dt * 10);
  fx.shake = Math.max(0, fx.shake - dt);
  fx.flash = Math.max(0, fx.flash - dt);
  fx.trail.push([night.moth.x, night.moth.y]);
  if (fx.trail.length > 22) fx.trail.shift();
  fx.sparks = fx.sparks.filter((spark) => {
    spark.age += dt;
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.vx *= 0.955;
    spark.vy *= 0.955;
    return spark.age < spark.life;
  });
  if (fx.glint) fx.glint.age += dt;
  fx.numbers = fx.numbers.filter((number) => {
    number.age += dt;
    number.y -= 46 * dt;
    return number.age < 0.95;
  });
}

export function drawTrail(ctx, fx, span) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < fx.trail.length; i += 1) {
    const t = i / fx.trail.length;
    ctx.fillStyle = `rgba(60,200,255,${0.045 * t})`;
    ctx.beginPath();
    ctx.arc(fx.trail[i][0], fx.trail[i][1], span * 0.42 * t, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSparks(ctx, fx) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  for (const spark of fx.sparks) {
    const left = 1 - spark.age / spark.life;
    ctx.strokeStyle = spark.color;
    ctx.globalAlpha = left;
    ctx.lineWidth = 1 + 2.6 * left;
    ctx.beginPath();
    ctx.moveTo(spark.x, spark.y);
    ctx.lineTo(spark.x - spark.vx * 0.045, spark.y - spark.vy * 0.045);
    ctx.stroke();
  }
  ctx.restore();
}

const GLINT_LASTS = 0.3;

/** A star on the wing at the very spot the beam brushed it, over the moth, gone in a blink. */
export function drawGlint(ctx, { glint }) {
  if (!glint || glint.age > GLINT_LASTS) return;
  const left = 1 - glint.age / GLINT_LASTS;
  const r = 16 + 24 * left;
  ctx.save();
  ctx.translate(glint.x, glint.y);
  const flare = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.2);
  flare.addColorStop(0, `rgba(255,250,215,${left})`);
  flare.addColorStop(0.3, `rgba(255,225,77,${0.65 * left})`);
  flare.addColorStop(1, 'rgba(255,190,60,0)');
  ctx.fillStyle = flare;
  ctx.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4);
  ctx.fillStyle = `rgba(255,255,240,${Math.min(1, left * 1.6)})`;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const out = i % 2 ? r * 0.2 : r;
    ctx.lineTo(Math.cos((i / 8) * Math.PI * 2) * out, Math.sin((i / 8) * Math.PI * 2) * out);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawNumbers(ctx, fx) {
  for (const number of fx.numbers) {
    const alpha = Math.min(1, (0.95 - number.age) * 3);
    const x = Math.min(1160, Math.max(120, number.x));
    // A title goes over the number, and the pair is centred on the spot.
    const lines = number.title ? [[number.title, -46, 34], [number.text, 0, number.size]] : [[number.text, 0, number.size]];
    for (const [words, down, size] of lines) {
      writeWord(ctx, words, x, number.y + down, size, { color: '#0a0418', align: 'center', weight: 0.46, glow: 0, alpha: alpha * 0.85 });
      writeWord(ctx, words, x, number.y + down, size, { color: number.color, align: 'center', weight: 0.2, glow: 0, alpha });
    }
  }
}
