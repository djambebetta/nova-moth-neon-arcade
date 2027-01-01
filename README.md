[![make.fun · u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31](https://make.fun/badge/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31.svg)](https://make.fun/bounty/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31)
[![rank](https://make.fun/badge/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31/djambebetta/nova-moth-neon-arcade/rank.svg)](https://make.fun/bounty/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31)
[![reward](https://make.fun/badge/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31/djambebetta/nova-moth-neon-arcade/reward.svg)](https://make.fun/bounty/u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31?utm_source=github&utm_medium=readme&utm_campaign=u-kaji-titi-neon-arcade-sprint-best-60-second-arcade-ff334e31)

# NOVA MOTH

A 60-second neon arcade game. You are a moth, the lamp is furious, and the safest place in the sky pays nothing.

**Wings skim the beams. Skims grow your wings. Body hits burn you.** A beam that passes inside your wingspan without touching your body is a skim. Every skim:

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

One colour, one meaning: cyan and white is you, red hurts, yellow is points, green is there to pick up. Dashed lines are warnings; solid red burns. The red plate under the clock counts down to the next danger. The white fur in the middle of the moth is the part that can be hit. The thin circle round it is how far your wings reach, and it lights up clockwise as the nova charges.

## The sixty seconds

| From | Level | What changes |
| --- | --- | --- |
| 0 s | 1, Dusk | Single lances with long warnings, then ember spirals |
| 12 s | 2, Flicker | Halos with one gap, sweeping beams |
| 24 s | 3, Crossfire | Lances in crossing pairs, flares, live wires |
| 36 s | 4, White Heat | Comets, and shutters that close to a slit |
| 48 s | 5, Last Light | All eight dangers in play, lances in threes |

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

The gameplay and game-over screenshots are frames of seeded runs flown by a scripted player that only presses keys. The conditions each one waits for are in `game/src/a-scripted-moth-flies-the-screenshots.js`. Behind the game-over words, in the picture as in play, the run's last moment is shown without its warnings, pickups and loose gold; at dawn the lamp and its fires are out as well.

MIT licensed.
