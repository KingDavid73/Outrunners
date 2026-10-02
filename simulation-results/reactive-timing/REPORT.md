# Reactive timing subset

166 races; 51 directed checks. Three seed families, four seat rotations for starter fields. Same base movement, costs, parts and cleanup shifts. Sprint, Road (one and three laps), figure eight and Rally; eight-car figure-eight stress.

| Timing / field | Track | Finished | Winner cycles | Podium gap | Within two | Heat | Wrecks |
|---|---|---:|---:|---:|---:|---:|---:|
| post-stack-baseline-1lap | sprint | 3/3 | 4.00 | 1.33 | 3 | 0.35 | 0 |
| post-stack-baseline-1lap | road | 3/3 | 9.00 | 1.33 | 3 | 2.24 | 2 |
| post-stack-baseline-1lap | figure8 | 3/3 | 8.00 | 1.67 | 3 | 1.24 | 5 |
| post-stack-baseline-1lap | rally | 3/3 | 6.67 | 1.67 | 2 | 1.50 | 4 |
| post-stack-baseline-3lap | road | 3/3 | 25.67 | 4.33 | 1 | 2.43 | 6 |
| post-stack-mixed-1lap | sprint | 12/12 | 4.00 | 2.00 | 12 | 0.11 | 0 |
| post-stack-mixed-1lap | road | 12/12 | 9.58 | 3.08 | 5 | 1.34 | 18 |
| post-stack-mixed-1lap | figure8 | 12/12 | 7.58 | 1.50 | 9 | 0.83 | 16 |
| post-stack-mixed-1lap | rally | 12/12 | 6.92 | 1.92 | 8 | 0.88 | 9 |
| post-stack-mixed-3lap | road | 12/12 | 26.92 | 8.42 | 0 | 1.53 | 72 |
| reactive-baseline-1lap | sprint | 3/3 | 4.00 | 0.33 | 3 | 0.58 | 0 |
| reactive-baseline-1lap | road | 3/3 | 10.33 | 2.00 | 2 | 1.43 | 0 |
| reactive-baseline-1lap | figure8 | 3/3 | 6.00 | 2.33 | 2 | 1.34 | 0 |
| reactive-baseline-1lap | rally | 3/3 | 6.33 | 1.33 | 2 | 0.93 | 0 |
| reactive-baseline-3lap | road | 3/3 | 29.33 | 4.00 | 1 | 1.84 | 1 |
| reactive-mixed-1lap | sprint | 12/12 | 4.00 | 0.00 | 12 | 0.18 | 0 |
| reactive-mixed-1lap | road | 12/12 | 9.83 | 1.25 | 11 | 1.31 | 1 |
| reactive-mixed-1lap | figure8 | 12/12 | 6.00 | 2.17 | 9 | 0.88 | 2 |
| reactive-mixed-1lap | rally | 12/12 | 6.58 | 1.08 | 11 | 0.98 | 0 |
| reactive-mixed-3lap | road | 11/12 | 28.45 | 2.82 | 5 | 1.45 | 10 |
| post-stack-eight | figure8 | 8/8 | 7.38 | 1.25 | 7 | 0.68 | 47 |
| reactive-eight | figure8 | 8/8 | 6.00 | 1.50 | 7 | 0.81 | 4 |

Reactive: reveal only the current card, select all responses from one shared pre-response snapshot, resolve movement and extras, repeat; shift only after the stack. Brake consumes one card; Swerve replaces its direction. Boost and Draft remain once per cycle. Starter specials retain their usage limits.

Responses see no future opposing cards and no opposing secret actions. Bots anticipate public intentions assuming rivals Pass, so competing evasions can still collide. The post-stack control uses its existing policy; it never chose Brake. This compares the whole candidate loop, not timing alone. Matched seeds do not guarantee identical random streams once trajectories diverge. More response windows mean more human decisions per cycle; simulated cycles are not minutes of play. Heat is sampled at cycle starts. Partial races are excluded from finish-gap means and logged in unresolved.json. Existing collision locality and tie questions remain open. Browser gameplay is unchanged.

## Findings

- 165/166 races completed, with zero invalid board/resource states. All 83 post-stack controls completed; 82/83 reactive races completed. The one cutoff had its podium finished and a remaining solo Blue car repeatedly braking at a Road boundary at first gear (hex -4, -10, facing northwest). This is an unresolved greedy-planning stall, not evidence that the position is impossible to recover from. Exact seed/rotation and state are logged.
- Four-car starter Road one-lap podium gap: 3.08 to 1.25 cycles; 5/12 to 11/12 within two. Rally: 1.92 to 1.08; 8/12 to 11/12. Sprint: 2.00 to zero, with every finisher in the same cycle; that does not imply same-step ties.
- Figure-eight starter winners: 7.58 to 6.00 cycles, but podium gap widened from 1.50 to 2.17. Within-two count remained 9/12. Reaction timing is not a universal catch-up fix.
- Three-lap Road starter winner: 26.92 to 28.45 cycles among completed races; podium gap 8.42 to 2.82, but only 5/11 completed races within two. The omitted cutoff is explicit above.
- Starter wreck incidents: Road one lap 18 to 1; figure eight 16 to 2; Rally 9 to 0; Road three laps 72 to 10. Eight-car figure eight: 47 to 4. Bots choose avoidance from revealed intentions, so lower contact is expected; human bluffing and aggressive choices may differ.
- Brake is actively used (355 selections across 12 starter Road one-lap races), rather than losing an entire future stack. Cooling gets many more chances: 250 resolved Vents on those fields. Gear-one heat clearing and cheap Swerves make corrections relatively forgiving. Keep costs unchanged for the timing comparison; test whether free/cheap correction and repeatable Vent weaken commitment before repricing cards.
- Lapper refreshed 24 engine specials on three-lap Road; pit service completed 18 times, repaired 47 hull and reloaded eight charges. Refresh/service timing remains functional.
- Pilot results are retained separately. The first policy wrongly valued reset checkpoint state after a point-to-point finish and braked indefinitely near Rally's line. Terminal-finish scoring was corrected and a directed regression check added. No game rule changed to solve that scoring error.
- Recommendation: retain reveal-response-move timing, single-card Brake, replacement Swerve, once-per-cycle Boost/Draft and end-of-stack shifts. Human testing should measure decision count and the significance of steering/heat limits. No new mechanic, random ability outcome or balance nerf was introduced.
