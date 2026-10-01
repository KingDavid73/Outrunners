# Small-variable balance suite

20 paired seeds per cohort, 2/4/8 players, Sprint two laps and Ring one lap unless varied. Every arm changes only its named variable. Seven arms, 700 races total. Coordinated exits, simultaneous actions, current Draft and gear-1 contact rules retained. No new game randomness. Seeded bot tie-breaking is unchanged.

| Variant | Circuit | Cars | Completed | Winner rounds | Podium gap | Podium within 2 | Clean-car gap to winner | Cars that wrecked |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| baseline | sprint | 2 | 20/20 | 17.15 | n/a | n/a | 2.45 | 0 |
| baseline | sprint | 4 | 20/20 | 17.00 | 6.20 | 2 | 4.46 | 0 |
| baseline | sprint | 8 | 20/20 | 17.55 | 4.10 | 4 | 6.76 | 12 |
| baseline | ring | 2 | 20/20 | 20.95 | n/a | n/a | 2.40 | 0 |
| baseline | ring | 4 | 20/20 | 19.35 | 5.25 | 9 | 3.74 | 0 |
| baseline | ring | 8 | 20/20 | 19.05 | 3.40 | 9 | 5.92 | 27 |
| sprint-one-lap | sprint | 2 | 20/20 | 6.15 | n/a | n/a | 1.70 | 0 |
| sprint-one-lap | sprint | 4 | 20/20 | 6.30 | 4.35 | 4 | 3.17 | 0 |
| sprint-one-lap | sprint | 8 | 20/20 | 6.20 | 2.65 | 9 | 4.81 | 10 |
| original-grid | sprint | 2 | 20/20 | 17.45 | n/a | n/a | 2.02 | 0 |
| original-grid | sprint | 4 | 20/20 | 15.50 | 6.35 | 0 | 4.42 | 0 |
| original-grid | sprint | 8 | 20/20 | 16.10 | 5.50 | 2 | 7.91 | 6 |
| original-grid | ring | 2 | 20/20 | 21.35 | n/a | n/a | 1.27 | 0 |
| original-grid | ring | 4 | 20/20 | 20.15 | 4.50 | 9 | 3.23 | 0 |
| original-grid | ring | 8 | 20/20 | 19.45 | 3.05 | 13 | 5.86 | 2 |
| rear-row-gap-two | sprint | 8 | 20/20 | 17.55 | 4.80 | 2 | 6.61 | 10 |
| rear-row-gap-two | ring | 8 | 20/20 | 17.00 | 4.65 | 8 | 7.34 | 11 |
| reward-range-three | sprint | 2 | 20/20 | 17.15 | n/a | n/a | 2.45 | 0 |
| reward-range-three | sprint | 4 | 20/20 | 17.00 | 6.20 | 2 | 4.46 | 0 |
| reward-range-three | sprint | 8 | 20/20 | 17.45 | 4.35 | 4 | 6.91 | 12 |
| reward-range-three | ring | 2 | 20/20 | 20.95 | n/a | n/a | 2.40 | 0 |
| reward-range-three | ring | 4 | 20/20 | 19.35 | 5.25 | 9 | 3.74 | 0 |
| reward-range-three | ring | 8 | 20/20 | 19.15 | 3.35 | 9 | 5.83 | 27 |
| reward-locked | sprint | 2 | 20/20 | 17.15 | n/a | n/a | 2.45 | 0 |
| reward-locked | sprint | 4 | 20/20 | 17.00 | 6.20 | 2 | 4.46 | 0 |
| reward-locked | sprint | 8 | 20/20 | 17.60 | 4.00 | 4 | 6.64 | 12 |
| reward-locked | ring | 2 | 20/20 | 20.95 | n/a | n/a | 2.40 | 0 |
| reward-locked | ring | 4 | 20/20 | 19.35 | 5.25 | 9 | 3.74 | 0 |
| reward-locked | ring | 8 | 20/20 | 19.05 | 3.25 | 10 | 5.83 | 27 |
| rotate-seat-ids | sprint | 2 | 20/20 | 16.85 | n/a | n/a | 2.27 | 0 |
| rotate-seat-ids | sprint | 4 | 20/20 | 17.05 | 6.30 | 3 | 4.53 | 0 |
| rotate-seat-ids | sprint | 8 | 20/20 | 17.60 | 3.70 | 6 | 6.37 | 21 |
| rotate-seat-ids | ring | 2 | 20/20 | 20.85 | n/a | n/a | 2.50 | 0 |
| rotate-seat-ids | ring | 4 | 20/20 | 18.60 | 5.80 | 5 | 3.85 | 0 |
| rotate-seat-ids | ring | 8 | 20/20 | 17.50 | 4.35 | 10 | 6.34 | 32 |

## Starting-slot audit

Fractional win credit splits exact finish ties. Slots 1–4 are the first row, 5–8 the rear row; lane 1 is outermost of the tested four. Seat-ID rotation is deterministic and changes only which car ID occupies each start. Slot credit follows physical position, not car ID.

- baseline, sprint, 2 cars: slot win credits [17.0, 3.0].
- baseline, sprint, 4 cars: slot win credits [9.0, 6.0, 5.0, 0.0].
- baseline, sprint, 8 cars: slot win credits [2.5, 0.5, 1.0, 6.0, 1.0, 2.0, 6.0, 1.0].
- baseline, ring, 2 cars: slot win credits [18.0, 2.0].
- baseline, ring, 4 cars: slot win credits [3.5, 1.0, 3.0, 12.5].
- baseline, ring, 8 cars: slot win credits [2.5, 6.0, 1.0, 2.5, 3.0, 1.5, 1.0, 2.5].
- original-grid, sprint, 2 cars: slot win credits [15.0, 5.0].
- original-grid, sprint, 4 cars: slot win credits [4.0, 5.0, 3.0, 8.0].
- original-grid, sprint, 8 cars: slot win credits [0.0, 0.0, 1.0, 16.0, 1.0, 0.0, 2.0, 0.0].
- original-grid, ring, 2 cars: slot win credits [14.0, 6.0].
- original-grid, ring, 4 cars: slot win credits [6.5, 6.5, 1.5, 5.5].
- original-grid, ring, 8 cars: slot win credits [2.3, 1.0, 3.3, 4.8, 3.2, 2.0, 2.0, 1.3].
- rear-row-gap-two, sprint, 8 cars: slot win credits [2.0, 2.0, 1.0, 7.0, 1.5, 4.5, 2.0, 0.0].
- rear-row-gap-two, ring, 8 cars: slot win credits [1.0, 0.0, 0.0, 7.5, 1.0, 0.5, 3.5, 6.5].
- rotate-seat-ids, sprint, 2 cars: slot win credits [15.0, 5.0].
- rotate-seat-ids, sprint, 4 cars: slot win credits [11.0, 6.0, 3.0, 0.0].
- rotate-seat-ids, sprint, 8 cars: slot win credits [2.5, 2.5, 0.0, 2.5, 4.0, 1.0, 6.5, 1.0].
- rotate-seat-ids, ring, 2 cars: slot win credits [18.0, 2.0].
- rotate-seat-ids, ring, 4 cars: slot win credits [6.0, 1.0, 2.0, 11.0].
- rotate-seat-ids, ring, 8 cars: slot win credits [3.5, 5.5, 0.5, 3.5, 2.0, 2.0, 3.0, 0.0].

## Variant definitions and limits

- sprint-one-lap: only lap count changes, same stagger positions.
- original-grid: uncalibrated original prototype starts instead of the shortest-distance stagger.
- rear-row-gap-two: rear row moves one additional hex backward; applied only to eight-car cohorts.
- reward-range-three: Draft free shift also available from an initial three-hex gap, still conditional on being directly behind the original target afterward.
- reward-locked: initial two-hex Draft earns a shift without the post-movement adjacency check, provided the drafting car is not stalled or wrecked. Cleanup sharing prohibition and forced downshift/recovery still apply.
- rotate-seat-ids: deterministic rotation of IDs through identical baseline physical slots. Diagnostic, not a new racing rule.
- Clean-car gap includes winners and excludes cars that ever wrecked. Podium gap includes wrecks and is measured first-to-third, not consecutive places. Full-field continuation is measured, with a 100-round cutoff. Ties remain unresolved.
- Free shift valuation uses the same simple bot scoring and cleanup policy throughout. It may underuse rewards and does not model expert setup for later overtakes. No significance claim from 20 seeds.
- Connected-contact pileup definition remains unchanged across all arms. Hex-local collision definition is a separate open follow-up. No browser engine changes.

Reproduce with node balance-suite.mjs. Raw timestamps, seat assignments and per-car wreck counts are saved in races.json.

## Decisions after reviewing the suite

- One-lap Sprint is the recommended quick-test preset: winner means 6.15–6.30 rounds versus 17.00–17.55 for two laps. First-to-third gaps decrease from 6.20 to 4.35 rounds with four cars and 4.10 to 2.65 with eight. This improves pacing without adding rules, but does not guarantee a two-round podium.
- Browser setup now defaults to one-lap Sprint; the lap selector still supports 1–3. The advanced simulation collision/Draft candidate has not been merged into the browser engine, so the simulated finish times are not predictions for the existing browser's full rules.
- Retain baseline conditional Draft shift reward. Granting it from three behind or locking it at selection offers little consistent improvement with this policy.
- Retain the baseline one-hex rear-row spacing. Additional spacing worsens podium gaps on both circuits.
- Starting slots remain a fairness concern: with deterministic ID rotation, Sprint four-car slot credits are [11, 6, 3, 0], and Ring four-car credits are [6, 1, 2, 11]. Original Sprint eight-car starts give one slot 16 of 20 wins. Do not revert all starts based only on an occasional better aggregate podium gap.
- All 700 fields finish before the cutoff, with no observed invalid movement-frame state. Keep this as a prototype base; finish ties, heat carryover and hex-local pileup semantics stay in the backlog. None of the tested changes establishes an expert-player balance guarantee.
