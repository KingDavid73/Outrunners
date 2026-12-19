# Outrunners tabletop review • Core v0.4

**Keep the hidden line and simultaneous reactions. Make the next prototype a test of table handling.** The interesting moment is seeing two cars aim at the same space and deciding whether the other driver will flinch. The physical design has to make an uneventful step fast enough that players enjoy waiting for that moment.

This is a design review and a proposed playtest. The published rules and playable prototype are unchanged.

## Where the game stands

| Layer | What earns its place | What to simplify first |
|---|---|---|
| Racing line | Commit 3–7 commands, reveal one together, respond secretly, then move. Actual facing matters after contact. | Keep future cards hidden. Give every player the same left-to-right order and a visible current card. |
| Speed and risk | Gear determines distance and steering. Heat prices corrections. Hull makes contact matter. | Print the speed and turn allowances under the gear marker. Test whether free first-gear corrections erase commitment. |
| Traffic | Rubbing swaps headings. Severe crashes stop the stack. Draft rewards positioning. | Keep the heading swap. Resolve shared-space handling and crossing order before adding knockback. |
| Builds | A 10-point driver, frame and four-part rig gives players ownership. Hidden tuning creates a surprise. | Teach with four preprinted rigs. Introduce the garage and point costs once players know why they would swap a part. |
| Courses | Sprint teaches, Rally tests corners, Road tests sustained driving, Eight tests traffic, City tests route choice, Hex Ring tests speed. | Use one course per question. Save multi-lap races, service and refreshes for endurance. |
| Setting | Furnace Run gives the four crews and their machines a reason to compete on Kestrel Nine. | Put crew identity on the dashboard, color plus a distinct symbol on each token, and lore off the driving reference. |
| Future layers | Manufacturer synergies, split frames, events, relics, hazards, campaign heats and custom courses can broaden the game later. | Keep them in the design file until the four-player race works without a referee. |

## How much work happens before the podium?

I replayed the 75 four-car reactive races from the [timing study](simulation-results/reactive-timing/REPORT.md). All first-three finish records matched. The table averages the 12 starter races per course configuration with Burst tuning, three seed families and four seat rotations. Each window is one group reveal and response, including the podium step. Extra movement adds work inside a window. The three-lap case includes the race whose fourth car stalled after the podium.

| Starter race | Cycles to third | Group windows | Everyone passed | Someone acted with no predicted conflict | Brake or Swerve choices across all cars |
|---|---:|---:|---:|---:|---:|
| Sprint | 4.0 | 12.5 | 3.1 | 6.5 | 10.3 |
| Rally | 7.7 | 38.4 | 3.1 | 18.8 | 37.5 |
| Figure eight | 8.2 | 39.6 | 4.6 | 18.8 | 40.2 |
| Road, one lap | 11.1 | 60.8 | 8.0 | 26.2 | 42.9 |
| Road, three laps | 31.3 | 191.6 | 29.0 | 72.6 | 134.4 |

Even a ten-second saving per window would save roughly ten minutes on one-lap Road. That's a sensitivity estimate. We have no measured human play times. Bots make greedy choices and assume rivals follow their revealed cards. A predicted conflict means a wall, new overlap or path swap before responses. All-pass includes forced passes. The data cannot tell us how many choices people found interesting.

Reproduce with `node tabletop-audit.mjs`. [Per-race counts](tabletop-audit.json) include the 15 basic-car runs. Occupancy counts sample the board after each whole window and removal of finishers, so transient crowds can be larger.

## First physical kit

1. **Use the existing movement stack for the first game.** Put the top card face up beside it each step. Leave that card visible until movement finishes. Then discard it. A stopped driver turns the remaining stack sideways. No step counter is needed.
2. **Make every response one identical gesture.** Give each player six reusable cards with matching backs and a neutral Pass. Put one down together, flip together, then retrieve. Keep the cards in a fixed order in hand. Test a concealed selector against cards later if sorting takes too long. Never ask who wants to react before committing. That gives information away.
3. **Let components remember usage.** Leave Boost and Draft face up beside the dashboard once used. Flip Draft over if it earned the free Up. Return both at cleanup. Flip a spent reserve, exhaust Bumper on use, remove one ammo token per shot. Burst also spends Boost. Mark forced downshift by flipping the heat marker to its warning side. Check sharing from the board.
4. **Use one dashboard per racer.** Print gear, cards and maximum turns in aligned rows, plus separate heat and hull tracks. Precompute discounts and print the final action costs. Let players reveal Hold, Up, Down or Double Down simultaneously using a small selector. Give everyone the same contact table. Print one box per checkpoint and a lap track only when needed.
5. **Use flat numbered arrows before miniatures.** Test four arrows in a single hex, each pointing in a different direction. Four cars actually shared a hex in basic-car replays. Try 15 mm discs on a 40 mm flat-to-flat hex before printing a full course. If crowded, put a matching numbered marker in the hex and the cars on a small shared enlarged hex aligned with the board. Keep every heading visible. Avoid stacking cars vertically.

The current four-player inventory lists 130 cards, including 42 build cards. A basic teaching set needs only 44 commands (seven Forward, two Left and two Right per driver), 24 responses and four references. With the reference printed on each dashboard that is **68 loose cards** plus four dashboards, tokens and a board. For the fixed starter rigs, allow eight Forward and three of each turn per racer. Print their effects on dashboards and supply a way to secretly select Reserve, the utility action, Pit and any required target or side. The current 130-card count assumes those choices can be indicated separately. A face-up installed part cannot itself function as a secret response without revealing the choice.

## Rules worth settling before more content

**Contact comes first.** Players cannot pick up the cars one by one and reliably reconstruct a swap. Before moving tokens, identify contested destinations and opposite edge crossings. For an isolated rub, exchange the headings the cars would have after steering. Then drive the next card relative to that result. Keep first-gear-only contact harmless and keep severe crashes stationary after impact.

Test this disputed example with three cars above first gear. A and B try to swap adjacent hexes head-on. C follows A into A's starting hex. The engine can group all three into a pileup across two hexes. The book defines a pileup in one hex. Proposed ruling for a trial only — block the swap first, then check final occupancy once. A and B take the severe result. C takes ordinary contact damage if aligned with A and stays there. Apply only the worst result per car. Test C arriving from an angle, two simultaneous blocked swaps and a fourth entrant before adopting it. Keep a diagram of every case that needs a ruling.

**Protect the commitment.** On starter Sprint about 10 of 10.3 Brake/Swerve choices per race came in first gear, where heat clears. The three-card stack allows one planned turn but repeated Swerves can rewrite all three cards for free. A player could submit three Forwards and steer after seeing everyone. Test that strategy explicitly. If it works too well, try one Swerve per cycle by leaving either Swerve card across both choices. Keep Brake available on every reveal. Watch for a car trapped facing a wall after a rub.

**Simplify Draft only if the lookup slows play.** Current Draft checks a target, gap, possible side, extra movement and a later reward. Print the three bands next to the card first. On one-lap starter Road the full-race logs show 149 Draft choices and 21 free Ups used. Only gap two can grant one, so this is not a success rate. If players repeatedly forget the reward, test removing only the free Up. Set aside the alternate Sol profile that triggers on it for that comparison.

**Give heat a job.** The one-lap starter Road logs contain 250 resolved Vents across 12 full races. Since a Vent can accompany normal movement, a quiet straight can repeatedly clear strain. If Vent becomes automatic, trial once per cycle by exhausting its card. Keep Swerve unchanged during that test. For Double Down, print the two outcomes directly on the dashboard. With a standard car and room for two heat, drop two gears with unchanged heat unless reaching first. Without room, suffer overheat and the forced single Down. The Cooling Engine changes the net heat calculation.

**Keep a race decisive.** Retain same-substep ties and automatic fourth place. Record whether the group wants to play again before spending time on championship scoring. On a short single lap, Yellow's Lapper never refreshes. Teach Yellow with the existing alternate Slipstream profile if Draft is in play, or choose a two-lap race specifically to teach Lapper. Changing just the driver leaves a legal nine-point rig. The browser has fixed presets and one shared reserve selection, so independent tuning and this alternate need a tabletop test.

## Cheapest useful playtest sequence

| Session | Set up | Main question |
|---|---|---|
| Dry run | One small patch of hexes, four arrows, no race | Can two players independently resolve a rub, blocked swap with follower, gear-one crowd and new entrant the same way? |
| Teach | Four basic cars, one Sprint lap | Can each player run the second cycle unaided? Ask one driver to try all Forward plus reactive steering. |
| Race | Four basic cars, Rally | Does planning a corner matter? Time ten consecutive windows including movement. Record how often a player checks a rule or loses their place. |
| Add builds | Same route and players with fixed starter dashboards | Which choices changed because of the equipment? Log automatic Vents, repeated Swerves, unused abilities and forgotten triggers. |
| Stress | Figure eight for traffic, Road for distance | Only try one proposed rule change per replay. Rotate starting positions. Save three-lap Road for a group that wants a longer race. |

Use a single observer sheet. Record setup time, cycles, windows, time to third, rule lookups, disputed contacts, lost headings, forgotten effects, and who wants another race. Ask each driver to name a moment when another player's reveal changed their mind. If the group remembers the close calls and can run the second cycle alone, preserve those decisions while removing the handling that got in the way.

## Digital work that would help the physical game

Add a table mode that hides predictions, automates only bookkeeping and records the reason for each collision. Let players call the result before showing the engine ruling. Add targeted starts for the dry-run cases, per-driver reserve selection, and a timer separating planning, responses and resolution. Keep simulation and browser behavior aligned with fixtures for each illustrated ruling. Eventually replace the chain of source-text substitutions with one shared rules module and explicit options for historical experiments. Prioritize rules reproducibility before another large balance sweep.
