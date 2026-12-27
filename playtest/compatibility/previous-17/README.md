# Archived 17-track compatibility study

All **68 garage presets**, including both Overpass fields, raced on all **17 tracks**. The [board and preset table](wins.csv) has 1,156 rows. Filter by Board to plan a heat or by Preset to compare the same car across tracks. A higher first-place percentage and a lower mean place are better. Tied cars share first-place credit and their average finishing place. The last car receives fourth if the race ends before it crosses.

## Race results

All **5,984 races finished** after the pit fix below. The runner checked 256,682 simultaneous reveals and 89,693 checkpoint crossings. It counted 5,063 wrecks. Of the 5,916 single-lap races and stages, **5,491 (92.8%)** put third place within two cycles of first. The average gap was 1.18 cycles. On Aurum, Marrow and Laguna together the podium closed within two cycles in 930 of 1,044 races (89.1%).

Each row covers 348 races. Cycles and reveals are averages through the end of play. Close counts races where the podium finished within two cycles. Gap averages the cycles between first and third. Wrecks count events across the field. Seat shares use only the 272 races with fully rotated builds and profiles. In the mixed fields, Reckless always starts in A, so those races cannot isolate seat effects.

| Board | Cycles | Reveals | Close | Gap | Wrecks | First-place credit by seat, A / B / C / D (%) |
|---|---:|---:|---:|---:|---:|---|
| The Glasswater Cup | 8.89 | 44.52 | 312 | 1.44 | 252 | 35.0 / 27.2 / 17.8 / 20.0 |
| The Hunger Loop | 8.49 | 42.86 | 305 | 1.42 | 411 | 36.2 / 22.2 / 18.9 / 22.6 |
| The Circus of Suns | 8.85 | 44.36 | 313 | 1.34 | 340 | 28.1 / 18.4 / 23.9 / 29.6 |
| The Bellavista Trophy | 11.07 | 56.80 | 331 | 1.16 | 308 | 31.2 / 20.3 / 26.8 / 21.7 |
| The Foldway | 7.35 | 33.83 | 333 | 1.10 | 225 | 30.4 / 31.3 / 21.2 / 17.0 |
| The Dragon’s Toll | 10.60 | 54.30 | 308 | 1.44 | 345 | 21.9 / 25.6 / 34.4 / 18.2 |
| The Mirror Mile | 9.11 | 46.23 | 327 | 1.09 | 344 | 18.9 / 29.2 / 25.7 / 26.3 |
| The Canopy Run | 10.04 | 51.41 | 328 | 1.19 | 284 | 30.0 / 20.4 / 23.0 / 26.7 |
| The Breakyard | 9.28 | 46.27 | 309 | 1.48 | 431 | 23.3 / 17.5 / 33.6 / 25.6 |
| The Saltworks | 8.98 | 39.81 | 338 | 0.93 | 247 | 21.0 / 27.9 / 26.6 / 24.6 |
| The Bell Run | 8.09 | 39.11 | 321 | 1.30 | 291 | 30.1 / 28.1 / 17.8 / 24.0 |
| Sprint Ring | 4.24 | 14.74 | 342 | 0.39 | 44 | 42.5 / 16.5 / 12.0 / 29.0 |
| Hex Ring | 7.78 | 34.71 | 337 | 0.89 | 210 | 18.1 / 20.2 / 39.2 / 22.5 |
| Foundry Road | 10.31 | 51.70 | 316 | 1.34 | 540 | 28.7 / 24.4 / 28.1 / 18.8 |
| Crossroads Eight | 7.26 | 32.04 | 335 | 1.14 | 215 | 30.3 / 22.1 / 25.0 / 22.6 |
| City Scramble | 9.52 | 50.45 | 306 | 1.30 | 195 | 16.9 / 21.3 / 46.3 / 15.4 |
| Switchback Rally | 7.21 | 32.81 | 330 | 1.14 | 176 | 27.9 / 28.1 / 20.8 / 23.2 |

### What to try at the table

- **Rotate the grid.** Sprint Ring gave seat A 42.5% of first-place credit and C only 12.0%. On City Scramble C took 46.3%. On The Hunger Loop and The Glasswater Cup, A took 36.2% and 35.0% respectively. Try the same build from different starting slots before changing its cost.
- **Test a second lap on Foundry Road.** The 68 pit races averaged 20.40 cycles. Only 24 had close podiums. The average gap was 3.24 cycles and the longest race took 24 cycles. Bots kept fixed profile seats across these tests, so distance, traffic and pit calls may all affect the result. Of 108 pit commitments, 105 led to service. Three cars wrecked while waiting.
- **Change opponents before rebalancing.** Molt took 37.7% of first-place credit over 340 starts and Sniper took 14.1%. On Laguna, Citrus earned 55.0% and Trident 0% from 20 starts each. Compare the [controlled Laguna sample](../../laguna/README.md), where Trident earned 32.8% in mixed fields. The opponents, number of starts per matchup and seed matter.
- **Check the timing of repairs.** Across all 17 tracks the runner verified 727 Regrow repairs, including 23 during two-lap races. Try a wounded car crossing two checkpoint zones in one stack and have players announce the hull total after each crossing. Regrow works off-world at every required numbered gate.

The [previous 14-board sample](../previous/README.md) contains 4,088 races. Of these, 3,752 had the same ordered builds, track, seed, profile rotation and pit setting as the current sweep. All 3,752 reproduced exactly after matching renamed mixed groups. The remaining 336 pairings rotated out when the field list expanded.

### Pit exit regression

The first sweep found a [repeatable stall](../pit-regression.json) on Foundry Road. Scrapper and Deadeye shared the end of the pit lane at (−4, −10) with all three possible moves pointing at a wall. Both bots kept choosing Brake, so neither could change heading. In that position the bots now allow the normal wall impact and use recovery to reorient. This changes the AI decision only. The same race now ends in cycle 23. Run `node playtest/compatibility/run.mjs regression` for that fixture.

### Further checks

- The [card pair test](../pairs.mjs) checks stats, flags and legal stacks for [13,664 pairs](pairs.json) of cards from different slots, using a low-cost fill in the other slots. These are equipment checks, separate from the race count.
- [Terrain tests](../terrain.mjs) stage specific reveals to check which card abilities take effect on each track.
- [Custom loadouts](../custom.md) mix cards from different worlds on the same car. That race sample is separate from the standard presets here.
- For controlled comparisons with terrain disabled, see [Aurum](../../aurum/README.md), [Marrow](../../marrow/README.md), [Laguna](../../laguna/README.md), [Wyrm](../../wyrm/README.md), [Nexus](../../nexus/README.md) and [Riviera](../../riviera/README.md).

## Coverage

Each track had 348 four-car races, totaling 5,916. Foundry Road added 68 two-lap races with the pits open, bringing the test to **5,984 races**. All of these use the playable prototype and the same driver policies as the browser. They test the standard builds in their usual groups and in mixed fields. They leave the individual parts installed as listed in the garage.

| Sample per track | Races | Rotation |
|---|---:|---|
| 17 four-preset fields | 272 | Four cyclic seat rotations × four independent driver rotations |
| 17 mixed fields | 68 | Four cyclic seat rotations |
| Starter kit and stock cars | 8 | Four driver rotations in each setup |

Each preset ran 20 times per board, 16 with its own field and four against the same mixed field. Each mixed field combines four distinct groups. Each AI profile drives every preset five times per board. Burst tuning, a single seed and a small set of opponents make these useful for finding broken combinations or lopsided starts. A high or low win rate in 20 races is only a lead for a human match.

## What the runner checks

- Legal stacks, responses, draft choices and weapon targets.
- No missing or duplicate cars and no movement from a stopped or serviced car. All occupied positions stay on the road, including intermediate frames. An active portal entrance cannot hold a car.
- Gear, facing, coordinates, heat, hull, ammo, Focus, lap, checkpoint and route state must be valid integers within bounds.
- Start-line credit follows the initial grid. The rings and Foundry Road then require three ordered checkpoints. Other ordered boards require their own numbered zones. City Scramble adds each zone once in any order. The runner reconstructs route state from movement frames and checks it against the reported crossings.
- Terrain events must belong to the current track. Regrow is checked against each required gate, hull before repair and the final hull of the landing frame. Wreck recovery returns the driver to first gear, cools the car and restores the hull. Forced Down costs one gear. Foundry Road service checks the lane, missed stack, weapon refill and repair bounds. Normal shifting still applies.
- The podium must finish by cycle 45. The runner checks fourth-place assignment, simultaneous finishes and the list of winners against the crossing timestamps.

## Original procedure

The runner now covers more boards. The commands below describe the original 17-board revision. To read this sample from the current checkout, open [wins.csv](wins.csv) or [results.json](results.json) here.

From the repository root after `npm run build`, run the following.

```sh
node playtest/compatibility/run.mjs smoke
node playtest/compatibility/summary.mjs
node playtest/compatibility/run.mjs verify
```

Smoke runs one case from each field and board plus a sample with pits. The summary reads [the archive](results.json) and reports any source fingerprint changes. Verification repeats the full schedule and checks the board list, loadouts, profiles, fields, individual race records and CSV. Running `node playtest/compatibility/run.mjs` with no argument writes a fresh archive and CSV after a passing run. Failed runs instead save the failing seeds, seat and profile rotations, error and last four cycle starts in `issues.json`. Each trace lists car ID, q, r, facing, gear, heat, hull, lap, checkpoint and route state.

The [runner](../run.mjs) uses seed 20270106 for a single lap or point-to-point stage and 20270107 for two-lap pit tests. Field membership, preset identifiers and profiles are stored in the archive. Per-race i and j rotate the field and profiles left respectively. Seat numbers run from 1 to 4. A finish stamp encodes cycle × 1,000 + reveal × 10 + bonus index. A blank stamp indicates an assigned fourth.

