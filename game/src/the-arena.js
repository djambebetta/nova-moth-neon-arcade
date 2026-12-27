// The sky the run is flown in, the lamp at its middle, and the little geometry every danger shares.
export const VIEW = { width: 1280, height: 800 };
export const ARENA = { left: 50, right: 1230, top: 160, bottom: 690, goldEvery: 105 };
export const LAMP = { x: 640, y: 425, r: 54 };

export function inArena(x, y) {
  return x > 10 && x < 1270 && y > 110 && y < 740;
}

export function outOfSight(x, y) {
  return x < -40 || x > 1320 || y < -40 || y > 840;
}

/** Points every `every` pixels along an endless line, where it crosses the arena. */
export function alongLine(x, y, angle, every) {
  const found = [];
  for (let t = -1400; t <= 1400; t += every) {
    const px = x + Math.cos(angle) * t;
    const py = y + Math.sin(angle) * t;
    if (inArena(px, py)) found.push([px, py]);
  }
  return found;
}

export function alongRay(x, y, angle) {
  const found = [];
  for (let t = LAMP.r + 20; t <= 800; t += 70) {
    const px = x + Math.cos(angle) * t;
    const py = y + Math.sin(angle) * t;
    if (inArena(px, py)) found.push([px, py]);
  }
  return found;
}

/** Distance from (px, py) to the ray that leaves (x, y) at `angle`. */
export function rayGap(x, y, angle, px, py) {
  const dx = px - x;
  const dy = py - y;
  const along = Math.max(0, dx * Math.cos(angle) + dy * Math.sin(angle));
  return Math.hypot(dx - Math.cos(angle) * along, dy - Math.sin(angle) * along);
}
