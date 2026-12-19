# One shot / Signature timing

[Printable set](SIGNATURES.html) · [Main results](signature-results.json) · [Extra Speed check](signature-runway.json)

**Try Afterburner and Heavy Round first.** One makes you judge where the next movement card will take you. The other asks whether a better target will show up before the magazine runs dry. Both are available at the start.

## What changed when the same racer waited?

24 starts per row and timing policy. Each entry gives split win credit, mean finishing place and number of uses. Lower place is better. The final column counts finishes where the pilot's place differed between first opportunity and the cycle-five policy, including ties.

| Rig | No card | First | Situational | Cycle 5+ | Place changed |
|---|---|---|---|---|---:|
| Speed | 4.5 / 2.54 / 0 | 1.5 / 2.96 / 24 | 3.5 / 2.79 / 21 | 4.5 / 2.63 / 24 | 16 |
| Handling | 7 / 2.19 / 0 | 6.5 / 2.31 / 24 | 7.5 / 2.13 / 3 | 7.5 / 2.17 / 17 | 14 |
| Hunter | 4.5 / 2.50 / 0 | 5.5 / 2.46 / 24 | 5.5 / 2.46 / 24 | 4.5 / 2.50 / 1 | 1 |
| Express | 9.5 / 2.48 / 0 | 9.5 / 2.44 / 21 | 9.5 / 2.44 / 18 | 9.5 / 2.44 / 11 | 0 |
| Tank | 2 / 3.02 / 0 | 2 / 3.02 / 23 | 2 / 3.02 / 7 | 2 / 3.02 / 22 | 0 |

- **Afterburner.** First use averaged cycle 2.92. Against the matched no-card field, it helped seven finishes and hurt eleven. Waiting until cycle five helped four and hurt seven. The situational bot avoided overriding Kit's discount and checked both bonus hexes against the road and projected rivals. Checking one more exit hex in 24 follow-ups left the aggregate result unchanged. The bot chose its normal response before evaluating the signature. A human could plan the stack around the extra distance.
- **Hairpin.** Waiting changed individual places often. The small net difference hides reversals. Requiring two heat above gear one left the card unused 21 times. Test whether humans value keeping Swerve ready before a second corner.
- **Heavy Round.** First shot hit 7/24. Waiting for a target at four hull or less or the last charge hit 14/24. Both earned 5.5 wins. A cycle-five hold left 23 cards unused. Actual hits and finishing positions answer different questions.
- **Wrecking Ball.** First predicted rub produced 12 successful impacts from 21 commitments. Waiting for gear three or cycle four produced 11 from 18. The late policy produced eight from 11. Extra damage did little for the driver's placing. Check whether the victim loses a race to someone else.
- **Field Repair.** Any missing hull qualified. Situational use waited for three missing hull. Even the no-card Tank had zero wrecks in this sample. Ash already repairs and Tank carries nine hull. Try a longer race or heavier weapons before increasing repair.

## Test setup

One free matching signature on top of each existing 10-point rig. Standard Burst remains available. Only the test car changes policy. Rivals always use their situational rules. The baseline removes only the test car's signature. First and late use the first qualifying opportunity after normal action selection, with late starting in cycle five. Express requires a projected rub under revealed movement. Spending can miss. No bot sees secret responses.

Foundry Road, Crossroads Eight and Hex Ring, one lap each. Two orders and four seats per course. Speed, Handling and Hunter face Tank in one order and Express in the other. A heavy being tested stays in both orders. Reused seeds mean these are matched comparisons, not independent samples. Stop at the podium step. An unused card may still have been playable later. Small samples and scripted tactics limit generalization.

All 480 main and 24 follow-up runs reached the podium and passed harness checks. Run `node signature-checks.mjs`, `node signature-suite.mjs`, `node signature-suite.mjs --runway`, `node signature-summary.mjs` and `node build-signatures.mjs`. This is an experimental simulation and print set. The browser prototype is unchanged.
