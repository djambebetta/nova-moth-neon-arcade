// The moth, seen from above. `span` is half its wingspan, the same number that decides a skim, so
// what you see is what you reach. Its forewings carry one lit cell for every stage they have grown.
const TAU = Math.PI * 2;

function forewing(ctx) {
  ctx.beginPath();
  ctx.moveTo(0.03, -0.13);
  ctx.bezierCurveTo(0.2, -0.42, 0.62, -0.68, 1, -0.6);
  ctx.bezierCurveTo(1.02, -0.5, 0.95, -0.44, 0.93, -0.35);
  ctx.quadraticCurveTo(0.93, -0.25, 0.85, -0.2);
  ctx.quadraticCurveTo(0.84, -0.09, 0.75, -0.05);
  ctx.quadraticCurveTo(0.72, 0.05, 0.62, 0.07);
  ctx.bezierCurveTo(0.42, 0.12, 0.2, 0.08, 0.03, 0.03);
  ctx.closePath();
}

/** `full` spreads the hindwing sideways, out to where the forewing already reaches. */
function hindwing(ctx, full) {
  ctx.beginPath();
  ctx.moveTo(0.03 * full, 0);
  ctx.bezierCurveTo(0.25 * full, 0, 0.55 * full, 0.04, 0.66 * full, 0.16);
  ctx.quadraticCurveTo(0.72 * full, 0.28, 0.6 * full, 0.35);
  ctx.quadraticCurveTo(0.6 * full, 0.46, 0.49 * full, 0.49);
  ctx.bezierCurveTo(0.44 * full, 0.62, 0.52 * full, 0.78, 0.42 * full, 0.97);
  ctx.bezierCurveTo(0.34 * full, 0.9, 0.37 * full, 0.7, 0.3 * full, 0.56);
  ctx.bezierCurveTo(0.2 * full, 0.52, 0.08 * full, 0.36, 0.03 * full, 0.17);
  ctx.closePath();
}

function eye(ctx, x, y, r, iris) {
  for (const [size, color] of [[1.3, '#03102e'], [1.05, iris], [0.72, '#0a0a2c'], [0.42, '#eaffff']]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, r * size, r * size * 0.9, -0.4, 0, TAU);
    ctx.fill();
  }
}

/** Up close, deep blue silk with a dark hem. In a run the moth is small, so its wings are full and light
 *  cyan out to the tips, inside a thick white line. */
const CLOSE_UP = { silk: ['#7df3ff', '#27d3ff', '#1470e8', '#3a27b8', '#20e0ff'], hem: 'rgba(4,8,44,0.62)', halo: 'rgba(60,235,255,0.35)', edge: '#a9fbff', thick: 2.1, full: 1 };
const IN_FLIGHT = { silk: ['#e4fdff', '#8ff0ff', '#4fdcff', '#4fcbff', '#a8f8ff'], hem: 'rgba(8,70,190,0.26)', halo: 'rgba(4,10,40,0.8)', edge: '#ffffff', thick: 6, full: 1.3 };

function wingPair(ctx, side, open, stage, px, fine) {
  const look = fine ? CLOSE_UP : IN_FLIGHT;
  ctx.save();
  ctx.scale(side * open, 1);
  ctx.lineJoin = 'round';
  const silk = ctx.createRadialGradient(0, 0, 0.05, 0.1, 0, 1.05);
  look.silk.forEach((color, i) => silk.addColorStop([0, 0.16, 0.42, 0.74, 1][i], color));
  for (const [shape, veins] of [
    [hindwing, [[0.62 * look.full, 0.26], [0.55 * look.full, 0.42], [0.42 * look.full, 0.86], [0.26 * look.full, 0.46]]],
    [forewing, [[0.94, -0.56], [0.9, -0.33], [0.82, -0.16], [0.7, 0], [0.45, 0.07]]],
  ]) {
    shape(ctx, look.full);
    ctx.fillStyle = silk;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = 'rgba(190,250,255,0.55)';
    ctx.lineWidth = 1.1 * px;
    ctx.beginPath();
    for (const [x, y] of veins) {
      ctx.moveTo(0.04, 0);
      ctx.quadraticCurveTo(x * 0.5, y * 0.75, x, y);
    }
    ctx.stroke();
    // A dark hem inside the lit edge gives the wing its pattern.
    shape(ctx, look.full);
    ctx.strokeStyle = look.hem;
    ctx.lineWidth = 0.13;
    ctx.stroke();
    ctx.restore();
    shape(ctx, look.full);
    ctx.strokeStyle = look.halo;
    ctx.lineWidth = (look.thick + 4) * px;
    ctx.stroke();
    ctx.strokeStyle = look.edge;
    ctx.lineWidth = look.thick * px;
    ctx.stroke();
  }
  eye(ctx, 0.6, -0.31, 0.088, '#ffd23f');
  eye(ctx, 0.42 * look.full, 0.25, 0.066, '#ffd23f');
  // One lit cell along the hem per wing stage.
  const hem = [[0.945, -0.52], [0.885, -0.37], [0.84, -0.25], [0.775, -0.14], [0.7, -0.035], [0.6, 0.02], [0.49, 0.045]];
  for (let i = 0; i < hem.length; i += 1) {
    ctx.fillStyle = i < stage ? '#fff3b0' : 'rgba(120,200,255,0.25)';
    ctx.beginPath();
    ctx.arc(hem[i][0], hem[i][1], i < stage ? 0.021 : 0.013, 0, TAU);
    ctx.fill();
  }
  if (fine) {
    ctx.strokeStyle = 'rgba(255,214,80,0.8)';
    ctx.lineWidth = 1.6 * px;
    ctx.beginPath();
    ctx.moveTo(0.22, -0.3);
    ctx.quadraticCurveTo(0.36, -0.16, 0.34, 0.06);
    ctx.moveTo(0.28, -0.35);
    ctx.quadraticCurveTo(0.43, -0.18, 0.41, 0.06);
    ctx.stroke();
  }
  ctx.restore();
}

/** Feathered feelers: a curved spine with barbs on both sides, dark-edged so they read on the lamp. */
function feelers(ctx, px, fine) {
  ctx.lineCap = 'round';
  for (const [color, thick] of [['#0a0a34', 2.6], ['#ffe58a', 1]]) {
    ctx.strokeStyle = color;
    for (const side of [-1, 1]) {
      ctx.lineWidth = (fine ? 3 : 2.4) * thick * px;
      ctx.beginPath();
      ctx.moveTo(side * 0.03, -0.2);
      ctx.quadraticCurveTo(side * 0.07, -0.46, side * 0.32, -0.6);
      ctx.stroke();
      if (!fine) continue;
      ctx.lineWidth = 1.7 * thick * px;
      ctx.beginPath();
      for (let i = 2; i <= 15; i += 1) {
        const t = i / 15;
        const u = 1 - t;
        const x = side * (0.03 * u * u + 0.14 * u * t + 0.32 * t * t);
        const y = -0.2 * u * u - 0.92 * u * t - 0.6 * t * t;
        const barb = 0.085 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.14));
        ctx.moveTo(x, y);
        ctx.lineTo(x - side * barb * 0.25, y - barb);
        ctx.moveTo(x, y);
        ctx.lineTo(x + side * barb, y + barb * 0.2);
      }
      ctx.stroke();
    }
  }
}

/** A stout, furry body: banded tail, fluffed collar, round head with two gold eyes. */
function furryBody(ctx, px) {
  const rim = () => { ctx.strokeStyle = '#a9fbff'; ctx.lineWidth = 1.8 * px; ctx.stroke(); };
  ctx.beginPath();
  ctx.moveTo(-0.085, 0.02);
  ctx.bezierCurveTo(-0.125, 0.2, -0.07, 0.38, 0, 0.47);
  ctx.bezierCurveTo(0.07, 0.38, 0.125, 0.2, 0.085, 0.02);
  ctx.closePath();
  const tail = ctx.createLinearGradient(-0.1, 0, 0.1, 0);
  tail.addColorStop(0, '#152a9c');
  tail.addColorStop(0.5, '#4f7dff');
  tail.addColorStop(1, '#152a9c');
  ctx.fillStyle = tail;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 0.02;
  ctx.beginPath();
  for (let y = 0.17; y < 0.45; y += 0.065) {
    ctx.moveTo(-0.13, y - 0.02);
    ctx.quadraticCurveTo(0, y + 0.03, 0.13, y - 0.02);
  }
  ctx.stroke();
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-0.085, 0.02);
  ctx.bezierCurveTo(-0.125, 0.2, -0.07, 0.38, 0, 0.47);
  ctx.bezierCurveTo(0.07, 0.38, 0.125, 0.2, 0.085, 0.02);
  rim();
  ctx.beginPath();
  ctx.ellipse(0, -0.19, 0.062, 0.058, 0, 0, TAU);
  ctx.fillStyle = '#1c2f9e';
  ctx.fill();
  rim();
  ctx.fillStyle = '#ffd23f';
  ctx.beginPath();
  ctx.ellipse(-0.045, -0.205, 0.02, 0.024, 0, 0, TAU);
  ctx.ellipse(0.045, -0.205, 0.02, 0.024, 0, 0, TAU);
  ctx.fill();
  // The collar is a ring of fur tufts around the shoulders.
  const tufts = 30;
  ctx.beginPath();
  for (let i = 0; i < tufts * 2; i += 1) {
    const a = (i / (tufts * 2)) * TAU;
    const out = i % 2 ? 0.8 : 1.12 + 0.1 * Math.sin(i * 5.3);
    ctx.lineTo(Math.cos(a) * 0.105 * out, -0.045 + Math.sin(a) * 0.125 * out);
  }
  ctx.closePath();
  const fur = ctx.createRadialGradient(0, -0.02, 0.01, 0, -0.04, 0.14);
  fur.addColorStop(0, '#4d8bff');
  fur.addColorStop(0.55, '#a8ecff');
  fur.addColorStop(1, '#f2ffff');
  ctx.fillStyle = fur;
  ctx.fill();
}

/** The body in flight: a blue tail, a small head, and between them white fur out to `core`, the radius
 *  that burns. A dark band cuts the fur out of the wings, so body and wings never read as one. */
function flightBody(ctx, px, core) {
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.1, 0.05);
  ctx.bezierCurveTo(-0.13, 0.25, -0.07, 0.42, 0, 0.5);
  ctx.bezierCurveTo(0.07, 0.42, 0.13, 0.25, 0.1, 0.05);
  ctx.fillStyle = '#1b3fc4';
  ctx.strokeStyle = '#071038';
  ctx.lineWidth = 5 * px;
  ctx.stroke();
  ctx.fill();
  ctx.fillStyle = '#071038';
  ctx.beginPath();
  ctx.arc(0, 0, core + 7 * px, 0, TAU);
  ctx.ellipse(0, -core - 5 * px, 13 * px, 14 * px, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#2b57e0';
  ctx.beginPath();
  ctx.ellipse(0, -core - 6 * px, 9 * px, 9 * px, 0, 0, TAU);
  ctx.fill();
  const fur = ctx.createRadialGradient(0, 0, core * 0.3, 0, 0, core * 1.1);
  fur.addColorStop(0, '#ffffff');
  fur.addColorStop(0.7, '#f4feff');
  fur.addColorStop(1, '#b4f0ff');
  ctx.fillStyle = fur;
  ctx.beginPath();
  for (let i = 0; i < 52; i += 1) {
    const out = core * (i % 2 ? 0.95 : 1.05 + 0.04 * Math.sin(i * 5.3));
    ctx.lineTo(Math.cos((i / 52) * TAU) * out, Math.sin((i / 52) * TAU) * out);
  }
  ctx.closePath();
  ctx.fill();
}

/** `fine` is the close-up of the title and the ending; without it, `core` is the body radius in pixels. */
export function drawMoth(ctx, { x, y, span, stage, beat, core = 0, bank = 0, fine = false, alpha = 1 }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank);
  ctx.globalAlpha = alpha;
  ctx.globalCompositeOperation = 'lighter';
  const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, span * 1.35);
  aura.addColorStop(0, `rgba(40,190,255,${fine ? 0.12 : 0.4})`);
  aura.addColorStop(0.5, 'rgba(30,110,255,0.16)');
  aura.addColorStop(1, 'rgba(20,60,255,0)');
  ctx.fillStyle = aura;
  ctx.fillRect(-span * 1.4, -span * 1.4, span * 2.8, span * 2.8);
  ctx.globalCompositeOperation = 'source-over';
  ctx.scale(span, span);
  const px = (fine ? 1.7 : 1) / span;
  const open = 0.91 + 0.09 * Math.cos(beat);
  wingPair(ctx, -1, open, stage, px, fine);
  wingPair(ctx, 1, open, stage, px, fine);
  feelers(ctx, px, fine);
  if (fine) furryBody(ctx, px);
  else flightBody(ctx, px, core / span);
  ctx.restore();
}
