# Finish-gap tests — October 1, 2026

240 paired races; three locked-drafting fixtures pass. All cars continue until finishing or the 150-round cutoff.

| Rules | Cars | Full fields finished | Winner mean round | Mean first-to-last gap | 90th percentile gap | Largest gap | Fields within 2 rounds |
|---|---:|---:|---:|---:|---:|---:|---:|
| stop-base | 2 | 40/40 | 19.25 | 1.60 | 3 | 3 | 33/40 |
| stop-base | 4 | 40/40 | 18.07 | 6.13 | 8 | 11 | 2/40 |
| stop-base | 8 | 40/40 | 18.27 | 9.45 | 11 | 14 | 0/40 |
| locked-draft | 2 | 40/40 | 17.90 | 2.73 | 6 | 6 | 21/40 |
| locked-draft | 4 | 40/40 | 17.15 | 6.28 | 8 | 12 | 2/40 |
| locked-draft | 8 | 38/40 | 17.50 | 11.74 | 16 | 28 | 0/38 |

## Gaps between consecutive places

| Rules | Cars | Places | Mean round gap | 90th percentile | Largest |
|---|---:|---|---:|---:|---:|
| stop-base | 2 | 1 → 2 | 1.60 | 3 | 3 |
| stop-base | 4 | 1 → 2 | 2.52 | 4 | 5 |
| stop-base | 4 | 2 → 3 | 2.27 | 4 | 6 |
| stop-base | 4 | 3 → 4 | 1.32 | 2 | 5 |
| stop-base | 8 | 1 → 2 | 2.20 | 4 | 5 |
| stop-base | 8 | 2 → 3 | 1.68 | 3 | 4 |
| stop-base | 8 | 3 → 4 | 1.38 | 3 | 4 |
| stop-base | 8 | 4 → 5 | 0.97 | 2 | 2 |
| stop-base | 8 | 5 → 6 | 1.25 | 2 | 4 |
| stop-base | 8 | 6 → 7 | 1.07 | 2 | 3 |
| stop-base | 8 | 7 → 8 | 0.90 | 1 | 3 |
| locked-draft | 2 | 1 → 2 | 2.73 | 6 | 6 |
| locked-draft | 4 | 1 → 2 | 2.65 | 5 | 11 |
| locked-draft | 4 | 2 → 3 | 2.33 | 5 | 7 |
| locked-draft | 4 | 3 → 4 | 1.30 | 3 | 5 |
| locked-draft | 8 | 1 → 2 | 2.34 | 5 | 8 |
| locked-draft | 8 | 2 → 3 | 1.68 | 4 | 9 |
| locked-draft | 8 | 3 → 4 | 1.68 | 5 | 8 |
| locked-draft | 8 | 4 → 5 | 1.45 | 4 | 7 |
| locked-draft | 8 | 5 → 6 | 1.74 | 4 | 9 |
| locked-draft | 8 | 6 → 7 | 1.87 | 4 | 14 |
| locked-draft | 8 | 7 → 8 | 0.97 | 3 | 8 |

## Wrecks separated from clean finishers

| Rules | Cars | Clean cars: mean gap to winner | Wrecked cars observed | Wrecked cars finished last (ties count) | Wrecked cars: mean gap to winner |
|---|---:|---:|---:|---:|---:|
| stop-base | 2 | 0.80 | 0 | 0 | n/a |
| stop-base | 4 | 3.36 | 0 | 0 | n/a |
| stop-base | 8 | 5.13 | 31 | 15 | 7.65 |
| locked-draft | 2 | 1.36 | 0 | 0 | n/a |
| locked-draft | 4 | 3.44 | 25 | 11 | 3.64 |
| locked-draft | 8 | 3.11 | 233 | 56 | 7.31 |

## Drafting use

| Cars | Committed Draft actions | Shift rewards earned | Free shifts used |
|---|---:|---:|---:|
| 2 | 39 | 0 | 0 |
| 4 | 321 | 32 | 8 |
| 8 | 1277 | 183 | 62 |

Draft activations include cases where walls or crashes prevent the extra movement. Losing the target does not invalidate the action.

## Assumptions and limits

- 40 paired seeds each: 2/4/8 cars, Sprint two laps, same calibrated stagger and balanced bot policy. No permanent browser changes.
- Turn means one full movement-stack round. Finish timestamp includes round, reveal step and boost substep. Same-round gaps are zero rounds even if finishing in different reveals.
- Draft activation: one or two hexes directly behind a non-stopped, non-wrecked same-heading car at selection. The target car is locked. That is an explicit range assumption.
- Valid Draft grants one extra forward hex after normal movement, simultaneous with Boost, without rechecking the target. Walls/crashes still cancel movement normally. Free shift requires adjacency behind the original target after movement.
- Draft costs zero heat, once per round, replaces other actions that step. Free upshift replaces normal cleanup choice and cannot override forced downshift or recovery. Bots prefer cooling at heat 4+.
- Severe contact stops cars in impact hexes; head-on swaps block in original hexes. New entrants can damage pileup occupants again. Bouncing remains excluded from the base model.
- Existing next-round full-hull/zero-heat/gear-1 wreck repair remains. Wrecked cars are not artificially assigned last place; their actual finishes are measured.
- Cars leave the track immediately upon finishing; unfinished cars continue racing with reduced traffic. This measures actual continuation, not an ETA extrapolation with the original full field.
- 150-round cutoff; incomplete fields excluded from complete-field gap means and counts but DNFs/seeds logged. This can hide the worst gaps if many fields are incomplete.
- Wreck-last comparisons use exact finish timestamps for ties. Table place slots break ties by ID only for presentation. None of these results assumes future upgrades.

Raw files include each car's finish round/reveal/substep, wreck count, adjacent-place gaps, and DNF state. Compare base and drafting with the same seed. These are exploratory bot races; closeness is assessed directly rather than expecting equal comeback wins. Reproduce with node finish-gap-tests.mjs.

## Findings and unresolved cases

Adjacent-place averages with drafting are 2.73 rounds for two cars; 2.65, 2.33, 1.30 for four cars; and 2.34, 1.68, 1.68, 1.45, 1.74, 1.87, 0.97 for eight cars. These individual gaps accumulate: mean first-to-last spread is 6.28 rounds with four cars and 11.74 with eight. Drafting reduces average winner finish time but does not consistently compress the field under this bot policy.

Two eight-car drafting races remain unresolved: seeds 104806 and 104809. Each leaves four cars sharing one hex at the cutoff, after 13–15 wrecks per remaining car. This suggests a repeated pileup/recovery loop; it needs a recovery or separation rule, or a bot decision check, before attributing those outcomes to ordinary race balance. Details are saved in unresolved.json.

Wrecks substantially hurt eight-car results, but do not guarantee last because current rules repair cars next round. No automatic last-place assignment or new bounce rule was added.
