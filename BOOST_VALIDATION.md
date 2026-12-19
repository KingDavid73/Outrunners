# Does 3-heat Boost still reward attacking?

Keep 3 heat for Boost and Burst as a physical trial. Reckless still led on three courses and Opportunist led on the Hex Ring. The earlier small sample overstated the reduction in Reckless wins. The new sample shows a modest change overall and a reversal on Rally.

| Four-player starter fields | 2 heat | 3 heat |
|---|---:|---:|
| Reckless win share | 48.6% | 44.1% |
| Opportunist | 21.7% | 27.0% |
| Planner | 13.5% | 15.6% |
| Conservative | 16.2% | 13.3% |
| Mean winning cycle | 6.89 | 6.82 |
| Mean gap to third | 1.03 | 1.13 |
| Third within two cycles | 120/128 | 123/128 |
| Mean group response windows | 37.05 | 37.27 |
| Boost and Burst selections | 2,214 | 2,008 |
| Brakes | 1,257 | 1,303 |
| Overheats | 222 | 229 |
| Wrecks through podium | 11 | 8 |

| Course | Reckless at 2 | Reckless at 3 | Opportunist at 3 | Planner at 3 | Conservative at 3 |
|---|---:|---:|---:|---:|---:|
| Foundry Road | 50.0% | 35.9% | 29.7% | 15.6% | 18.8% |
| Crossroads Eight | 50.0% | 40.6% | 23.4% | 25.0% | 10.9% |
| Switchback Rally | 62.5% | 71.9% | 9.4% | 15.6% | 3.1% |
| Hex Ring | 32.0% | 28.1% | 45.3% | 6.3% | 20.3% |

## Where the risk shows up

At 3 heat, Reckless selected 779 Boosts including Burst, braked 129 times, overheated 92 times and suffered six of eight wrecks. Conservative selected 390 Boosts, braked 476 times, overheated 41 times and never wrecked. Raising the price cut Reckless Boosts by just 34 of 813. Planner cut 99 and Opportunist cut 66. This is a general cost increase and other drivers feel it too.

Conservative earned 16 wins including fractional credit in the 122 races with no wreck before the winning window. It earned one in the six where a rival had already wrecked. The latter sample is too small to establish a crash advantage. Wrecks during the winning window are excluded from prior wrecks. A race without a prior wreck can still include contact or overheats.

Conservative had 18 outright or shared firsts. In those fields it braked on 29 of 578 available moves (5.0%), compared with 447 of 3,645 (12.3%) elsewhere. It averaged 3.44 Boosts including Burst when winning or tying and 2.98 otherwise. Favorable circumstances could explain both the result and fewer Brakes. Conservative still plans for speed and actively uses Boost. This study did not include a driver deliberately cruising.

## Reproduce

Run `node handling-suite.mjs --validate` for [race records](boost-validation.json). All 256 reached third with no invalid states flagged. The runner stops after the podium window, so its inherited complete field only counts races where everyone crossed. Profiles share first-place credit on same-substep ties.

Each arm uses 128 one-lap races across four tracks, two fresh seeds (905000–905001), two profile orders and every combination of four profile rotations and four build rotations per track and seed. Each seed is paired with one order. Every profile tries each build from each seat. The two arms use the same two-cycle planning, one Swerve per cycle, 1-heat Brake, full recovery, first-gear heat clearance and Burst tuning. Only the base Boost/Burst cost changes. Mara keeps her discount. Bot tie-break streams can diverge after choices change. These rotations are correlated, and results describe these opponents and courses. No human play times were measured.

For physical play, watch whether an extra hex creates a memorable overtake or feels automatic. Compare one run on Rally with one on the Ring using the same builds. Avoid adding a universal catch-up reward based solely on win shares.
