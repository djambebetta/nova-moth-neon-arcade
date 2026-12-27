// Every word on screen is drawn with this alphabet: strokes on a 4 x 6 grid, bent like glass tube,
// so the game needs no font file and looks the same everywhere. Size is the capital height in pixels.
const GLYPHS = {
  A: [4, [0, 6, 2, 0, 4, 6], [0.75, 4, 3.25, 4]], B: [4, [0, 0, 3.6, 0, 3.6, 2.9, 0, 2.9], [0, 0, 0, 6, 4, 6, 4, 2.9, 3, 2.9]],
  C: [4, [4, 0, 0, 0, 0, 6, 4, 6]], D: [4, [0, 0, 4, 0, 4, 6, 0, 6, 0, 0]], E: [3.6, [3.6, 0, 0, 0, 0, 6, 3.6, 6], [0, 3, 3.1, 3]],
  F: [3.6, [3.6, 0, 0, 0, 0, 6], [0, 3, 3.1, 3]], G: [4, [4, 0, 0, 0, 0, 6, 4, 6, 4, 3.1, 2.3, 3.1]], H: [4, [0, 0, 0, 6], [4, 0, 4, 6], [0, 3, 4, 3]],
  I: [0, [0, 0, 0, 6]], J: [3.6, [3.6, 0, 3.6, 6, 0, 6, 0, 4.4]], K: [4, [0, 0, 0, 6], [4, 0, 0.4, 3.2], [1.5, 2.3, 4, 6]], L: [3.5, [0, 0, 0, 6, 3.5, 6]],
  M: [5, [0, 6, 0, 0, 2.5, 3.6, 5, 0, 5, 6]], N: [4.1, [0, 6, 0, 0, 4.1, 6, 4.1, 0]], O: [4, 'box'], P: [4, [0, 6, 0, 0, 4, 0, 4, 3.3, 0, 3.3]],
  Q: [4, 'box', [2.4, 4.4, 4.4, 6.6]], R: [4, [0, 6, 0, 0, 4, 0, 4, 3.2, 0, 3.2], [1.9, 3.2, 4, 6]], S: [4, [4, 0, 0, 0, 0, 3, 4, 3, 4, 6, 0, 6]],
  T: [4.2, [0, 0, 4.2, 0], [2.1, 0, 2.1, 6]], U: [4, [0, 0, 0, 6, 4, 6, 4, 0]], V: [4.2, [0, 0, 2.1, 6, 4.2, 0]], W: [5.4, [0, 0, 1.35, 6, 2.7, 1.6, 4.05, 6, 5.4, 0]],
  X: [4, [0, 0, 4, 6], [4, 0, 0, 6]], Y: [4, [0, 0, 2, 3, 4, 0], [2, 3, 2, 6]], Z: [4, [0, 0, 4, 0, 0, 6, 4, 6]],
  0: [4, 'box'], 1: [1.6, [0, 1, 1.6, 0, 1.6, 6]], 2: [4, [0, 0, 4, 0, 4, 3, 0, 3, 0, 6, 4, 6]], 3: [4, [0, 0, 4, 0, 4, 6, 0, 6], [0.9, 3, 4, 3]],
  4: [4, [0, 0, 0, 3.6, 4, 3.6], [3.3, 0, 3.3, 6]], 5: [4, [3.8, 0, 0.55, 0, 0.2, 2.5, 4, 2.5, 4, 6, 0, 6, 0, 5.1]], 6: [4, [4, 0, 0, 0, 0, 6, 4, 6, 4, 2.9, 0, 2.9]],
  7: [4, [0, 0, 4, 0, 1.5, 6]], 8: [4, 'box', [0, 2.9, 4, 2.9]], 9: [4, [4, 3.1, 0, 3.1, 0, 0, 4, 0, 4, 6, 0, 6]],
  '.': [0, [0, 5.9, 0, 6]], ',': [0.4, [0.4, 5.7, 0, 7]], ':': [0, [0, 1.6, 0, 1.7], [0, 4.7, 0, 4.8]], '!': [0, [0, 0, 0, 3.9], [0, 5.9, 0, 6]],
  '+': [3, [0, 3, 3, 3], [1.5, 1.5, 1.5, 4.5]], '-': [2.6, [0, 3, 2.6, 3]], '%': [4, [4, 0, 0, 6], [0.3, 0.7, 0.6, 0.7], [3.4, 5.3, 3.7, 5.3]], '/': [2.6, [2.6, 0, 0, 6]],
  "'": [0, [0, 0, 0, 1.2]], '·': [0, [0, 3, 0, 3.05]], '×': [2.8, [0, 1.8, 2.8, 4.6], [2.8, 1.8, 0, 4.6]],
};
const BOX = [2, 0, 4, 0, 4, 6, 0, 6, 0, 0, 2, 0];
const SPACE = 2.4;
const NARROW = 0.84;
const BETWEEN = 1.95;
const BEND = 1.15;

/** Right angles are bent round; sharp ones (A, N, M, V ...) stay sharp. */
function trace(ctx, points, x, y, sx, sy) {
  const at = (i) => [x + points[i * 2] * sx, y + points[i * 2 + 1] * sy];
  const count = points.length / 2;
  ctx.moveTo(...at(0));
  for (let i = 1; i < count - 1; i += 1) {
    const [px, py] = at(i - 1);
    const [cx, cy] = at(i);
    const [nx, ny] = at(i + 1);
    const a = Math.hypot(cx - px, cy - py);
    const b = Math.hypot(nx - cx, ny - cy);
    const square = Math.abs(((cx - px) * (nx - cx) + (cy - py) * (ny - cy)) / (a * b)) < 0.05;
    if (square) ctx.arcTo(cx, cy, nx, ny, Math.min(BEND * sy, a * 0.5, b * 0.5));
    else ctx.lineTo(cx, cy);
  }
  ctx.lineTo(...at(count - 1));
}

export function wordWidth(text, size) {
  const sx = (size / 6) * NARROW;
  let wide = 0;
  for (const letter of text) wide += letter === ' ' ? SPACE : (GLYPHS[letter]?.[0] ?? 0) + BETWEEN;
  return Math.max(0, wide - BETWEEN) * sx;
}

/** Adds the outline of `text` to the current path; `x` is its left end and `y` the top of its capitals. */
export function traceWord(ctx, text, x, y, size, narrow = NARROW) {
  const sy = size / 6;
  const sx = sy * narrow;
  let left = x;
  for (const letter of text) {
    if (letter === ' ') {
      left += SPACE * sx;
      continue;
    }
    const glyph = GLYPHS[letter];
    if (!glyph) continue;
    for (const stroke of glyph.slice(1)) trace(ctx, stroke === 'box' ? BOX : stroke, left, y, sx, sy);
    left += (glyph[0] + BETWEEN) * sx;
  }
}

/** Plain bright lettering with a soft halo of its own colour. */
export function writeWord(ctx, text, x, y, size, { color = '#fff', align = 'left', weight = 0.17, glow = 0.22, alpha = 1 } = {}) {
  const wide = wordWidth(text, size);
  const left = align === 'center' ? x - wide / 2 : align === 'right' ? x - wide : x;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  traceWord(ctx, text, left, y, size);
  if (glow > 0) {
    ctx.strokeStyle = color.startsWith('#ffffff') ? '#3a9cff' : color;
    ctx.globalAlpha = alpha * glow;
    ctx.lineWidth = size * (weight + 0.2);
    ctx.stroke();
  }
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = size * weight;
  ctx.stroke();
  ctx.restore();
  return wide;
}
