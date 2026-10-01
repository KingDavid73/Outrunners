# Rules audit — small coordinated-bot batch

120 races: 20 seeds each for 2/4/8 cars on Sprint (two laps) and Ring (one lap). Drafting and harmless all-gear-1 contact enabled. Bots publicly agree on different first-card exits when sharing a hex and hold gear 1 until separation. No new recovery phase, tracker, or physical rule was added. Other actions remain simultaneous. These choices make this a different policy from the preceding balance batch.

| Track | Cars | Completed | Winner mean round | Mean podium gap | Podium within 2 rounds |
|---|---:|---:|---:|---:|---:|
| sprint | 2 | 20/20 | 17.05 | n/a | n/a |
| sprint | 4 | 20/20 | 16.30 | 5.50 | 2 |
| sprint | 8 | 20/20 | 16.95 | 3.40 | 7 |
| ring | 2 | 20/20 | 19.90 | n/a | n/a |
| ring | 4 | 20/20 | 18.55 | 5.60 | 7 |
| ring | 8 | 20/20 | 17.75 | 4.05 | 10 |

No off-road cars or invalid heading/gear/hull values in observed movement frames. 0 races remain unfinished at the 100-round cutoff; traces saved in races.json. Old problem seeds 104416, 104806 and 104809 are included. 65 adjacent finish ties observed.

## Open questions

- **contact-history (rule decision):** Gear-1 sharing followed by upshifting does not trigger fresh contact until separation/re-entry. Existing contact memory, rather than current speed alone, determines damage. Decide whether speed change itself counts as a new collision.
- **contact-groups (rule decision):** A connected chain of simultaneous collisions is treated as one pileup, even across different hexes. The all-gear-1 exemption checks the entire connected group. Need a physical definition of pileup versus separate two-car contacts.
- **finish-ties (rule decision):** Same movement substep produces a tied finish. No official tie-break or shared-podium policy exists. ID ordering in older reports is presentation only.
- **finish-and-wreck (rule decision):** Progress is recorded before collision damage; a car reaching the finish and wrecking in that substep can still finish. Establish the intended finish/collision order.
- **wall-versus-crash-recovery (rule clarification):** Wall stalls permit choosing a new heading at cleanup; severe car collisions preserve heading. Wreck repair restores hull/heat/gear next round. Explicitly document this distinction and repair timing.
- **draft-contract (simulation implementation bug):** Controller checks drafting range but engine actionAllowed only checks draft use. A deliberately ineligible draft receives extra movement if submitted directly. Tests normally filter this out. Validation belongs at the selection boundary, followed by locking the target.
- **draft-details (rule clarification):** Simulation assumes range 1–2 directly ahead, once per round, zero heat; multiple possible leaders need an explicit target choice. Normal collision cancels extra movement; shift reward is banked until cleanup and can be overridden by forced downshift/wreck repair. These details need rule text.
- **remaining-actions (rule clarification):** Cars with shorter stacks can still Boost or Draft while other cars continue revealing; when everyone has exhausted their stack there is no additional action window. Specify this timing.
- **post-podium (not implemented in simulations):** The agreed optional end after podium is not modeled: all remaining cars run until finish/cutoff. Progress ordering, tied remaining positions and consent procedure still need exact text.

All engine behavior above is observed implementation or an explicit simulation assumption, not automatic adoption as a physical rule. Candidate rules remain separate from the browser engine. Reproduce with `node rules-audit.mjs`.
