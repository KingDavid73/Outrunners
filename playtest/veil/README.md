# The Long Vigil playtest

**Mist let drivers hold their line and spend the movement they had planned.** It prevented a Rub in 202 of 224 live races. The race took roughly the same number of reveals either way. Wrecks fell from 368 to 284, but pileups rose from 63 to 95. Have players check for a third car before ignoring a collision.

## Pace and safety

All **608 simulations** reached a podium. The two main conditions paired the same drivers, builds, grid, track and seeds. The control treated Mist as ordinary road and disabled Lantern. Each driver chose moves for the rules in play.

| Measure | Mist and Lantern | Ordinary road |
|---|---:|---:|
| Four-car races | 224 | 224 |
| Average cycles | 12.05 | 12.06 |
| Average reveals | 64.95 | 65.13 |
| Third within two cycles of first | 180 | 187 |
| Mean gap from first to third | 1.58 | 1.49 |
| Shared firsts | 17 | 11 |
| Ordinary Rubs | 656 | 970 |
| Head-ons including blocked swaps | 11 | 16 |
| Pileups | 95 | 63 |
| Overheats | 410 | 441 |
| Wrecks including repeats | 284 | 368 |
| Boost or Burst responses | 3,929 | 3,650 |
| Draft responses | 2,668 | 2,670 |
| Shots fired | 795 | 807 |

The winner or tie changed in 118 pairs. The live race took fewer reveals in 107 pairs, just as many in 21 and more in 96. The [table time model](../README.md) gives **24 minutes for experienced players or 53 while learning**, before setup and teaching. It adds 2 or 5 seconds for each two-car Mist check and Lantern entry by an equipped driver. These estimates need a human stopwatch test.

## What changed at contact

- Drivers passed through each other harmlessly 585 times. In 178 cases they shared a heading, in 387 their headings differed by 60°, and in 20 by 120°. The busiest hex at (7, −1) accounted for 137 of these.
- In 404 of those 585 encounters only one driver moved into the hex. The other could be waiting because of Brake or a shorter stack. Of 512 visiting starts, 347 benefited from at least one harmless pass.
- Among shared landings in Mist, 63 low-speed contacts, one head-on and 65 pileups still followed the ordinary rules. Shots remained legal, including at drivers in Mist. The [directed tests](../../veil-mechanics.test.mjs) also exercise specific collision cases.
- In **72 races**, a driver kept moving on a bonus that an ordinary Rub would have canceled. This saved 100 hexes of movement across 93 encounters. Draft accounted for 65, Boost for 35. Both drivers kept bonus movement in three of those encounters.

To isolate the immediate effect, the runner replayed each reveal with harmless contact as ordinary road. Both drivers kept the actions they had already chosen. All 585 pairs still met on the same hex and movement in those replays. The live cars kept 696 individual headings that would have changed, with 1,302 points of immediate hull loss avoided. This is a comparison of individual landings. The full-race totals above also reflect different routes, choices and opportunities for later contact.

Try the home field with seed 20270114, build rotation 1 and profile rotation 0. In cycle 5, reveal 2, Requiem chose Draft and Vigil chose Boost. They met at (4, 5) one facing apart. Requiem continued one hex and Vigil continued two. Replaying the same reveal on ordinary road cost each car one hull, changed both headings and canceled all three bonus hexes.

## Lantern

A further 160 races repeated all 32 home and 128 mixed fields with harmless passes active and only Lantern disabled. Restoring Lantern reduced overheats from 318 to 284 and wrecks from 229 to 217 in these matched races. The winner or tie changed in 52.

Vigil and Glimmer survived 2,526 fresh Mist entries. They cooled on 1,229 of them, including 367 bonus landings. The other 1,297 found no heat left. Of 192 equipped starts, 189 received cooling. **97 drivers cooled more than once on a reveal** by entering different Mist hexes. Have players remove heat as each piece lands and leave the equipped card face up.

| Rig | Mixed live | Mixed without Lantern | Mixed ordinary road | Veil only live |
|---|---:|---:|---:|---:|
| Vigil | 32.8% | 35.9% | 39.1% | 54.7% |
| Knell | 20.3% | 21.9% | 17.2% | 10.9% |
| Glimmer | 22.7% | 24.2% | 22.7% | 21.9% |
| Requiem | 27.3% | 25.0% | 23.4% | 12.5% |

Each Veil car had 64 mixed starts and 32 local starts in each condition. Ties split first-place credit. Veil earned 51.6% of mixed credit, 45.3% against Laguna and 57.8% against Marrow. Overall it earned 53.5% with Lantern removed and 51.2% on ordinary road.

Vigil used Boost or Burst 635 times with Lantern and 408 without across 96 starts per condition. It never overheated in either case. Its local share warrants a rematch against the same opponents before changing the card. Glimmer wrecked 60 times despite cooling on 557 entries. Try staying clear of groups of three.

Seats A through D earned 15.6%, 27.4%, 27.0% and 30.1% of live credit. A was also weakest on ordinary road at 17.6%. Rotate the grid to test its opening line. Reckless earned 52.2%, Planner 22.7%, Opportunist 15.6% and Conservative 9.6%. Human drivers may respond differently.

## Reproduce

After `npm run build`, run the following from the repository root.

```sh
node playtest/veil/run.mjs smoke
node playtest/veil/run.mjs verify
node playtest/veil/summary.mjs
```

Smoke runs 96 races. Verification repeats all 608 and compares the board, grid, builds, fields and every race to [results.json](results.json). The summary reads the archive and warns about source changes. Running `node playtest/veil/run.mjs` without arguments replaces the saved sample.

The [shared runner](../paired.mjs) rotates the build order and four AI profiles independently with Burst tuning. Each main condition has 32 home races, 16 each for Laguna, Marrow, Cinder and Aurum, and eight mixed groups of 16. Each Veil build faces every Laguna and Marrow build. The main seed is 20270114, with 20270115 added for the home field.

The [Veil checks](run.mjs) compare movement frames to fresh entries, heat loss and contact type, rider by rider. They test for duplicate rewards, changes in heading, Rub triggers and hull loss. General checks include response legality, weapon locks, resource bounds, gear recovery, checkpoint order, podium completion and win credit.
