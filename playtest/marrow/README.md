# The Hunger Loop playtest

**The Maw is a shortcut with a delayed cost.** Fewer cars overheated, but wrecks increased. Only five wrecks came directly from paying the last hull to enter a Maw. The other risk is carrying less hull into contact or a volley before you can repair.

## Race pace

All **704 races** reached a podium. The main comparison keeps the same four seats, road, builds, drivers and seeds. In the control the Maw hexes became ordinary road. Regrow stayed active. Drivers planned for the rules in effect.

| Measure | Maws active | Ordinary road |
|---|---:|---:|
| Races | 224 | 224 |
| Average cycles | 8.52 | 8.38 |
| Average reveals | 43.12 | 42.52 |
| Third within two cycles of first | 203 | 205 |
| Average gap from first to third | 1.32 | 1.12 |
| Shared firsts | 9 | 11 |
| Boost or Burst responses | 3,449 | 2,644 |
| Overheats | 149 | 317 |
| Wrecks including repeats | 358 | 274 |

The winner or tie changed in 125 pairs. The live race took fewer reveals in 86, the same number in 19 and more in 119. Allow **17 minutes for experienced players or 38 while learning**, plus setup and teaching. Those modeled medians use the [existing assumptions](../README.md) and 2 or 5 seconds per Maw entry or Regrow check. Test that timing with a stopwatch.

## Which way to go

| Maw | Entries | Entries at zero heat | Bonus landings | Heat cleared | Direct wrecks |
|---|---:|---:|---:|---:|---:|
| Opening (0, −3) | 266 | 259 | 14 | 25 | 0 |
| East (6, −2) | 828 | 231 | 160 | 1,952 | 3 |
| South (1, 3) | 761 | 107 | 145 | 2,534 | 0 |
| West (−7, 3) | 558 | 172 | 69 | 1,184 | 2 |

All four shortcuts can be avoided. The [route check](geometry.mjs) tests every starting position. Only five of 896 live starts avoided them all. Of 512 visiting drivers, 509 used a Maw. Only 142 cars used all four, down from 322 when the same cells cost nothing. The west cut drew 558 visits instead of 744. Ask players on low hull when they would choose the outside lane.

Across 2,413 entries, 769 came at zero heat, mostly a choice to save distance. Drivers cleared at least three heat on 1,131 entries. Boost or Burst was the response in 747 cases, including 222 that entered on the extra movement. One car survived the hull loss through Last Stand.

Across 358 wrecks, five happened on entry, 87 later in a cycle with a Maw, 189 after taking a Maw in an earlier cycle and 77 with no Maw since the start or previous recovery. These counts describe timing. They cannot tell which later wrecks a different route would have prevented. Thirty-seven cars wrecked at least twice, just one in consecutive cycles. No car wrecked directly on a Maw twice. The longest race ended in cycle 13.

## Regrow

Fang and Lumen received 391 repairs at 756 required gate crossings. Regrow repaired 80 times from one hull, 64 from two and 247 from three. Of 192 starts with this ability, 173 used it, including 20 that took a Maw and repaired on a later movement of that same reveal.

For a teaching example, use the local field with seed 20270110, build rotation 0 and profile rotation 2. In cycle 3 on reveal 1 Fang boosted into the east Maw, dropping from four hull to three and clearing five heat. On reveal 5 Fang crossed gate 2 and repaired back to four hull.

Another 160 races repeated the 32 home and 128 mixed fields with Regrow disabled and Maws active. With Regrow, Fang wrecked 42 times instead of 52 and Lumen 49 instead of 55. The winner or tie changed in 28 pairs.

| Rig | Mixed live | Mixed without Regrow | Mixed ordinary road | Marrow only live |
|---|---:|---:|---:|---:|
| Fang | 19.5% | 14.1% | 11.7% | 20.3% |
| Molt | 40.6% | 43.0% | 31.0% | 45.3% |
| Lumen | 24.2% | 17.2% | 29.7% | 18.8% |
| Reaper | 17.2% | 18.8% | 22.4% | 15.6% |

Tied winners split first-place credit. Each home car ran 64 mixed and 32 local races per condition. Marrow cars took 50.8% of mixed credit, 53.1% against Aurum and 48.4% against Cinder. Their mixed share was 46.5% without Regrow or 47.4% on ordinary road. Molt and visiting Trident both took over 40% in their own mixed starts. Test whether players can pressure these two heavy builds before they reach the south Maw.

## Starting positions

The initial starting grid gave A 41.3% of first-place credit and C 16.5%. Seat A also earned 46.7% on ordinary road. Moving C one hex forward to (−3, −5) left C at 16.3% and cut the number of close podiums from 203 to 179 in the 224 live races. A shorter 32-race comparison moved A back to (−6, −3). It improved the spread of first-place credit, but reduced close podiums from 28 to 25 and increased mean race length from 8.72 cycles to 9.25. The archived sample keeps the original grid.

Seats A through D earned 41.3%, 21.0%, 16.5% and 21.2%. Reckless took 56.5%, Planner 18.8%, Opportunist 15.2% and Conservative 9.6%. Switch seats between heats to separate the initial line from the build. The limited AI profiles favor repeatable openings.

## On other tracks

Another 96 races repeated the Marrow lineup on three other tracks, 16 with Regrow and 16 without per track. Regrow worked at numbered checkpoints on all three. Fang and Lumen accounted for 32 eligible starts per track.

| Track | Gate checks | Repairs | Cars repaired | Wrecks with Regrow | Wrecks without |
|---|---:|---:|---:|---:|---:|
| Foundry Road | 96 | 37 | 23 | 38 | 45 |
| The Circus of Suns | 126 | 41 | 21 | 26 | 32 |
| The Breakyard | 126 | 43 | 25 | 50 | 50 |

Drivers received 121 repairs in 348 checks across these tracks. Their small samples show that the trigger works away from home. The Breakyard still recorded 50 wrecks in both conditions. Repair can change when and where a driver wrecks even if the total stays level.

## Reproduce

After `npm run build`, run the following from the repository root.

```sh
node playtest/marrow/run.mjs smoke
node playtest/marrow/run.mjs verify
node playtest/marrow/summary.mjs
```

Smoke covers 128 races. Verification repeats all 704 and compares the boards, grids, builds, fields and every result with [the archive](results.json). The summary reads the archive and warns about source changes. Running `node playtest/marrow/run.mjs` without arguments replaces the saved sample.

The [shared runner](../paired.mjs) rotates four builds and four AI profiles independently. All cars use Burst tuning. Each main condition includes 32 Marrow-only games, 16 each for Aurum, Cinder, Bloom and Riviera, and eight mixed fields of 16. Each home build meets every Aurum and Cinder build. Seed 20270110 runs throughout with 20270111 added to the home field on Marrow.

The [Maw checks](run.mjs) test each movement frame, including bonus steps, against marked cells. They compare recorded hull loss, heat cleared, wrecks and Last Stand saves with the landing. The Regrow checks match repair attempts with required gate crossings and verify the hull limit. General checks include response legality, weapon targets, gear recovery, resource limits, checkpoint order, podium completion and win credit.
