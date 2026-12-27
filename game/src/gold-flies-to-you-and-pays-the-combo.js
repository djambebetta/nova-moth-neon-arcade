// Gold from a shattered beam hangs for a moment, then homes in on the moth: 50 a piece x combo.
export const GOLD_POINTS = 50;
const HANGS = 0.4;
const PULL = 2600;
const CAUGHT = 34;

export function dropGold(night, x, y) {
  night.gold.push({ x, y, age: 0, speed: 0 });
}

export function gatherGold(night, dt) {
  const moth = night.moth;
  night.gold = night.gold.filter((piece) => {
    piece.age += dt;
    if (piece.age < HANGS) return true;
    const dx = moth.x - piece.x;
    const dy = moth.y - piece.y;
    const far = Math.hypot(dx, dy);
    piece.speed += PULL * dt;
    if (far <= Math.max(CAUGHT, piece.speed * dt)) {
      night.score += GOLD_POINTS * night.combo;
      night.goldCaught += 1;
      night.events.push({ type: 'gold', x: moth.x, y: moth.y });
      return false;
    }
    piece.x += (dx / far) * piece.speed * dt;
    piece.y += (dy / far) * piece.speed * dt;
    return true;
  });
}
