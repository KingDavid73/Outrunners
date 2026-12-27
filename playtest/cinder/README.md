# The Breakyard playtest

**Try the four Cinder cars first, then trade two for visiting builds with weapons.** Under the printed setup only Scrapper takes the Exposed bonus. A mixed race gives more drivers a reason to check their position when they see incoming fire.

## Race pace and combat

All **448 one-lap simulations** reached the podium. Matching keeps the profiles, builds, seat order, starting gear, road and seed the same. The control turns off Exposed and depot refills together, including how the drivers plan around them.

| Measure | Live | Both rules off |
|---|---:|---:|
| Races | 224 | 224 |
| Mean cycles | 9.56 | 9.37 |
| Mean reveals | 47.01 | 46.01 |
| Third within two cycles of first | 199 | 207 |
| Mean gap, first to third | 1.33 | 1.27 |
| Shared firsts | 4 | 9 |
| Shots declared | 1,451 | 1,135 |
| Shots that hit | 1,190 | 922 |
| Net hull lost | 4,606 | 3,740 |
| Wrecks, including repeats | 421 | 304 |
| Cars wrecked more than once | 71 | 30 |

A reveal is one simultaneous movement and response window. Net hull lost sums decreases after each reveal. Same-window repairs can mask damage. In the live sample, 75 races ended in fewer reveals, 21 tied their control and 128 took more. The winner or tie changed in 121 pairs. Even though the average duration barely shifted, repeat wrecks were much more common. The stress field of Hunter, Predator, Salvage and Sniper alone produced 101 wrecks in 16 races, up from 58. In the all-Cinder field, 32 races produced 46 wrecks, up from 37.

The [time model](../README.md) gives medians of about **19 minutes for familiar players or 40 while learning**. This adds 2 or 5 seconds per depot entry and per volley on Exposed, even when the rule changes nothing. Setup, teaching and breaks are extra. Measure the time players spend looking up prevention and reloads during the first game.

## What the markers did

**Exposed.** 193 races saw at least one volley on a marked hex. In 155 races a target took the bonus before prevention. Of 472 such volleys, Plated canceled the bonus 128 times. There were 24 volleys with multiple hits. A target can take only one extra damage per volley, even if several rivals hit it. The all-Cinder field saw the bonus in 9 of 32 races.

**Depots.** 209 races had a refill. Of 592 armed starts, 354 gained at least one charge. Of 679 charges granted, 376 went to empty weapons and 107 came on bonus movement. All 32 Cinder-only races used a refill.

A timing check comes from `brine2`, seed `20261230`, build rotation 2 and profile rotation 0. On cycle 1, reveal 2, two shots hit Scrapper at (−2, −1). The hits totaled 4. Exposed brought this to 5 once, then prevention removed 2. Scrapper lost 3 hull. Have the table resolve the same volley against a Plated car with equal prevention. It would lose 2.

## Builds and route choice

Each mixed field pairs two Cinder cars with two visitors. In the 128 mixed races, Cinder earned **53.9%** of first-place credit compared with 55.5% in the control. The pair earned 55.5% against Brine and 52.3% against Overpass. Each Cinder build had 64 mixed starts and 32 local starts per column type. A tie splits first-place credit.

| Build | Mixed | Mixed off | Cinder only | Cinder only off |
|---|---:|---:|---:|---:|
| Broadside | 28.1% | 31.3% | 40.6% | 26.6% |
| Scrapper | 32.0% | 39.1% | 25.0% | 26.6% |
| Deadeye | 35.2% | 25.0% | 15.6% | 25.0% |
| Wrecker | 12.5% | 15.6% | 18.8% | 21.9% |

Broadside led the Cinder-only sample. Wrecker struggled in mixed fields even with both effects off. Test how often a human can hold a close-range shot until the last response where the rival can still be hit. Deadeye warrants a separate check. Across its 96 starts the bots declared only 44 shots and wrecked 57 times.

Seats A through D earned 23.4%, 23.9%, 28.1% and 24.6% of live first-place credit. Reckless earned 55.8%, Opportunist 16.7%, Planner 14.5% and Conservative 12.9%. Rotate seats between heats. One or two seeds and four fixed strategies give limited evidence about human play.

The first layout gave 871 of 896 starters the same shortcut, and 895 visited a depot. The depot at (0, 5) alone supplied 376 charges. That trial produced 540 wrecks in 224 live races and seat C took 36.8% of the wins. The revised layout moves C back, puts D behind B, removes the depot at (0, 5) and adds a lane with two depots after gate 1. Depot visits became a real choice, with 556 of 896 starts visiting at least once. The shortcut still dominated. It drew 851 cars, the new lane drew 38 and seven took neither. The new lane also drew 38 with both rules off. Test whether a driver with an empty weapon considers the extra distance worthwhile. The first trial is separate from the saved results.

## Reproduce

From the repository root after `npm run build`, run the following.

```sh
node playtest/cinder/run.mjs smoke
node playtest/cinder/run.mjs
node playtest/cinder/summary.mjs
```

The 64-race smoke test leaves the saved data intact. The full run replaces [results.json](results.json). The last command reads the saved sample and warns if the source fingerprints have changed since the run. Adding another track can change those files. Run `node playtest/cinder/run.mjs verify` to repeat the full sample and compare the course, grid, builds, fields and every race without overwriting anything.

The [shared runner](../paired.mjs) rotates four builds and four profiles independently using Burst. Each arm tests 32 Cinder-only races, 16 each for Brine, Overpass, Aerie and the armed stress field, and eight mixed fields of 16. Each Cinder rig meets every Brine and Overpass rig. Seed 20261230 runs everywhere, with 20261231 added for the local field. The [Cinder checks](run.mjs) compare each final target to actual hit records, combine hits on a single target and verify Plated, the bonus, prevention arithmetic and damage bounds. Every depot entry is matched to a movement frame and checked for capacity, off-state, wreck and charge amount. The general checks cover legal actions and targets, meter bounds, gate order, recovery, podium completion and win credit.
