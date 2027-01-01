// The sky mid-run. Beams, gifts and wings are drawn at the size the rules measure them: the thin
// circle is how far the wings skim and gather, the white fur is the part that burns. One colour means
// one thing: cyan and white is you, red hurts, yellow is points, green is there to pick up.
import { LAMP } from './the-arena.js';
import { RUN_FAN, RUN_SKIES, drawGarden, drawLamp, drawSky } from './the-lamp-and-the-night-garden.js';
import { drawMoth } from './the-moth-is-drawn-by-its-wing-stage.js';
import { drawBounds, drawDangers } from './beams-glow-and-warnings-are-dashed.js';
import { drawGlint, drawSparks, drawTrail } from './sparks-fly-off-every-skim.js';
import { drawHeart, drawNext, numberBox, placeNext } from './the-hud-shows-score-clock-level-and-hearts.js';
import { wordWidth, writeWord } from './neon-letters-are-bent-from-tubes.js';
import { wingReach, wingStage } from './skimming-a-beam-grows-your-wings.js';
import { bodyRadius } from './wider-wings-make-you-a-bigger-target.js';
import { FULL_CHARGE } from './skims-charge-the-nova.js';
import { heatAt } from './the-night-burns-hotter-in-five-phases.js';

const TAU = Math.PI * 2;
/** How far the moth's glow spreads, in wing reaches. */
const GLOW = 1.5;

export function drawRun(ctx, night, fx) {
  const heat = heatAt(night.time);
  ctx.save();
  if (fx.shake > 0) ctx.translate(Math.sin(fx.shake * 90) * fx.shake * 22, Math.cos(fx.shake * 71) * fx.shake * 16);
  // The fan stays soft and in the sky's own violet: only what burns, warns or pays may catch the eye.
  drawSky(ctx, { x: LAMP.x, y: LAMP.y, heat, clock: night.time, rays: 0.07, stars: 26, skies: RUN_SKIES, fan: RUN_FAN });
  drawGarden(ctx, { tall: 95, clock: night.time, bloom: 0.9 });
  drawBounds(ctx);
  drawMothLight(ctx, night);
  // Words lie under the lamp and every danger, warning and gift, so they never hide one.
  drawYou(ctx, night, fx);
  drawNext(ctx, night, fx);
  drawLamp(ctx, { ...LAMP, clock: night.time * (0.6 + heat * 0.35), rings: 1, glow: 0.2, dim: true });
  drawFlight(ctx, night, fx);
  if (fx.flash > 0) {
    ctx.fillStyle = `rgba(190,250,255,${fx.flash * 0.5})`;
    ctx.fillRect(-40, -40, 1360, 880);
  }
  ctx.restore();
}

/** All that moves: gifts, dangers, nova, gold, sparks, and the moth over them all. */
export function drawFlight(ctx, night, fx) {
  for (const gift of night.gifts) drawGift(ctx, gift, night.time);
  drawDangers(ctx, night);
  drawNova(ctx, night.nova);
  for (const piece of night.gold) drawGold(ctx, piece);
  drawSparks(ctx, fx);
  drawPlayer(ctx, night, fx);
  if (!night.over) drawGlint(ctx, fx);
}

/** What sets the moth apart from the bright sky: deep blue inside the circle its wings reach, so they shine,
 *  and a cyan glow round it. It lies under the lamp and every danger, so it never hides what burns. */
function drawMothLight(ctx, night) {
  const { x, y } = night.moth;
  const span = wingReach(wingStage(night.skims));
  const wide = span * GLOW;
  const light = ctx.createRadialGradient(x, y, 0, x, y, wide);
  light.addColorStop(0, 'rgba(20,60,210,0.75)');
  light.addColorStop(1 / GLOW, 'rgba(14,30,140,0.7)');
  light.addColorStop(1 / GLOW, 'rgba(90,230,255,0.6)');
  light.addColorStop(1, 'rgba(70,200,255,0)');
  ctx.fillStyle = light;
  ctx.beginPath();
  ctx.arc(x, y, wide, 0, TAU);
  ctx.fill();
}

const YOU = { words: 'YOU', size: 42, top: 170, bottom: 700, left: 62, right: 1218 };
/** Half the width a payoff may take up, and the room left above and below it. */
const PAYOFF = { half: 112, spare: 8 };

/** Where "YOU" goes, by the middle and the top of its letters: under the moth, or over it when there is
 *  no room below, or nowhere (null) when a payoff, the countdown or the edge of the sky is in the way. */
export function placeYou(night, fx) {
  const span = wingReach(wingStage(night.skims));
  const half = wordWidth(YOU.words, YOU.size) / 2;
  const x = Math.min(YOU.right, Math.max(YOU.left, night.moth.x));
  const taken = fx.numbers.map(numberBox).map((box) => ({ ...box, half: PAYOFF.half }));
  const plate = placeNext(night, fx);
  if (plate) taken.push(plate);
  const isFree = (top) => top >= YOU.top && top + YOU.size <= YOU.bottom && taken.every((box) => Math.abs(box.x - x) >= half + box.half
    || box.top >= top + YOU.size + PAYOFF.spare || box.bottom <= top - PAYOFF.spare);
  const top = [night.moth.y + span + 12, night.moth.y - span - 12 - YOU.size].find(isFree);
  return top === undefined ? null : { x, top };
}

/** Names the player, in the moth's own cyan. */
export function drawYou(ctx, night, fx) {
  const place = placeYou(night, fx);
  if (!place) return;
  writeWord(ctx, YOU.words, place.x, place.top, YOU.size, { align: 'center', color: '#0a0418', weight: 0.5, glow: 0 });
  writeWord(ctx, YOU.words, place.x, place.top, YOU.size, { align: 'center', color: '#8ff4ff', weight: 0.21, glow: 0 });
}

/** The circle the wings reach, which is also the nova's gauge: it lights clockwise as skims charge it. */
function drawReach(ctx, night, span) {
  const { x, y } = night.moth;
  const full = night.charge >= FULL_CHARGE;
  ctx.strokeStyle = 'rgba(190,248,255,0.6)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, span, 0, TAU);
  ctx.stroke();
  if (night.charge === 0) return;
  ctx.strokeStyle = full ? `rgba(255,255,255,${0.8 + 0.2 * Math.sin(night.time * 12)})` : '#4fe6ff';
  ctx.lineWidth = full ? 6 : 4;
  ctx.beginPath();
  ctx.arc(x, y, span, -TAU / 4, -TAU / 4 + TAU * (night.charge / FULL_CHARGE));
  ctx.stroke();
}

function drawPlayer(ctx, night, fx) {
  const { x, y } = night.moth;
  const stage = wingStage(night.skims);
  const span = wingReach(stage);
  drawTrail(ctx, fx, span);
  if (!night.over) drawReach(ctx, night, span);
  const blink = !night.over && night.safeFor > 0 && !night.nova && Math.floor(night.time * 14) % 2 === 0;
  // The body is drawn at the size that burns. Once the run is over nothing can hit it, and the camera
  // is close: then it is the moth of the title again.
  drawMoth(ctx, { x, y, span, stage, beat: fx.beat, bank: fx.bank, core: bodyRadius(stage), fine: Boolean(night.over), alpha: blink ? 0.35 : 1 });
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
  // Always a solid green disc with a white picture: green is the one colour that says "take me".
  ctx.fillStyle = '#12b35c';
  ctx.strokeStyle = '#8dffb4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 25, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  if (gift.kind === 'blossom') drawHeart(ctx, 0, 0, 28, ['#ffffff', '#ffffff']);
  else if (gift.kind === 'dew') {
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(15, 6, 0, 12);
    ctx.quadraticCurveTo(-15, 6, 0, -14);
    ctx.fill();
  } else {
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
