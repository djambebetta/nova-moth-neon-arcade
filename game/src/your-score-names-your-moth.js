// The rank on the game-over screen, and the score the next one asks for.
export const RANKS = [
  { from: 0, name: 'DUST MOTH' },
  { from: 40000, name: 'LAMP MOTH' },
  { from: 120000, name: 'HAWK MOTH' },
  { from: 250000, name: 'COMET MOTH' },
  { from: 450000, name: 'NOVA MOTH' },
];

export function rankFor(score) {
  let at = 0;
  while (at + 1 < RANKS.length && score >= RANKS[at + 1].from) at += 1;
  return { name: RANKS[at].name, place: at + 1, next: RANKS[at + 1] ?? null };
}
