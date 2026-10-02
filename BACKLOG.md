# Gameplay decisions and backlog

## Deferred decisions

- Finish ties: decide shared places versus a tie-break, including podium slots and race-ending conditions. No decision yet.
- Finish-line wrecks and heats: crossing the finish counts even if the car wrecks during that movement. Explore whether damage/wrecks affect the next heat; heat structure and carryover remain undecided.

## Current proposals — not implemented

- Sharing a hex at round cleanup prevents an upshift, including a free Draft upshift. Clarify whether “accelerate” also prohibits Boost and Draft extra movement while sharing. No new recovery marker or relocation phase.
- Collision locality: define pileup as three or more cars meeting in one hex. Handle cars exchanging hexes as a separate crossing-path collision; do not merge encounters in separate hexes into one pileup. Existing simulator uses connected encounter groups and needs revision before testing this proposal.
- Draft redesign: explore same-heading targets up to three hexes directly ahead. Candidate bonuses measured at action selection: three behind grants up to two extra forward hexes; two behind grants up to one extra forward hex and a conditional free cleanup upshift; one behind grants an optional forward-diagonal extra hex with unchanged heading to pull out. These are proposals, not settled rules. Decide costs, frequency, target/exit locking, intervening cars, collision handling and post-movement reward conditions before testing.

### Simulation update

Shared-hex cleanup upshift blocking (including free Draft shifts), with Boost still allowed, and the distance-based Draft proposal above are now implemented in a simulation-only candidate. Ten targeted checks and a 120-race comparison are recorded in simulation-results/draft-redesign/REPORT.md. Browser rules remain unchanged. This comparison retains connected-contact grouping; hex-local pileups are still a separate follow-up. Draft eligibility validation is fixed in this candidate.

## Audit follow-ups

- Recommended base rulebook now lives in RULEBOOK.md. It uses one stack/action/shift per cycle, max-straight steering pool, gear-1 heat reset, two-point downshift cooling and optional exerted double downshift. Final comparison: simulation-results/final-base/REPORT.md. Browser remains on the historical loop; reconcile it separately.
- Rulebook collision section uses intended hex-local pileups; historical candidate still groups connected incidents across hexes. Test mixed crossings/new overlaps before merging the engine with the recommended book. Tie-break, championship carryover, exact starting-slot fairness and whole-stack Brake remain deferred.

- Steering-pool experiment: 576 races compare unrestricted/one-turn/two-turn/tapered pools, including max-speed straight-only. All finished; report in simulation-results/steering-pool/REPORT.md. Gear 5 represents max speed without a separate tracker. In straight-only candidates, action Swerve and lateral Draft are blocked until downshifting. No browser adoption yet.
- Max-speed slowdown timing: current test shifts only after three movement/action pairs; Brake skips movement but does not lower gear. Decide whether a player can voluntarily downshift sooner before a corner before building the next physical-loop prototype.

- Movement-loop experiment: 1,440 races across five loops and six heat/corner settings are recorded in simulation-results/loop-speed/REPORT.md. Next prototype candidate: one steering card, move gear hexes straight after that steering choice, then secret action; three pairs before cleanup. No playable loop change yet.
- Thermal experiments: gear-1 heat reset and two-point voluntary downshift cooling tested independently and together. Repeated directional turns after the first can drop gear; compare affecting next commitments versus truncating the current stack. These remain simulation options, not adopted browser rules.
- Post-movement action semantics: tested Boost/Draft as immediate movement, Swerve as rotation for next movement, Brake as skipping next movement. Decide whether preserving pre-collision reaction timing is more important. Count post-movement Swerve toward corner slowdown or explicitly exempt it before adopting that loop.

- Starting-slot fairness: 700-race small-variable suite still shows physical slot advantage after rotating car IDs. Equal shortest driving distance does not establish equal traffic/handling opportunity. Keep reverse-finishing-order choice for future heats in consideration; do not force equal race outcomes.
- Balance suite decision: use one-lap Sprint for quick playtests; browser default updated, 1–3 laps remain selectable. Keep baseline Draft rewards and stagger geometry in the simulation candidate; reward timing/range tweaks and extra rear-row spacing had no consistent improvement. See simulation-results/balance-suite/REPORT.md.

- Reject ineligible Draft at selection in the engine, then lock its target; current bots filter eligibility but direct submission bypasses it.
- Write explicit rules for wall recovery versus severe-contact heading retention, wreck repair timing, and extra actions after an individual movement stack runs out.
- Specify remaining-car ordering and unanimous consent when ending a race after the podium.

See simulation-results/rules-audit/REPORT.md for observations. Proposed rules here have not changed the browser or historical simulation results.

- Base-speed revision: standard base speed 3; stack length = base speed + gear - 1 (3 to 7 spaces), standard start gear 1. Update browser and simulation candidate before retesting; historical results use the old distance formula. Review gear-1 heat reset/contact and wreck recovery with the faster minimum movement.

- Base-speed follow-up: 240 races completed with no invalid states; see simulation-results/base-speed/REPORT.md. Revised standard first-gear starts tighten podiums, but low-gear sharing/shift policy keeps bots at gear 1 often. Gear-3 rolling starts reduce Ring race length substantially and increase wall hits. Mixed-policy and technical-track tests remain useful; no browser changes.

- Starter layer tested: 444 races and 21 directed checks; all finished without invalid states. See simulation-results/starter-set/REPORT.md. Compare Burst versus Coolant tuning, Yellow thermal identity, and top-gear exposure on varied tracks before adjusting points. Card effects are simulation-only. Action-movement stop/wreck cancels pending stationary effects; valid Pulse hits batch simultaneously.

- Foundry Road/endurance suite: 335/336 full fields completed, 35 directed checks, zero invalid states. Road/lap/checkpoint/pit candidates in ROAD_AND_ENDURANCE.md; findings in simulation-results/road-course/FINDINGS.md. Multi-lap podium gaps exceed target. Isolate durable build / retained-heading advantage, compare service payoff and pit policy, and test contact-aware driving before changing card prices. One repeated-head-on bot loop is logged; visible head-on avoidance finishes that replay without a rule change. Browser unchanged.

- Six-track trial: figure eight, unordered-checkpoint city, and point-to-point rally implemented in simulation. One modest adjusted profile tested against original values in 256 races; all finished, zero invalid states. Road three-lap podium gap improves 7.75 to 6.83, but Sprint and eight-car figure-eight gaps worsen. Durable build still dominates long figure-eight fields. See BALANCE_AND_TRACKS.md. Keep collision locality, starting-slot fairness and ties open; reconcile course formats and current rules with the playable browser before presenting it as the current game.

## Reactive timing subset — October 1, 2026

- Keep reveal-card → simultaneous secret responses → movement; shift only at stack end. Brake consumes one card and Swerve replaces its direction.
- Investigate the logged solo first-gear Road braking stall; no new recovery rule is implied.
- Human-test repeated Vent and discounted Swerve opportunities, decision count per stack, and whether high-speed steering commitment remains meaningful.
- Latest comparison: simulation-results/reactive-timing/REPORT.md. Historical post-stack reports are not current timing balance evidence.
