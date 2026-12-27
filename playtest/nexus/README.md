# The Foldway playtest

**Keep the staggered start.** In an initial grid test seat A reached the first portal by the second reveal in all 224 live races. No other seat ever did. Seat A took 71.2% of first-place credit and B just 4.0%. Moving A back, moving D up beside C and shifting the finish one hex west brought A down to 31.3% and B up to 21.9%. Seat C now reaches that portal by the second reveal in 208 races. The data below uses the revised grid.

## Pace and contact

All **608 one-lap simulations** reached a podium. In the main comparison each live race used the same builds, seats, profiles, seed and road as its control. The control treated entrances and exits as ordinary road. The bots planned for whichever rules were active.

| Measure | Portals active | Ordinary road |
|---|---:|---:|
| Races | 224 | 224 |
| Mean cycles | 6.94 | 9.17 |
| Mean reveals | 32.13 | 45.77 |
| Third within two cycles of first | 223 | 222 |
| Mean gap, first to third | 0.85 | 0.91 |
| Shared firsts | 9 | 11 |
| Rubs, head-ons and pileups | 719 | 738 |
| Low-speed contacts | 469 | 180 |
| Overheats | 157 | 180 |
| Wrecks, including repeats | 143 | 180 |

Every race needed fewer reveals with portals. The winner or tie changed in 140 pairs. About 30% of the usual reveal windows disappeared, but the cars still had almost as many collisions. Try this board for a short game where the pack stays together. Ask players to resolve the exits in a single simultaneous move.

Allow about **14 minutes for familiar players or 30 while learning**. These are modeled medians from the [existing time model](../README.md) with an extra 2 or 5 seconds per transit. Setup, teaching and breaks are extra. The road-only medians were 17 and 38 minutes.

## Portals

All 896 starts went through at least one portal. Of those, 827 used all three, including 474 of 512 visiting starts. The shortcuts are a central part of this track. Only a few bots considered skipping them worthwhile.

| Entrance → exit | Transits | On a bonus | Shared exit | Heading changed by contact | Sync cooling |
|---|---:|---:|---:|---:|---:|
| A (−1, −4) → (5, −4) | 892 | 208 | 232 | 0 | 49 |
| B (9, −1) → (5, 3) | 863 | 68 | 222 | 73 | 188 |
| C (0, 6) → (−4, 2) | 866 | 100 | 169 | 93 | 202 |
| **Total** | **2,621** | **376** | **623** | **166** | **439** |

A shared exit counts one arrival per transiting car when at least one other car occupied that hex after movement. The first portal had plenty of low-gear traffic. Five Draft bonus moves used a portal. Nine transits ended in a wreck before cooling, all at C.

Try the `cinder1` example with seed 20270103, build rotation 0 and profile rotation 1. On cycle 4, reveal 2, Flare swerved right onto C at (0, 6). It arrived at (−4, 2) facing west and shared that hex. After contact it still faced west and Sync lowered heat from 3 to 2. Have the players point to the exit, confirm headings, resolve contact and then adjust heat.

## Sync and the four builds

A separate control repeated the 32 all-Nexus races and 128 mixed matches with portals open and Sync disabled. With Sync active, 245 of 288 equipped starts cooled at least once. Overheats across the 160 races dropped from 125 to 96. Wrecks stayed at 102 and the winner or tie changed in 17 races.

Each Nexus rig started 64 mixed races and 32 Nexus-only races per condition. Tied winners split first-place credit. The Nexus pair earned **51.2%** of mixed wins overall, 46.1% against Wyrm and 56.3% against Cinder.

| Rig | Mixed live | Mixed without Sync | Mixed ordinary road | Nexus only live |
|---|---:|---:|---:|---:|
| Flare | 27.3% | 26.6% | 23.4% | 28.1% |
| Cicada | 33.6% | 32.8% | 29.7% | 48.4% |
| Ripple | 13.3% | 17.2% | 21.9% | 10.9% |
| Orrery | 28.1% | 28.9% | 27.1% | 12.5% |

Cicada and Ripple both have Sync. Across 96 live starts each, Cicada wrecked six times and Ripple 42. Give the same player each rig in successive heats and watch whether they change how they approach C. Seat shares A through D were 31.3%, 21.9%, 21.9% and 25.0%. Reckless earned 56.9%, Planner 22.1%, Opportunist 15.4% and Conservative 5.6%. One or two seeds and fixed AI strategies give limited evidence of human balance.

## Reproduce

From the repository root after `npm run build`, run the following.

```sh
node playtest/nexus/run.mjs smoke
node playtest/nexus/run.mjs verify
node playtest/nexus/summary.mjs
```

The smoke test covers 96 races. Verification reruns the final 608 and compares every board, grid, build, field and outcome to [results.json](results.json). The summary reads that file and warns when source fingerprints have changed. Running `node playtest/nexus/run.mjs` with no argument replaces the sample. The initial grid trial is separate.

The [shared runner](../paired.mjs) independently rotates four builds and four profiles with Burst. Each main arm uses 32 Nexus-only races, 16 each for Wyrm, Cinder, Aerie and Vesper, and eight mixed groups of 16. Every Nexus car meets every Wyrm and Cinder visitor. Seed 20270103 runs everywhere with 20270104 added for the local field.

The [portal checks](run.mjs) reconstruct each entrance from the effective command, prior heading and bonus direction, then match the exit and post-contact heading to the movement frame. They verify Sync cooling on surviving arrivals, reject occupied entrances and check the disabled route as ordinary movement. General checks cover legal targets and responses, meter bounds, checkpoint order, wreck recovery, podium completion and win credit.
