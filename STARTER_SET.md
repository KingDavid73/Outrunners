# Outrunners — First Grid starter box

**Historical v0.1 design file.** For current playtesting, use [STARTER_RULEBOOK.md](STARTER_RULEBOOK.md), [STARTER_KIT.json](STARTER_KIT.json) and [STARTER_KIT_CARDS.html](STARTER_KIT_CARDS.html). The current kit includes the adjusted trial, checkpoint/lap driver profiles and charged weapons. This file preserves the earlier inventory and card text used by historical reports.

Prototype card file v0.1, October 1, 2026. A complete four-player starter design for the [current base rules](RULEBOOK.md), including base speed 3 and 3–7-space stacks. Names and card text are new design proposals, not recovered canon. Point values and builds are provisional. The [first simulation suite](simulation-results/starter-set/REPORT.md) tested 444 races and 21 directed checks; the browser has not adopted these cards.

## What this set introduces

Driver/frame/part assembly under a **10-point cap**, modest passive modifiers, one hidden engine tuning choice per car, and a single simple weapon. Four ready-to-race builds teach four different priorities. All cards can be mixed between builds within the budget and slots.

No frame-half assembly, manufacturer bonuses, additional resources, pits, track events, reaction chains, relics, or general extra-action rules in this first box. Those remain available expansion layers. The aim is a small vocabulary that makes racing decisions feel different.

## Box contents

| Item | Quantity |
| --- | ---: |
| Driver cards: four designs, one each | 4 |
| Frame/dashboard cards: four designs, one each | 4 |
| Engine cards: three designs, four Stock/two Efficient/two Cooling | 8 |
| Tires cards: three designs, four Standard/two Street/two Cornering | 8 |
| Aero/body cards: three designs, four Standard/two Light Armor/two Bumper | 8 |
| Weapon/utility cards: three designs, four Empty/two Vent/two Pulse | 8 |
| Movement cards: per player nine Forward, three Left, three Right | 60 |
| Base action cards: per player Pass, Boost, Draft, Swerve Left, Swerve Right, Brake | 24 |
| Player reference cards | 4 |
| Car tokens with facing arrows | 4 |
| Circuit sheets: existing Sprint and larger Hex ring | 2 |
| Gear, heat, hull, checkpoint and lap indicators | Four sets |
| Used-engine-special and used-Bumper markers | Four of each |

**40 build cards, 20 distinct build designs; 128 cards total including commands/actions/references.** Ability choices from parts use the part card itself during secret action selection; no extra action deck. Movement cards are reusable commands. Nine Forward cards support the eight-space starter top-speed build with a spare; three Left and three Right cards support the handling upgrades without substitute markers.

All engine cards carry two tuning options. Slide the chosen option under the frame to hide it; expose/mark it when used. Digital prototypes can present the same choices privately.

## Starter-specific shared rules

1. Choose one driver, one frame and exactly one part per category, total cost at most 10. Zero-point Standard/Stock/Empty parts fill unmodified slots. Manufacturer branding can come later.
2. All frames have base speed 3, gears 1–5, heat capacity 6 and hull 6 unless their text modifies these. Each has exactly the four standard slots. Start gear 1/heat 0/full modified hull. Wreck recovery restores the build's maximum hull, not automatically six.
3. **Top gear** is the build's highest gear: fifth in this set. It is derived from the gear indicator, not another meter. Movement equals base speed + gear − 1 + applicable movement bonuses. Top-gear bonuses add Forward cards; the zero-turn/Swerve/lateral-Draft restrictions remain.
4. Base turn allowances are 1/2/2/2/0. Permission to use a third turn adds one allowed Left/Right card, not another space. All stacks remain locked until resolved.
5. Reductions in heat costs add together, with minimum zero. Heat removal also stops at zero. Gear-1 clearing still applies. None of these cards increases the number of shifts or actions.
6. Part actions and engine specials **replace** the car's normal action. Reveal choices together. Pay costs before effects. A cost that wrecks the car cancels its action. Stopped/wrecked cars Pass as usual.
7. Before racing, secretly choose one of the installed engine's two specials. Use it at most once during the race. Using it does not disable the engine's public passive. No pit refresh in this box; wreck recovery does not refresh it.
8. Bumper protection is automatic on the first eligible damaging car-contact substep each cycle. Flip its marker when used, reset next cycle. It reduces hull loss only; headings, stop effects and collision type remain unchanged.
9. Resolve simultaneous movement first, then Pulse hits and Vent/cooling effects together. Check weapon targeting against the resulting board before applying any weapon damage. All valid paid shots in that batch hit together, even if another shot then wrecks their shooter. Finishers removed during movement are no longer valid targets. Costs and wall/collision consequences already resolved are never undone.

If action movement stops or wrecks a car before its pending Pulse, Vent or Coolant effect, cancel that effect; costs remain paid. A Pulse-caused wreck during the simultaneous hit batch does not cancel another already-valid shot in that batch. This is the explicit integration clarification tested in the starter suite.

The base collision-locality and finish-tie questions remain as documented in the rulebook. This set does not settle those implicitly.

## Driver cards

Each driver has one public passive. No extra driver meters or hidden driver specials yet.

| ID / Name | Points | Printed ability |
| --- | ---: | --- |
| D01 — Mara Voss | 2 | **Boost costs you 1 less heat.** This also applies to a special explicitly described as a Boost. |
| D02 — Iri Vale | 2 | **Swerve Left and Swerve Right cost you 1 less heat.** |
| D03 — Dax Rook | 1 | **When ordinary two-car rubbing exchanges headings, keep your incoming heading instead.** The other car receives your incoming heading normally. |
| D04 — Sol Renn | 1 | **After you actually take a free cleanup upshift earned by Draft, remove 1 heat.** |

Dax does not reduce damage or prevent severe-collision stopping. Sol neither grants another upshift nor triggers from a Draft whose reward was lost, blocked, or declined.

## Frame cards

| ID / Name | Points | Printed ability |
| --- | ---: | --- |
| F01 — Arrow | 3 | **While in top gear, add 1 Forward card to your movement stack.** |
| F02 — Switchback | 3 | **In gear 2, you may include up to three turn cards in your stack.** |
| F03 — Bulwark | 3 | **Your maximum hull is 8.** |
| F04 — Relay | 3 | **Your heat capacity is 7.** |

Arrow moves 3/4/5/6/**8** spaces and still cannot program turns in fifth. Relay takes overheat damage only above seven; replace references to the base heat cap with its modified cap. Bulwark starts and recovers at eight hull. No frame alters collision thresholds or lowest/highest gear.

## Engine cards

| ID / Name | Points | Public ability |
| --- | ---: | --- |
| E00 — Stock Engine | 0 | No public modifier. |
| E01 — Cooling Engine | 1 | **Your voluntary Down or Exerted Double Down removes 1 additional heat.** |
| E02 — Efficient Engine | 2 | **Your ordinary cleanup Up costs 1 less heat.** |

Cooling Engine changes the single cooling payment to three; Double Down's upfront exertion is still paid first. It gives no cooling on a forced downshift. Efficient Engine does not change forced shifts or already-free Draft shifts.

**Each engine offers the same two hidden tuning choices:**

| Tuning | Printed ability |
| --- | --- |
| Coolant Reserve | **Action — once per race: remove up to 3 heat.** Heat cost 0. |
| Burst Reserve | **Action — once per race: Boost up to two hexes straight ahead instead of one.** Heat cost 2; normal Boost modifiers apply. |

Burst replaces Boost rather than following it. It remains subject to every intermediate collision/wall check; contact cancels remaining extra movement as usual. Spend the special at commitment and resolve its cost before movement. Coolant Reserve cannot rescue overheat damage already taken. Shared tuning vocabulary keeps the first set teachable; later engines can offer distinct alternatives.

## Tires/suspension cards

| ID / Name | Points | Printed ability |
| --- | ---: | --- |
| T00 — Standard Tires | 0 | No modifier. |
| T01 — Street Tires | 1 | **Swerve Left and Swerve Right cost you 1 less heat.** |
| T02 — Cornering Tires | 2 | **In gears 3 and 4, you may include up to three turn cards in your stack.** |

Iri plus Street Tires makes Swerve free, but it still spends the one action and remains prohibited in top gear. Switchback plus Cornering Tires has allowances **1/3/3/3/0**, not an unlimited-turn permission.

## Aero/body cards

| ID / Name | Points | Printed ability |
| --- | ---: | --- |
| A00 — Standard Body | 0 | No modifier. |
| A01 — Light Armor | 1 | **Your maximum hull increases by 1.** |
| A02 — Bumper | 2 | **Reduce your hull loss from the first damaging car-contact substep each cycle by 1.** |

Bumper applies to rubbing, head-on and pileup damage; never walls, heat or Pulse. Harmless all-gear-1 contact does not use its protection. A mitigated crash still stops/reorients as its type requires. Later entrants can damage a stopped car normally after its protection has been used.

## Weapon/utility cards

| ID / Name | Points | Printed ability |
| --- | ---: | --- |
| U00 — Empty Utility Mount | 0 | No modifier. |
| U01 — Vent Kit | 1 | **Action: remove up to 2 heat.** Heat cost 0. |
| U02 — Pulse Emitter | 2 | **Action: choose a car in the adjacent hex directly ahead. After action movement, if it remains in that hex, it loses 1 hull.** Heat cost 2. |

For Pulse, lock both target car and target hex at action selection. No sharing-space targets, cones, range-two shots or automatic replacement targets. At resolution, a target moved out of that hex or removed as a finisher is missed; spent heat remains. A stopped/wrecked target still in that hex can be hit, though hull never goes below zero. The shot adds no collision, forced shift or heading change. No attack roll. It is available every cycle when legal and payable.

Vent is deliberately a sacrifice of movement/action opportunity, not free cleanup cooling. Compare it against downshifting and Pass; if it trivializes heat in practice, adjust its cost/effect after testing.

## Four ready-to-race builds

Every suggested build costs exactly **10 points**. The box includes all required copies plus spare neutral parts and alternative specialty parts.

| Car / Theme | Driver | Frame | Engine | Tires | Body | Utility | Total |
| --- | --- | --- | --- | --- | --- | --- | ---: |
| Blue — Straight-line racer | Mara (2) | Arrow (3) | Efficient (2) | Standard (0) | Light Armor (1) | Pulse (2) | 10 |
| Purple — Technical racer | Iri (2) | Switchback (3) | Cooling (1) | Cornering (2) | Light Armor (1) | Vent (1) | 10 |
| Orange — Contact racer | Dax (1) | Bulwark (3) | Cooling (1) | Street (1) | Bumper (2) | Pulse (2) | 10 |
| Yellow — Thermal racer | Sol (1) | Relay (3) | Efficient (2) | Street (1) | Bumper (2) | Vent (1) | 10 |

**Blue:** higher straight-line ceiling, cheap Boost, efficient acceleration. Still restricted to two programmed turns in gears 2–4; eight hull is not its specialty. Starting hull 7.

**Purple:** three-turn routes from gears 2–4 and cheap Swerve, with better cooling. No weapon and no extra top-speed distance. Starting hull 7.

**Orange:** more hull, one mitigated contact per cycle, and predictable heading after rubbing. Pulse rewards lining up behind another car; no crash immunity. Starting hull 8.

**Yellow:** more room for exertion, efficient acceleration, Draft-linked cooling and Vent. Its benefits are situational and do not add movement. Starting hull 6.

Recommended teaching sequence: first race with driver/frame public effects only; second race add installed part passives and actions; third race enable hidden engine tuning. Treat the exact preset packages as suggestions, not driver-to-car locks. Players may choose either tuning; do not secretly assign one during setup.

## Point-budget experiments

There is one copy of each named driver/frame in this box, chosen openly; unique inventory is not a general legendary rule. All parts fit all frames. No manufacturer requirements. Use any legal combination costing at most ten, even if fewer points are spent. A baseline car costs four points with the cheaper driver and any frame plus neutral parts, leaving room for upgrades.

Examples: Iri + Street Tires buys free Swerve at the expense of other equipment; Arrow + Efficient Engine buys straight-line performance but does not solve cornering; Bulwark + Light Armor buys nine maximum hull but gives up Bumper's repeated protection. The cards create different advantages rather than equal numbers of words.

No price claims are established balance results. In particular, Arrow may be weak on Sprint, free Swerve may outperform its price, Vent may suppress heat too easily, and reliable Pulse damage may change recovery frequency. These are the first test questions, not reasons to add another subsystem.

## Testing this card set

Use the base-speed suite as the unmodified reference. Then test each individual effect, four identical copies of each preset, mixed presets with rotated start slots, and deliberate combinations such as free Swerve and nine-hull Bulwark. Include both existing tracks; add a technical/long-straight layout before judging top-speed cards.

Check: modified hull on setup/recovery; heat cap 7; stacked heat reductions; top gear adds distance without turns; every bonus movement hex checks contact; three-turn allowance; Bumper used once per cycle and not consumed by harmless contact; Draft reward only when actually taken; Pulse miss/paying heat; simultaneous lethal shots; specials remain spent after wreck recovery. Record finish/place gaps, heat, actions, contact/wrecks, Pulse misses, and chosen tuning.

This is enough of a first card file to introduce buildcrafting. After playtesting, expand sideways with more alternatives in these same categories before adding more slots or currencies.
