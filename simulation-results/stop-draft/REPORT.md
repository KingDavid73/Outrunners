# Stop-and-draft tests — October 1, 2026

480 races in 12 paired batches of 40; all seven collision/draft fixtures pass. These are simulation-only changes.

| Rules | Cars | Finished | Mean rounds | Mean heat | Hull damage/race | Early trailer wins | Draft successes / attempts | Wins by start |
|---|---:|---:|---:|---:|---:|---:|---|---|
| bounce-control | 2 | 40/40 | 19.32 | 4.68 | 1.75 | 25 | 0 / 0 | 25, 16 |
| bounce-control | 4 | 40/40 | 17.32 | 4.58 | 2.38 | 0 | 0 / 0 | 20, 10, 4, 6 |
| bounce-control | 8 | 40/40 | 17.77 | 4.68 | 24.18 | 1 | 0 / 0 | 7, 7, 0, 19, 2, 4, 2, 1 |
| stop-only | 2 | 40/40 | 19.32 | 4.68 | 1.75 | 25 | 0 / 0 | 25, 16 |
| stop-only | 4 | 40/40 | 17.32 | 4.58 | 2.40 | 0 | 0 / 0 | 20, 10, 4, 6 |
| stop-only | 8 | 40/40 | 17.77 | 4.73 | 23.02 | 0 | 0 / 0 | 7, 6, 0, 20, 3, 3, 2, 1 |
| stop-draft | 2 | 40/40 | 18.88 | 4.61 | 1.60 | 25 | 11 / 11 | 25, 16 |
| stop-draft | 4 | 40/40 | 17.07 | 4.48 | 3.35 | 0 | 19 / 38 | 20, 12, 2, 6 |
| stop-draft | 8 | 40/40 | 18.25 | 4.77 | 22.77 | 1 | 55 / 134 | 4, 8, 2, 14, 5, 6, 0, 3 |
| stop-draft-free-shift | 2 | 40/40 | 18.88 | 4.61 | 1.60 | 25 | 11 / 11 | 25, 16 |
| stop-draft-free-shift | 4 | 40/40 | 16.85 | 4.46 | 3.25 | 0 | 19 / 38 | 18, 14, 3, 5 |
| stop-draft-free-shift | 8 | 40/40 | 18.30 | 4.76 | 22.82 | 1 | 53 / 134 | 4, 8, 2, 14, 5, 6, 0, 3 |

## Assumptions and unresolved details

- 40 identical seeds per ruleset and count; balanced bots, calibrated stagger, Sprint, two laps. Browser remains unchanged.
- Draft is a separate secret action, zero heat, once per round; replaces other actions that step. Failed attempts consume the use. Ordinary Boost stays +1 extra hex costing 2 heat.
- Draft eligibility checks after normal movement; granted drafts and ordinary boosts move simultaneously in the extra substep. Only moves exactly one hex to end directly behind a non-stopped, non-wrecked same-heading car; destination must be empty.
- A successful draft earns at most one optional heat-free upshift at cleanup. It replaces the normal shift choice; recovery/forced downshift override it. Unused reward expires.
- Bots take the reward at heat below 4, otherwise retain their cooling preference. They see only revealed opponent movement, not secret opponent actions.
- A secretly boosting leader blocks draft movement; its secret action can invalidate the attempt. Simultaneous drafting chains grant the front car first, preventing a follower from receiving a bonus that would no longer put it immediately behind. This is provisional.
- Severe cars cancel all remaining round movement and keep impact heading; no free recovery reorientation. Opposing swaps block in starting hexes.
- Pileup means a connected group of three or more contacts. A new entrant can damage already stopped occupants again; merely staying together does not repeat damage.
- Checkpoint crossing precedes crash damage, as in the existing engine; finish-on-crash precedence still needs a decision.
- Ranks use full remaining oriented shortest command distance, ignoring heat/traffic. Equal initial distance is not equal bot skill or equal turn costs.

Logs retain collision/pileup, drafting success/fizzle, blocked drafting chains, and cutoff examples. Event totals and seeds are in each batch file. Shared winners all count; early trailer is identified when the first car reaches checkpoint 1 after starting. Drafting is available to any car meeting geometry, not just last place.

The stop rules remove bounce-induced secondary impacts entirely. A stopped crash remains an obstacle and can accumulate additional damage when another car arrives. Instant full-hull wreck recovery remains, so this may become a repair/reset loop rather than elimination.

Free-shift versus plain drafting must be compared in the paired rows, not inferred from different player counts. Forty seeds are exploratory; bot policies do not prove human balance. Reproduce with node stop-draft-tests.mjs.

## Findings from this batch

All 480 races finished before the 150-round cutoff. Stopping eliminated bounce-overlap events while preserving shared impact spaces. Four-car mean rounds: stop only 17.32, draft 17.07, draft plus free shift 16.85. These small differences do not establish balance.

- 2 cars: 11 successful drafts from 11 attempts; 0 free shifts used. Early trailer won 25/40 races.
- 4 cars: 19 successful drafts from 38 attempts; 10 free shifts used. Early trailer won 0/40 races.
- 8 cars: 53 successful drafts from 134 attempts; 17 free shifts used. Early trailer won 1/40 races.

Free-shift rewards were often unused because the bot preferred cooling, was already at its gear limit, or had recovery/forced-shift precedence. This is a policy-specific result, not a proof that human players would reject them. Crowded drafting frequently fizzled because secret boosts or other actions changed geometry.

Suggested next trial: keep stop-in-place severe crashes, and physically test Draft's timing before increasing its reward. Decide whether failed Draft attempts consume the once-per-round use; whether stopped pileup occupants take damage on every new arrival; how simultaneous Draft chains resolve; and whether finishing during a wreck counts. No additional catch-up bonus was inferred or added.
