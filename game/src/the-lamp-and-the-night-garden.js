// The place: a great lamp behind cut-glass rings, its light fanning over a garden after dark.
// The sky warms from blue to crimson as the phases climb, so the heat is visible everywhere.
const TAU = Math.PI * 2;

const SKIES = [
  ['#3a1238', '#120a34', '#040616'],
  ['#40123a', '#150a36', '#050616'],
  ['#4a123a', '#190a36', '#060516'],
  ['#561236', '#1e0a34', '#070514'],
  ['#64122e', '#260a32', '#090412'],
];

/** In a run the sky glows violet, a colour no danger, prize or wing has, so red, yellow, green and cyan
 *  all stand out on it. It warms from blue-violet to magenta-violet as the heat climbs. */
export const RUN_SKIES = [
  ['#4f46d8', '#2b2a96', '#151458'],
  ['#5a40d4', '#322898', '#181459'],
  ['#653bce', '#392598', '#1b1359'],
  ['#7236c8', '#422396', '#1f1258'],
  ['#8432be', '#4c218e', '#241154'],
];

/** The colours of the light that fans out of the lamp, from the glass outwards. */
const EMBER_FAN = ['255,120,50', '255,60,80', '255,40,120'];
export const RUN_FAN = ['190,130,255', '140,110,255', '100,100,255'];

/** The same small scatter every time: a number from 0 to 1 for each index. */
function speck(i) {
  const v = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
}

export function drawSky(ctx, { x, y, heat, clock, rays = 0.05, stars = 90, skies = SKIES, fan = EMBER_FAN, width = 1280, height = 800 }) {
  const [near, mid, far] = skies[heat - 1];
  const sky = ctx.createRadialGradient(x, y, 20, x, y, 860);
  sky.addColorStop(0, near);
  sky.addColorStop(0.38, mid);
  sky.addColorStop(1, far);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const light = ctx.createRadialGradient(x, y, 60, x, y, 1150);
  fan.forEach((rgb, i) => light.addColorStop(i / 2, `rgba(${rgb},${rays * [2.6, 1, 0][i]})`));
  ctx.fillStyle = light;
  ctx.beginPath();
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * TAU + clock * 0.03;
    const half = 0.055 + 0.05 * speck(i);
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a - half) * 1500, y + Math.sin(a - half) * 1500);
    ctx.lineTo(x + Math.cos(a + half) * 1500, y + Math.sin(a + half) * 1500);
    ctx.closePath();
  }
  ctx.fill();
  for (let i = 0; i < stars; i += 1) {
    const px = (speck(i) * width + clock * (4 + 9 * speck(i + 300))) % width;
    const py = (speck(i + 100) * height - clock * 5 * speck(i + 400) + height * 4) % height;
    const lit = 0.25 + 0.55 * speck(i + 200) * (0.7 + 0.3 * Math.sin(clock * 2 + i));
    ctx.fillStyle = i % 4 === 0 ? `rgba(255,200,120,${lit})` : `rgba(130,190,255,${lit * 0.8})`;
    ctx.beginPath();
    ctx.arc(px, py, 0.8 + 1.5 * speck(i + 500), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** The sky a finished run ends under: night still overhead, first light along the garden. */
export function drawDawn(ctx, clock, width = 1280, height = 800) {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, color] of [[0, '#0a1440'], [0.35, '#23307a'], [0.62, '#7a4a9a'], [0.82, '#e8737a'], [1, '#ffc27a']]) sky.addColorStop(at, color);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 40; i += 1) {
    ctx.fillStyle = `rgba(220,235,255,${0.5 * speck(i + 200) * (0.7 + 0.3 * Math.sin(clock * 2 + i))})`;
    ctx.beginPath();
    ctx.arc(speck(i) * width, speck(i + 100) * height * 0.4, 0.8 + 1.5 * speck(i + 500), 0, TAU);
    ctx.fill();
  }
}

const BLAZING = ['#fffdf0', '#ffe9a0', '#ff9a3a', '#ff4b2a'];
/** Turned down for a run: a red-orange globe that never outshines the moth and never looks like points. */
const SMOULDERING = ['#ffd27a', '#ff8a34', '#f4401f', '#b81a20'];

export function drawLamp(ctx, { x, y, r, clock, rings = 3, glow = 0.75, dim = false }) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const halo = ctx.createRadialGradient(x, y, r * 0.3, x, y, r * 3.6);
  halo.addColorStop(0, `rgba(255,190,90,${glow})`);
  halo.addColorStop(0.3, `rgba(255,110,40,${glow * 0.42})`);
  halo.addColorStop(1, 'rgba(255,60,60,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - r * 3.6, y - r * 3.6, r * 7.2, r * 7.2);
  ctx.globalCompositeOperation = 'source-over';
  const core = ctx.createRadialGradient(x, y, 0, x, y, r);
  (dim ? SMOULDERING : BLAZING).forEach((color, i) => core.addColorStop([0, 0.45, 0.78, 1][i], color));
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.lineCap = 'butt';
  for (let ring = 0; ring < rings; ring += 1) {
    const at = r * (1.22 + ring * 0.27);
    const cuts = 6 + ring * 4;
    const turn = clock * (ring % 2 ? -0.35 : 0.28);
    ctx.strokeStyle = ['#ff8a3c', '#ff5b3a', '#c9305a', '#8a2a78', '#4a2a88'][ring % 5];
    ctx.globalAlpha = (0.9 - ring * 0.14) * (dim ? 0.55 : 1);
    ctx.lineWidth = r * 0.09;
    ctx.beginPath();
    for (let i = 0; i < cuts; i += 1) {
      const from = turn + (i / cuts) * TAU;
      ctx.moveTo(x + Math.cos(from) * at, y + Math.sin(from) * at);
      ctx.arc(x, y, at, from, from + (TAU / cuts) * 0.78);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Grass, stems and night flowers along the bottom edge, `tall` pixels high at their highest. */
export function drawGarden(ctx, { tall, base = 800, clock, bloom = 1, from = 0, to = 1280 }) {
  ctx.save();
  ctx.lineCap = 'round';
  const lean = (i) => Math.sin(clock * 0.9 + i * 0.7) * tall * 0.035;
  ctx.fillStyle = '#04051a';
  for (let i = 0; i < 150; i += 1) {
    const x = from + ((i + speck(i)) / 150) * (to - from);
    const h = tall * (0.3 + 0.45 * speck(i + 40));
    const tip = x + (speck(i + 80) - 0.5) * h * 0.7 + lean(i);
    ctx.beginPath();
    ctx.moveTo(x - 7, base + 4);
    ctx.quadraticCurveTo(x - 2, base - h * 0.6, tip, base - h);
    ctx.quadraticCurveTo(x + 5, base - h * 0.5, x + 8, base + 4);
    ctx.fill();
  }
  for (let i = 0; i < 13; i += 1) {
    const x = from + ((i + 0.2 + 0.6 * speck(i + 9)) / 13) * (to - from);
    const h = tall * (0.5 + 0.5 * speck(i + 21));
    const top = x + (speck(i + 33) - 0.5) * 60 + lean(i * 3);
    const color = ['#7a5cff', '#1fd3c6', '#3f7bff'][i % 3];
    ctx.strokeStyle = '#0c1440';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, base + 4);
    ctx.quadraticCurveTo(x, base - h * 0.6, top, base - h);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.65 * bloom;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const size = tall * (0.09 + 0.06 * speck(i + 55));
    for (let petal = -2; petal <= 2; petal += 1) {
      const a = -Math.PI / 2 + petal * 0.5;
      ctx.beginPath();
      ctx.moveTo(top, base - h);
      ctx.quadraticCurveTo(top + Math.cos(a - 0.35) * size, base - h + Math.sin(a - 0.35) * size, top + Math.cos(a) * size * 1.7, base - h + Math.sin(a) * size * 1.7);
      ctx.quadraticCurveTo(top + Math.cos(a + 0.35) * size, base - h + Math.sin(a + 0.35) * size, top, base - h);
      ctx.fillStyle = '#0b0f38';
      ctx.fill();
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
