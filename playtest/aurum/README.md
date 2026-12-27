# The Circus of Suns playtest

**Roar saved heat while leaving race length almost unchanged.** The bots spent 1,432 Free Up markers with Roar active, up from 436 on ordinary road. Total upshifts across the field fell by just four. The next table test should focus on where to finish a stack. Sharing a hex blocked 482 of the new rewards.

## Race pace

All **608 simulations** finished. The main comparison repeats the same starting positions, AI profiles, builds and seeds with all laurels treated as ordinary road. The drivers plan for the rules in effect.

| Measure | Roar active | Ordinary road |
|---|---:|---:|
| Four-car races | 224 | 224 |
| Average cycles | 8.55 | 8.52 |
| Average reveals | 42.89 | 42.81 |
| Third within two cycles of first | 212 | 217 |
| Mean gap from first to third | 1.06 | 1.00 |
| Shared firsts | 6 | 5 |
| Upshifts | 3,114 | 3,118 |
| Free Up markers spent | 1,432 | 436 |
| Overheats | 251 | 289 |
| Wrecks including repeats | 166 | 162 |

The winner or tie changed in 108 pairs. With Roar, 95 races used fewer reveals, 22 the same number and 107 more. Budget **18 minutes for familiar players or 39 while learning** plus setup and teaching. These are modeled medians using the [existing time estimates](../README.md) with 2 or 5 seconds per laurel check. Human players may resolve several checks together.

## What players need to check

- A car finished a reveal on a newly entered laurel 6,617 times, including 2,133 bonus landings. Another 1,027 intermediate entries gave nothing. In 590 checks a car shared a laurel but had no neighbor one hex away. Sharing alone never triggered Roar.
- The field earned 3,881 Roars. One neighbor qualified 2,704 times, two qualified 1,123 times and three qualified 54 times. Each car received one reward regardless of the count. Altogether Roar removed 2,553 heat, with no heat left to remove on 1,664 activations.
- Of the 3,881 Roars, 1,124 found a marker already in hand. That still allowed cooling. Someone spent a Free Up from Roar in 223 of 224 races. Of 512 visiting starts, 498 earned Roar and 396 spent a marker from it.
- Of 2,757 new markers, 1,133 were spent and 712 declined. Sharing at cleanup blocked 482. Forced Down blocked 62, wrecks blocked 61, and 119 were already in top gear. The car or race finished before cleanup in 188 cases.
- **792 spent markers saved the usual upshift heat without a second source.** In 308 cases a passive already made Up free, and 46 earned another Free Up from Draft later in the stack. Those cases overlap. Some cards also cool the car after using Free Up.

Try the local field with seed 20270108, car rotation 0 and profile rotation 0. In cycle 2, reveal 2, Triumph boosted onto (4, −3) beside Trident and Wildfire. Fan Favorite removed both heat. Triumph took just one marker, then spent it at cleanup to enter third gear and removed one further heat through its driver.

## Fan Favorite

Another 160 races repeated all 32 local and 128 mixed matchups with only the extra Fan Favorite cooling disabled. The extra point applied **336 times**, reaching 150 of the 192 starts by Triumph and Zephyr. Across the matched fields, overheats fell from 213 to 182 and wrecks from 129 to 103 with the keyword active. The winner or tie changed in 33 pairs.

| Rig | Mixed live | Mixed without Fan Favorite | Mixed ordinary road | Local live |
|---|---:|---:|---:|---:|
| Triumph | 27.3% | 32.8% | 27.3% | 23.4% |
| Trident | 23.4% | 21.1% | 18.8% | 3.1% |
| Wildfire | 24.2% | 24.2% | 27.3% | 26.6% |
| Zephyr | 21.9% | 27.3% | 35.2% | 46.9% |

Each car had 64 mixed starts and 32 home starts per condition. Ties split first-place credit. Two Aurum cars faced two visitors per mixed race. Aurum took 48.4% of live credit, 47.7% against Riviera and 49.2% against Cinder. The total was 52.7% without Fan Favorite and 54.3% on ordinary road. Zephyr's upshifts already cost zero, so its 106 uses of a Roar marker saved no base upshift heat. The extra point of cooling still applied on 207 of its landings. Trident and Zephyr finished much closer in mixed fields than in the small local sample. Try rotating opponents before retuning either car.

## Starting positions

| Seat | Live first credit | Ordinary first credit | First-cycle Free Ups used from Roar |
|---|---:|---:|---:|
| A | 26.1% | 32.6% | 55 |
| B | 17.9% | 15.0% | 55 |
| C | 23.4% | 27.2% | 0 |
| D | 32.6% | 25.2% | 0 |

The first layout had a laurel at (0, −3). Seat D spent its marker at the first cleanup in all 224 races. Moving that laurel to (1, −5) removed the automatic payoff. B now earned Roar on its first reveal in all 224 games, but 168 cars shared at cleanup and one wrecked. D's first-place share fell from 35.0% to 32.6%. B also fell, from 19.4% to 17.9%. The updated grid had 212 close podiums, up from 210. The archive uses the updated grid.

Rotate seats and try a heat where B saves Burst or avoids the first Draft to keep its marker usable. Reckless took 59.6% of live credit, Planner 17.2%, Opportunist 16.3% and Conservative 6.9%. These are results from a small set of fixed strategies.

## Reproduce

After `npm run build`, run the following from the repository root.

```sh
node playtest/aurum/run.mjs smoke
node playtest/aurum/run.mjs verify
node playtest/aurum/summary.mjs
```

The smoke test runs 96 races. Verification replays all 608 and compares the course, grid, builds, fields and every race with [results.json](results.json). The summary reads the archive and warns when source files change. Running `node playtest/aurum/run.mjs` without arguments replaces the saved sample.

The [shared runner](../paired.mjs) rotates four builds and four AI profiles independently, with Burst tuning on every car. Each main condition includes 32 local races, 16 each for Riviera, Cinder, Wyrm and Brine, plus eight mixed fields of 16. Every local rig meets every Cinder and Riviera rig. Seed 20270108 runs throughout with 20270109 added for the home field.

The [Roar checks](run.mjs) track movement in every frame, including bonuses. They test the last landing even if the car moved out and returned to its starting hex. They reconstruct eligible neighbors from hex distances and wreck states before shots. They compare each award with heat, Fan Favorite, and any Free Up already present from Draft or a previous reveal. At cleanup they check spending, heat charges, equipment cooling and marker removal. Other checks cover response legality, weapon targets, resource limits, ordered checkpoints, wreck recovery, podium completion and win credit.
