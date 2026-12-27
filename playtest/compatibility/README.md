# Cross-world compatibility

All **80 garage presets**, including both Overpass fields, raced on all **20 tracks**. The [board and preset table](wins.csv) has 1,600 rows. Filter by Board to plan a heat or by Preset to compare the same car across tracks. A higher first-place percentage and a lower mean place are better. Tied cars share first-place credit and their average finishing place. The last car receives fourth if the race ends before it crosses.

## Race results

All **8,240 simulated races reached a podium**. The runner checked 368,215 simultaneous reveals and 124,577 checkpoint crossings. It counted 7,677 wrecks. Of 8,160 single-lap races and stages, **7,521 (92.2%)** put third place within two cycles of first. The average gap was 1.21 cycles. On Veil, Mire and Axiom together, 1,114 of 1,224 podiums (91.0%) met the two-cycle target.

Each row covers 408 races. Cycles and reveals are averages through the end of play. Close counts races where the podium finished within two cycles. Gap averages the cycles between first and third. Wrecks count events across the field. Seat shares use only the 320 races with fully rotated builds and profiles. In the mixed fields, Reckless always starts in A, so those races cannot isolate seat effects.

| Board | Cycles | Reveals | Close | Gap | Wrecks | First-place credit by seat, A / B / C / D (%) |
|---|---:|---:|---:|---:|---:|---|
| The Clockwork Exchange | 10.42 | 51.85 | 364 | 1.46 | 447 | 20.6 / 30.2 / 24.1 / 25.2 |
| The Crawdad 500 | 9.49 | 48.65 | 386 | 1.15 | 462 | 23.6 / 22.4 / 34.5 / 19.5 |
| The Long Vigil | 11.48 | 61.26 | 364 | 1.36 | 372 | 24.2 / 26.1 / 27.3 / 22.3 |
| The Glasswater Cup | 8.89 | 44.66 | 364 | 1.43 | 325 | 35.9 / 27.3 / 17.8 / 19.0 |
| The Hunger Loop | 8.54 | 43.09 | 350 | 1.50 | 542 | 35.8 / 23.6 / 19.2 / 21.4 |
| The Circus of Suns | 8.85 | 44.60 | 370 | 1.35 | 439 | 28.3 / 18.9 / 23.8 / 29.1 |
| The Bellavista Trophy | 11.07 | 56.98 | 386 | 1.19 | 376 | 30.7 / 21.4 / 26.4 / 21.6 |
| The Foldway | 7.38 | 33.99 | 388 | 1.14 | 264 | 30.1 / 31.5 / 21.6 / 16.8 |
| The Dragon’s Toll | 10.60 | 54.49 | 361 | 1.44 | 428 | 20.7 / 25.4 / 34.8 / 19.0 |
| The Mirror Mile | 9.13 | 46.56 | 380 | 1.10 | 442 | 19.0 / 29.6 / 25.3 / 26.1 |
| The Canopy Run | 10.05 | 51.67 | 384 | 1.21 | 368 | 30.8 / 19.8 / 24.1 / 25.3 |
| The Breakyard | 9.31 | 46.46 | 354 | 1.51 | 538 | 23.3 / 19.1 / 33.4 / 24.2 |
| The Saltworks | 9.00 | 39.85 | 395 | 0.93 | 327 | 19.2 / 28.5 / 27.1 / 25.1 |
| The Bell Run | 8.10 | 39.33 | 375 | 1.28 | 365 | 31.0 / 28.4 / 18.4 / 22.1 |
| Sprint Ring | 4.23 | 14.72 | 402 | 0.38 | 60 | 41.3 / 16.7 / 11.8 / 30.1 |
| Hex Ring | 7.76 | 34.75 | 395 | 0.91 | 276 | 19.4 / 20.5 / 37.8 / 22.3 |
| Foundry Road | 10.34 | 52.01 | 366 | 1.36 | 649 | 27.5 / 22.8 / 30.2 / 19.5 |
| Crossroads Eight | 7.25 | 32.06 | 390 | 1.15 | 266 | 30.0 / 22.2 / 23.6 / 24.2 |
| City Scramble | 9.57 | 50.93 | 359 | 1.34 | 260 | 15.2 / 21.3 / 46.9 / 16.7 |
| Switchback Rally | 7.19 | 32.83 | 388 | 1.11 | 229 | 25.3 / 28.1 / 22.0 / 24.5 |

### Veil, Mire and Axiom

- **Veil.** Drivers avoided 1,212 Rubs in Mist, spread over 395 of 408 races. The other 13 races still included Mist entries. Across the field, 20,882 fresh entries triggered the Lantern check. The [paired Veil study](../veil/README.md) isolates bonus movement saved and compares ordinary collisions.
- **Mire.** All 408 races crossed Bog, with 20,424 entries. Many landings had no pending bonus to lose. The [paired Mire study](../mire/README.md) compares Draft and Boost use with and without Bog. Try saving Burst past the first reveal, which none of the bots in that study did.
- **Axiom.** Drivers cooled on Pads in 358 of 408 races. The Pads removed 1,473 heat. Regulator removed another 31 on this track, assigning the first two heat to the Pad when both effects applied. The [paired Axiom study](../axiom/README.md) compares the shift choices with each effect disabled.

Every new preset ran 400 single-lap races. The home column covers just 20 starts on its own course. First-place credit splits ties. The mixed field stays the same across tracks, so these percentages also reflect the cars each preset happened to face.

| World | Preset | Home first-place credit | All tracks |
|---|---|---:|---:|
| Veil | Vigil | 45.0% | 34.4% |
| Veil | Knell | 20.0% | 22.1% |
| Veil | Glimmer | 32.5% | 25.9% |
| Veil | Requiem | 10.0% | 15.0% |
| Mire | Grits | 25.0% | 30.2% |
| Mire | Moonshine | 35.0% | 25.3% |
| Mire | Mudbug | 25.0% | 25.3% |
| Mire | Firefly | 15.0% | 21.4% |
| Axiom | Index | 55.0% | 35.8% |
| Axiom | Piston | 10.0% | 23.8% |
| Axiom | Halo | 27.5% | 27.7% |
| Axiom | Bitshift | 5.0% | 14.9% |

[Compare equal-cost frame and tire trades](custom.md#swapping-parts) in a separate set of 576 races, or [drive the modified kits](../../MIXED.html#exchange).

### What to try at the table

- **Change opponents before adjusting costs.** Index and Vigil took more than twice the first-place credit of Bitshift and Requiem respectively. On The Clockwork Exchange, two older presets in the same field were even farther apart. Handling took 70% and Hunter took 0%. Swap seats and opponents, then compare the same cars again. Across all 20 tracks Molt led with 36.6% and Sniper trailed with 14.1%.
- **Rotate the grid.** Sprint Ring gave seat A 41.3% of first-place credit and C just 11.8%. On City Scramble C took 46.9%. Seat C also led The Crawdad 500 with 34.5%, yet earned just 17.6% in its smaller paired study. Race the same four cars through all starting positions.
- **Test a second lap on Foundry Road.** The 80 pit races averaged 20.38 cycles. Only 27 had close podiums. The average gap was 3.20 cycles and the longest race took 24 cycles. Bots kept fixed driver seats across these tests. Of 123 pit commitments, 119 led to service. Replaying the three affected races confirmed Index, Bandolier, Crosswind and Sunburst wrecked while waiting.
- **Check portable abilities at different times.** Regrow repaired 907 hull at required gates. Regulator removed 739 heat at cleanup. Both worked on all 20 boards, including 23 repairs and 39 heat in two-lap races. Try a wounded car crossing two numbered gates in one stack and holding gear at the end.

### Earlier samples

The [17-track study](previous-17/README.md) contains 5,984 races. Of these, 5,440 had the same ordered builds, track, seed, profile rotation and pit setting as this sweep. All 5,440 reproduced exactly after matching renamed mixed groups. The other 544 pairings rotated out as the field list expanded. The [14-track archive](previous/README.md) preserves the earlier 4,088 races.

### Pit exit regression

The first sweep found a [repeatable stall](pit-regression.json) on Foundry Road. Scrapper and Deadeye shared the end of the pit lane at (−4, −10) with all three possible moves pointing at a wall. Both bots kept choosing Brake, so neither could change heading. In that position the bots now allow the normal wall impact and use recovery to reorient. This changes the AI decision only. The same race now ends in cycle 23. Run `node playtest/compatibility/run.mjs regression` for that fixture.

### Further checks

- The [card pair test](pairs.mjs) checks stats, flags and legal stacks for [19,322 pairs](pairs.json) across 223 cards from different slots, using a low-cost fill in the other slots. These are equipment checks, separate from the race count.
- [Terrain tests](terrain.mjs) stage specific reveals to check which card abilities take effect on each track.
- [Custom loadouts](custom.md) mix cards from different worlds on the same car. That race sample is separate from the standard presets here.
- For controlled comparisons with terrain disabled, see [Veil](../veil/README.md), [Mire](../mire/README.md), [Axiom](../axiom/README.md), [Aurum](../aurum/README.md), [Marrow](../marrow/README.md), [Laguna](../laguna/README.md), [Wyrm](../wyrm/README.md), [Nexus](../nexus/README.md) and [Riviera](../riviera/README.md).

## Coverage

Each track had 408 four-car races, totaling 8,160. Foundry Road added 80 two-lap races with the pits open, bringing the test to **8,240 races**. All of these use the playable prototype and the same driver policies as the browser. They test the standard builds in their usual groups and in mixed fields. They leave the individual parts installed as listed in the garage.

| Sample per track | Races | Rotation |
|---|---:|---|
| 20 four-preset fields | 320 | Four cyclic seat rotations × four independent driver rotations |
| 20 mixed fields | 80 | Four cyclic seat rotations |
| Starter kit and stock cars | 8 | Four driver rotations in each setup |

Each preset ran 20 times per board, 16 with its own field and four against the same mixed field. Each mixed field combines four distinct groups. Each AI profile drives every preset five times per board. Burst tuning, a single seed and a small set of opponents make these useful for finding broken combinations or lopsided starts. A high or low win rate in 20 races is only a lead for a human match.

## What the runner checks

- Legal stacks, responses, draft choices and weapon targets.
- No missing or duplicate cars and no movement from a stopped or serviced car. All occupied positions stay on the road, including intermediate frames. An active portal entrance cannot hold a car.
- Gear, facing, coordinates, heat, hull, ammo, Focus, lap, checkpoint and route state must be valid integers within bounds.
- Start-line credit follows the initial grid. The rings and Foundry Road then require three ordered checkpoints. Other ordered boards require their own numbered zones. City Scramble adds each zone once in any order. The runner reconstructs route state from movement frames and checks it against the reported crossings.
- Terrain events must belong to the current track. Mist encounters and Lantern checks are confined to Veil. Bog entries are confined to Mire. The archive counts every fresh arrival at Mist or Bog even when no heat or movement changed.
- Regrow can repair on other tracks. The runner checks every required gate against the car's hull before and after a qualifying repair. Regulator also travels with the car. Every Hold check compares equipment, position, requested shift, heat, pit service, wreck and Forced Down. Only a deliberate Hold clears heat this way.
- Wreck recovery returns the driver to first gear, cools the car and restores the hull. Forced Down costs one gear. Foundry Road service checks the lane, missed stack, weapon refill and repair bounds. Normal shifting still applies.
- The podium must finish by cycle 45. The runner checks fourth-place assignment, simultaneous finishes and the list of winners against the crossing timestamps.

## Reproduce

From the repository root after `npm run build`, run the following.

```sh
node playtest/compatibility/run.mjs smoke
node playtest/compatibility/summary.mjs
node playtest/compatibility/run.mjs verify
```

Smoke runs 860 races, one case from each field and board plus a sample with pits. The summary reads [the archive](results.json) and reports any source fingerprint changes. Verification repeats the full schedule and checks the board list, loadouts, profiles, fields, individual race records and CSV. Running `node playtest/compatibility/run.mjs` with no argument writes a fresh archive and CSV after a passing run. Failed runs instead save the failing seeds, seat and profile rotations, error and last four cycle starts in `issues.json`. Each trace lists car ID, q, r, facing, gear, heat, hull, lap, checkpoint and route state.

The [runner](run.mjs) uses seed 20270106 for a single lap or point-to-point stage and 20270107 for two-lap pit tests. Field membership, preset identifiers and profiles are stored in the archive. Per-race i and j rotate the field and profiles left respectively. Seat numbers run from 1 to 4. A finish stamp encodes cycle × 1,000 + reveal × 10 + bonus index. A blank stamp indicates an assigned fourth.
