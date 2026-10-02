# Outrunners — builds and expansion framework

Design framework, October 1, 2026. Companion to the current [RULEBOOK.md](RULEBOOK.md). This specifies how future layers can attach to the base; it does not implement them or claim their balance is established.

## Sources and status

Sources: [original conversation, “Game design help”](https://chatgpt.com/share/6abdcb43-c088-83ea-b4ef-bf980006e36a) and its complete September 30 synthesis in [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md). The original build/tuning, pit, equipment, frame-halves, manufacturer, and relic discussions were revisited in the browser for this document. Later user decisions and the current rulebook supersede historical movement/heat proposals. Assistant examples are not accepted rules or established lore.

“Direction” means supported by the user's preferences; “exploratory” means preserve the idea while leaving its details open. Integration conventions below are new proposals.

## The recovered layers

| Layer | Direction | Unsettled details |
| --- | --- | --- |
| Drivers | Racer identity and abilities; stronger drivers consume build budget | Stats, passives, actions, prices |
| Frames | Foundation stats, equipment slots, innate abilities; costs points | Stat distribution, compatibility, built-in parts |
| Front/rear halves | User liked interchangeable halves after they were suggested | Exploratory assembly option; exact matching rules |
| Installed parts | Modular equipment with public stats/abilities and potentially hidden specials | Individual effects, slot limits, stacking |
| Race tuning | Secret build-linked options chosen before racing; limited surprises revealed on use | Number of choices; driver/frame tuning eligibility |
| Point budget | Agreed cap includes parts, drivers, and frames/halves | Point scale and format limits |
| Manufacturers | Tags like creature types, with recurring and regional support | Brands, explicit synergies and exceptions |
| Tracks/planets | Named identity, safe/risky routes, terrain, themed events; modular tracks too | Terrain effects and signature gimmicks |
| Events/hazards | Track-specific event decks; generic option for modular courses; mostly one-use effects, some persistent markers | Trigger rules, frequency, targeting, duration |
| Pits | Lose track position to refresh/change tuning; move away from major equipment swaps | Service time, repair/cooling, refresh limits; tire changes possible |
| Legendary combinations | Iconic racers, rigs, items; potentially built-in equipment or matching bonuses | Exploratory; user preferred anyone being able to drive a legendary vehicle |
| Relics/artifacts/superweapons | Possible vehicle special slot or driver relic slot | Exploratory: slot ownership, cost, once-use/refresh policy |
| Alternate resources | Fuel and other resource archetypes as expansion ideas | Exploratory; a manufacturer does not automatically require its own resource |
| Formats | Standard track-first build selection; build-first collaborative track construction variant; solo/other modes possible | Additional formats, heats, scoring and carryover |
| Homebrew/companion | Blank/custom content; private phones with a shared TV screen | Future tools/presentation, not required mechanics |

The four equipment categories were **engine**, **tires/suspension**, **aero/body**, and **weapon/utility**. “Upgrades” primarily mean installed parts and their effects, rather than another mandatory component type. Weapons belong to the part system.

Other expansion ideas worth preserving: jumps, tunnels/verticality, vehicle sizes, specialized shortcuts, bikes, boats, aircraft, fantasy racing, and major planetary spectacle. Packaging, boosters, rarity, alternate art, and lore backs are product decisions. The thread reconsidered boosters for build components after rejecting a shuffled personal tactics deck; no sales model was finalized.

## Build → tune → race

Standard setup: reveal track, agree allowed modules and point cap, choose build, secretly tune, then race. The track-building variant commits builds before constructing the course together.

A build has one driver, one frame (possibly front + rear), and installed parts. For the first prototype, use one slot in each of the four categories. That is a proposed starting configuration; later frames may explicitly change their slots. Fixed frame presets can stand in for halves initially.

Every costed component counts toward the same budget. A built-in part must say whether it occupies a slot, can be replaced, and is already included in the frame's price. Stronger driver versus stronger rig should be a meaningful tradeoff. Rarity is not itself a balance formula.

Manufacturer, planet, archetype, and legendary identities are tags. They grant no automatic benefit or restriction. A printed rule must explicitly refer to the tag. Permit mixed manufacturers unless a specific compatibility rule forbids it. Manufacturer names proposed by the old assistant remain placeholders.

### Vehicle base speed

A basic vehicle has **base speed 3**. Its committed stack length is **base speed + gear - 1**, giving 3/4/5/6/7 spaces at gears 1–5. Start in first gear for a three-space standard start. Base speed can vary by vehicle/build; gear remains a separate state for steering, heat, contact and shifts. Additional speed supplies distance, not more turn cards. Treat changes to base speed as costed build effects and recheck gear-1 cooling/contact and wreck recovery: those states now permit three-space movement. Historical simulation results used gear-equals-distance. The new [240-race base-speed comparison](simulation-results/base-speed/REPORT.md) tests this revision separately; browser adoption remains pending.

### Component effects

1. **Passive:** modifies a named value or rule while equipped.
2. **Triggered:** automatically responds to a named event.
3. **Activated:** selected in an existing action window, paying its cost.

These are effect types, not new equipment categories. Drivers, frames, and parts can own them. Keep base driving actions universal initially. Ordinary abilities remain available when legal and payable. Limited specials use charges or a spent state; there is no personal draw step deciding whether a racer can brake.

### Public build, private tuning

The original physical proposal: slide a part halfway under the frame. Its exposed portion shows ordinary stats/abilities; its tucked portion hides the selected one-use special. Slide it out when used. Pitting can reset it or select the alternative on its other side.

Digital equivalent: public installed components and ordinary abilities, owner-only selected tuning, ready/spent/charge state, and reveal on use. Spending a special does not disable the part's ordinary effect. An opponent can see the installed part without seeing its selected tuning.

First tuning experiment: two alternatives on a few eligible parts, select one per eligible part. This is a proposed test default; the old assistant's suggested tactic counts were not a settled universal rule.

## Hooks into the current base

| Base point | Layered effects | Contract |
| --- | --- | --- |
| Setup | Hull/heat capacity, gear range, slots | Compute from legal components; retain source attribution |
| Stack planning | Turn allowance, special movement commands | Validate before commitment; no implied edits to locked plans |
| Movement substep | Terrain, hazards, contact modifiers | Check each intermediate hex; extra distance does not skip collisions |
| Collision classification | Rubbing, head-on, pileup modifications | Classify from simultaneous positions/headings; damage mitigation does not change collision type |
| Damage | Armor, offensive bonuses, impact protection | Modify a defined event; clamp damage at zero |
| Action commitment | Driver abilities, weapons, hidden specials | Same secret simultaneous choice window as base actions |
| Action resolution | Boost/Draft/Swerve alternatives, attacks, deployables | State which checks lock at selection and which repeat |
| Cleanup/shift | Cooling, shift costs, exerted downshift modifiers | Shifting remains after the whole stack and action |
| Wreck/recovery | Protection and recovery abilities | Replace only explicitly named steps |
| Checkpoint/lap/finish | Recharge, rewards, track events | Trigger on crossing, with event identity and repeat limit |
| Pit | Retune/recharge; possibly repair | Explicit service cost and eligible effects |

Maximum-speed steering restrictions, sharing-space upshift restrictions, and gear-1 cooling remain defaults. Any exception must be explicit and tested for erasing the base speed/handling tradeoff.

Spatial conditions derive from board geometry: distance, overlap, adjacency, heading, and relative ahead/behind. Draft requires its precise lane relation; the inspector's broad ahead/behind cone is not automatically a valid draft. Race placement is a separate condition.

## Shared ability template

| Field | Meaning |
| --- | --- |
| ID/source | Stable ability ID and owning component |
| Type/timing | Passive, triggered, activated; named phase/event |
| Eligibility | Gear, heat, status, position, required tags |
| Cost | Heat gained, hull paid, charges spent, or an explicitly enabled resource |
| Target/choice | Car/hex, side, tuning alternative |
| Selection check | Conditions evaluated against the common commitment snapshot |
| Resolution check | Conditions rechecked; miss/fizzle behavior |
| Effect | Named base modification or state change; amount and duration |
| Limit/reset | Per event/cycle/lap/race; pit-refreshable or never refreshable |
| Visibility | Public ability or hidden tuning revealed on use |

Keep Draft's two-check principle: valid selection locks activation; later position determines the conditional shift reward. An attack may be valid to select and later miss. Each attack specifies resolution range/facing and whether a miss still spends the cost; it does not inherit Draft's guarantees automatically.

Activated equipment/driver abilities consume the existing one-action allowance by default. Passive and automatic triggers do not unless stated. Extra actions, counter-reactions, bounce effects, and special movement are explicit future exceptions, not automatic benefits of owning more parts.

### Proposed resolution conventions

- Commit from one shared snapshot. Reveal together, apply declared costs consistently, and use base simultaneous movement/contact resolution.
- Combine additive stat changes and compatible damage modifiers. Never use UI car order as a tiebreak.
- Initially permit at most one replacement of a particular base rule/event. Reject incompatible replacements during build validation; introduce a formal ordering rule before allowing those combinations.
- Give each event a unique ID. Each trigger fires at most once per event and cannot recursively retrigger itself. Extra movement still generates normal movement/collision events.
- Every temporary effect expires at a named boundary. Use “cycle,” “movement substep,” or “lap” explicitly.
- Log event, modifiers, source IDs, and outcome so unusual interactions can be explained.

The cross-hex connected collision discrepancy and finish ties remain in [BACKLOG.md](BACKLOG.md). Resolve the collision discrepancy before treating collision-sensitive build simulations as balance evidence. This document does not silently settle it.

## Content architecture for later implementation

Use the same rules implementation for manual play and simulations. Components select supported effects rather than each implementing their own race algorithm.

- **Component definitions:** type, slot/half, points, tags, compatibility, stat modifiers, ordinary abilities, tuning alternatives.
- **Build:** driver, frame or two halves, installed parts, enabled attachments; validate points, slots, duplicates, compatibility.
- **Private tuning:** source, selected alternative, ready/spent/charges; reveal only information opponents should see.
- **Race state:** existing position/heading/gear/heat/hull/checkpoint/lap/status plus enabled counters and temporary effects. Derive spatial relationships.
- **Track:** road/terrain, gates, pits, event trigger locations/deck, optional signature mechanic.
- **Format:** players, laps/objective, cap, allowed modules, setup order, results/early-end policy.
- **Event log:** ID, cycle/substep, type, participants, before/after state, effect sources, visibility.

Only enabled modules add state. A once-per-lap ability needs a usage marker; adjacency does not need a tracker. Preserve private tuning in player views while allowing the single-user test bench to control every car.

## Layering and validation order

| Stage | Add | Learn |
| --- | --- | --- |
| 0 | Align browser/manual/simulation on the current rulebook | We are testing one game with explicit collision answers |
| 1 | Small driver/frame/part presets; introduce effects individually | Speed, handling, durability, drafting create tradeoffs |
| 2 | Mix-and-match point-budget builds | Strong driver versus strong car is meaningful; no universally best component |
| 3 | Hidden tuning, limited specials, minimal pits | Surprise/retuning justify handling and lost track time |
| 4 | Terrain, themed events, a few persistent hazards | Track specialization matters without constant interruption |
| 5 | Frame-half assembly, manufacturer/signature synergies | Combination growth stays understandable; costs cover synergy |
| 6 | One expansion module at a time: relic, fuel, unusual vehicle/track mechanic | One or two new mechanics add identity without rewriting the base |

First content test: three equally budgeted preset roles—straight-line speed, corner control, durable pack racing. These are proposed roles, not canonical brands. Start with one distinguishing effect at a time rather than every passive/special enabled at once.

Illustrative, unpriced templates: tires add one programmed turn at a specified gear; aero reduces collision damage by one once per cycle; a driver reduces Swerve heat by one; a hidden cooling option removes a stated amount of heat once and consumes the action. Each needs a tradeoff and testing. Broad crash immunity, unlimited free turns, or unconditional bonus distance can erase the base choices.

Compare identical and mixed builds across starting seats, oval and technical tracks, and different player counts. Track finish cycle/gap for every place, podium spread, heat, shifts, action choices, overtakes, contact types, wrecks, pit time, ability usage, and unresolved interactions. Solo lap speed cannot measure pack strength.

Working target: competitive podium generally within roughly one or two cycles; wrecked racers need not stay competitive. Every build need not suit every track. Catch-up benefits can belong to drivers/parts rewarding Draft or recovery. The damage-based catch-up meter discussed in this project remains exploratory, not a mandatory base resource.

## Decisions preserved for later

Still open: values and budgets, frame-half compatibility, legendary bonuses, relic ownership/fifth-slot question, pit duration/refresh/repair rules, special movement vocabulary, weapon timing, event retriggers, and additional formats. The old assistant's “relics cannot refresh” rule is a candidate, not a settled user decision.

Keep heats, reverse-finishing-order starting choices, official tiebreaks, and finish effects on subsequent races in the format backlog. Optional homebrew tools and phone controllers can use this same content model. None requires new bookkeeping in the base race until enabled.
