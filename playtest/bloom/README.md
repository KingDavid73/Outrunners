# The Canopy Run playtest

**Keep the two routes after gate 3.** With Nectar active, 345 of 869 cars reaching gate 4 took the winding flower route (39.7%). With the same board and both benefits switched off, 149 of 872 did so (17.1%). The straight bridge drew 524 visits in live races and 727 in controls, including four control cars that visited both routes. At the table, ask a player with one or two hull left which route they want before they commit the stack.

## One lap with four cars

All **448 simulations** reached a podium. In each pair the same four rigs, seats, driver profiles and seed ran the same road. The control disabled both Nectar and Graft, including the incentive for AI drivers to seek flowers.

| Measure | Live | Both rules off |
|---|---:|---:|
| Races | 224 | 224 |
| Average cycles | 9.90 | 10.24 |
| Average reveals | 50.46 | 52.00 |
| Third within two cycles of first | 213 | 211 |
| Mean gap, first to third | 1.15 | 1.16 |
| Shared firsts | 14 | 11 |
| Boost or Burst responses | 3,666 | 2,993 |
| Swerve responses | 2,822 | 2,754 |
| Overheats | 419 | 603 |
| Wrecks, including repeats | 103 | 187 |

A reveal gives all cars one response window. Live races ended in fewer reveals in 129 pairs, the same number in 14 and more in 81. The winner or tie changed in 135 pairs. Cars used Boost or Burst 22% more often and wrecked 45% less often. Cooling, repairs, changed driving lines and different traffic all contributed to the comparison. This trial cannot measure Graft’s effect in isolation.

Budget about **19 minutes for familiar players or 43 while learning**, plus setup and teaching. These are modeled medians using the [existing time model](../README.md) with 2 or 5 extra seconds per flower landing. Time the first physical game to see whether checking the final hex slows the group down.

## When Nectar mattered

Every live race saw cooling. In 896 starts, all 896 cars landed on a flower at least once and 868 received a benefit. Visitors cooled in 495 of 512 starts. Nectar removed 4,941 heat across 2,643 landings. Graft repaired 459 hull across 214 of 288 eligible starts, including 66 repairs when the car had no heat to remove.

- Of 3,087 final flower arrivals, 1,039 came on bonus movement. Seven arrivals ended in a wreck before the reward and gave no benefit.
- During 371 movements a car entered a flower and moved past it before the step ended. In 631 cases a car stayed on the flower it occupied at the start of the step. Neither earns a reward for that flower.
- On 140 landings a car cooled after a forced downshift had already been marked. Keep that marker in place until cleanup.
- The flower at (5, 4) drew 788 landings. The opening flower at (−2, −5) drew three and paid nothing. Check whether drivers use it on a second lap.

A timing example comes from `cinder1`, seed `20261231`, build rotation 0 and profile rotation 1. On cycle 5, reveal 1, Honeybee reached (7, −3) with 2 hull and 1 heat. Nectar removed that last heat and Graft raised hull to 3. An incoming hit then left Honeybee at 1 hull. Ask players to resolve the landing before recording damage from shots.

## Cars and drivers

Each mixed matchup put two Bloom drivers against two visitors from Cinder or Brine. Across 128 mixed races Bloom earned **53.9% of first-place credit**, up from 48.8% with both effects off. Bloom earned 53.9% against each visiting field. Each rig below started 64 mixed races and 32 Bloom-only races per condition. Shared firsts split the credit evenly.

| Rig | Mixed | Mixed off | Bloom only | Bloom only off | Hull repaired in 96 live starts |
|---|---:|---:|---:|---:|---:|
| Treehopper | 26.6% | 16.4% | 25.0% | 9.4% | 171 |
| Honeybee | 25.0% | 20.3% | 32.8% | 32.8% | 135 |
| Glasswing | 21.9% | 29.7% | 21.9% | 18.8% | 0 |
| Toadstool | 34.4% | 31.3% | 20.3% | 39.1% | 153 |

Watch Treehopper, which gained the most first-place credit in both samples. Glasswing alone lacks Graft and still took more than one in five mixed races. Try Sandrail and Riptide as visitors. Their respective 40.6% and 9.4% win rates came from only 32 mixed starts each. Both still had very different results with the flowers turned off (39.1% and 18.8%).

Seats A through D earned 22.3%, 21.4%, 27.5% and 28.8% of live first-place credit. Reckless earned 56.0%, Opportunist 15.8%, Planner 15.6% and Conservative 12.5%. Rotate seats between heats. These are fixed bot strategies, so human players may value the safer route differently.

## Reproduce

Run from the repository root after `npm run build`.

```sh
node playtest/bloom/run.mjs smoke
node playtest/bloom/run.mjs verify
node playtest/bloom/summary.mjs
```

The smoke test checks 64 races. Verification runs all 448 and compares the board, starting grid, loadouts, fields and every outcome to [results.json](results.json). The summary reads the saved sample and warns if source fingerprints have changed, including when later tracks are added. Running `node playtest/bloom/run.mjs` with no argument replaces the saved data.

The [shared runner](../paired.mjs) rotates four builds and four profiles independently using Burst. Each condition tests 32 Bloom-only races, 16 each for Cinder, Brine, Overpass and Aerie, and eight mixed fields of 16. Each Bloom rig faces every Cinder and Brine rig. The seed is 20261231 everywhere with 20261232 added for the local field. Route counts use the crossing at q = −3 on the southern bridge (r = 6) or bend (r = 2–4), excluding cars assigned fourth before gate 4.

The [Bloom checks](run.mjs) compare each car’s final movement frame to its starting position and every Nectar event. They verify eligibility, limits, amounts and event order before shots, Vent and Coolant. General checks cover legal targets, actions, meter bounds, checkpoint order, wreck recovery, podium completion and win credit.
