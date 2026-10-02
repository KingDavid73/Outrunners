# Base-speed comparison

240 races: four variants, two one-lap circuits, 2/4/8 cars, ten paired seeds per cohort. Same max-straight turn quotas (1/2/2/2/0), post-stack action/cleanup, gear-1 heat reset, two-point downshift cooling, and exerted double downshift.

| Variant | Track | Cars | Finished | Winner cycles | Podium gap | Within 2 | Gear 1 % | Mean heat | Wrecked cars | Walls |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| old-1to5-start3 | sprint | 2 | 10/10 | 5.00 | n/a | n/a | 0.00 | 1.12 | 0 | 0 |
| old-1to5-start3 | sprint | 4 | 10/10 | 5.00 | 0.70 | 9/10 | 0.90 | 1.22 | 2 | 20 |
| old-1to5-start3 | sprint | 8 | 10/10 | 4.90 | 1.10 | 9/10 | 24.43 | 0.77 | 33 | 49 |
| old-1to5-start3 | ring | 2 | 10/10 | 9.30 | n/a | n/a | 0.00 | 1.96 | 0 | 3 |
| old-1to5-start3 | ring | 4 | 10/10 | 9.50 | 2.60 | 4/10 | 6.79 | 1.77 | 11 | 22 |
| old-1to5-start3 | ring | 8 | 10/10 | 9.40 | 2.80 | 3/10 | 41.45 | 0.94 | 57 | 43 |
| new-3to7-start1 | sprint | 2 | 10/10 | 6.00 | n/a | n/a | 100.00 | 0.00 | 0 | 0 |
| new-3to7-start1 | sprint | 4 | 10/10 | 5.00 | 1.00 | 10/10 | 86.96 | 0.17 | 0 | 0 |
| new-3to7-start1 | sprint | 8 | 10/10 | 4.70 | 1.00 | 10/10 | 84.14 | 0.24 | 1 | 2 |
| new-3to7-start1 | ring | 2 | 10/10 | 9.20 | n/a | n/a | 84.32 | 0.30 | 0 | 0 |
| new-3to7-start1 | ring | 4 | 10/10 | 9.30 | 1.00 | 10/10 | 84.96 | 0.24 | 1 | 2 |
| new-3to7-start1 | ring | 8 | 10/10 | 8.10 | 2.00 | 6/10 | 78.84 | 0.44 | 47 | 3 |
| new-3to7-start3 | sprint | 2 | 10/10 | 5.50 | n/a | n/a | 0.00 | 2.22 | 0 | 30 |
| new-3to7-start3 | sprint | 4 | 10/10 | 5.80 | 2.20 | 8/10 | 6.94 | 1.89 | 20 | 70 |
| new-3to7-start3 | sprint | 8 | 10/10 | 4.30 | 0.80 | 10/10 | 17.01 | 1.30 | 40 | 88 |
| new-3to7-start3 | ring | 2 | 10/10 | 6.00 | n/a | n/a | 0.00 | 2.17 | 0 | 14 |
| new-3to7-start3 | ring | 4 | 10/10 | 6.00 | 2.30 | 6/10 | 6.71 | 1.92 | 10 | 72 |
| new-3to7-start3 | ring | 8 | 10/10 | 6.60 | 0.50 | 10/10 | 17.00 | 1.58 | 42 | 83 |
| new-first-gear-only | sprint | 2 | 10/10 | 6.00 | n/a | n/a | 100.00 | 0.00 | 0 | 0 |
| new-first-gear-only | sprint | 4 | 10/10 | 6.00 | 0.00 | 10/10 | 100.00 | 0.00 | 0 | 0 |
| new-first-gear-only | sprint | 8 | 10/10 | 5.60 | 0.40 | 10/10 | 100.00 | 0.00 | 0 | 0 |
| new-first-gear-only | ring | 2 | 10/10 | 10.00 | n/a | n/a | 100.00 | 0.00 | 0 | 0 |
| new-first-gear-only | ring | 4 | 10/10 | 10.00 | 0.00 | 10/10 | 100.00 | 0.00 | 0 | 0 |
| new-first-gear-only | ring | 8 | 10/10 | 10.00 | 0.00 | 10/10 | 100.00 | 0.00 | 0 | 0 |

## Definitions and limits

- old-1to5-start3 reproduces the prior final-suite baseline. new-3to7-start1 is the revised standard: base speed 3 plus gear minus 1. Both begin with three-space stacks. new-3to7-start3 isolates movement-formula change at the old starting gear (five initial spaces).
- new-first-gear-only keeps the revised cars at gear 1 voluntarily; it retains the same actions and all low-gear rules. It diagnoses heat-free minimum-speed racing; it is not an optimal policy search.
- All intermediate movement steps still resolve contact and walls; extra straights do not skip hexes or grant more steering. Path quotas and lengths are asserted on every non-skipped plan.
- All cars race to finish or a 70-cycle cutoff; finish ties remain recorded ties. Two-player races have no third-place podium. Place gaps for every position, heat, gears, wrecks and action counts are in results.json.
- Same greedy bots and paired initial seeds across variants; different stack lengths consume random tie-break values differently. These are exploratory comparisons, not significance estimates.
- Known connected-contact grouping differs from intended hex-local pileups. No new tracks, parts, game randomization, or playable browser changes. Gear-1 safety/reset rules unchanged.
- First-gear-only testing is a separate field, not a mixed-policy race; it cannot prove first gear dominates against accelerating opponents.

Reproduce: node base-speed-suite.mjs. The runner adapts the checked final-base-suite harness in memory without changing historical reports.

## Findings

- Revised standard (start gear 1, three initial spaces): four/eight-car Sprint winners 5.0/4.7 cycles versus 5.0/4.9 previously; Ring 9.3/8.1 versus 9.5/9.4. Podium gaps are 1.0/1.0 on Sprint and 1.0/2.0 on Ring, versus 0.7/1.1 and 2.6/2.8. All revised Sprint podiums finish within two cycles; Ring does so in 10/10 four-car fields and 6/10 eight-car fields.
- Keeping the earlier gear-3 start with the new formula gives five initial spaces. Ring winners fall to 6.0/6.6 cycles for four/eight cars; Sprint is 5.8/4.3. The four-car Sprint slows because walls/wrecks offset extra distance. Seven-space straight-only commitments are difficult on these small circuits.
- Revised standard spends 79–87% of cycle-start samples at gear 1 in four/eight-car fields. Heat averages 0.17–0.44. This is partly the sharing/upshift restriction and policy interaction, not proof of optimal human strategy.
- Staying in first gear throughout is competitive but slower: Sprint 6.0/5.6 cycles, Ring 10.0/10.0 (four/eight cars). No walls or wrecks occur in those all-low-gear fields, as expected under harmless low-gear contact. Mixed-policy races would be needed to establish whether this strategy dominates.
- Revised standard wrecked-car counts: Sprint 0/1 of 40/80 entrants, Ring 1/47. Eight-car Ring still has substantial crash disruption. Old baseline: Sprint 2/33, Ring 11/57. The formula does not remove crowded-race crashes.
- No new unresolved or cutoff cases were observed. Historical connected-contact grouping, simple shift policy, ties, and oval-only geometry remain limits. Keep the movement formula for further testing; these results do not justify changing heat/collision rules or establish technical-track balance.
