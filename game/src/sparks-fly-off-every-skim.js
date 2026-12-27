// Everything that is only for the eye: sparks, floating numbers, the shake after a burn. It reads
// the run's events and never writes to the run, so it cannot change what happens.
import { roll } from './the-same-seed-brings-the-same-night.js';
import { DANGERS } from './every-danger-the-lamp-throws.js';
import { writeWord } from './neon-letters-are-bent-from-tubes.js';

const MOST_SPARKS = 420;

export function newSparks() {
  return { dice: 7, sparks: [], numbers: [], trail: [], shake: 0, flash: 0, beat: 0, bank: 0 };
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
  if (free < 165) return;
  fx.numbers.push({ x, y: free, text, color, size, age: 0 });
  if (fx.numbers.length > 5) fx.numbers.shift();
}

const SHOW = {
  skim(fx, event, { moth }) {
    scatter(fx, event.x, event.y, 26, 620, '#fff0a0', 0.55);
    scatter(fx, event.x, event.y, 12, 380, '#7ff6ff', 0.6);
    // The number lands on the far side of the spark, so it never hides the moth.
    const away = Math.hypot(event.x - moth.x, event.y - moth.y) || 1;
    const push = Math.max(70, 150 - away) / away;
    popNumber(fx, event.x + (event.x - moth.x) * push, event.y + (event.y - moth.y) * push - 14, `+${event.points}`, '#ffe14d', 25 + Math.min(12, event.combo));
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
  },
  gift(fx, event) {
    scatter(fx, event.x, event.y, 16, 260, '#a8ffcf', 0.6);
    popNumber(fx, event.x, event.y - 20, event.label, '#a8ffcf', 24);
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
    ctx.fillStyle = `rgba(60,200,255,${0.1 * t})`;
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

export function drawNumbers(ctx, fx) {
  for (const number of fx.numbers) {
    const alpha = Math.min(1, (0.95 - number.age) * 3);
    const x = Math.min(1160, Math.max(120, number.x));
    writeWord(ctx, number.text, x, number.y, number.size, { color: '#1a0414', align: 'center', weight: 0.42, glow: 0, alpha: alpha * 0.8 });
    writeWord(ctx, number.text, x, number.y, number.size, { color: number.color, align: 'center', weight: 0.19, glow: 0, alpha });
  }
}
