# The Mirror Mile playtest

**Teach the slide at (7, −2) before the first race.** A car facing east that turns right on the ice moves east to (8, −2), then faces southeast. With Studs that same turn aims southeast at (7, −1), a wall. In 210 of 224 live races a slide opened at least one line that an ordinary turn from the same position would miss.

## One lap with four cars

All **448 simulations** reached the podium in 11 cycles or fewer. The matched control kept the same road, drivers, builds, grid and seed while allowing every car to turn normally. The AI planned its route under the active rules.

| Measure | Ice | Normal turns |
|---|---:|---:|
| Races | 224 | 224 |
| Mean cycles | 8.82 | 8.80 |
| Mean reveals | 44.63 | 44.41 |
| Third within two cycles of first | 219 | 220 |
| Mean gap, first to third | 0.91 | 0.87 |
| Shared firsts | 18 | 23 |
| Rubs, head-ons and pileups | 674 | 736 |
| Low-speed contacts | 120 | 102 |
| Wrecks, including repeats | 140 | 147 |
| Wall impacts | 1 | 0 |
| Brakes on ice | 909 | 537 |

A reveal is a simultaneous movement and response window. Ice changed the winner or tie in 113 matched pairs. Across all 224 pairs, 101 live races took fewer reveals, 26 tied their control and 97 took more. The bots braked 69% more often on the marked hexes with slides active. Time the first physical race to see how much discussion a change of heading adds.

The [time model](../README.md) gives median estimates of **17 minutes for familiar players or 38 while learning**. This adds 2 or 5 seconds per attempted turn on ice, including turns with Studs. Setup, teaching and breaks are extra.

## Turns, walls and recovery

All 224 live races had a slide. In 896 starts, 704 cars lacked Studs and 693 of those slid at least once, including 505 of 512 visiting cars. Of 3,181 turns attempted on ice, 552 used Studs and 2,629 slid. Drivers slid from 33 of 34 marked hexes. There were 477 slides caused by a Swerve, across 198 races. No slide was blocked. In 600 cases the same turn with Studs would have aimed at a wall. That comparison holds the car's current location and command fixed. Drivers with Studs can plan a different approach.

The example above occurred in the Aerie-only field, seed 20270101, build rotation 0 and profile rotation 1. Nightjar swerved right on cycle 3, reveal 5, in third gear. It reached (8, −2) alone, so the new heading stayed in effect.

The bots only hit one wall in the whole sample and that happened outside a slide. Two extra checks tested the difficult positions.

- [Recovery](recovery.mjs) tried both turns from all 34 ice hexes and six headings, with and without Studs. Of 816 actual first moves, 64 hit a wall. All 64 held their original heading on impact and recovered to a legal forward exit at cleanup.
- [Geometry](geometry.mjs) tested all 1,008 combinations of road hex and heading. Without Studs, 16 ice positions pointed straight at a wall where all three movement commands would hit it. With ordinary wall recovery allowed, every position had a path to every gate and the finish under both movement rules. This checks the map alone and ignores traffic, heat and stack limits.

At the table, use the opening example twice. On the second attempt, give the driver Studs and ask them to avoid the wall. Then put another car on (8, −2) and check that everyone uses the new heading for contact after a slide.

## Builds and drivers

In the 128 mixed races two Vesper cars earned **47.7% of first-place credit**, down from 54.3% with normal turns. The pair earned 53.1% against Cinder and 42.2% against Bloom. Each Vesper car started 64 mixed and 32 local races per condition. Shared firsts split credit evenly.

| Rig | Mixed | Mixed normal | Vesper only | Vesper only normal |
|---|---:|---:|---:|---:|
| Sunburst | 27.3% | 25.0% | 23.4% | 29.7% |
| Frostbite | 28.9% | 36.7% | 42.2% | 40.6% |
| Whiteout | 21.1% | 19.5% | 14.1% | 14.1% |
| Stargazer | 18.0% | 27.3% | 20.3% | 15.6% |

Frostbite and Stargazer both have Studs. Together they earned 26.0% per start with ice active and 30.7% when all cars turned normally. Frostbite wrecked just once in 96 live starts. Its high local win rate persisted in the control. Whiteout, the only armed Vesper rig, struggled at home under both conditions. Try these two with Honeybee and Glasswing before changing Studs.

Seats A through D earned 21.7%, 27.9%, 29.2% and 21.2% of live first-place credit. Reckless earned 67.2%, Opportunist 15.4%, Planner 11.4% and Conservative 6.0%. Rotate seats and let different players try Frostbite. One or two seeds and four fixed bot policies cannot establish how well human players will read the ice.

## Reproduce

Run from the repository root after `npm run build`.

```sh
node playtest/vesper/recovery.mjs
node playtest/vesper/run.mjs smoke
node playtest/vesper/run.mjs verify
node playtest/vesper/summary.mjs
```

The smoke test checks 64 races. Verification repeats all 448 and compares the board, grid, builds, fields and race records to [results.json](results.json). The summary reads that file and warns if source fingerprints change. Running `node playtest/vesper/run.mjs` with no argument replaces the saved data.

The [shared runner](../paired.mjs) rotates four builds and four profiles independently with Burst. Each condition tests 32 Vesper-only races, 16 each for Cinder, Bloom, Brine and Aerie, and eight mixed fields of 16. Every Vesper build meets every Cinder and Bloom visitor. The seed is 20270101 with 20270102 added for the home field.

The [slide checks](run.mjs) match each attempted ice turn to the revealed command or Swerve, predicted destination, first movement frame and heading after contact. They reject unexpected slides, including those on bonus moves. General checks cover legal responses and targets, meter bounds, gate order, recovery, podium completion and win credit.
