// The sky mid-run. Beams, gifts and wings are drawn at the size the rules measure them: the dashed
// circle is how far the wings skim and gather, the white ring is the part that burns.
import { LAMP } from './the-arena.js';
import { drawGarden, drawLamp, drawSky } from './the-lamp-and-the-night-garden.js';
import { drawMoth } from './the-moth-is-drawn-by-its-wing-stage.js';
import { drawBounds, drawDangers } from './beams-glow-and-warnings-are-dashed.js';
import { drawSparks, drawTrail } from './sparks-fly-off-every-skim.js';
import { drawHeart } from './the-hud-shows-score-clock-heat-and-charge.js';
import { wingReach, wingStage } from './skimming-a-beam-grows-your-wings.js';
import { bodyRadius } from './wider-wings-make-you-a-bigger-target.js';
import { FULL_CHARGE } from './skims-charge-the-nova.js';
import { heatAt } from './the-night-burns-hotter-in-five-phases.js';

const TAU = Math.PI * 2;

export function drawRun(ctx, night, fx) {
  const heat = heatAt(night.time);
  ctx.save();
  if (fx.shake > 0) ctx.translate(Math.sin(fx.shake * 90) * fx.shake * 22, Math.cos(fx.shake * 71) * fx.shake * 16);
  drawSky(ctx, { x: LAMP.x, y: LAMP.y, heat, clock: night.time, rays: 0.012 + heat * 0.005 });
  drawGarden(ctx, { tall: 95, clock: night.time, bloom: 0.8 });
  drawBounds(ctx);
  drawLamp(ctx, { ...LAMP, clock: night.time * (0.6 + heat * 0.35), rings: 2, glow: 0.42 });
  drawFlight(ctx, night, fx);
  if (fx.flash > 0) {
    ctx.fillStyle = `rgba(190,250,255,${fx.flash * 0.5})`;
    ctx.fillRect(-40, -40, 1360, 880);
  }
  ctx.restore();
}

/** All that moves: gifts, dangers, nova, gold, the moth and its sparks. */
export function drawFlight(ctx, night, fx) {
  for (const gift of night.gifts) drawGift(ctx, gift, night.time);
  drawDangers(ctx, night);
  drawNova(ctx, night.nova);
  for (const piece of night.gold) drawGold(ctx, piece);
  drawPlayer(ctx, night, fx);
  drawSparks(ctx, fx);
}

function drawPlayer(ctx, night, fx) {
  const { x, y } = night.moth;
  const stage = wingStage(night.skims);
  const span = wingReach(stage);
  drawTrail(ctx, fx, span);
  ctx.strokeStyle = night.charge >= FULL_CHARGE ? 'rgba(255,255,255,0.85)' : 'rgba(90,230,255,0.4)';
  ctx.lineWidth = night.charge >= FULL_CHARGE ? 3.5 : 2;
  ctx.setLineDash([5, 9]);
  ctx.beginPath();
  ctx.arc(x, y, span, 0, TAU);
  ctx.stroke();
  ctx.setLineDash([]);
  const blink = !night.over && night.safeFor > 0 && !night.nova && Math.floor(night.time * 14) % 2 === 0;
  drawMoth(ctx, { x, y, span, stage, beat: fx.beat, bank: fx.bank, alpha: blink ? 0.35 : 1 });
  // The part that burns, drawn at its true size.
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, bodyRadius(stage), 0, TAU);
  ctx.stroke();
}

function drawGold(ctx, piece) {
  const r = 7 + 2 * Math.sin(piece.age * 18);
  ctx.save();
  ctx.translate(piece.x, piece.y);
  ctx.rotate(piece.age * 5);
  ctx.fillStyle = 'rgba(255,190,40,0.3)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 2, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffe14d';
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) ctx.lineTo(Math.cos((i / 8) * TAU) * (i % 2 ? r * 0.5 : r * 1.35), Math.sin((i / 8) * TAU) * (i % 2 ? r * 0.5 : r * 1.35));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGift(ctx, gift, time) {
  const bob = 3 * Math.sin(time * 4 + gift.x);
  const fade = Math.min(1, (5.5 - gift.age) * 1.5, gift.age * 4);
  ctx.save();
  ctx.globalAlpha = Math.max(0, fade);
  ctx.translate(gift.x, gift.y + bob);
  ctx.fillStyle = 'rgba(80,255,190,0.13)';
  ctx.strokeStyle = '#7dffc4';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, TAU);
  ctx.fill();
  ctx.stroke();
  if (gift.kind === 'blossom') drawHeart(ctx, 0, 0, 26, true);
  else if (gift.kind === 'dew') {
    ctx.fillStyle = '#7ff6ff';
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(15, 6, 0, 12);
    ctx.quadraticCurveTo(-15, 6, 0, -14);
    ctx.fill();
  } else {
    ctx.fillStyle = '#ffe14d';
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * TAU - TAU / 4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 8, Math.sin(a) * 8, 5.5, 0, TAU);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawNova(ctx, nova) {
  if (!nova) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const fade = Math.max(0, 1 - nova.r / 1500);
  const wash = ctx.createRadialGradient(nova.x, nova.y, 0, nova.x, nova.y, nova.r);
  wash.addColorStop(0, `rgba(120,240,255,${0.08 * fade})`);
  wash.addColorStop(0.75, `rgba(60,170,255,${0.16 * fade})`);
  wash.addColorStop(1, `rgba(170,250,255,${0.55 * fade})`);
  ctx.fillStyle = wash;
  ctx.beginPath();
  ctx.arc(nova.x, nova.y, nova.r, 0, TAU);
  ctx.fill();
  for (const [color, wide] of [['rgba(60,200,255,0.3)', 44], ['#4fe6ff', 16], ['#ffffff', 6]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = wide * (0.4 + 0.6 * fade);
    ctx.stroke();
  }
  ctx.restore();
}
