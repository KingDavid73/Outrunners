# Final base-rule comparison

480 races: three steering pools × ordinary/optional-double downshift × two circuits × 4/8 players × twenty paired seeds. Each cycle is exactly one gear-length movement stack, one action window and one shift cleanup. Sprint/Ring one lap, calibrated stagger, initial gear 3/heat 0/hull 6.

| Pool | Shifts | Track | Cars | Finished | Winner stacks | Podium stack gap | Podium within 2 | Mean gear | Max-gear samples % | Walls | Double shifts |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| one-turn | shift-one | sprint | 4 | 17/20 | 5.35 | 2.00 | 14 | 3.98 | 23.95 | 129 | 0 |
| one-turn | shift-one | sprint | 8 | 16/20 | 5.31 | 1.50 | 12 | 3.81 | 29.38 | 230 | 0 |
| one-turn | shift-one | ring | 4 | 20/20 | 8.00 | 2.50 | 17 | 3.45 | 13.85 | 0 | 0 |
| one-turn | shift-one | ring | 8 | 20/20 | 8.00 | 1.75 | 16 | 2.77 | 15.00 | 35 | 0 |
| max-straight | shift-one | sprint | 4 | 20/20 | 5.00 | 1.60 | 15 | 3.58 | 17.03 | 78 | 0 |
| max-straight | shift-one | sprint | 8 | 20/20 | 4.90 | 1.45 | 16 | 2.85 | 12.32 | 146 | 0 |
| max-straight | shift-one | ring | 4 | 20/20 | 9.35 | 3.75 | 6 | 3.60 | 21.11 | 135 | 0 |
| max-straight | shift-one | ring | 8 | 20/20 | 9.80 | 2.90 | 11 | 2.59 | 9.97 | 189 | 0 |
| tapered | shift-one | sprint | 4 | 20/20 | 5.75 | 2.10 | 15 | 3.58 | 19.00 | 154 | 0 |
| tapered | shift-one | sprint | 8 | 20/20 | 5.10 | 1.50 | 15 | 3.00 | 11.31 | 210 | 0 |
| tapered | shift-one | ring | 4 | 20/20 | 10.00 | 3.20 | 8 | 3.64 | 21.89 | 152 | 0 |
| tapered | shift-one | ring | 8 | 20/20 | 9.75 | 2.65 | 10 | 2.80 | 11.31 | 206 | 0 |
| one-turn | exert-double | sprint | 4 | 20/20 | 5.50 | 3.50 | 0 | 3.03 | 9.52 | 40 | 90 |
| one-turn | exert-double | sprint | 8 | 18/20 | 5.17 | 2.22 | 11 | 3.10 | 10.80 | 77 | 137 |
| one-turn | exert-double | ring | 4 | 20/20 | 8.00 | 2.50 | 17 | 3.45 | 13.85 | 0 | 0 |
| one-turn | exert-double | ring | 8 | 20/20 | 8.00 | 1.75 | 16 | 2.77 | 15.00 | 35 | 0 |
| max-straight | exert-double | sprint | 4 | 20/20 | 5.00 | 1.25 | 16 | 3.54 | 12.73 | 62 | 11 |
| max-straight | exert-double | sprint | 8 | 20/20 | 4.90 | 1.40 | 16 | 2.76 | 8.93 | 108 | 16 |
| max-straight | exert-double | ring | 4 | 20/20 | 9.40 | 2.20 | 11 | 3.38 | 6.71 | 44 | 44 |
| max-straight | exert-double | ring | 8 | 20/20 | 9.50 | 2.45 | 10 | 2.33 | 3.97 | 90 | 55 |
| tapered | exert-double | sprint | 4 | 20/20 | 5.90 | 2.65 | 10 | 3.26 | 16.25 | 119 | 32 |
| tapered | exert-double | sprint | 8 | 20/20 | 5.10 | 1.45 | 16 | 2.78 | 8.27 | 137 | 42 |
| tapered | exert-double | ring | 4 | 20/20 | 9.75 | 2.35 | 13 | 3.25 | 6.89 | 41 | 41 |
| tapered | exert-double | ring | 8 | 20/20 | 9.20 | 2.30 | 12 | 2.74 | 4.44 | 73 | 54 |

## Definitions

- one-turn: at most one Left/Right card anywhere in every stack, including gear 5. max-straight: corner limits 1/2/2/2/0. tapered: 1/2/2/1/0. All other movement cards are Forward. Gear sets total movement length.
- Both configurations clear heat at gear 1, cool two on a voluntary downshift, charge one for upshift, two for Boost/Swerve, and no heat for legal programmed corners. Sharing a hex blocks upshift; Boost stays available.
- Extra downshift costs two heat BEFORE cleanup, then allows shifting down two gears; normal cooling still occurs only once (two heat). It cannot be selected below gear 3. Overheat/wreck recovery overrides voluntary choices. Bots select it when current-gear next-stack routing is unsafe and heat <=4. This is a simple safety policy, not optimized decision-making.
- Standard one-action phase retained; no generic extra-action chain. The tested exertion permission is narrowly the additional downshift, alongside an ordinary action. This keeps ordering and cost bounded.
- Shift occurs only after the current stack/actions resolve; no mid-stack rescue. Max-speed steering restrictions apply using the gear at action selection, so a later downshift cannot retroactively permit Swerve.
- Action Boost/Draft move immediately after normal movement. Swerve rotates for the next stack. Existing Brake skips the next movement stack; its usefulness and a possible lighter braking effect remain a follow-up.
- Draft/Boost once per cycle now means once per stack-plus-action-plus-cleanup cycle, rather than once across three stacks. Draft: fixed 3/2/1 gap benefits from preceding experiments.
- Contacts still use the historical candidate connected-incident grouping; pure shared-hex pileup locality has not been implemented/tested. Rulebook must flag this edge instead of claiming it is settled.
- Bots see public board, choose actions simultaneously, and do not read secret choices. All fields continue until finish or a 70-cycle cutoff. Prior movement/thermal fixtures and seven final directed checks accompany this suite.
- Starting slots, finish ties and racing-heat carryover are not solved by this suite. No playable engine updates.

Reproduce with node final-base-suite.mjs.

## Recommended starting point

Use max-straight with exerted-double: the gear-5 movement stack is entirely Forward; gears 1–4 allow up to 1/2/2/2 directional cards. Shift after each stack and action phase. Keep legal movement turns free of heat, gear-1 heat reset and two-point downshift cooling. A second downshift is optional and costs two heat before cooling; do not introduce a generic extra-action chain yet.

All 80 fields in this configuration finished. Sprint four/eight-car winner cycles averaged 5.00/4.90 and podium gaps 1.25/1.40. Ring winner cycles averaged 9.40/9.50 and podium gaps 2.20/2.45. The one-to-two-cycle podium target is common but not guaranteed; Ring remains a useful tougher comparison.

With the max-straight pool, exerted double downshift reduced wall hits from 78 to 62 (Sprint four), 146 to 108 (Sprint eight), 135 to 44 (Ring four), and 189 to 90 (Ring eight). That is a substantial safety difference under this bot policy without adding random outcomes. Winner timing changed little. The tapered pool adds a gear-4 restriction without clear across-track improvement, so defer it.

Across all six configurations, 471 of 480 fields finished. The nine cutoffs occurred only in the one-turn-everywhere allocation on Sprint. Incomplete fields are excluded from finish-gap averages; they are logged in unresolved.json and raw traces in races.json. Do not interpret this as a universal human-play advantage for max-straight.

A corrected candidate captures every Draft target from the same selection snapshot and pays action heat before Swerve effects. Seven directed final checks confirm extra downshift costs/precedence, maximum-speed steering, target locking despite a target wreck and exertion wreck ordering. Earlier movement/Draft checks were rerun as regressions.

RULEBOOK.md describes the physical playtest baseline. The candidate’s connected-contact grouping remains a known discrepancy from the intended same-hex pileup definition. Post-podium early ending and remaining-car ranking are proposed written conventions, not outcomes tested by full-field continuation. The browser is not updated to this candidate loop.
