# Two-cycle planning and three independent rule trials

The best candidate for a tabletop trial is **3 heat for Boost and Burst**, keeping discounts, heat-free first gear, 1-heat Brake and full recovery. The sample supports testing the price. It does not settle it.

## Design

Each arm used the same 32 one-lap fields on Foundry Road and Crossroads Eight. Each course used the 16 combinations of four starting rotations and four starter-build rotations, one seed family, fixed relative profile order and Burst reserves. Each profile drove each build from each seat once per course. Shared finishes split win credit. Resolution stopped after the podium window. All 192 main and 48 stress runs reached third without invalid states. The published v0.5 rules and app are unchanged.

| Arm | Reckless wins | Conservative | Planner | Opportunist | Mean winning cycle | First to third | Windows |
|---|---:|---:|---:|---:|---:|---:|---:|
| Old planning | 16 | 5 | 6 | 5 | 8.47 | 1.31 | 51.31 |
| Planner alone upgraded | 5 | 2 | 25 | 0 | 7.91 | 1.69 | 50.16 |
| All upgraded, standard prices | 15 | 1 | 10 | 6 | 7.41 | 0.91 | 40.16 |
| Boost and Burst cost 3 | 10 | 5.5 | 7 | 9.5 | 7.28 | 1.13 | 40.53 |
| Brake costs zero | 15.5 | 1 | 10.5 | 5 | 7.44 | 1.16 | 41.81 |
| Restore half hull, round up | 15 | 1 | 10 | 6 | 7.41 | 0.91 | 40.16 |

The old planning arm exactly reproduced the saved finish records and window counts. Lookahead scores each legal line against reachable endpoints of the next stack, considering possible gears, heat room, course progress and steering limits. Cleanup recalculates the choice from the actual position. The shared shift optimizer replaces most profile-specific shifting decisions. The original response preferences and differing first-move avoidance remain. Bots see only the current revealed intentions. Future paths assume clear road and no bonus movement. This is a combined routing and shifting change. It does not predict opponents over two cycles. All-upgraded bots braked 360 times versus 906 previously. The AI change had a larger effect on pace than any price change.

## Action totals through third place

| All upgraded | Boost including Burst | Brake | Swerve | Overheat | Wreck | Podiums within two cycles |
|---|---:|---:|---:|---:|---:|---:|
| Standard | 519 | 360 | 313 | 88 | 4 | 31/32 |
| Boost +1 heat | 452 | 337 | 288 | 101 | 3 | 31/32 |
| Free Brake | 537 | 613 | 277 | 43 | 1 | 31/32 |
| Half hull | 519 | 360 | 313 | 88 | 4 | 31/32 |

Boost pricing reduced Reckless wins on both tracks (Road 8 → 5, Eight 7 → 5). Conservative gained mostly on Road, Opportunist on Eight. Heat pressure increased and average gaps widened. Free Brake leaves the lost move intact. Conservative selected it 312 times versus 134 with the old price and still earned one win. A more cautious policy might value the lower damage in longer races.

Half recovery produced identical mixed finish records. In a separate stress comparison, all four drivers used Reckless with shared lookahead. Across 24 paired scenarios (two tracks, three seeds, four build rotations), wrecks rose from 10 to 13, mean gaps moved from 1.38 to 1.42 and 21/24 podiums stayed within two in each arm. Two pairs differed in recorded finisher data. Damage after third is unobserved. This is weak evidence for recovery balance in longer races.

An exploratory run before equalizing planning depth produced a free-Brake cutoff at 120 cycles with only Planner upgraded. Those pilot variants were superseded by the equal-depth runs. The cutoff did not recur in the final batch. Watch for repeated free braking. No human timing was measured. Rotations share seeds and are not independent samples. The three prices were tested individually, with no combined changes.

Run `node handling-checks.mjs`, `node handling-suite.mjs` and `node handling-suite.mjs --stress`. [Main records](handling-results.json) and [stress records](repair-stress.json) use trial labels original, planner, base, boost, brake and repair. The inherited complete flag requires all four to finish. Use the third finish stamp for podium completion.
