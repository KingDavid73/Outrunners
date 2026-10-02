# Foundry Road — findings

335/336 races fully finished, 0 invalid states, 35 directed checks passed. One eight-car field reached the 160-cycle cutoff; its unresolved trace is retained. All four-car fields finished. These are exploratory bot results, not established card prices.

| Four-car configuration | Laps | Winner cycles | Average podium gap | Podiums within 2 |
|---|---:|---:|---:|---:|
| starter | 1 | 9.83 | 2.46 | 14/24 |
| lap-checkpoint | 1 | 9.54 | 2.67 | 14/24 |
| charged-no-pit | 1 | 9.75 | 2.46 | 16/24 |
| charged-pit | 1 | 9.75 | 2.46 | 16/24 |
| starter | 3 | 25.96 | 8.46 | 1/24 |
| lap-checkpoint | 3 | 25.29 | 8.08 | 1/24 |
| charged-no-pit | 3 | 26.42 | 6.54 | 1/24 |
| charged-pit | 3 | 26.42 | 9.13 | 1/24 |
| starter | 5 | 42.33 | 13.92 | 0/24 |
| lap-checkpoint | 5 | 41.42 | 14.75 | 0/24 |
| charged-no-pit | 5 | 43.38 | 11.88 | 0/24 |
| charged-pit | 5 | 43.88 | 13.54 | 0/24 |

## What the road changes

Top gear appears in roughly 22–30% of four-car cycle-start samples, compared with no top-gear samples on the prior mixed Sprint fields. Heat averages roughly 1.4–1.6. The longer straight gives speed builds real room; repeated bends and collisions also punish locked high-speed commitments.

The short-race podium already spreads about 2.5 cycles. Over three laps it spreads roughly 6.5–9.1; over five laps roughly 11.9–14.8. That misses the earlier one-to-two-cycle podium target for long races. Repeating laps magnifies build/policy differences instead of simply multiplying an equally close race. Do not describe the endurance presets as balanced.

## State-trigger cards

The lap ability correctly refreshes only after a completed nonfinal lap. It never refreshes on the initial start crossing, and pits/wrecks do not independently reset it. The once-per-lap option naturally has no benefit in a one-lap race. Yellow finishes at a mean 61.0 cycles in five-lap original-starter fields and 59.29 with the trigger package, but still trails badly; other cars also changed driver interactions, so this is not a clean attribution to refresh alone.

| Trigger-driver field | Checkpoint activations | Heat actually removed | Lap refreshes |
|---|---:|---:|---:|
| 1 laps | 72 | 61 | 0 |
| 3 laps | 216 | 170 | 47 |
| 5 laps | 360 | 278 | 92 |

Gate Reader works off ordered crossing events with no new persistent marker. Lapper reuses ready/spent engine state. Charges and service each introduce a tracker only on vehicles using them. The integration stays small even though balance is not settled.

## Pit service

| Four-car pit field | Service cycles | Hull repaired | Charges reloaded |
|---|---:|---:|---:|
| 1 laps | 0 | 0 | 0 |
| 3 laps | 39 | 70 | 23 |
| 5 laps | 74 | 137 | 34 |

The policy correctly skips pits in one-lap races. Service repairs/reloads as written, but choosing it does not improve field results: the three-lap podium gap grows from 6.54 without pits to 9.13 with them; the five-lap gap grows from 11.88 to 13.54. Winners change little. This tests one simple pit policy, not the best human decision. Some vehicles service for hull rather than ammunition.

Base wreck recovery still restores all hull with no full lost movement cycle; pit repairs cost a whole stationary cycle for only two hull. That makes repair value questionable. No recovery nerf, service buff, or fuel layer was silently added. A useful next comparison would adjust service payoff or timing separately, and teach bots to decline a stop whose refill cannot repay its cost.

## Build imbalance

Orange averages place 1.21 and roughly 43.08 finish cycles in five-lap original-starter fields; Yellow averages place 3.67 and 61.0 cycles. Orange has no wrecks there, versus Purple 88 and Yellow 100 across 24 entries each. The durable/heading-preserving package deserves an isolated test against its hull, Bumper, and Dax effects before repricing. High heat tolerance alone does not cure a bad committed corner.

## Cutoff and focused replay

In the charged/no-pit eight-car field, seed 305003/rotation 3, two adjacent cars repeatedly attempt opposite-facing movement near a bend. Damage, stopping, repair and upshifts keep repeating; their positions do not change in the final twelve recorded cycles. This is a tactical policy loop, not an undefined head-on damage rule. It is not evidence that a physical game needs randomized recovery.

A separate replay penalized a first move into a currently occupied, opposing-facing hex using only the public board. With no rule change, all eight cars finished by cycle 42, and head-on events fell from 132 to 2. The original case remains at the cutoff. See [focused replay](../road-stalemate/REPORT.md) and its raw traces. This result diagnoses that case; it does not validate smarter-bot balance across the whole suite.

## Recommended starting direction

Keep ordered checkpoint/lap hooks and ready/spent refresh wording. Keep pits as an optional endurance module with an explicit time cost. Keep the charged weapon separate from the unlimited starter Pulse. Before adding more content, test a contact-aware driving policy and isolate the durable build advantage; then compare pit payoffs. Longer races do support different builds, but these current presets are not yet close enough over multiple road laps.

All simulation contact-locality limitations still apply. No browser adoption or base-rule change occurred. Reproduce with `node road-suite.mjs`; focused replay with `node road-suite.mjs --stalemate-check`.
