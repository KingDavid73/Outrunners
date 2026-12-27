# The Dragon’s Toll playtest

**A Rune gave someone another action in 186 of 224 races.** The bots used 404 refreshed actions across 8,988 individual driver cycles. Only 16 of those cycles included two reuses and none included more. Most of the time a player can simply turn a spent card back over when they reach a Rune.

## How often a refresh mattered

| Action | Readied | Later legal window | Used | On the next reveal | Extra heat cost |
|---|---:|---:|---:|---:|---:|
| Swerve | 1,031 | 618 | 184 | 168 | 108 |
| Boost, including Burst | 592 | 564 | 220 | 163 | 153 |

This follows each restored action through the rest of the same cycle. A later legal window means at least one subsequent reveal allowed that action. A refresh on the last reveal usually expires unused. Boost is still legal after the driver runs out of cards if another driver has a reveal left. That happened on 44 of the 220 Boost reuses. Swerve always needs a movement card. Costs use the printed action cost after discounts and first-gear exemptions, before the heat cap. Overheat occurred on the same reveal as 25 repeated Swerves and 22 repeated Boosts.

Across 896 starts, every car reached a Rune, 676 refreshed something and 267 used a refreshed action. Of 512 visiting starts, 97 used a refreshed Swerve. There were 10,439 Rune entries, including 1,253 during bonus movement. Only 1,550 entries readied anything. Ask players to count how often they stop to check cards that are already ready.

One example shows both timings. In `cinder2`, seed 20270102, build rotation 1 and profile rotation 2, Pyre swerved right onto (−2, 3) in first gear on cycle 8, step 2. Both Swerve and Boost were spent. The Rune readied both. Pyre swerved left on step 3 and boosted on step 4 while another driver still had a card to reveal. The Rune gave no immediate extra move.

## Race pace and wear

All **608 one-lap simulations** reached a podium. The main comparison repeats the same 224 fields, seats, seeds and profiles with both Rune effects turned off.

| Measure | Live | Runes off |
|---|---:|---:|
| Average cycles | 10.54 | 10.49 |
| Average reveals | 53.38 | 53.34 |
| Third within two cycles of first | 202 | 201 |
| Mean gap, first to third | 1.37 | 1.37 |
| Shared firsts | 12 | 11 |
| Swerves | 2,393 | 2,079 |
| Boosts including Burst | 3,153 | 2,772 |
| Overheats | 499 | 348 |
| Wrecks including repeats | 228 | 206 |

The winner or tie changed in 129 pairs. In 98 pairs the live race needed fewer reveals, 20 tied their control and 106 needed more. Differences also reflect changes in route planning and traffic. The difference in total Boosts includes drivers spending one earlier in anticipation of a refresh.

The [time model](../README.md) gives median estimates of **22 minutes for familiar players and 47 while learning**. This allows 2 or 5 seconds per Rune entry, including entries with no effect. Setup and teaching are extra. Time a physical race to see whether checking empty Runes really takes that long.

## Spellbound and the visiting fields

A further 160 races repeated the 32 all-Wyrm and 128 mixed races with just Spellbound disabled. Everyone could still refresh Swerve. Coinshot and Pyre together earned 21.1% of first-place credit per start with Spellbound and 19.3% without. Those two rigs overheated 222 times with it and 54 without, wrecking 80 and 66 times respectively. The extra speed comes with a decision about heat. Pay attention to whether a human will save the readied Boost.

| Wyrm rig | Mixed live | Mixed Swerve only | Mixed Runes off | All-Wyrm live |
|---|---:|---:|---:|---:|
| Oathkeeper | 30.5% | 39.8% | 40.6% | 34.4% |
| Coinshot | 17.2% | 21.9% | 20.8% | 15.6% |
| Pyre | 21.9% | 18.8% | 16.9% | 32.8% |
| Drawbridge | 24.2% | 21.9% | 32.6% | 17.2% |

Each rig had 64 mixed starts and 32 all-Wyrm starts per condition. Shared wins split credit evenly. Wyrm pairs earned **46.9%** of live mixed wins overall, 39.8% against Vesper and 53.9% against Cinder. The combined share was 51.2% with Swerve alone and 55.5% with both effects off.

Rotate the grid. Seats A to D earned 19.4%, 23.9%, 35.9% and 20.8% of live first-place credit. Seat A led the control at 33.9%. Reckless earned 49.1% live, Opportunist 24.3%, Planner 16.5% and Conservative 10.0%. The seat shift is worth testing with people before moving the grid. The samples use one or two seeds and four fixed bot strategies.

## Reproduce

From the repository root after `npm run build`, run the following.

```sh
node playtest/wyrm/run.mjs smoke
node playtest/wyrm/run.mjs verify
node playtest/wyrm/summary.mjs
```

The smoke test checks 96 races. Verification repeats all 608 and compares the board, grid, builds, fields and every race with [results.json](results.json). The summary reads the archive and warns if source fingerprints change. Running `node playtest/wyrm/run.mjs` with no argument replaces the sample.

The [shared runner](../paired.mjs) independently rotates four builds and four profiles with Burst. Each main arm uses 32 Wyrm-only races, 16 each for Vesper, Cinder, Bloom and Overpass, and eight mixed groups of 16. Every Wyrm car meets every Cinder and Vesper car. Seed 20270102 runs everywhere with 20270103 added for the local field. The [Rune checks](run.mjs) match arrival records to actual movement frames, spent cards, wrecks and subsequent legal reveals. They check bonus movement limits and verify cleanup clears the spent marks. General checks cover targets, response legality, meter bounds, gate order, podium completion and win credit.
