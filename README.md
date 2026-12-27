# NOVA MOTH

[![make.fun · u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31](https://make.fun/badge/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31.svg)](https://make.fun/bounty/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31)
[![rank](https://make.fun/badge/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31/djambebetta/nova-moth-neon-arcade/rank.svg)](https://make.fun/bounty/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31)
[![reward](https://make.fun/badge/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31/djambebetta/nova-moth-neon-arcade/reward.svg)](https://make.fun/bounty/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31)

A 60-second neon arcade game. You are a moth, the lamp is furious, and the safest place in the sky pays nothing.

**Skim the beams, grow your wings.** A beam that passes inside your wingspan without touching your body is a skim. Every skim:

- charges your nova, which shatters everything on screen into gold;
- raises your combo, up to ×12, which multiplies all you earn;
- counts toward wider wings, which reach further for the rest of the run;
- and, as those wings grow, gives the beams a bigger body to burn.

## Play

Open `game/index.html` through any static server, for example:

```
node serve.ts        # then http://localhost:8080
```

| Key | Does |
| --- | --- |
| Arrow keys | Fly |
| Space | Start, fire a full nova, fly again |
| P or Esc | Pause |
| M | Sound on or off |

Dashed lines are warnings. Solid red burns. The white ring on the moth is the part that can be hit.

## The sixty seconds

| From | Phase | What changes |
| --- | --- | --- |
| 0 s | Dusk | Single lances with long warnings, then ember spirals |
| 12 s | Flicker | Halos with one gap, sweeping beams |
| 24 s | Crossfire | Lances in crossing pairs, flares, live wires |
| 36 s | White Heat | Comets, and shutters that close to a slit |
| 48 s | Last Light | All eight dangers in play, lances in threes |

You have three hearts. A burn takes one, resets the combo and spills half the charge. A nova clears the sky but wakes the next volley early, and cannot touch it. The run ends at zero hearts or zero seconds, and each heart left at dawn pays 5,000.

## How it is built

Plain canvas and ES modules, no build step, no libraries, no font or image files. Each rule is the file in `game/src/` named after it. The simulation runs in fixed steps from one seed, so the same seed and the same keys always give the same run (`?seed=7`).

## Tests and screenshots

Node 22, standard library only. The last two need Chrome; set `CHROME` if it is not on the path.

```
node scripts/counts.mjs         # counts the content, proves it reachable, writes counts.json (--check only compares)
node scripts/ruleTest.mjs       # the rules, without a browser
node scripts/smokeTest.mjs      # real keys in headless Chrome: start, fly, game over, restart
node scripts/captureShots.mjs   # both screenshot sets, each picture taken twice and compared
```

The gameplay and game-over screenshots are frames of seeded runs flown by a scripted player that only presses keys. The conditions each one waits for are in `game/src/a-scripted-moth-flies-the-screenshots.js`. Behind the game-over words, in the picture as in play, the run's last moment is shown without its warnings, pickups and loose gold.

MIT licensed.
