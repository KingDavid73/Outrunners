# Finish-gap tests — October 1, 2026

240 paired races; three locked-drafting fixtures pass. All cars continue until finishing or the 150-round cutoff.

| Rules | Cars | Full fields finished | Winner mean round | Mean first-to-last gap | 90th percentile gap | Largest gap | Fields within 2 rounds |
|---|---:|---:|---:|---:|---:|---:|---:|
| stop-base | 2 | 40/40 | 19.25 | 1.60 | 3 | 3 | 33/40 |
| stop-base | 4 | 40/40 | 18.10 | 6.13 | 8 | 11 | 2/40 |
| stop-base | 8 | 40/40 | 18.32 | 9.18 | 11 | 13 | 0/40 |
| locked-draft | 2 | 40/40 | 17.90 | 2.73 | 6 | 6 | 21/40 |
| locked-draft | 4 | 39/40 | 16.95 | 6.23 | 8 | 9 | 0/39 |
| locked-draft | 8 | 39/40 | 17.59 | 10.33 | 15 | 17 | 0/39 |

## Gaps between consecutive places

| Rules | Cars | Places | Mean round gap | 90th percentile | Largest |
|---|---:|---|---:|---:|---:|
| stop-base | 2 | 1 → 2 | 1.60 | 3 | 3 |
| stop-base | 4 | 1 → 2 | 2.52 | 4 | 5 |
| stop-base | 4 | 2 → 3 | 2.25 | 4 | 6 |
| stop-base | 4 | 3 → 4 | 1.35 | 2 | 5 |
| stop-base | 8 | 1 → 2 | 2.15 | 4 | 5 |
| stop-base | 8 | 2 → 3 | 1.65 | 3 | 4 |
| stop-base | 8 | 3 → 4 | 1.35 | 3 | 4 |
| stop-base | 8 | 4 → 5 | 0.97 | 2 | 2 |
| stop-base | 8 | 5 → 6 | 1.27 | 3 | 4 |
| stop-base | 8 | 6 → 7 | 0.90 | 2 | 3 |
| stop-base | 8 | 7 → 8 | 0.88 | 1 | 3 |
| locked-draft | 2 | 1 → 2 | 2.73 | 6 | 6 |
| locked-draft | 4 | 1 → 2 | 2.62 | 5 | 7 |
| locked-draft | 4 | 2 → 3 | 2.31 | 5 | 7 |
| locked-draft | 4 | 3 → 4 | 1.31 | 4 | 5 |
| locked-draft | 8 | 1 → 2 | 2.18 | 5 | 6 |
| locked-draft | 8 | 2 → 3 | 1.74 | 6 | 9 |
| locked-draft | 8 | 3 → 4 | 1.44 | 5 | 8 |
| locked-draft | 8 | 4 → 5 | 1.56 | 5 | 9 |
| locked-draft | 8 | 5 → 6 | 1.33 | 4 | 5 |
| locked-draft | 8 | 6 → 7 | 1.08 | 3 | 5 |
| locked-draft | 8 | 7 → 8 | 1.00 | 3 | 4 |

## Wrecks separated from clean finishers

| Rules | Cars | Clean cars: mean gap to winner | Wrecked cars observed | Wrecked cars finished last (ties count) | Wrecked cars: mean gap to winner |
|---|---:|---:|---:|---:|---:|
| stop-base | 2 | 0.80 | 0 | 0 | n/a |
| stop-base | 4 | 3.36 | 0 | 0 | n/a |
| stop-base | 8 | 5.10 | 17 | 7 | 8.24 |
| locked-draft | 2 | 1.36 | 0 | 0 | n/a |
| locked-draft | 4 | 3.45 | 3 | 2 | 3.00 |
| locked-draft | 8 | 4.55 | 139 | 35 | 7.33 |

## Drafting use

| Cars | Committed Draft actions | Shift rewards earned | Free shifts used |
|---|---:|---:|---:|
| 2 | 39 | 0 | 0 |
| 4 | 315 | 32 | 8 |
| 8 | 1190 | 154 | 54 |

Draft activations include cases where walls or crashes prevent the extra movement. Losing the target does not invalidate the action.

## Assumptions and limits

- 40 paired seeds each: 2/4/8 cars, Sprint two laps, same calibrated stagger and balanced bot policy. Gear-1 harmless contact: true. No permanent browser changes.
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

## Gear-1 validation and comparison

Five collision fixtures pass: ordinary contact, head-on crossing, three-car pileup, mixed-speed pileup, and extra Boost movement after harmless contact. No damage, rotation, or collision cancellation applies to all-gear-1 groups. Mixed-speed groups retain standard rules.

| Cars | Previous podium gap | New podium gap | New podium within 2 rounds | Winner round | Complete fields |
|---|---:|---:|---:|---:|---:|
| 4 | 4.97 | 4.92 | 3/39 | 16.95 | 39/40 |
| 8 | 4.03 | 3.92 | 13/39 | 17.59 | 39/40 |

The new rule alone does not eliminate repeated pileup/recovery loops: seed 104416 (four cars) and seed 104809 (eight cars) remain unfinished after 150 rounds. Each has four cars sharing a hex and 12–14 wrecks per car. Seed 104806, previously stuck, now finishes. Current bots can follow similar routes and later upshift; the exemption only applies while every involved car stays in gear 1. These results do not establish that human players would stay trapped. No recovery relocation or priority tracker was added.

Podium statistics exclude incomplete fields; one four-player field never produced a winner. Reproduce with `node finish-gap-tests.mjs --gear-one` followed by `node gear-one-checks.mjs`. The browser rules remain unchanged.
