// The difficulty curve of the 60 seconds: each phase throws faster, warns less and adds dangers.
export const PHASES = [
  { name: 'DUSK', from: 0, every: 2.1, warning: 1.3, throws: ['lance', 'spiral'] },
  { name: 'FLICKER', from: 12, every: 1.45, warning: 0.95, throws: ['lance', 'spiral', 'halo', 'sweep'] },
  { name: 'CROSSFIRE', from: 24, every: 1.2, warning: 0.82, throws: ['lance', 'lance', 'halo', 'flare', 'wire', 'sweep'] },
  { name: 'WHITE HEAT', from: 36, every: 1.05, warning: 0.76, throws: ['lance', 'comet', 'shutters', 'halo', 'flare', 'wire'] },
  { name: 'LAST LIGHT', from: 48, every: 0.85, warning: 0.7, throws: ['lance', 'lance', 'sweep', 'spiral', 'halo', 'flare', 'comet', 'shutters', 'wire'] },
];

/** 1 to 5: which phase `time` seconds into the run belongs to. */
export function heatAt(time) {
  let heat = 1;
  while (heat < PHASES.length && time >= PHASES[heat].from) heat += 1;
  return heat;
}

export function phaseAt(time) {
  return PHASES[heatAt(time) - 1];
}

export function announcePhase(night, before) {
  const heat = heatAt(night.time);
  if (heat !== heatAt(before)) night.events.push({ type: 'phase', heat, name: PHASES[heat - 1].name });
}
