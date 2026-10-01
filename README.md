# Outrunners — racing loop prototype

Run `npm start`, then open http://127.0.0.1:4173. Requires Node.js; there are no dependencies to install. Run `npm test` for the movement-engine checks.

## Playing alone with multiple cars

1. Set **Cars** (1–8) and **Laps** (1–3), then select **New race**. These controls take effect when a new race starts.
2. Plan every car's directions. Each starts at gear 3, so choose three moves per car. **Fill with forward** fills unused slots. Select a car to preview its line; the preview can be hidden.
3. **Submit plans** reveals everyone's first command. Later commands stay locked and unrevealed.
4. Choose **Pass**, **Brake**, a **Swerve**, or **Boost** for each car. **Resolve moves & reveal next** commits those choices together, animates movement, and reveals the next step.
5. **Run to next conflict** automatically passes clean steps and stops before the next predicted wall or car contact. Resolve an existing conflict manually first. Boosts and swerves can create new contacts; their results are checked when resolved.
6. At round end, choose shifts for all cars, then **Start round**. The inside of the circuit is a barrier; follow the road clockwise through checkpoints 1, 2, 3, and the finish.

The **?** button contains the full prototype rules. **Undo step** restores an earlier race state, including the committed plans and actions. **Race notes** explains damage, overheat, and actions.

## Implemented loop choices

- One action window after each command reveal, before moving/applying damage. No reaction chains or second-player advantage.
- Forward/Left/Right commands relative to actual facing. Turns rotate 60° and move one hex.
- Shared hexes are allowed, with a penalty when a new contact starts. Adjacent swaps also count. A pileup deals one penalty per involved car per movement substep.
- A boost is one extra movement substep, once per round. It cannot jump a wall or intermediate collision. Cars that finished their shorter plan stay put and can still use an unused boost while others have moves left.
- Heat costs add heat. At gears 4–5, turning adds heat. Above the cap: hull damage and forced downshift. No free cooling; downshifts cool.
- Walls stop the car for this round. Wrecks recover at the next round, rather than eliminating a player. This is deliberately softer than the earlier framework's full missed-round recovery.
- Checkpoints enforce clockwise lap progress. First crossing the finish starts the race; only a subsequent crossing after all three checkpoints counts as a lap. Exact same-substep finishers share the win.

## Scope

All players are controlled in one browser by one person. This is a gameplay test, not network multiplayer. It has a fixed hex circuit and identical cars; no custom builds, weapons, random events, track editor, or saved games yet. Reloading resets the race.

`engine.js` holds deterministic rules separately from the interface in `app.js`, so changes to timing, heat, movement, or contact can be tested without redesigning the screen. `PROJECT_CONTEXT.md` retains the old conversation's direction, and `GAMEPLAY_FRAMEWORK.md` records the broader proposed experiments.
