# The Saltworks playtest

**Keep both routes and start with one lap.** In 352 Saltworks races, the third car finished within two cycles of the winner 339 times (96.3%). Drivers used the south bypass three times as often when the salt cost heat. A one-lap race gained less than one extra reveal on average.

All **1,632 simulated races** reached a podium. The checks found no missing terrain charges, illegal responses, skipped gates, incorrect lap resets or timeouts. This exercise tests four AI profiles, two seeds and the selected builds. Human players still need to judge whether planning through the salt is fun and how quickly a group can settle the heat payments.

## What changed at the south fork

After gate 2, the shortcut has four Rough hexes. Gears 1–2 cross for free. In gears 3–5, a car staying in the same gear pays 8 heat total or 4 with Grip. A driver can also take the paved bend. The matched control keeps the same road and removes the heat bill on both cuts.

| Route to gate 3 | Rough active | Same road, zero cost |
|---|---:|---:|
| Enter salt in gear 1–2 | 777 (55.5%) | 280 (20.1%) |
| Enter salt in gear 3–5 | 270 (19.3%) | 1,000 (71.6%) |
| Paved bypass | 354 (25.3%) | 116 (8.3%) |
| Cars reaching gate 3 | 1,401 | 1,396 |

Gear is measured on the first hex of that crossing. Cars assigned fourth before reaching gate 3 are excluded. Of the **1,000** cars that entered fast in the control, **475** entered slowly with Rough active, **273** used the bypass and **249** still entered fast. Three received fourth place before gate 3. The same seed and grid can produce different traffic once drivers change their line.

Visiting cars used Rough at least once in 740 of 768 starts. At the south fork, 564 of 764 visitors who reached gate 3 took the shortcut and 90 entered it at speed. With free crossings those figures were 705 of 763 and 545. Of all 7,984 Rough entries, 1,835 came during bonus movement, 955 incurred heat and 237 caused overflow. In 28 cases the car wrecked on that overflow. Gear choice mattered most at the south cut. Only one of 3,783 northern hex entries charged heat on lap one.

## Race pace and wear

| Field | Races | Cycles | Reveals | Voluntary Downs | Overheats | Hull lost | Wrecks | Close podiums |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Saltworks | 352 | 8.94 | 40.57 | 4.22 | 2.93 | 14.31 | 1.10 | 339 |
| Same road, zero cost | 352 | 8.50 | 39.77 | 2.68 | 2.60 | 14.24 | 1.05 | 336 |
| Saltworks, two laps | 128 | 17.09 | 89.25 | 10.73 | 6.28 | 23.66 | 2.55 | 91 |

These are averages per four-car race, except for counts of races and close podiums. Each reveal is a shared response window. Voluntary Downs count a gear reduction once per shift, excluding recovery and forced shifts. A Double Down counts once. Hull lost sums decreases from one reveal to the next. Repairs in the same window can mask damage. Wrecks include repeat wrecks. A close podium means third finished within two cycles of first.

At one lap, 28 races had shared firsts. The mean gap from first to third was 1.03 cycles. The longest race took 11 cycles. Seats A through D earned **23.5%, 24.0%, 25.1% and 27.5%** of first-place credit. Reckless took 54.4%, Opportunist 19.8%, Planner 13.9% and Conservative 11.9%.

The [existing time model](../README.md) plus 2 or 5 seconds per Rough entry for checking gear and heat gives median **18 minutes for a familiar group and 38 while learning**. Two laps came to 35 and 76 minutes. These estimates exclude setup, teaching and breaks. Recording every low-gear entry separately probably overstates the time a practiced group spends on the salt.

On the two-lap sample, the north crossing changed character. No car entered it above second gear on lap one. On lap two, 137 of 375 crossings began in gear 3 or higher, and 44 northern hex entries caused overflow. The extra lap is worth trying for a longer event. Close podiums fell to 71.1% and the longest race reached 22 cycles.

## Grip and visiting builds

Each mixed race put two Brine cars against two Aerie or two Overpass cars. The columns below each cover the same 256 matchups. Brine rigs each started 128 times per column and visitors 64. Tied winners split first-place credit evenly. Each rig percentage uses that rig’s own starts. The last row uses the race count.

| Rig | Saltworks | Grip off | Zero terrain cost | Bell Run | Crossroads Eight |
|---|---:|---:|---:|---:|---:|
| Sandrail | 28.0% | 26.7% | 25.0% | 34.0% | 34.4% |
| Dredger | 36.5% | 30.7% | 29.2% | 29.3% | 25.0% |
| Riptide | 21.9% | 23.8% | 26.6% | 27.3% | 15.6% |
| Ghostlight | 26.7% | 18.8% | 30.2% | 25.0% | 43.0% |
| Kestrel | 18.8% | 21.6% | 14.8% | 23.4% | 19.5% |
| Thunderhead | 24.2% | 31.0% | 27.3% | 25.0% | 21.9% |
| Harrier | 19.5% | 18.0% | 16.1% | 13.3% | 25.8% |
| Nightjar | 32.0% | 34.4% | 31.0% | 38.3% | 22.7% |
| Crosswind | 33.6% | 39.1% | 34.4% | 25.0% | 18.8% |
| Breaker | 8.6% | 7.0% | 9.4% | 5.5% | 9.4% |
| Switchblade | 19.5% | 27.6% | 21.6% | 17.2% | 33.6% |
| Bandolier | 17.7% | 21.4% | 23.4% | 21.1% | 12.5% |
| **Brine pair** | **56.5%** | **50.0%** | **55.5%** | **57.8%** | **59.0%** |

Brine pairs earned 52.7% against Aerie and 60.3% against Overpass on The Saltworks. The three Grip rigs entered the south cut fast 164 times, compared with 54 in the matched Grip-off sample. They reached gate 3 in 477 starts in either case. Their extra speed came from a mix of accelerating through the same route and switching away from the bypass. **Dredger** is the first build to watch. It won 36.5% of mixed Saltworks starts and 45.3% of the smaller 32-race all-Brine field. Riptide, the only Brine rig without Grip, won 12.5% in that field. Ghostlight’s 43.0% on Eight and Breaker’s weak showing on all three tracks suggest that the field matters independently of terrain.

One example comes from `aerie2`, seed `20261229`, build rotation 2 and profile rotation 3. The Opportunist piloting Dredger entered the south cut on cycle 5, reveal 4. With Grip it crossed in fourth gear for 4 heat and won on cycle 7. Without Grip, it entered on the same reveal in second gear, paid no terrain heat and finished on cycle 8.

## Table test

Use the printed field once, then replace two cars with visitors. Keep Dredger and Riptide in the second heat. As the pack approaches gate 2, ask each driver to point out the two routes and show their gear. Note whether anyone downshifts before committing their next stack, how often bonus movement causes a missed charge and whether the paved route is considered. Try a second lap only after everyone knows the crossing rules.

## Reproduce

Run from the repository root after `npm run build`.

```sh
node playtest/brine/run.mjs smoke
node playtest/brine/run.mjs
node playtest/brine/summary.mjs
```

The smoke run checks 96 races without writing results. The full run replaces [results.json](results.json). The summary reads that file and warns if the current build differs. The [runner](run.mjs) uses Burst, one lap unless marked, four independent profile rotations, four build rotations and two seeds. Each Brine build meets every visiting build in one mixed field. The 352 standard runs include 256 mixed races plus 32 each from Brine, Aerie and Overpass alone. The zero-cost control repeats all 352. Grip off repeats the 288 races with a Brine rig. The Bell Run and Crossroads Eight each repeat the 256 mixed races. Another 128 runs test four mixed fields over two laps.

The runner verifies legal targets and responses, meter bounds, gate order, lap completion, podium completion and win credit. It matches each logged Rough arrival to an actual movement frame, checks gear, nominal charge, overflow and forced shifting, and rejects unmatched entries. Each log row records cycle, reveal, seat, bonus index (0 for the main move), cut (1 north or 2 south), axial q, gear, heat before entry, charge, overflow flag, wreck flag and lap. The saved data also includes the grid, profile and preset names, loadouts and source fingerprints.

