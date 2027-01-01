// Game over: the score, the rank it earned, how far the next goal is, four numbers from the run, and one key to go again.
// Behind them the run's last moment hangs frozen, moved so the moth sits clear of the words: under a
// dawn sky if it lasted the night, under a burning one if the lamp got it. Only what matters to the
// ending is left in that picture: the moth, and, unless dawn put them out, the lamp and what it burned.
import { drawDawn, drawGarden, drawLamp, drawSky } from './the-lamp-and-the-night-garden.js';
import { drawFlight } from './everything-in-the-sky-is-drawn-at-its-true-size.js';
import { DANGERS } from './every-danger-the-lamp-throws.js';
import { LAMP } from './the-arena.js';
import { drawLogoWord } from './the-title-tells-you-what-a-skim-does.js';
import { wordWidth, writeWord } from './neon-letters-are-bent-from-tubes.js';
import { WING_STAGES, wingStage } from './skimming-a-beam-grows-your-wings.js';
import { drawCall, withCommas } from './the-hud-shows-score-clock-level-and-hearts.js';
import { secondsLeft } from './sixty-seconds-end-the-run.js';
import { goalFor, rankFor } from './your-score-names-your-moth.js';

export function verdict(night) {
  if (night.over === 'dawn') {
    return `SURVIVED TO DAWN: ${night.hearts} ${night.hearts === 1 ? 'HEART' : 'HEARTS'} PAID ${withCommas(night.heartPay)}`;
  }
  return `THE LAMP GOT YOU WITH ${Math.ceil(secondsLeft(night))} SECONDS LEFT`;
}

/** Where the frozen moth is brought to on the screen, and how much closer the camera is. */
const FROZEN = { x: 965, y: 370, zoom: 1.6 };

/** The last moment without its warnings, gifts and loose gold: nothing is about to happen any more, and
 *  nothing is left to gather, so neither may float behind the words. Dawn puts out the fires as well. */
function lastMoment(night) {
  const burning = night.dangers.filter((danger) => night.over === 'burnt' && DANGERS[danger.kind].isLive(danger));
  return { ...night, dangers: burning, gifts: [], gold: [] };
}

export function drawOverScene(ctx, night, fx) {
  const { x, y, zoom } = FROZEN;
  const dawn = night.over === 'dawn';
  const lamp = { x: x + (LAMP.x - night.moth.x) * zoom, y: y + (LAMP.y - night.moth.y) * zoom };
  if (dawn) drawDawn(ctx, night.time);
  else drawSky(ctx, { ...lamp, heat: 5, clock: night.time, rays: 0.06 });
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(zoom, zoom);
  ctx.translate(-night.moth.x, -night.moth.y);
  if (!dawn) drawLamp(ctx, { ...LAMP, clock: night.time, rings: 2, glow: 0.42 });
  drawFlight(ctx, lastMoment(night), dawn ? { ...fx, sparks: [] } : fx);
  ctx.restore();
  drawGarden(ctx, { tall: 130, clock: night.time });
}

export function drawOverWords(ctx, night, clock, best, isBest) {
  const rank = rankFor(night.score);
  const veil = ctx.createLinearGradient(0, 0, 760, 0);
  veil.addColorStop(0, 'rgba(4,4,22,0.85)');
  veil.addColorStop(0.75, 'rgba(4,4,22,0.5)');
  veil.addColorStop(1, 'rgba(4,4,22,0)');
  ctx.fillStyle = veil;
  ctx.fillRect(0, 0, 760, 800);
  drawLogoWord(ctx, 'GAME OVER', 60, 56, 68, ['#ff5a1f', '#fff0a0', '#ff4a24', '#7a1408']);
  writeWord(ctx, isBest ? 'NEW BEST SCORE' : `SCORE · BEST ${withCommas(best)}`, 56, 186, 24, { color: isBest ? '#ffe14d' : '#8fc7ff', weight: 0.18, glow: 0.1 });
  writeWord(ctx, withCommas(night.score), 56, 232, 88, { color: '#ffffff', weight: 0.18, glow: 0.2 });
  writeWord(ctx, `RANK ${rank.place}: ${rank.name}`, 56, 362, 32, { color: '#8ff4ff', weight: 0.19 });
  drawGoal(ctx, night.score);
  const facts = [['SKIMS', night.skims], ['BEST COMBO', `×${night.bestCombo}`], ['NOVAS', night.novas], ['WINGS', `${wingStage(night.skims)}/${WING_STAGES}`]];
  let x = 56;
  for (const [label, value] of facts) {
    writeWord(ctx, String(value), x, 468, 40, { color: '#ffe14d', weight: 0.19, glow: 0.1 });
    writeWord(ctx, label, x, 528, 23, { color: '#ffffff', weight: 0.19, glow: 0 });
    x += Math.max(wordWidth(label, 23), wordWidth(String(value), 40)) + 44;
  }
  drawRetry(ctx, clock);
  drawCall(ctx, verdict(night), 726, 40);
}

/** A bar that fills toward the next goal, and under it what is still missing. */
function drawGoal(ctx, score) {
  const goal = goalFor(score);
  const wide = 610;
  const bar = (color, length) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(56, 404, length, 10, 5);
    ctx.fill();
  };
  bar('rgba(120,170,255,0.3)', wide);
  if (score > 0) bar('#ffe14d', Math.max(10, (wide * score) / goal.at));
  const words = `${withCommas(goal.at - score)} MORE FOR ${goal.name ?? withCommas(goal.at)}`;
  const size = Math.min(28, (28 * wide) / wordWidth(words, 28));
  writeWord(ctx, words, 56, 424, size, { color: '#ffffff', weight: 0.19, glow: 0 });
}

function drawRetry(ctx, clock) {
  const pulse = 0.5 + 0.5 * Math.sin(clock * 4);
  ctx.beginPath();
  ctx.roundRect(56, 590, 610, 82, 41);
  ctx.fillStyle = '#ffe14d';
  ctx.fill();
  ctx.strokeStyle = `rgba(255,225,77,${0.2 + 0.25 * pulse})`;
  ctx.lineWidth = 14;
  ctx.stroke();
  writeWord(ctx, 'SPACE: FLY AGAIN', 361, 615, 32, { color: '#1a0a2e', align: 'center', weight: 0.2, glow: 0 });
}
