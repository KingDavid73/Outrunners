# Signature comparison / When to break a rule

[Print the five cards](EXCEPTIONS.html) · [Originals](SIGNATURES.html) · [Main races](exception-results.json) · [Follow-ups](exception-follow.json)

**Playtest Perfect Line and Overdrive first.** Perfect Line creates the strongest reason to wait. Overdrive gave a weapon car a way to convert proximity into racing progress. The two defensive powers need a field where their conditions actually occur.

## Matched results

Each test car raced the same 24 starts per condition. Wins split ties. Changed means the test car finished in a different place from its own no-card race, in either direction. Delayed means the bot could start considering the new card in cycle five.

| Test | No card wins | Original wins | New wins | Delayed wins | Original changed | New changed | New played |
|---|---:|---:|---:|---:|---:|---:|---:|
| Speed / Redline | 4.5 | 3.5 | 6 | 6 | 15 | 5 | 12 |
| Handling / Perfect Line | 7 | 7.5 | 7 | 10 | 2 | 13 | 18 |
| Hunter / Overdrive | 4.5 | 5.5 | 8 | 6 | 3 | 12 | 17 |
| Express / Full Send | 9.5 | 9.5 | 9.5 | 9.5 | 1 | 0 | 2 |
| Tank / Last Stand | 2 | 2 | 2 | 2 | 0 | 0 | 0 |
| Total / 120 | 27.5 | 28 | 32.5 | 33.5 | 21 | 30 | 49 |

The originals improved 11 places and worsened 10 relative to no card, counting each changed race once. The replacements improved 14 and worsened 16. Mean place was 2.546 without a card, 2.567 with the original, 2.550 with the replacement and 2.521 with the delayed replacement. More wins did not translate to a clear overall improvement.

**Timing and impact answer different questions.** Switching from situational play to waiting until cycle five changed 15 of 120 finishes with the new cards and 23 with the originals. The latter comparison uses the saved original late results. Original late bots took the first qualifying opportunity from cycle five. New late bots kept their situational criteria. This is a comparison of the tested policies, not an optimal timing estimate.

| New card | Trigger used by the bot | Effect observed |
|---|---|---|
| Redline | A chosen action would exceed the heat cap. The bot considers that action with overflow protection. | Prevented 17 heat penalties in 12 starts. Delay changed zero places. Only two finishes improved versus no card and three worsened. |
| Perfect Line | Before a reveal, take the first permutation that maximizes projected progress above the current stack, using only the remaining cards. | Reordered 18 times. Five better and eight worse. With a cycle-five hold, seven better and two worse. The short lookahead can sacrifice the next corner. |
| Overdrive | A preview with both actions ready favors a spent Boost or Draft. | 15 extra Drafts and two extra Boosts. Seven better and five worse. The clearest offensive benefit was available to the armed build. |
| Full Send | A predicted swap, head-on or pileup on Mammoth. | Neither activation prevented a stop. Holding until cycle five prevented one stop. Mammoth already retains bonus movement on a rub. |
| Last Stand | Two hull or less before responses. | Tank never met the threshold. It had no wrecks in the control. A zero here says little about power when triggered. |

## Three additional checks

- Tank with Full Send committed 22 times on projected conflicts without preserving movement. Restricting ordinary rub predictions to bonus moves reduced commitments to five and preserved one bonus opportunity. Neither policy changed any place.
- Speed with Last Stand armed at low hull or up to four hull facing an adjacent loaded Seeker. Nine commitments, two lethal hits survived, one changed place. Four wrecks overall, the same as baseline. A save buys time and can be followed by another wreck.
- Focused mechanics tests cover all five effects, including a blocked head-on swap, a second lethal hit, cleanup expiry, no repeat activation and preserving the exact multiset of hidden movement cards.

## Method

One lap on Foundry Road, Crossroads Eight and Hex Ring. Two orders and four seat rotations on each. Only the tested car swaps cards. Opponents use the original situational Signatures. Burst remains separate. Perfect Line resolves before movement reveal. Other powers commit secretly with the response. Full Send keeps remaining moves and ignores contact stops while retaining damage, rub steering and the blocked edge-swap rule.

480 core races, 24 alternate-frame races and 48 follow-ups. All reached the podium cutoff. Results share seeds and some fields repeat across comparisons. The no-card and original outputs matched all car records from the previous suite. These simulations test specific bot decisions, not human skill or statistically independent win probabilities.

Run `node exception-checks.mjs`, `node exception-suite.mjs`, `node exception-suite.mjs --follow`, `node exception-summary.mjs` and `node build-exceptions.mjs`. The summary checks against signature-results.json. This set is available in the simulation and as printable cards. The interactive prototype is unchanged.
