# Outrunners — core playtest rules v0.4

**Archived browser 0.4.** For the current prototype and physical play use the [tabletop rules](TABLETOP_RULES.md) and [player reference](PLAYER_REFERENCE.html).

**Browser reference v0.4.** The core game uses simultaneous hidden choices and deterministic movement. Learn it with identical cars; then add the four-player builds in [STARTER_RULEBOOK.md](STARTER_RULEBOOK.md). Begin with [QUICK_START.md](QUICK_START.md) for a short teaching game.

This chapter describes the browser edition. The playable browser uses this reactive timing, base speed and starter presets. The simulation candidate and its remaining differences are described in the appendix. Card text overrides only the rule it explicitly changes; a manufacturer, species or story detail grants no automatic ability.

## 1. Goal and components

Complete the track's objective. A circuit requires its ordered checkpoints followed by the finish on each lap. City requires every checkpoint in any order, then the finish. Rally requires ordered checkpoints followed by one point-to-point finish. The first three finishers form the podium; with fewer racers, everyone has a finishing place.

For each of 1–8 racers, use a colored car token with a facing arrow; gear, heat and hull indicators; seven Forward cards; two Left and two Right cards; and action cards for Pass, Boost, Draft, Swerve Left, Swerve Right and Brake. One racer can run a time trial. Shift choices can be indicated on the vehicle dashboard, including an exerted double-downshift choice. Movement cards are reusable freely chosen commands, not a random hand. Starter builds have extra command cards and equipment markers.

Use Sprint Ring for the first playtest: one lap, no optional modules. Circuit events may use 1–5 laps. City and Rally use one route, with no lap count to choose. Road hexes are legal; off-road hexes are barriers. The [track gallery](simulation-results/balance-tracks/TRACKS.html) contains all six layouts.

## 2. Setup

Start every car at **gear 1, base speed 3, heat 0, hull 6**, facing the starting direction. First gear now gives three movement cards. The earlier prototype used gear 3 to get three spaces; under this revised formula a gear-3 rolling start would give five spaces. Assign each a different printed starting slot. Use the staggered grid; equal driving distance does not guarantee equal traffic opportunity.

For a first race, agree on starting slots. In later heats, use reverse finishing order to choose slots, as a proposed series convention. Championship structure and tied selection order remain open.

On Sprint, cars start before the line. Their first clockwise crossing starts lap one; it does not finish a lap. Mark each car's next checkpoint. On a track whose stagger places a car beyond the line, that car starts with checkpoint 1 next. Follow the board's start labels rather than giving it an extra lap.

On the figure eight, City and Rally layouts, cars start with their checkpoint objective active. No preliminary start crossing is required. City starts with three unchecked checkpoint boxes. Starting inside the finish zone does not count as finishing: earn the required checkpoints, leave and reenter the finish zone.

## 3. One cycle

A **cycle** is one movement stack, its response windows, and cleanup. It represents approximately 5–10 seconds of racing fiction; it is not a tabletop time limit.

1. **Plan secretly.** Choose exactly **base speed + gear - 1** movement cards, within the turn allowance below. Stack them in execution order. Everyone commits before anyone reveals.
2. **Reveal the next card.** Everyone turns over only their next movement card. Leave cars in place; future cards remain hidden.
3. **Respond secretly, then move.** Everyone chooses one action or Pass, including its target or side when required, using the same board and revealed cards. Reveal responses together, pay costs, resolve the modified movement simultaneously, then extra Boost/Draft movement and pending effects. Repeat steps 2–3 until the stack is done.
4. **Choose shifts together.** After the action results are known, choose Hold, Up, Down, or the permitted exerted Double Down. Resolve heat, recovery and shifts as described below.
5. Start the next cycle from the resulting positions, headings and gears.

Speed changes the number of committed movement cards. All running cars may respond in every window, even after their shorter stack ends; those cars cannot Brake or Swerve without a card, but may use other available actions. Wrecked, stopped or servicing cars Pass. You cannot shift midway through a stack or undo an already-resolved collision.

## 4. Movement and turn allowance

**Base speed** is movement in first gear. A basic car has base speed **3**; each gear above first adds one space/card. Future vehicles may have different base speeds. Gear still determines steering restrictions, shifting, heat and low-speed contact rules.

| Gear | Stack length (base speed 3) | Maximum Left/Right cards, combined |
|---|---:|---:|
| 1 | 3 | 1 |
| 2 | 4 | 2 |
| 3 | 5 | 2 |
| 4 | 6 | 2 |
| 5: maximum speed | 7 | 0 |

Every other card is Forward. A turn is optional and can occupy any position in the stack. For example, gear 4 can use **Forward, Left, Forward, Forward, Right, Forward** or six Forward cards. Gear 5 must use seven Forward cards. Increasing base speed adds distance, not turn cards.

- **Forward:** enter the neighboring hex directly ahead.
- **Left / Right:** rotate 60° in that direction, then enter the hex ahead in the new heading.

Cards use your actual heading when they resolve, including any heading changed by contact. A collision can therefore redirect the remainder of a committed line. Legal programmed turns generate no heat.

Check every intermediate hex. Cars cannot jump a wall or another car. Simultaneous movement means compute destinations from the same starting snapshot before moving tokens; moving one token first gives no priority.

## 5. Action phase

One action per car per revealed movement window. Players see intended movement, but do not see others' responses until everyone commits. Actions modify movement about to happen; they cannot undo earlier results. Wrecked or stopped cars Pass. An action's heat is added before its effect; if this wrecks the car, it cannot perform that effect.

| Action | Effect | Heat added |
|---|---|---:|
| Pass | No effect | 0 |
| Boost | Move one additional hex straight ahead | 2 |
| Swerve Left / Right | Replace this revealed card with Left/Right: turn 60° and move one hex | 2 |
| Draft | Apply the selected drafting benefit below | 0 |
| Brake | Consume this revealed card without moving or rotating; next card resolves normally | 1 |

Boost and Draft may each be used at most once in a cycle, in different response windows. Boost remains available while sharing a hex. Resolve the revealed movement first, then their extra movement using the same wall/contact rules. Brake and Swerve may be repeated on later cards if legal and their costs are paid. Swerve replacements do not count against the programmed stack's turn allowance.

At gear 5, you cannot Swerve or use Draft's sideways pull-out. You must downshift at cleanup to regain those options for the next cycle. A chosen downshift does not retroactively make an illegal action legal. Forward Boost and forward Draft remain available.

**Base exertion permission:** the optional extra downshift in section 7. This version does not grant a general second Boost, second Draft or unlimited response chain. Abilities can later grant extra actions with explicit timing and limits.

Brake prevents your own revealed move, not another car entering your hex. Other players may also react, so an evasive choice does not guarantee safety.

## 6. Draft

Choose the nearest eligible car **one, two or three hexes directly ahead**, facing the same direction, with no other car between you. The target must be running, not wrecked or stopped. Count a straight line of adjacent hexes, not a cone or distance around a corner.

Lock the target, distance band and chosen side when actions are selected. The target moving later does not invalidate your commitment.

| Gap at selection | Benefit |
|---|---|
| Three hexes | Up to two extra forward hexes |
| Two hexes | Up to one extra forward hex; earn a free cleanup upshift if still directly behind the original target after this window's movement |
| One hex | One extra forward-diagonal hex to your chosen left/right, retaining your original heading |

The one-hex pull-out must select a road hex that is empty when chosen. If another car subsequently enters it, resolve normal contact. This is a lateral setup for passing, not a guaranteed overtake. It is prohibited at gear 5.

Resolve all Boosts and first Draft hexes simultaneously, then the second hex for long-range Drafts. Other cars remain obstacles during each substep. Forward Draft stops before entering its original target's current hex. Walls and collisions can cancel extra movement. It never increases its fixed movement allowance to chase a target farther away.

The free shift is earned at the end of that response window and held until cleanup; later movement does not recheck the target. It replaces a normal Up choice and removes its heat cost; it is not an additional gear increase. It expires after cleanup and cannot override sharing, overheat, or wreck recovery. A driver may choose a downshift instead.

## 7. Heat, shifting and exertion

Heat ranges from **0 to 6**. Costs add heat; cooling removes it. Clean Forward driving and legal programmed corners do not add heat. Gear 1 retains no heat: entering it clears heat to zero, and effects while remaining in gear 1 do not leave heat behind.

After the entire stack and its responses, choose:

| Choice | Result |
|---|---|
| Hold | Keep gear and heat |
| Up | Increase one gear, maximum 5; add 1 heat unless using a Draft reward |
| Down | Decrease one gear, minimum 1; remove up to 2 heat |
| Exerted Double Down | From gear 3–5, add 2 heat upfront, then decrease two gears; remove up to 2 heat **once** |

If sharing a hex at cleanup, you cannot Up, including with a Draft reward. You may Hold or Down. There is no random recovery order or dedicated recovery tracker.

Double Down is a bounded extra maneuver alongside your ordinary action. It spends speed and adds strain; it is not two separate cooling payments. At gear 5 and heat 3, adding 2 heat then cooling 2 leaves heat 3 and gear 3. From gear 3 it reaches gear 1, which clears heat.

### Overheating

Whenever one effect raises heat above 6, clamp heat to 6, lose 1 hull, and mark a forced downshift. Separate over-cap effects can each damage hull; the forced shift is marked only once per cycle.

At cleanup, a forced downshift replaces your voluntary shift: decrease one gear, with no cooling unless that reaches gear 1. Already forced cars cannot choose an exerted double downshift. Double Down pays exertion before cooling, so at gear 5/heat 5 it can overheat and leave you at gear 4/heat 6 instead of executing the requested two-gear drop.

If an Up choice itself overheats you, apply the one forced decrease after that attempted increase. Wreck recovery takes precedence over all shifts.

## 8. Contact, walls and wrecks

Evaluate contact at every movement substep, including action movement. New contact means cars newly meet in a hex or exchange adjacent hexes. Continuing to share does not repeatedly cause damage; a new entrant can create fresh contact for occupants.

### Harmless maneuvering

If **every involved car is in gear 1**, sharing or crossing contact causes no hull damage, heading exchange or movement cancellation. Drivers choose how to separate through their future movement cards.

### Ordinary two-car contact

Otherwise, two cars meeting without opposite headings each lose **1 hull** and exchange headings. Identical headings remain identical. They may share the hex and continue their remaining cards. There is no collision heat. Contact cancels their remaining extra Boost/Draft movement for that action step.

### Head-on contact and pileups

Opposite headings are a 180° difference. A head-on collision causes **2 hull loss per car** and cancels their remaining movement for this cycle. They stop in the impact hex, keeping their incoming headings. If they exchange adjacent hexes head-on, both stay in their original hexes.

A physical pileup is **three or more cars meeting in one hex**: each loses 2 hull and stops for the cycle. Further entrants can damage the stopped occupants again, unless every involved car is in gear 1. Cars do not bounce in these base rules. Future parts can introduce bouncing explicitly.

Take only the most severe collision damage once per car per substep. Head-on/pileup stopping overrides ordinary rubbing for any car involved. The special case where a blocked crossing creates a new overlap needs adjudication; see the playtest appendix. Do not invent a recursive push/bounce chain.

### Walls

An off-road movement is canceled: remain in the last legal hex and original heading, lose 1 hull, add 1 heat and stop for the cycle. At cleanup, a wall-stopped car may choose a heading whose next Forward hex is road. This wall recovery differs from collision heading retention.

### Wrecks

At zero hull, stop and cancel movement/actions. During that cycle's cleanup, restore hull to the car's maximum (6 for a basic car), clear heat and set gear to 1. The car remains in its hex. After a severe car collision it retains its heading; a wall-stopped car may use wall recovery. Wreck recovery overrides shifts and does not refresh equipment specials or reload weapons. This generous repair is a testing baseline; it does not guarantee a wrecked car last place.

## 9. Checkpoints and race ending

Record each car's completed laps and checkpoint progress. Follow the selected format:

| Track | Objective | Progress indicator |
| --- | --- | --- |
| Sprint Ring / Hex Ring / Foundry Road | Checkpoints 1 → 2 → 3 → finish each lap | Next checkpoint and completed laps |
| Crossroads Eight | Checkpoints 1 → 2 → 3 → 4 → central finish each lap | Next checkpoint and completed laps |
| City Scramble | All three checkpoints in any order, then return to finish | Three checked boxes |
| Switchback Rally | Checkpoints 1 → 2 → 3 → 4 → far-end finish once | Next checkpoint |

On the rings and Foundry Road, cross the required directional line in the racing direction. Going backward or crossing a different line does not advance progress. On the three new layouts, enter the marked zone from outside it. A zone is its labeled hex and adjacent road hexes shown by its colored marking. Merely staying there earns nothing. City checkpoints count once each; leaving and reentering a checked zone earns no new progress or checkpoint reward.

On a circuit, completing the required finish entry/crossing completes a lap and resets the checkpoint sequence for the next lap. The figure-eight crossing is ordinary road at the same level: cross traffic uses normal contact rules. There is no overpass, intersection initiative or priority lane. Ordered checkpoints require both lobes. City and Rally complete a race rather than granting an intermediate lap refresh.

Checkpoint and lap events occur on actual movement, including Boost or Draft. An effect must explicitly refer to these events to receive a benefit. Checkpoint rewards do not trigger from a wrong-order or already-completed checkpoint. A base car receives no checkpoint/lap reward.

A finish counts even if the car wrecks in that same substep. Complete the entire simultaneous substep before recording finish order. Finishers leave the racing board and no longer obstruct unfinished cars.

Exact same-substep finishers are recorded as tied for playtesting. An official tie-break and championship scoring are deferred; never use player/token IDs as racing priority.

After at least three cars finish, complete that substep. With four cars and only one remaining, assign it the remaining place. With more remaining, those racers may unanimously end early. Otherwise continue racing. In a one-, two- or three-racer event, continue until everyone finishes unless all remaining racers agree to end early.

For an early end on ordered tracks, rank remaining cars by completed laps, then ordered checkpoint progress, then shortest legal road-hex distance to the next required objective, ignoring facing and traffic. In City, rank by number of checked checkpoints, then shortest legal road-hex distance to the nearest unchecked checkpoint (or finish if all checked). Tied values remain tied. This is a provisional tabletop convention, not a claim about shortest total City route or championship precision.

## 10. State and future abilities

Track position, heading, gear, heat, hull, completed laps, checkpoint progress, stopped/wrecked status and any Draft reward. City replaces next-checkpoint order with three checked boxes. Top gear is derived from the gear indicator; it needs no separate counter. Checkpoint/finish crossings are recorded events; they activate no base ability.

Derive adjacency, distance, sharing and relative direction from the board when needed. Adjacent means one hex away. Attack range and facing cones will be defined by the relevant future ability; do not track permanent “ahead/behind” counters.

The base rules provide movement, exertion, contact, overheat and finish timing. Future cards should name the rule they modify and the timing when they act.

## 11. Optional pit service

Enable this module only on a board with a marked pit lane, such as Foundry Road. It is unnecessary for the first teaching race.

Choose **Pit** instead of another action while on a pit hex. This grants no immediate repair. If still in the pit and not stopped or wrecked at cleanup, commit service for the next cycle. In that cycle, submit no movement stack and Pass; other cars may still hit you. Normal cleanup shifts remain available.

At the end of that stationary cycle, if still in the pit and not wrecked, restore **up to 3 hull**, capped at the build's maximum, and refill a charged weapon to its printed starting capacity. This does not cool heat directly, change equipment, or refresh/reselect hidden engine tuning. A wreck cancels service and uses normal wreck recovery. A stopped car that survives in the lane can still complete already-committed service; stopping prevents committing a new service.

The pit lane remains road and must obey normal checkpoint/finish requirements. Entering or occupying the pit never grants a lap. The starter Capacitor Pulse reloads to two charges; a car without a charged weapon has nothing to reload. The three-hull repair is the latest modest trial value; older reports used two.

## Playtest appendix: implementation and open items

The current candidate commits a stack, then repeats reveal → secret responses → movement, with shifting only after the stack. Base speed is three, giving 3–7 movement cards. The [reactive subset](simulation-results/reactive-timing/REPORT.md) compares this loop against the historical post-stack action loop. Earlier base-speed, starter and six-track reports used post-stack actions and do not establish balance for this timing. Simulation cycles are not measured human play time.

**Simulation discrepancy to resolve:** the candidate still groups connected simultaneous contact incidents, sometimes across different hexes. Section 8 states the intended physical definition of a pileup. A crossing that stops one car in the path of another, and mixed simultaneous contacts involving that car, need directed tests and exact ordering before claiming the engine matches this book. Ordinary same-hex, low-speed and head-on rules have existing fixtures; the combined edge is still open.

Also deferred: finish tie-breaks, championship/heat structure, damage carryover after a finish-line wreck and starting-slot fairness. Optional early race ending and remaining-place ranking are written conventions; simulations continue every car until finish/cutoff. Repeated discounted Swerves and cooling responses need human playtesting under the restored timing.

No generic extra-action chain is included. Learn the basic loop, then use the starter presets and tuning. Different tracks may favor different builds; that specialization is intentional. Human playtests still need to measure planning tension, physical resolution effort and whether choices feel fair.

Companions: [quick start](QUICK_START.md), [starter rulebook](STARTER_RULEBOOK.md), [starter theme](STARTER_THEME.md). Reports: [base speed](simulation-results/base-speed/REPORT.md), [starter cards](simulation-results/starter-set/REPORT.md), [road/endurance](simulation-results/road-course/FINDINGS.md), [six-track tuning](BALANCE_AND_TRACKS.md). Open decisions: [backlog](BACKLOG.md).
