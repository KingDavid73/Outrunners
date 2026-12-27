# The Clockwork Exchange playtest

**Cooling pads gave drivers a reason to stay in gear.** Drivers chose Hold on 767 of 1,691 cleanups on a Pad (45%). At the same locations without cooling they chose Hold on 665 of 1,608 cleanups (41%). Overheats fell from 224 to 189. Race length barely changed.

## Pace and shifting

All **704 simulated races** reached a podium. The main comparison used the same builds, profiles, grid and seed for each pair. Pads became ordinary road in the control. Regulator stayed active. Drivers could change their plans to fit the rules.

| Measure | Pads active | Ordinary road |
|---|---:|---:|
| Four-car races | 224 | 224 |
| Average cycles to podium | 10.84 | 10.89 |
| Average reveals | 53.38 | 53.68 |
| Third within two cycles of first | 194 | 185 |
| Mean gap from first to third | 1.48 | 1.56 |
| Shared firsts | 13 | 4 |
| Wrecks including repeats | 337 | 344 |
| Overheats | 189 | 224 |
| Hold | 3,490 | 3,371 |
| Up | 3,241 | 3,315 |
| Down | 1,050 | 1,102 |
| Double Down | 140 | 127 |
| Forced Down | 90 | 104 |
| Recoveries | 331 | 341 |
| Boost or Burst | 3,408 | 3,305 |
| Swerve | 2,295 | 2,226 |
| Brake | 2,553 | 2,503 |

The winner or tie changed in 50 pairs. With Pads, 70 races took fewer reveals, 96 took just as many and 58 took more. The [table time model](../README.md) gives **21 minutes for experienced players or 46 while learning** before setup and teaching. It allows two or five seconds per eligible Hold with a cooling effect. These times still need a test with people.

## Timing a Hold

All 896 starts crossed a Pad at least once. No one ended the first cycle on one. The opening choices were identical across the two conditions, with 566 shifts up, 294 Holds and 36 forced shifts or recoveries.

Drivers made 10,131 Pad entries but finished only 1,691 stacks on one. **Check the final hex when choosing a shift.** A car may have stopped there earlier in the cycle. Of 767 Holds on Pads, 367 came while sharing a hex, when Up was unavailable. Drivers cooled on 86 of those shared Holds. A failed Up would have earned nothing.

- In 184 races, at least one driver cooled on a Pad. Of 896 starts, 303 did so, including 173 of 512 visiting starts.
- Drivers had 1,351 heat across 767 Holds on Pads. They removed 693 from the Pads and another 13 from Regulator. The remaining 645 heat stayed on their dashboards. There were 389 Holds at zero heat.
- Of 378 Holds that shed heat on Pads, 149 kept gear 4. On 164 occasions the driver used Boost, Burst or Swerve in the next cycle. The sample contained no gear 5 Hold on a Pad.
- The Pad at (5, −5) had the most Holds at 219. Only 36 removed heat there. The Pad at (−7, 5) removed heat on 41 of its 84 Holds. Try saving an action for the approach to that second location.

For an example, choose the local field with seed 20270118 and both rotations set to 1. At cleanup in cycle 11, Halo shared the Pad at (−5, 2) in gear 2 with three heat. It chose Hold and cooled to zero. The [directed tests](../../axiom-mechanics.test.mjs) also cover recovery, failed shifts, pit service and equipping two copies of Regulator.

## Regulator

The next 160 races repeated the home and mixed fields with Pads active and only Regulator disabled. Bringing Regulator back raised Holds from 2,435 to 2,500, reduced overheats from 146 to 139 and changed the winner or tie in 10 pairs.

Index and Halo carried Regulator. Of their 192 starts, 114 used its cooling. Regulator removed **205 heat**, 192 away from Pads and 13 on Pads with three or more heat. These totals give the Pad credit for the first two heat removed in a combined Hold. There was no extra credit for an unused point of cooling.

| Rig | Mixed live | Mixed without Regulator | Mixed without Pads | Axiom only live |
|---|---:|---:|---:|---:|
| Index | 43.0% | 43.0% | 53.1% | 54.7% |
| Piston | 14.1% | 14.1% | 10.9% | 20.3% |
| Halo | 25.0% | 22.7% | 19.5% | 10.9% |
| Bitshift | 10.9% | 12.5% | 14.1% | 14.1% |

Each Axiom rig had 64 mixed starts and 32 local starts in each condition. Ties split first-place credit. Axiom earned 46.5% of mixed credit, 46.9% against Mire and 46.1% against Veil. It earned 46.1% overall without Regulator and 48.8% without Pads.

Index also earned 54.7% at home with Regulator disabled. Put Index against Bitshift again with the drivers swapped. Seat shares A through D were 27.7%, 23.9%, 24.6% and 23.9%, though B suffered 123 wrecks versus A's 64. Reckless took 56.0%, Opportunist 21.4%, Planner 12.3% and Conservative 10.3%.

## Visiting other tracks

The last 96 races sent all four Axiom rigs to three other boards. Each row covers 16 pairs with Regulator on and off. The other track effects stayed active. Only two pairs changed winner or tie.

| Host | Heat removed by Regulator | Equipped starts cooled out of 32 | Cycles on / off | Overheats on / off | Wrecks on / off |
|---|---:|---:|---:|---:|---:|
| Mire | 26 | 13 | 10.13 / 10.13 | 27 / 28 | 42 / 42 |
| Veil | 58 | 26 | 12.31 / 12.44 | 26 / 22 | 29 / 30 |
| Laguna | 25 | 15 | 8.94 / 8.94 | 26 / 26 | 25 / 26 |

A small sample can show that the keyword works away from home. Its effect on winning needs more opponents and human shift choices.

## Reproduce

After `npm run build`, run the following from the repository root.

```sh
node playtest/axiom/run.mjs smoke
node playtest/axiom/run.mjs verify
node playtest/axiom/summary.mjs
```

Smoke runs 128 races. Verification repeats all 704 and compares the board, grid, builds, fields and every race to [results.json](results.json). The summary reads the archive and warns about source changes. Running `node playtest/axiom/run.mjs` without arguments replaces the saved sample.

The [shared runner](../paired.mjs) rotates the build order and four AI profiles independently with Burst tuning. Each main condition has 32 home races, 16 each for Mire, Veil, Laguna and Riviera, and eight mixed groups of 16. Each Axiom build faces every Mire and Veil build. The main seed is 20270118, with 20270119 added for the home field.

The [Axiom checks](run.mjs) compare the board, shifts, heat and legal Hold events after every stack. They check for duplicate or premature cooling and verify the exact amount from each effect. General checks include response legality, weapon locks, resource bounds, gear recovery, checkpoint order, podium completion and win credit.
