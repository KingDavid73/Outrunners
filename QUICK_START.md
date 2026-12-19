# Outrunners — quick start

**Archived browser 0.4.** For the current prototype and physical play use the [tabletop rules](TABLETOP_RULES.md) and [player reference](PLAYER_REFERENCE.html).

**Core v0.4 · Four players · Sprint Ring · One lap.** Learn with identical basic cars, then use the [starter builds](STARTER_RULEBOOK.md). The browser offers this reactive timing with basic or starter cars.

## Put the game on the table

Give each player a car with a clear facing arrow, movement cards and six base action choices. Set each car to **gear 1, heat 0, hull 6** in a different marked starting slot. Use the printed starting facing. Record the next checkpoint; cars before the start line must first cross it to begin their lap. Choose no pits or other modules for this first race.

You pick movement cards freely and reuse them every cycle. There is no shuffled hand, draw step or dice roll. Place the **first card to resolve on top** of your facedown stack.

## Repeat these four steps

1. **Plan together, secretly.** Stack exactly the required number of Forward/Left/Right cards. Stay within your combined turn limit. Once everyone commits, no one changes their stack.
2. **Reveal the next card; stay put.** Reveal only the top movement card of each stack. Keep later cards hidden. Everyone sees the intended move before responding.
3. **Respond secretly, then move together.** Pick one available action or Pass, including targets/sides. Reveal all responses together and pay costs. Resolve the modified cards simultaneously, then extra Boost/Draft movement and pending effects. Left/Right turn 60° and move one hex; Forward moves straight. Check walls/contact after every substep. Repeat steps 2–3 for each card. Cars with no cards left remain on track and may use available actions, but cannot Brake/Swerve. No shifts occur during the stack.
4. **Shift and reset.** Choose shifts together. Recover wrecks and apply forced shifts before voluntary choices. Resolve your chosen shift if permitted, clear cycle-only markers, and plan again.

| Gear | Movement cards | Left/Right cards allowed, combined |
| --- | ---: | ---: |
| 1 | 3 | 1 |
| 2 | 4 | 2 |
| 3 | 5 | 2 |
| 4 | 6 | 2 |
| 5 | 7 | 0 |

**Example:** in gear 1, `Forward → Right → Forward` is legal. If you Brake when the first Forward is revealed, stay put and consume it; reveal Right next, with a new response window. After the entire stack, Up changes you to gear 2 for your **next** four-card stack. You never downshift midway through a stack.

## Actions at a glance

| Action | Result | Heat |
| --- | --- | ---: |
| Pass | Do nothing | 0 |
| Boost | Move one extra hex straight ahead | +2 |
| Swerve Left/Right | Replace the revealed card with a Left/Right turn-and-move | +2 |
| Brake | Skip only this revealed card; stay put and retain facing | +1 |
| Draft: target 3 hexes ahead | Up to two extra forward hexes | 0 |
| Draft: target 2 hexes ahead | Up to one forward hex; free Up if still directly behind that target after movement | 0 |
| Draft: target 1 hex ahead | One forward-diagonal hex to an empty side space; retain facing | 0 |

Draft requires the nearest running car directly ahead, facing the same way, with nobody between you. Lock eligibility/target/gap/side when choosing. Target movement does not invalidate that choice. Check each extra hex for walls/contact; forward Draft stops before entering its target's current hex. At gear 5, no Swerve or sideways Draft. A free Draft Up replaces normal Up; it is not an extra shift. See [core section 6](RULEBOOK.md#6-draft) for the full timing.

## Heat and shifts

Clean movement creates no heat. In **gear 1, heat stays at zero**. Above first gear, heat remains until something cools it. If one effect would exceed your capacity of 6, clamp to 6, lose 1 hull and mark a forced one-gear downshift at cleanup.

| Shift | Result |
| --- | --- |
| Hold | No change |
| Up | One gear higher, add 1 heat; maximum gear 5 |
| Down | One gear lower, remove up to 2 heat; minimum gear 1 |
| Exerted Double Down | From gear 3–5, first add 2 heat, then drop two gears and cool up to 2 once |

Sharing a hex prevents Up, including a free Draft Up. Boost is still legal. Forced downshift replaces voluntary shifting and gives no cooling unless it reaches first gear. Exertion can overheat before its cooling applies; an existing forced shift blocks Double Down. Wreck recovery overrides shifting. See [core section 7](RULEBOOK.md#7-heat-shifting-and-exertion) for an Up that itself overheats.

## Contact reference

| New incident | Result |
| --- | --- |
| Every involved car is in gear 1 | Harmless contact; keep headings and continue |
| Two cars, headings not opposite | Each loses 1 hull; exchange headings and continue the committed stack |
| Two opposite headings | Each loses 2 hull; stop for this cycle, keep incoming headings |
| Three or more meeting in one hex | Each loses 2 hull; stop for this cycle |
| Wall | Remain in last legal hex; lose 1 hull, add 1 heat, stop |

Cars can share a hex. Continuing to share does not repeatedly damage them; a new entrant can create fresh contact. Swapping neighboring hexes also counts as contact; head-on swaps leave both cars in their original spaces. Contact cancels remaining extra action movement. No bounces in the base game.

At **zero hull**, cancel movement/actions. At cleanup restore full hull, heat 0, gear 1 in the same hex. A wall-stopped car may choose a facing toward road; a severe-contact car retains its heading. Record unusual simultaneous crossings in the playtest log; the unresolved combined-crossing case is identified in [the core appendix](RULEBOOK.md#playtest-appendix-implementation-and-open-items).

## Finish

After beginning the lap, cross checkpoints **1 → 2 → 3 → finish** in order. Finish the simultaneous substep before recording places. A same-substep tie stays tied; finishers leave the board. A finish still counts if that substep also wrecks the car. After three players finish, complete the substep and assign the sole remaining player fourth place.

For your next race, take a complete preset from the [Furnace Run starter rulebook](STARTER_RULEBOOK.md). It changes only the values and abilities printed on that build. Try a new track after the basic cycle feels comfortable.
