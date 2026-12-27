// Sound made on the spot with oscillators: skims climb a scale with the combo, the nova booms,
// a burn drops. Nothing plays until the first key press, and M turns it off.
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22, 24, 27];

export function createSounds() {
  let audio = null;
  let muted = false;

  function tone(from, to, seconds, { wave = 'triangle', loud = 0.12, after = 0 } = {}) {
    const at = audio.currentTime + after;
    const voice = audio.createOscillator();
    const volume = audio.createGain();
    voice.type = wave;
    voice.frequency.setValueAtTime(from, at);
    voice.frequency.exponentialRampToValueAtTime(to, at + seconds);
    volume.gain.setValueAtTime(loud, at);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + seconds);
    voice.connect(volume).connect(audio.destination);
    voice.start(at);
    voice.stop(at + seconds);
  }

  const play = {
    skim: ({ combo }) => { const note = 330 * 2 ** (SCALE[combo - 1] / 12); tone(note, note * 1.01, 0.16); },
    grow: () => [0, 0.07, 0.14].forEach((after, i) => tone(440 * 1.26 ** i, 445 * 1.26 ** i, 0.2, { after })),
    ready: () => tone(660, 1320, 0.35, { wave: 'sine' }),
    nova: () => { tone(900, 40, 0.8, { wave: 'sawtooth', loud: 0.14 }); tone(120, 30, 1, { wave: 'sine', loud: 0.3 }); },
    gold: () => tone(1500, 1900, 0.05, { wave: 'sine', loud: 0.03 }),
    gift: () => tone(700, 1050, 0.18, { wave: 'sine' }),
    burn: () => tone(220, 45, 0.5, { wave: 'sawtooth', loud: 0.18 }),
    phase: () => { tone(196, 196, 0.25, { wave: 'square', loud: 0.05 }); tone(294, 294, 0.35, { wave: 'square', loud: 0.05, after: 0.18 }); },
    over: ({ how }) => (how === 'dawn' ? [262, 330, 392, 523] : [262, 208, 165, 110]).forEach((note, i) => tone(note, note, 0.4, { after: i * 0.16 })),
  };

  return {
    wake() {
      if (!audio && window.AudioContext) audio = new AudioContext();
      audio?.resume();
    },
    toggle() { muted = !muted; },
    hear(events) {
      if (!audio || muted) return;
      for (const event of events) play[event.type]?.(event);
    },
  };
}
