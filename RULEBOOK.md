# Outrunners — base playtest rules v0.2

**Recommended starting rules, October 1, 2026.** This version uses identical cars, simultaneous hidden choices, and deterministic movement. Drivers, frames, parts, attacks and persistent heat consequences between races come later.

These are the recommended physical-game rules. The browser still implements the older reveal-by-reveal loop. The simulation candidate and its remaining differences are described in the final section.

## 1. Goal and components

Complete the chosen number of clockwise laps. Cross checkpoints 1, 2 and 3 in order before the finish. The first three finishers form the podium.

For each of 2–8 players, use a colored car token with a facing arrow; gear, heat and hull indicators; five Forward cards; two Left and two Right cards; and action cards for Pass, Boost, Draft, Swerve Left, Swerve Right and Brake. Shift choices can be indicated on the vehicle dashboard, including an exerted double-downshift choice. Movement cards are reusable freely chosen commands, not a random hand.

Use the Sprint hex ring for the first playtests: one lap. Other tracks and 1–3 laps are configurable. Road hexes are legal; the inside and outside edges are barriers.

## 2. Setup

Start every car at **gear 3, heat 0, hull 6**, facing the starting direction. Assign each a different printed starting slot. Use the staggered grid; equal driving distance does not guarantee equal traffic opportunity.

For a first race, agree on starting slots. In later heats, use reverse finishing order to choose slots, as a proposed series convention. Championship structure and tied selection order remain open.

On Sprint, cars start before the line. Their first clockwise crossing starts lap one; it does not finish a lap. Mark each car's next checkpoint. On a track whose stagger places a car beyond the line, that car starts with checkpoint 1 next. Follow the board's start labels rather than giving it an extra lap.

## 3. One cycle

A **cycle** is one movement stack, its action phase, and cleanup. It represents approximately 5–10 seconds of racing fiction; it is not a tabletop time limit.

1. **Plan secretly.** Choose exactly as many movement cards as your current gear, within the turn allowance below. Stack them in execution order. Everyone commits before anyone reveals.
2. **Resolve the movement stack.** Reveal stacks. Resolve everyone's first card simultaneously, then everyone's second, and so on until all committed cards are resolved or canceled. These are internal movement checks, with **no action choices between cards**. Shorter stacks finish sooner within the same movement phase.
3. **Choose one action secretly.** Everyone picks an action or Pass, including its target or side when required. Reveal together and resolve the action phase.
4. **Choose shifts together.** After the action results are known, choose Hold, Up, Down, or the permitted exerted Double Down. Resolve heat, recovery and shifts as described below.
5. Start the next cycle from the resulting positions, headings and gears.

Speed changes the distance covered within a movement phase. It does not give a faster car additional action phases. You cannot change gear or rescue a collision halfway through a committed stack.

## 4. Movement and turn allowance

| Gear | Stack length | Maximum Left/Right cards, combined |
|---|---:|---:|
| 1 | 1 | 1 |
| 2 | 2 | 2 |
| 3 | 3 | 2 |
| 4 | 4 | 2 |
| 5: maximum speed | 5 | 0 |

Every other card is Forward. A turn is optional and can occupy any position in the stack. For example, gear 4 can use **Forward, Left, Forward, Right** or **Forward, Forward, Forward, Forward**. Gear 5 must use five Forward cards.

- **Forward:** enter the neighboring hex directly ahead.
- **Left / Right:** rotate 60° in that direction, then enter the hex ahead in the new heading.

Cards use your actual heading when they resolve, including any heading changed by contact. A collision can therefore redirect the remainder of a committed line. Legal programmed turns generate no heat.

Check every intermediate hex. Cars cannot jump a wall or another car. Simultaneous movement means compute destinations from the same starting snapshot before moving tokens; moving one token first gives no priority.

## 5. Action phase

One ordinary action per car per cycle. Actions cannot undo a wall hit, collision, or damage from the completed movement phase. Wrecked or stopped cars Pass. An action's heat is added before its effect; if this wrecks the car, it cannot perform that effect.

| Action | Effect | Heat added |
|---|---|---:|
| Pass | No effect | 0 |
| Boost | Move one additional hex straight ahead | 2 |
| Swerve Left / Right | Rotate 60°, without moving; affects your next stack | 2 |
| Draft | Apply the selected drafting benefit below | 0 |
| Brake | Skip your entire next movement stack; still participate in its action/cleanup phases | 1 |

Boost and Draft may each be used at most once in a cycle; choosing one excludes the other ordinary action. Boost remains available while sharing a hex. Action movement uses the same wall/contact rules as normal movement.

At gear 5, you cannot Swerve or use Draft's sideways pull-out. You must downshift at cleanup to regain those options for the next cycle. A chosen downshift does not retroactively make an illegal action legal. Forward Boost and forward Draft remain available.

**Base exertion permission:** the optional extra downshift in section 7. This version does not grant a general second Boost, second Draft or unlimited response chain. Abilities can later grant extra actions with explicit timing and limits.

Brake's whole-stack cost is deliberately conservative. Its usefulness should be evaluated in human playtests before adding a smaller braking maneuver.

## 6. Draft

Choose the nearest eligible car **one, two or three hexes directly ahead**, facing the same direction, with no other car between you. The target must be running, not wrecked or stopped. Count a straight line of adjacent hexes, not a cone or distance around a corner.

Lock the target, distance band and chosen side when actions are selected. The target moving later does not invalidate your commitment.

| Gap at selection | Benefit |
|---|---|
| Three hexes | Up to two extra forward hexes |
| Two hexes | Up to one extra forward hex; earn a free cleanup upshift if still directly behind the original target after action movement |
| One hex | One extra forward-diagonal hex to your chosen left/right, retaining your original heading |

The one-hex pull-out must select a road hex that is empty when chosen. If another car subsequently enters it, resolve normal contact. This is a lateral setup for passing, not a guaranteed overtake. It is prohibited at gear 5.

Resolve all Boosts and first Draft hexes simultaneously, then the second hex for long-range Drafts. Other cars remain obstacles during each substep. Forward Draft stops before entering its original target's current hex. Walls and collisions can cancel extra movement. It never increases its fixed movement allowance to chase a target farther away.

The free shift replaces a normal Up choice and removes its heat cost; it is not an additional gear increase. It expires after cleanup and cannot override sharing, overheat, or wreck recovery. A driver may choose a downshift instead.

## 7. Heat, shifting and exertion

Heat ranges from **0 to 6**. Costs add heat; cooling removes it. Clean Forward driving and legal programmed corners do not add heat. Gear 1 retains no heat: entering it clears heat to zero, and effects while remaining in gear 1 do not leave heat behind.

After each stack and action phase, choose:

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

At zero hull, stop and cancel movement/actions. During that cycle's cleanup, restore hull to 6, clear heat and set gear to 1. The car remains in its hex. After a severe car collision it retains its heading. This generous repair is a testing baseline; it does not guarantee a wrecked car last place.

## 9. Checkpoints and race ending

Record each car's laps and next checkpoint. Clockwise crossing advances the sequence **1 → 2 → 3 → finish**. Crossing other gates, going backward or recrossing a completed gate does not substitute for the required sequence. Crossing the finish after all checkpoints completes a lap.

A finish counts even if the car wrecks in that same substep. Complete the entire simultaneous substep before recording finish order. Finishers leave the racing board and no longer obstruct unfinished cars.

Exact same-substep finishers are recorded as tied for playtesting. An official tie-break and championship scoring are deferred; never use player/token IDs as racing priority.

After at least three cars finish, complete that substep. With four cars and only one remaining, assign it the remaining place. With more remaining, those racers may unanimously end early. Otherwise continue racing.

For an early end, rank remaining cars by completed laps, then ordered checkpoint progress, then distance to the next checkpoint. For this playtest, measure shortest legal road-hex distance ignoring facing and traffic; tied values remain tied. Championship precision and alternative positional ranking remain in the backlog.

## 10. State and future abilities

Track position, heading, gear, heat, hull, completed laps, next checkpoint, stopped/wrecked status and any Draft reward. Checkpoint/finish crossings are recorded events; they activate no base ability.

Derive adjacency, distance, sharing and relative direction from the board when needed. Adjacent means one hex away. Attack range and facing cones will be defined by the relevant future ability; do not track permanent “ahead/behind” counters.

The base rules provide movement, exertion, contact, overheat and finish timing. Future cards should name the rule they modify and the timing when they act.

## Playtest appendix: evidence and open items

The recommended **max-straight + exerted-double** configuration finished all 80 final-suite races. Sprint mean winners: 5.0/4.9 cycles for four/eight cars; mean podium gaps 1.25/1.40. Ring: 9.4/9.5 cycles and podium gaps 2.20/2.45. This is a starting point, not a promise that every podium is within two cycles.

The final suite tested shifting after every stack; earlier tests shifted after three movement/action pairs. Compare these rules against the final suite rather than mixing cycle counts from different loops.

**Simulation discrepancy to resolve:** the candidate still groups connected simultaneous contact incidents, sometimes across different hexes. Section 8 states the intended physical definition of a pileup. A crossing that stops one car in the path of another, and mixed simultaneous contacts involving that car, need directed tests and exact ordering before claiming the engine matches this book. Ordinary same-hex, low-speed and head-on rules have existing fixtures; the combined edge is still open.

Also deferred: finish tie-breaks, championship/heat structure, damage carryover after a finish-line wreck, starting-slot fairness and the usefulness of whole-stack Brake. Optional early race ending and remaining-place ranking are written conventions; the final simulations continued every car until finish/cutoff.

No generic extra-action chain is included. First test the basic loop with humans, then add vehicle/driver/part abilities one layer at a time. Heat, exertion and steering limits should be rechecked after those additions.

Reports: [final suite](simulation-results/final-base/REPORT.md), [steering pools](simulation-results/steering-pool/REPORT.md), [movement loops](simulation-results/loop-speed/REPORT.md). Open decisions: [backlog](BACKLOG.md).
