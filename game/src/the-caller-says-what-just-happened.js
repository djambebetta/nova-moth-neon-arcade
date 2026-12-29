// One line of plain words under the action: it names the rule you just triggered and what it did.
import { secondsLeft } from './sixty-seconds-end-the-run.js';

const HOLDS = 2.1;

const PHASE_CALLS = {
  2: 'LEVEL 2: HALOS LEAVE ONE GAP',
  3: 'LEVEL 3: LANCES COME IN PAIRS',
  4: 'LEVEL 4: COMETS AND SHUTTERS',
  5: 'LEVEL 5: EVERYTHING AT ONCE',
};

/** What an event is worth saying, as [importance, words, is it the stake?], or null. */
function lineFor(event, night) {
  switch (event.type) {
    case 'burn': return event.hearts > 0 ? [5, 'BURNED: A HEART AND THE COMBO GONE'] : null;
    case 'nova': return [4, 'NOVA!'];
    case 'shatter': return [4, `NOVA TURNED ${event.count} ${event.count === 1 ? 'THREAT' : 'THREATS'} TO GOLD`];
    case 'ready': return [3, 'CHARGE FULL: SPACE FIRES THE NOVA'];
    case 'phase': return [3, PHASE_CALLS[event.heat]];
    case 'gift': return event.kind === 'blossom' ? [2, 'BLOSSOM: ONE HEART BACK'] : null;
    case 'grow': return [2, 'WINGS GREW: NOW THEY REACH FURTHER'];
    case 'skim': return event.combo >= 3 ? [1, stakeLine(event.combo), true] : [1, 'WING SKIM! DO IT AGAIN FOR A COMBO'];
    default: return null;
  }
}

/** What the next mistake would cost: wings may touch a beam, the body may not. It is worded as a
 *  warning, so it cannot be taken for news of a hit. */
export function stakeLine(combo) {
  return `KEEP BODY CLEAR OR LOSE ×${combo}`;
}

export function callOut(night, dt) {
  const call = night.call;
  call.left -= dt;
  for (const event of night.events) {
    const line = lineFor(event, night);
    if (!line || (call.left > 0 && line[0] < call.weight)) continue;
    [call.weight, call.words, call.stake = false] = line;
    call.left = HOLDS;
  }
  if (call.left <= 0) {
    call.weight = 0;
    call.stake = false;
    call.words = secondsLeft(night) > 57 ? 'ARROWS FLY. WINGS SKIM BEAMS. BODY HITS BURN.' : '';
  }
}
