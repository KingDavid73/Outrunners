# Earlier compatibility sample

The [current sample](../README.md) adds Aurum, Marrow and Laguna. This archive preserves the first 14-board sweep.

All **56 garage presets**, including both Overpass fields, raced on all **14 tracks**. The [board and preset table](wins.csv) has 784 rows. Filter by Board to plan a heat or by Preset to compare the same car across tracks. A higher first-place percentage and a lower mean place are better. Tied cars share first-place credit and their average finishing place. The last car receives fourth if the race ends before it crosses.

## Race results

All **4,088 races finished** after the pit fix below. The runner checked 174,307 simultaneous reveals and 60,552 checkpoint crossings. It counted 3,327 wrecks. Of the 4,032 single-lap races and stages, **3,777 (93.7%)** put third place within two cycles of first. The average gap was 1.13 cycles.

Each row covers 288 races. Cycles and reveals are averages through the end of play. Close counts races where the podium finished within two cycles. Gap averages the cycles between first and third. Wrecks count events across the field. Seat shares use only the 224 races with fully rotated builds and profiles. In the mixed fields, Reckless always starts in A, so those races cannot isolate seat effects.

| Board | Cycles | Reveals | Close | Gap | Wrecks | First-place credit by seat, A / B / C / D (%) |
|---|---:|---:|---:|---:|---:|---|
| The Bellavista Trophy | 11.03 | 56.47 | 277 | 1.11 | 248 | 31.0 / 20.7 / 26.5 / 21.9 |
| The Foldway | 7.38 | 33.84 | 275 | 1.12 | 195 | 30.5 / 32.3 / 21.1 / 16.2 |
| The Dragon’s Toll | 10.58 | 54.00 | 256 | 1.43 | 270 | 21.4 / 25.0 / 34.4 / 19.2 |
| The Mirror Mile | 9.07 | 46.00 | 272 | 1.07 | 287 | 20.5 / 28.9 / 24.7 / 25.9 |
| The Canopy Run | 10.01 | 51.07 | 277 | 1.16 | 221 | 29.7 / 21.0 / 21.9 / 27.5 |
| The Breakyard | 9.34 | 46.55 | 247 | 1.53 | 373 | 23.7 / 17.2 / 33.9 / 25.2 |
| The Saltworks | 8.95 | 39.82 | 281 | 0.91 | 206 | 19.9 / 29.2 / 26.9 / 24.0 |
| The Bell Run | 8.12 | 39.15 | 265 | 1.30 | 239 | 30.7 / 27.2 / 17.9 / 24.3 |
| Sprint Ring | 4.24 | 14.76 | 283 | 0.38 | 38 | 42.4 / 17.0 / 11.2 / 29.4 |
| Hex Ring | 7.80 | 34.86 | 278 | 0.92 | 184 | 17.8 / 20.3 / 37.5 / 24.4 |
| Foundry Road | 10.26 | 51.49 | 266 | 1.26 | 428 | 29.5 / 25.0 / 25.4 / 20.1 |
| Crossroads Eight | 7.31 | 32.22 | 275 | 1.21 | 168 | 30.4 / 22.8 / 24.8 / 22.1 |
| City Scramble | 9.58 | 50.59 | 251 | 1.34 | 169 | 16.3 / 21.0 / 47.5 / 15.2 |
| Switchback Rally | 7.22 | 32.89 | 274 | 1.14 | 133 | 26.6 / 27.2 / 21.4 / 24.8 |

### What to try at the table

- **Rotate starting positions on Sprint Ring and City Scramble.** Seat A took 42.4% of first-place credit on Sprint and C took 11.2%. On City, C took 47.5%. Look for an early corner or route that the other seats struggle to reach, even as the same players change seats.
- **Test a second lap on Foundry Road.** The 56 pit races averaged 20.39 cycles, with 18 close podiums and a mean gap of 3.16 cycles. The longest ran 24 cycles. The bots kept the same profiles in each seat for this sample. Extra distance, opponents and pit decisions may all affect the gap. Replays of the two races with interrupted service confirmed that three cars wrecked during service, accounting for 86 services from 89 commitments.
- **Swap opponents before changing card costs.** Dredger averaged 35.7% of first-place credit over 280 starts across the boards, Sniper 13.8%. On Foundry Road, Dredger earned 65% and Riptide 0% in their 20 starts apiece. Run that matchup with a different pair of rivals. Then run two laps with human pit calls and see whether the cars still separate.
- **Count decisions as well as cycles.** The Foldway averaged 34 reveals and The Bellavista Trophy 56. Time how long players spend checking exits and recording Forced Down. Simulated cycles do not measure time at the table.

### Pit exit regression

The first sweep found a [repeatable stall](../pit-regression.json) on Foundry Road. Scrapper and Deadeye shared the end of the pit lane at (−4, −10) with all three possible moves pointing at a wall. Both bots kept choosing Brake, so neither could change heading. In that position the bots now allow the normal wall impact and use recovery to reorient. This changes the AI decision only. The same race now ends in cycle 23. Run `node playtest/compatibility/run.mjs regression` for that fixture.

### Further checks

- The [card pair test](../pairs.mjs) checks stats, flags and legal stacks for 8,978 pairs of cards from different slots, using a low-cost fill in the other slots. These are equipment checks, separate from the race count.
- [Terrain tests](../terrain.mjs) stage specific reveals to check which card abilities take effect on each track.
- [Custom loadouts](../custom.md) mix cards from different worlds on the same car. That race sample is separate from the standard presets here.
- For controlled comparisons with terrain disabled, see [Wyrm](../../wyrm/README.md), [Nexus](../../nexus/README.md) and [Riviera](../../riviera/README.md).

## Coverage

Each track had 288 four-car races, totaling 4,032. Foundry Road added 56 two-lap races with the pits open, bringing the test to **4,088 races**. All of these use the playable prototype and the same driver policies as the browser. They test the standard builds in their usual groups and in mixed fields. They leave the individual parts installed as listed in the garage.

| Sample per track | Races | Rotation |
|---|---:|---|
| 14 four-preset fields | 224 | Four cyclic seat rotations × four independent driver rotations |
| 14 mixed fields | 56 | Four cyclic seat rotations |
| Starter kit and stock cars | 8 | Four driver rotations in each setup |

Each preset ran 20 times per board, 16 with its own field and four against the same mixed field. Each mixed field combines four distinct groups. Each AI profile drives every preset five times per board. Burst tuning, a single seed and a small set of opponents make these useful for finding broken combinations or lopsided starts. A high or low win rate in 20 races is only a lead for a human match.

## What the runner checks

- Legal stacks, responses, draft choices and weapon targets.
- No missing or duplicate cars and no movement from a stopped or serviced car. All occupied positions stay on the road, including intermediate frames. An active portal entrance cannot hold a car.
- Gear, facing, coordinates, heat, hull, ammo, Focus, lap, checkpoint and route state must be valid integers within bounds.
- Start-line credit follows the initial grid. The rings and Foundry Road then require three ordered checkpoints. Other ordered boards require their own numbered zones. City Scramble adds each zone once in any order. The runner reconstructs route state from movement frames and checks it against the reported crossings.
- Terrain events must belong to the current track. Wreck recovery returns the driver to first gear, cools the car and restores the hull. Forced Down costs one gear. Foundry Road service checks the lane, missed stack, weapon refill and repair bounds. Normal shifting still applies.
- The podium must finish by cycle 45. The runner checks fourth-place assignment, simultaneous finishes and the list of winners against the crossing timestamps.

## Archive

[Saved race records](results.json) use seed 20270106 for single laps and stages and 20270107 for the Foundry pit tests. The historical data uses the earlier 14-track roster. The [current runner](../run.mjs) now schedules the expanded set. Run it from the repository root for a new comparison.
