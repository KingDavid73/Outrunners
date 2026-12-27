# Outrunners racing loop prototype

A local prototype for Tabletop 0.6. You control Car 1 by default. AI opponents use the simulation profiles. Supports 1–8 cars, six tracks, basic cars, four starters or custom builds, and 1–5 circuit laps. City and Rally use one route.

## Overpass

[Race on Crossroads Eight](index.html?field=overpass) · [Alternate field](index.html?field=alternates) · [Table replay](TABLE.html) · [Balance and playtime results](playtest/README.md)

Open these pages through the local server. In the Garage, load either set of four rigs or mix individual parts. Check heat capacity and turns before spending the last point. Warnings identify cards without the matching weapon or driver. In the replay, compare Switchblade’s Boost to Brake while everyone else makes the same choices. Both outcomes use the live engine.

- [Four-seat kit](output/pdf/Overpass.pdf) includes the rules, board, two fields, four hands and matching dashboards. Print 1–28 at actual size on A4. Include 29–35 for backs if playing without opaque sleeves. Add 36–43 for the alternate field.
- [Two-page update](output/pdf/Overpass-update.pdf) is for owners of the full previous card library. It contains nine new designs, the two replacements and the build list.
- [Complete card library](OUTRUNNERS-CARDS.pdf) includes duplicate parts for First Grid, one hand and matching backs. Print extra copies for duplicate custom builds.

The table images [before](output/reveal.jpg) and [after driving](output/drive.jpg) are rendered at 4 pixels per millimeter. The layout assumes a 114 × 82 cm surface with spare cards in hand. Dashboard and token images come from the assembled PDF. To rebuild, run `npm run build`, `node build-print.mjs`, `python build-card-proof.py`, `python build-table-assets.py`, `node build-replay.mjs`, `python build-overpass.py`, then `python build-update.py`. The print build uses Windows fonts, ReportLab, Pillow, pypdf and Poppler. Serve TABLE.html to view the regenerated state.

## Physical play

[Tabletop 0.6 and cut sheets](TABLETOP.html) · [Rulebook source](TABLETOP_RULES.md) · [Four printable references](PLAYER_REFERENCE.html). Use the current card sheets linked in section 11. Run `node build-print.mjs` to rebuild the handbook and decks.

## Run

Requires Node.js with no package dependencies. Run `npm start`, then open http://127.0.0.1:4173/. Reloading resets the race. Setup selections apply when you click **New race**.

## Play

**Tabletop** opens by default. Select a car to check its dashboard and equipment. Enlarge a card to read the printed rules and check its live cost before playing it. **Follow car** zooms in on the current position. Gear, damage, heat, spent cards and checkpoint markers update automatically. Multiple human seats share one operator's screen. Only AI choices are private.

The printed boards and cards are bundled. To refresh their images after updating the print files, run `node build-pieces.mjs` and `python build-table-assets.py` in the print build environment.

The game opens with the illustrated Starter field. Switch **Track art** off or on during a race without affecting the board. This preference is saved in your browser. Select a driver or frame picture to view it at full size. Basic cars have no equipment artwork. The [track atlas](ATLAS.html) includes the six locations and their histories.

**Drivers** sets each seat to Human, Reckless, Planner, Opportunist or Conservative independently of the build. **All human** restores manual testing. AI stacks commit before you plan. Responses use only public positions and the current reveal. AI drivers handle their own shifts, recovery headings, Focus and Signatures.

**Garage** opens 24 presets and a six-slot editor. The initial field is Speed, Handling, Hunter and Express. Pick each car’s Reserve and optional Signature, then select **Start race**. Open the driver and frame line on a car to inspect equipment. Select actions first for matching modifiers. Overdrive can be armed before choosing a spent action. Focus reactions prompt during resolution. Perfect Line prompts before a reveal when a different order is possible. You can keep your existing stack.

1. Choose Circuit, Cars, Laps and Builds. Reserve selects Burst or Coolant for all starter cars in this prototype. Optional pits work on Foundry Road. Fields above four repeat builds for stress testing.
2. Start at gear 1 with three movement cards. Stack length is base speed + gear − 1: normally 3/4/5/6/7. Programmed turn limits are 1/2/2/2/0, before build modifiers. **Fill with forward** completes a stack.
3. Submit all stacks. Only the next card is revealed. Choose your responses and press **Reveal responses** to see everyone's choices together. Press **Drive** to resolve them and inspect the changes. The compact view combines these steps. **Run to next conflict** skips individual reviews and passes for human drivers.
4. Brake consumes only that card without moving or rotating. Swerve replaces it with a Left/Right turn-and-move. Boost, Swerve and Draft each exhaust on use. Boost and Burst cost 3 heat before reductions. Starter actions and reserves use their printed costs and limits.
5. Repeat reveal, response and movement until the stacks are done. Shift only at cleanup. Up normally adds 1 heat; Down cools 2. Double Down pays exertion before cooling. Gear 1 clears heat; sharing a hex blocks Up.

First-gear-only contact is harmless. Rubbing costs 1 hull and exchanges headings. Head-on and pileups cost 2 hull and stop that cycle. Walls cost 1 hull and 1 heat and stop movement. No base bounces; wrecks recover at cleanup.

**Run to next conflict** explicitly passes for human drivers through clean cards. **Undo step** restores the previous state. Finishers leave traffic; after a four-player podium, the remaining car receives fourth place. Same-move finishes tie. After the podium, remaining drivers may agree to share their place.

## Rules and components

- [Complete handbook](RULES.html), [current rules](TABLETOP_RULES.md), [browser v0.4 archive](RULEBOOK.md).
- [Starter builds](STARTER_RULEBOOK.md), [current card sheet](STARTER_KIT_CARDS.html), [card data](STARTER_KIT.json), [theme](STARTER_THEME.md).
- [Six-track gallery](simulation-results/balance-tracks/TRACKS.html), [layering framework](LAYERING_FRAMEWORK.md), [backlog](BACKLOG.md).

Play is local with one person entering all choices. Refreshing resets the game. The older browser v0.4 handbook chapters document a previous release.

## Development

Run `npm test` for legacy and current prototype regressions. Run `npm run build` after changing simulation-engine, card or track sources. The browser uses **prototype-engine.js** and generated **browser-core.js / prototype-data.js**, built from the tabletop simulation chain with interactive decisions in interactive-build.mjs. **engine.js** remains the historical simulation input.

Run `node reactive-checks.mjs` for directed reactive checks and `node reactive-suite.mjs` for the latest representative subset. Its [report](simulation-results/reactive-timing/REPORT.md) covers 166 races and 51 checks. Older post-stack reports are historical comparisons: [base speed](simulation-results/base-speed/REPORT.md), [starter set](simulation-results/starter-set/REPORT.md), [Road/endurance](simulation-results/road-course/FINDINGS.md), [six-track balance](BALANCE_AND_TRACKS.md). Use the corresponding suite script to reproduce each; those results do not establish current timing balance.

[Illustrated piece templates](PIECES.html) include editable cards, matching backs, dashboards and tokens. Run `node build-pieces.mjs` after rebuilding the prototype data to refresh card text.
