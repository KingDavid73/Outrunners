# Draft redesign and shared-hex upshift batch

120 paired seeds against the prior coordinated-bot audit: 20 per 2/4/8 players, Sprint two laps and Ring one lap. Same planning, cleanup and exit-coordination policy. New Draft chooses the best valid side by current public board; all actions remain simultaneous.

| Track | Cars | Completed | Winner mean round | Mean podium gap | Podium within 2 rounds |
|---|---:|---:|---:|---:|---:|
| sprint | 2 | 20/20 | 17.15 | n/a | n/a |
| sprint | 4 | 20/20 | 17.00 | 6.20 | 2 |
| sprint | 8 | 20/20 | 17.55 | 4.10 | 4 |
| ring | 2 | 20/20 | 20.95 | n/a | n/a |
| ring | 4 | 20/20 | 19.35 | 5.25 | 9 |
| ring | 8 | 20/20 | 19.05 | 3.40 | 9 |

0 incomplete races at 100-round cutoff; 0 invalid position/heading/gear/hull frames. Historical finish ties remain ties. Full race continuation is measured; optional post-podium ending is excluded.

## Tested rules and assumptions

- Sharing a hex at cleanup prevents voluntary upshifts, including free Draft shifts. Downshifts and Boost remain available.
- Draft locks the nearest eligible same-heading target 1–3 straight hexes ahead at selection; another intervening car blocks eligibility. Once per round, zero heat, replaces the other action.
- Three behind: at most two extra forward hexes. Two behind: at most one extra forward hex, with a free cleanup upshift if still directly behind the original target after the entire movement step. One behind: one extra forward-diagonal hex, chosen left/right at selection, preserving the heading from normal movement.
- Side exit must be road and empty when selected. Later occupation causes normal contact; a leader moving away does not invalidate commitment. Forward movement stops short of entering the original target's current hex.
- All normal moves resolve first, then one simultaneous Boost/Draft substep, then a second substep for long-range Draft only. Each extra hex obeys normal track/collision rules; collisions cancel remaining extra movement. Unfinished targets moving away do not increase the committed movement budget.
- Invalid Draft submissions are rejected before normal movement. No eligible Draft target, no extra movement.
- Connected-contact pileup grouping is unchanged, so comparison isolates the two requested changes. Localizing pileups remains a separate follow-up.
- No changes to the browser engine. Reproduce with node draft-redesign-tests.mjs.

## Comparison with preceding batch

| Track | Cars | Winner rounds: old → new | Podium gap: old → new | Podium within 2: old → new |
|---|---:|---:|---:|---:|
| sprint | 2 | 17.05 → 17.15 | n/a → n/a | n/a → n/a |
| sprint | 4 | 16.30 → 17.00 | 5.50 → 6.20 | 2 → 2 |
| sprint | 8 | 16.95 → 17.55 | 3.40 → 4.10 | 7 → 4 |
| ring | 2 | 19.90 → 20.95 | n/a → n/a | n/a → n/a |
| ring | 4 | 18.55 → 19.35 | 5.60 → 5.25 | 7 → 9 |
| ring | 8 | 17.75 → 19.05 | 4.05 → 3.40 | 10 → 9 |

Fresh pileup events: 75 → 49. Rub events: 478 → 391. Committed Draft distance bands: one behind 1096; two behind 491; three behind 158. All 120 races finished, including prior problem seeds. The Ring podium tightened on average, while Sprint widened; winners slowed slightly. The two changes were tested together, so this does not isolate which causes each difference. Current bot scoring remains a simple greedy policy and does not fully value the long-term pull-out maneuver.

Run node draft-redesign-checks.mjs for ten targeted checks; results saved in checks.json.
