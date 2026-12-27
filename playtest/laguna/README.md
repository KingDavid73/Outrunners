# The Glasswater Cup playtest

**Surf saved almost a cycle and six reveals on average.** Visitors used it as readily as the home field. Carve made two corner exits especially useful. The lower outside lane drew few racers, even when every Wave was switched off.

## Race pace

All **608 races** reached a podium. The main comparison keeps the grid, builds, profiles, seed and course constant and treats Waves as ordinary water in the control. The bots planned for each set of rules.

| Measure | Waves live | Ordinary water |
|---|---:|---:|
| Races | 224 | 224 |
| Mean cycles | 8.71 | 9.65 |
| Mean reveals | 44.43 | 50.25 |
| Third within two cycles of first | 198 | 198 |
| Mean gap from first to third | 1.36 | 1.45 |
| Shared firsts | 7 | 7 |
| Bonus hexes from all sources | 9,274 | 5,420 |
| Boost or Burst responses | 2,694 | 2,584 |
| Brake responses | 1,941 | 2,141 |
| Overheats | 319 | 296 |
| Wrecks including repeats | 162 | 209 |

Live races used fewer reveals in 189 pairs, the same in seven and more in 28. The winner or tie changed in 137. The [table time estimate](../README.md) adds 2 or 5 seconds to check each Wave start with a movement card. It gives a median of **19 minutes for familiar players or 41 while learning** with Surf, compared with 19 or 40 without it. The extra movement and eligibility checks could absorb the time saved by resolving fewer reveals. Measure this during human tests.

## Surf

- Of 6,828 starts on a Wave, 533 had no playable movement. On 4,939 eligible reveals drivers chose Pass 3,305 times and a different response 1,634 times. Only 84 chose Boost or Burst instead.
- Of 896 starts, 881 completed a Surf, including 502 of 512 visiting starts. Surf produced **3,258 bonus hexes**. Of these, 356 earned a gate crossing and 416 ended on another Wave. None chained to a second bonus.
- Of the 47 incomplete rides, 28 stopped on the main move. Another 19 shared the main landing and received no bonus. In four of those cases the post-contact heading pointed off the course. No Surf actually hit a wall. The [directed examples](../../laguna-mechanics.test.mjs) check wall costs on the first and second hex and the Full Send exception for contact.
- At the lower split, 839 riders took the short line and 56 took the outside. One reached neither before the podium finished. With Waves disabled the split was 826 and 68, with two reaching neither. The [route test](geometry.mjs) checks for trapped headings. Try sending a challenger outside to see whether a clear exit can compensate for the extra distance.

## Carve

Disabling only Carve gave 160 additional races against the same 32 home and 128 mixed matchups. With Carve, 152 of 192 eligible riders used it. Of 274 Surf attempts on a turn, 265 succeeded. The Waves at (10, −3) and (5, −5) accounted for 81 and 60 of those rides. Across all four cars, Carve increased completed Surf moves from 2,124 to 2,412 and reduced the average gap from first to third from 1.60 to 1.42 cycles.

To see both rules in one race, use the local field, seed 20270112, build rotation 0 and profile rotation 0. In cycle 1, reveal 3, Splash faced east at (0, −4), revealed Forward and passed. The ride ended on another Wave at (2, −4). In cycle 2, reveal 1, Riptail started at the same hex Splash had used, facing northeast. Right with Pass gave Riptail the same two-hex ride thanks to Carve. In both cases the second Wave had to wait for another reveal.

| Rig | Mixed live | Mixed without Carve | Mixed ordinary water | Laguna only live |
|---|---:|---:|---:|---:|
| Splash | 23.2% | 24.2% | 19.5% | 18.8% |
| Citrus | 36.5% | 32.0% | 44.5% | 46.9% |
| Riptail | 18.0% | 14.1% | 25.8% | 12.5% |
| Prism | 31.3% | 35.9% | 25.0% | 21.9% |

Each Laguna rig started 64 mixed and 32 home races per condition. Ties split first-place credit. Laguna took 54.4% of live mixed credit, 61.2% against Marrow and 47.7% against Aurum. Its mixed share was 53.1% without Carve and 57.4% without Waves. Citrus also did well on ordinary water. Swap its seven-card fourth gear for a standard engine in a future table test to see how much that affects its lead.

Seats A through D took 31.4%, 29.2%, 17.6% and 21.9% of first-place credit. The two front seats completed 1,962 Surf moves and the others 1,296. Let each player try both rows. Reckless took 50.8%, Opportunist 22.5%, Planner 17.3% and Conservative 9.4%. Human players may choose different lines and responses.

## Reproduce

After `npm run build` run the following from the repository root.

```sh
node playtest/laguna/run.mjs smoke
node playtest/laguna/run.mjs verify
node playtest/laguna/summary.mjs
node --test laguna-mechanics.test.mjs
```

The smoke test covers 96 races. Verification repeats all 608 and compares the board, grid, builds, fields and every race against [results.json](results.json). The summary reads the archive and warns about source changes. Running `node playtest/laguna/run.mjs` without arguments replaces the saved sample.

The [shared runner](../paired.mjs) rotates all four seats and profiles independently with Burst tuning. Each main condition includes 32 local games, 16 each for Marrow, Aurum, Nexus and Aerie, plus eight mixed fields of 16. Each Laguna build meets every Marrow and Aurum build. Seed 20270112 runs throughout, with 20270113 added to the local field.

The [Surf checks](run.mjs) compare each Wave start, reveal and action to the movement frames. They check bonus distance, post-contact heading, stalls, walls, Carve eligibility and the ban on chains. The lower split counts crossings at q = 0, with r = 3 on the short line and r = 5–7 outside. General checks include legal responses, targets, resource bounds, gear recovery, checkpoint order, podium completion and win credit.
