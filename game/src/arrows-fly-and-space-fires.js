// Controls: arrow keys fly, Space fires the nova (and starts or restarts), P pauses, M mutes.
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

export function listen(target) {
  const held = new Set();
  let pressed = new Set();
  target.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.code in ARROWS || event.code === 'Space') event.preventDefault();
    held.add(event.code);
    if (!event.repeat) pressed.add(event.code);
  });
  target.addEventListener('keyup', (event) => held.delete(event.code));
  target.addEventListener('blur', () => held.clear());
  target.addEventListener('pointerdown', () => pressed.add('Space'));
  return {
    /** Which way the held arrows point. */
    direction() {
      let across = 0;
      let down = 0;
      for (const code in ARROWS) {
        if (!held.has(code)) continue;
        across += ARROWS[code][0];
        down += ARROWS[code][1];
      }
      return { across, down };
    },
    /** The keys pressed since the last call. */
    takePresses() {
      const taken = pressed;
      pressed = new Set();
      return taken;
    },
  };
}
