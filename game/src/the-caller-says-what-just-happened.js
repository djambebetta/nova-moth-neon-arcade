// One line of plain words under the action: it names the rule you just triggered and what it did.
import { secondsLeft } from './sixty-seconds-end-the-run.js';

const HOLDS = 2.1;

const PHASE_CALLS = {
  2: 'FLICKER: HALOS LEAVE ONE GAP',
  3: 'CROSSFIRE: LANCES COME IN PAIRS',
  4: 'WHITE HEAT: COMETS AND SHUTTERS',
  5: 'LAST LIGHT: EVERYTHING AT ONCE',
};

/** What an event is worth saying, as [importance, words], or null. */
function lineFor(event, night) {
  switch (event.type) {
    case 'burn': return event.hearts > 0 ? [5, 'BURNED: A HEART AND THE COMBO GONE'] : null;
    case 'nova': return [4, 'NOVA!'];
    case 'shatter': return [4, `NOVA TURNED ${event.count} ${event.count === 1 ? 'THREAT' : 'THREATS'} TO GOLD`];
    case 'ready': return [3, 'CHARGE FULL: SPACE FIRES THE NOVA'];
    case 'phase': return [3, PHASE_CALLS[event.heat]];
    case 'gift': return event.kind === 'blossom' ? [2, 'BLOSSOM: ONE HEART BACK'] : null;
    case 'grow': return [2, 'WINGS GREW: NOW THEY REACH FURTHER'];
    case 'skim': return event.combo >= 3 ? [1, `COMBO ×${event.combo}: EACH SKIM PAYS ${event.combo} TIMES`] : [1, 'SKIMMED! DO IT AGAIN FOR A COMBO'];
    default: return null;
  }
}

export function callOut(night, dt) {
  const call = night.call;
  call.left -= dt;
  for (const event of night.events) {
    const line = lineFor(event, night);
    if (!line || (call.left > 0 && line[0] < call.weight)) continue;
    [call.weight, call.words] = line;
    call.left = HOLDS;
  }
  if (call.left <= 0) {
    call.weight = 0;
    call.words = secondsLeft(night) > 57 ? "ARROWS FLY. SKIM THE BEAMS, DON'T TOUCH THEM" : '';
  }
}
