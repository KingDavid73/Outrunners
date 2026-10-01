# Small-batch tuning experiments — October 1, 2026

**2,580 races**, split into separate tests. The browser game remains unchanged. Full data and example collisions are saved alongside this report.

## Experimental controls

Each track/rule comparison uses 60 identical seeds with 2, 4, or 8 balanced cars. Cars, action costs, cooling, shifting and wreck recovery are held constant. The original larger ring is a separate geometry control, not an alternating-turn track. Sprint runs two laps; the long ring runs one lap.

Comparisons to use:

- 02 versus 01: start placement only.
- 03 versus 01: secondary collisions only.
- 04 versus 02: secondary collisions with staggered starts.
- 05 versus 04: drafting adds one extra hex, normal boost still +1.
- 06 versus 04: all boosts gain one extra hex, without drafting advantage.
- 07 versus 06: drafting grants +3 instead of +2 extra hexes.

“+2” and “+3” here mean **extra hexes beyond the normal command**, not heat cost or total distance. All boosts still cost 2 heat and are limited to once per round. Draft requires a non-wrecked car exactly one hex directly ahead with matching heading, checked before movement. All movement is checked hex by hex; boosts cannot jump cars.

Ranking and start calibration use exact shortest remaining command distance through all required gates, ignoring heat and traffic. This replaces the first report's approximate checkpoint-gap ranking; compare comeback statistics within this report. Equal command distance does not guarantee equal travel time under heat/collision rules.

## Short-track results

Wins count shared winners individually, so a row can sum to more than 60. “Trailer wins” identifies the last-place car at the first time anyone reaches checkpoint 1 after starting. Completed-game mean rounds excludes cutoffs. Heat/damage statistics retain cutoff races.

| Test | Cars | Completed | Mean rounds | Wins by starting car | Early trailer wins | Hull damage / race |
|---|---:|---:|---:|---|---:|---:|
| Original grid | 4 | 60/60 | 16.42 | 8, 4, 3, 47 | 1 | 2.97 |
| Original grid | 8 | 60/60 | 15.45 | 0, 0, 0, 59, 1, 0, 0, 0 | 0 | 14.50 |
| Stagger only | 4 | 60/60 | 17.92 | 30, 8, 12, 10 | 3 | 3.07 |
| Stagger only | 8 | 60/60 | 18.90 | 9, 17, 6, 22, 5, 0, 3, 2 | 0 | 26.23 |
| Cascades only | 4 | 59/60 | 16.27 | 8, 4, 2, 46 | 0 | 27.17 |
| Cascades only | 8 | 60/60 | 15.50 | 0, 0, 0, 59, 1, 0, 0, 0 | 0 | 14.42 |
| Stagger + cascades | 4 | 60/60 | 17.92 | 30, 8, 12, 10 | 3 | 3.07 |
| Stagger + cascades | 8 | 60/60 | 19.28 | 9, 18, 6, 21, 4, 0, 3, 2 | 0 | 43.13 |
| Draft: +2 extra hexes | 4 | 60/60 | 17.88 | 30, 8, 12, 10 | 3 | 3.00 |
| Draft: +2 extra hexes | 8 | 60/60 | 18.98 | 10, 16, 2, 25, 5, 2, 1, 2 | 2 | 36.37 |
| All boosts: +2 extra hexes | 4 | 60/60 | 17.42 | 5, 28, 2, 27 | 20 | 6.50 |
| All boosts: +2 extra hexes | 8 | 60/60 | 17.52 | 7, 15, 2, 21, 2, 1, 11, 3 | 1 | 23.80 |
| Normal +2; draft +3 | 4 | 60/60 | 17.47 | 2, 28, 2, 29 | 21 | 7.72 |
| Normal +2; draft +3 | 8 | 59/60 | 19.29 | 8, 12, 13, 6, 5, 5, 12, 6 | 7 | 86.40 |

### What staggering changed

Calibrated four-car Sprint start:

| Car | Axial hex | Shortest remaining moves |
|---|---|---:|
| 1 | (2, -5) | 26 |
| 2 | (1, -4) | 26 |
| 3 | (0, -3) | 26 |
| 4 | (-1, -2) | 26 |

The first row has equal remaining command distance. For eight cars, the second row starts one hex behind its corresponding lane. Free lane changes are allowed immediately. Unlike a foot race, cars are not required to stay in lanes; a lane-locked foot-race offset would overcompensate for distance the outer car can avoid by cutting inward.

The equal-distance four-car grid still has a favored position. Turn count, heat, traffic, and the bot's checkpoint-oriented planning can differ even at equal total distance. Staggering substantially reduces the original advantage without proving every seat is fair. The starting geometry itself is a variable worth testing physically.

### Bigger-ring control

| Test | Cars | Mean rounds | Wins by starting car |
|---|---:|---:|---|
| Long ring: original grid | 4 | 21.40 | 11, 3, 5, 44 |
| Long ring: original grid | 8 | 21.42 | 3, 3, 15, 41, 0, 0, 0, 1 |
| Long ring: stagger | 4 | 19.67 | 17, 3, 8, 32 |
| Long ring: stagger | 8 | 20.35 | 10, 13, 9, 17, 6, 1, 3, 3 |

More complex tracks may change the balance, but these results do not test chicanes or alternating left/right curves. The oval/ring should still have a workable start rule independently.

## Drafting interpretation

The one-hex draft bonus has relatively little effect in four-car races. The larger +3 versus +2 bonus changes crowded eight-car outcomes more, with additional collision/damage costs. It should not be treated as a free fix for catch-up.

A trailing car boosting straight toward an unboosted leader enters the leader's hex and makes contact. Sharing ends the boost, per the retained collision rule. To make drafting support clean overtaking, separately test an optional lane change, cheaper heat, or a movement allowance spent through chosen directions. Each is another rule variable; none was silently added here.

Both leaders and trailers can draft. This is pack interaction rather than a positional rubber-band reward. Low encounter rates in two-car clockwise races limit evidence about drafting there. Full two-car data is retained in the batch JSON files.

## Secondary collision rules

Secondary impacts apply ordinary/head-on/pileup rules based on the **bounce's travel direction**. A returning car can take damage again from a different car. Simultaneous wave resolution avoids choosing a privileged first car. Explicit counterflow fixture confirms a head-on bounce hits a following car as another head-on impact.

The simulation retains two provisional conventions that need a physical decision:

1. Each car pair can resolve only once per movement substep. This stops endless back-and-forth re-collisions. Decide if that belongs in the base rules or if each car should instead have a one-crash-per-step limit.
2. A secondary severe impact returns each car to its original pre-substep hex. If “bounce back” instead means reversing the most recent impact-to-impact movement, a returning car could bounce forward again and create ping-pong. These tests do not establish that physical interpretation.

Token facing remains its pre-move heading while recoil travel points opposite its incoming heading. Those can differ during the bounce. That distinction needs clear wording; using only token facing produces a different collision classification.

### Logged events

- pileup: 1514 events/instances across the entire set.
- bounceOverlap: 483 events/instances across the entire set.
- headOn: 3 events/instances across the entire set.
- cascade: 910 events/instances across the entire set.
- roundLimit: 2 events/instances across the entire set.

Counts include ordinary baseline bounce-overlap events as well as cascade variants; they are not all unresolved failures. One collision can log several pairs/waves. Cutoff examples and collision coordinates are in results.json. Counterflow/head-on cases are too rare in clockwise bots to infer their general frequency.

## Reverse-finish-order choice across a series

30 series per format, six races each. Cars have identical strategies. Fixed and choice formats use the original grid so the handicap is visible. In the choice format, last place picks first, then next-to-last, etc.; each bot prefers seats ranked by measured baseline wins. Finish order is remaining command distance when the winner crosses, with deterministic rotating tie breaks. This models informed choices, not arbitrary slot reversal.

| Format | Cars | Mean most-wins minus fewest-wins within a series | Total wins by driver |
|---|---:|---:|---|
| fixed | 4 | 4.50 | 23, 16, 10, 137 |
| fixed | 8 | 5.83 | 2, 1, 0, 175, 1, 0, 1, 5 |
| rotate | 4 | 1.87 | 58, 32, 36, 60 |
| rotate | 8 | 1.27 | 31, 1, 0, 30, 29, 31, 31, 32 |
| reverseFinishChoice | 4 | 1.53 | 41, 45, 43, 57 |
| reverseFinishChoice | 8 | 2.00 | 26, 20, 23, 46, 14, 20, 13, 23 |

Reverse-order choice redistributes access to strong positions across races; it does not make the positions equally strong within one race. Rotation also helps. Six races is not a full eight-seat rotation, so some drivers never receive the strongest seat in that control. Scores from shared wins can exceed the number of races.

## Suggested next physical rules trial

1. Start with the calibrated stagger and normal boosts. Preserve freedom to change lanes.
2. Last finisher chooses their starting position first next race. Use a simple finish-order rule for cars that have not crossed when the race ends; shortest-path computation is a simulation metric, not a tabletop procedure.
3. Keep secondary collisions, but explicitly limit repeated collisions and define where secondary bounces return.
4. Try drafting as a separate optional rule. The +3 movement version changes outcomes but can create a damaging contact pattern; it needs playtesting before becoming the base rule.

No changes to the live circuit, collisions, drafting, or GitHub deployment were made by this test set.

## Reproduce

Run `node tuning-tests.mjs`, then `node tuning-report.mjs`. Each main test has its own JSON file so one variable can be inspected independently. The executable harness, exact starts, seeds, outcomes, series history and assumptions are all retained.

### Complete assumption log

- Each batch has 60 paired seeds, balanced policies, identical cars. Normal boost originally means one extra hex costing 2 heat; draft variants grant extra distance, not extra heat.
- Draft: another non-wrecked car exactly one hex ahead, with matching facing, checked before action movement. It is not restricted to trailing racers and can benefit leaders in a pack.
- All stronger boosts move hex by hex; walls/contact interrupt them; no jumps. Heat cost stays 2 and use stays once per round.
- Stagger positions minimize full remaining shortest movement distance; free lane changes continue. Starts may be beyond the painted line: those cars are already started on lap one, rather than receiving a phantom lap. This is a simulation placement, not a finished physical start procedure.
- Cascade waves resolve simultaneously; each new car pair resolves at most once per movement substep. This guard is provisional. Secondary severe impacts return to pre-substep hexes; actual impact-to-impact reversal may instead cause ping-pong. Logged persistent head-ons identify the remaining ambiguity.
- Bounce travel is opposite incoming heading; bounced tokens retain pre-move facing. Travel direction and token facing differ during a recoil; this distinction needs physical rule wording.
- Series last place is remaining shortest movement distance when the first finisher wins. Winners tied; other finish-order ties rotate by driver ID. Choice bots know measured seat preferences and all share them.
- Only ring circuits are modeled. No evidence here tests chicanes, alternating curves, or lane restrictions. Starting stagger alone does not force outer lanes to stay in their lane as foot racers do.
- Full remaining shortest distance replaces previous approximate ranking. New percentages should be compared within this test set, not directly with earlier comeback percentages.
