# The Bellavista Trophy playtest

**Keep the full stack after a hairpin.** Across 224 live races, drivers continued moving on a later reveal after 1,040 of 1,181 new warnings. Cutting their stack short instead would change most of those turns. The main balance question is how reliably Scuderia and Corsair keep fourth gear.

## Race pace

All **608 simulations** reached the podium. The main comparison holds the seats, seed, drivers, builds and road constant while disabling all hairpin effects in the control. Both fields planned for the rules in use.

| Measure | Hairpins active | Ordinary road |
|---|---:|---:|
| Races | 224 | 224 |
| Average cycles | 10.66 | 10.54 |
| Average reveals | 55.15 | 54.97 |
| Third within two cycles of first | 216 | 206 |
| Mean gap, first to third | 1.05 | 1.15 |
| Shared firsts | 36 | 15 |
| Brake responses | 1,691 | 1,583 |
| Voluntary Down or Double Down | 927 | 1,288 |
| Forced shifts at cleanup | 1,183 | 68 |
| Overheats | 155 | 129 |
| Wrecks, including repeats | 107 | 111 |

The winner or tie changed in 84 pairs. The live race used fewer reveals in 81 pairs, the same number in 39 and more in 104. Plan about **21 minutes for familiar players or 46 while learning**, plus setup and teaching. These modeled medians use the [existing time assumptions](../README.md) with 2 or 5 seconds per hairpin entry.

## Speed and timing

Individual drivers began 2,746 stacks in fourth gear with hairpins active, down from 3,406 in the control. Third gear rose from 2,397 to 3,287 starts. Fifth gear fell from 327 to 259. The new rule changed the speed drivers carried into the next stack while adding less than one reveal per race on average.

- All 224 live races saw a forced shift after a hairpin. Among 512 visiting starts, 487 received a warning and 464 served at least one such shift.
- Of 7,190 marked hex entries, 665 came on bonus movement. Of 1,181 new warnings, 1,006 came in fourth, 175 in fifth and 56 during a bonus move. A further 876 entries found an existing warning. Those did not stack.
- Drivers served 1,128 of the new warnings at cleanup. Nine cars wrecked before serving one and 44 ended their race first.
- The first map left the final shortcut disconnected. After adding the missing road hex at (−7, 1), 821 of 896 live starts used the cut, 50 took the outer line and 25 reached neither. The control drew 815 to the cut. The archived sample uses the repaired course.

Try the `local` field with seed 20270104, build rotation 0 and profile rotation 2. In cycle 8, reveal 5, Hornet drafted onto (−7, 3) in fourth. It took a Forced Down marker, moved once more and then entered third gear at cleanup. Repeat with Corsair. Heel-toe would ignore that fourth-gear warning, but the same entry in fifth would still force a shift.

## Heel-toe and the home field

Another 160 races disabled only Heel-toe and repeated all 32 home and 128 mixed matchups. Scuderia and Corsair together started 979 fourth-gear stacks with Heel-toe and 688 without. Of their 192 starts, 191 avoided at least one fourth-gear warning. Their total first-place credit in the small home sample rose from 57.8% to 78.1%. Try the same pair against rivals with more weapons to see whether it is practical to protect that lead.

| Rig | Mixed live | Mixed without Heel-toe | Mixed ordinary road | Riviera only live |
|---|---:|---:|---:|---:|
| Scuderia | 47.9% | 36.7% | 30.5% | 40.6% |
| Corsair | 30.2% | 29.7% | 26.6% | 37.5% |
| Hornet | 22.4% | 22.7% | 25.8% | 6.3% |
| Monarch | 21.9% | 25.8% | 27.3% | 15.6% |

Each rig had 64 mixed starts and 32 local starts per condition. Tied winners split credit. Each mixed race paired two Riviera cars against two visitors. Riviera earned **61.2%** of live mixed wins overall, 64.3% against Nexus and 58.1% against Wyrm. Its share was 57.4% with Heel-toe disabled and 58.2% on ordinary road.

Seat shares A through D were 25.1%, 23.0%, 30.2% and 21.7%. Reckless earned 69.2%, Planner 13.3%, Opportunist 8.8% and Conservative 8.7%. The small fields and fixed bot policies leave room for different human strategies.

## Reproduce

From the repository root after `npm run build`, run the following.

```sh
node playtest/riviera/run.mjs smoke
node playtest/riviera/run.mjs verify
node playtest/riviera/summary.mjs
```

The smoke test covers 96 races. Verification reruns all 608 and compares the course, grid, builds, fields and individual outcomes with [results.json](results.json). The summary reads the saved data and warns when source fingerprints change. Running `node playtest/riviera/run.mjs` with no argument replaces the saved data.

The [shared runner](../paired.mjs) independently rotates four builds and four profiles with Burst. Each main arm uses 32 Riviera-only races, 16 each for Wyrm, Nexus, Cinder and Vesper, and eight mixed fields of 16. Each Riviera rig faces every Nexus and Wyrm visitor. Seed 20270104 runs everywhere with 20270105 added for the home field. The shortcut counts an entry at q = −7 and r = 2 or 3. The outer line counts q ≤ −9 at the same rows.

The [hairpin checks](run.mjs) compare movement frames with each entry and warning, gear, eligibility and existing marks. They check that gear does not drop mid-stack and test for unintended direct heat or hull costs on clear Pass and bonus landings. Cleanup verifies one forced shift and no cooling from that shift. General checks cover targets, response legality, meter bounds, checkpoint order, wreck recovery, podium completion and win credit.
