# Outrunners racing loop prototype

A local prototype for Tabletop 0.6. You control Car 1 by default. AI opponents use the simulation profiles. Supports 1–8 cars, 20 tracks, basic cars, four starters or custom builds, and 1–5 circuit laps. City and Rally use one route.

## Veil, Mire and Axiom

[All fourteen worlds](WORLDS.html) · [Compare builds](MIXED.html#compare) · [36 cards and 12 vehicle tokens](output/pdf/World-cards-4.pdf) · [Tabletop rules](TABLETOP.html)

| Race | Guide | Practice | Main choice | Complete kit | Playtest |
|---|---|---|---|---|---|
| [The Long Vigil](index.html?field=veil) | [Veil](VEIL.html) | [Mist](index.html?field=veil&practice=trial) | Keep your Boost through a two-car Rub. Watch for a third car. | [PDF](output/pdf/Veil.pdf) | [608 races](playtest/veil/README.md) |
| [The Crawdad 500](index.html?field=mire) | [Mire](MIRE.html) | [Bog](index.html?field=mire&practice=trial) | Boost out of the mud or fit Paddles to keep your bonus moves on entry. | [PDF](output/pdf/Mire.pdf) | [608 races](playtest/mire/README.md) |
| [The Clockwork Exchange](index.html?field=axiom) | [Axiom](AXIOM.html) | [Hold](index.html?field=axiom&practice=trial) | End your stack on a cooling Pad and weigh Hold against changing gear. | [PDF](output/pdf/Axiom.pdf) | [704 races](playtest/axiom/README.md) |

[Drive Index against Knell, Grits and Splash](index.html?track=axiom&rig=Index&rig=Knell&rig=Grits&rig=Splash). Change tracks to see which effects travel. Regulator cools on any legal Hold. Lantern needs Mist and Paddle needs Bog. Each preset costs 10 points and uses the regular six slots.

[Swap frames or tires](MIXED.html#exchange) between the first and fourth drivers, then race the original or modified field. The [576-race comparison](playtest/compatibility/custom.md#swapping-parts) covers all three groups on all three boards.

Each kit includes the course sheet, four rigs, dashboards, a tiled board with 25 mm spacing, tokens, rules and hands. Print pages 1–28 single-sided at actual size. Pages 29–35 add optional hand backs. Use `veil`, `mire` and `axiom` with the build steps below. Run `python build-world-cards.py --fourth` for the six-page pack.

## Aurum, Marrow and Laguna

[All fourteen worlds](WORLDS.html) · [Compare builds](MIXED.html#compare) · [36 cards and 12 vehicle tokens](output/pdf/World-cards-3.pdf) · [Tabletop rules](TABLETOP.html)

| Race | Guide | Practice | Main choice | Complete kit | Playtest |
|---|---|---|---|---|---|
| [The Circus of Suns](index.html?field=aurum) | [Aurum](AURUM.html) | [Roar](index.html?field=aurum&practice=trial) | Stay one hex from another team when you reach a laurel. | [PDF](output/pdf/Aurum.pdf) | [608 races](playtest/aurum/README.md) |
| [The Hunger Loop](index.html?field=marrow) | [Marrow](MARROW.html) | [Maw](index.html?field=marrow&practice=trial) | Trade hull for cooling or take the long way around. | [PDF](output/pdf/Marrow.pdf) | [704 races](playtest/marrow/README.md) |
| [The Glasswater Cup](index.html?field=laguna) | [Laguna](LAGUNA.html) | [Surf](index.html?field=laguna&practice=trial) | Ride two hexes on Pass or change your response before the wave. | [PDF](output/pdf/Laguna.pdf) | [608 races](playtest/laguna/README.md) |

Each rig uses the ordinary six slots and 10 points. A chariot team, symbiote or water bike moves as one piece. The printed kits have four dashboards, a 25 mm board, course and core rules, hands and their backs. Page 15 has the four vehicles. If you already have the basics, the smaller six-page pack has the three course references, all 36 cards and twelve frames as cutout tokens.

Use the build steps below with `aurum`, `marrow` and `laguna`. Run `python build-world-cards.py --third` for the small pack. For a single new set, `python build-table-assets.py laguna` can update one board and its twelve cards after the full catalog has been built.

## Wyrm, Nexus and Riviera

[All fourteen worlds](WORLDS.html) · [Mixed rigs and track comparison](MIXED.html) · [36 new cards](output/pdf/World-cards-2.pdf) · [Tabletop rules](TABLETOP.html)

| Race | Guide | Practice | Main choice | Complete kit | Playtest |
|---|---|---|---|---|---|
| [The Dragon’s Toll](index.html?field=wyrm) | [Wyrm](WYRM.html) | [Rune](index.html?field=wyrm&practice=trial) | Use Swerve on the approach or save heat for a second use. | [PDF](output/pdf/Wyrm.pdf) | [608 races](playtest/wyrm/README.md) |
| [The Foldway](index.html?field=nexus) | [Nexus](NEXUS.html) | [Exit](index.html?field=nexus&practice=trial) | Take the portal or leave the other cars to fight over its exit. | [PDF](output/pdf/Nexus.pdf) | [608 races](playtest/nexus/README.md) |
| [The Bellavista Trophy](index.html?field=riviera) | [Riviera](RIVIERA.html) | [Fourth gear](index.html?field=riviera&practice=trial) | Take the shorter red lane or protect next cycle’s gear. | [PDF](output/pdf/Riviera.pdf) | [608 races](playtest/riviera/README.md) |

Open [mixed rigs on Nexus](index.html?field=visitors&track=nexus). Change the circuit to keep the same group of four. In the comparison table, click a result to drive that preset against the original or mixed field. Share the race URL to give another player the same starting grid. Garage shows which keywords are inactive. You can change any slot or choose a different rig. The [mixed cards and dashboards](output/pdf/Mixed-rigs.pdf) use 28 different cards including the four Signatures. Bring the board and hands from any of the fourteen world kits.

The [compatibility report](playtest/compatibility/README.md) covers 8,240 races across all 20 boards. See the [custom builds](playtest/compatibility/custom.md) for 680 additional races, pair checks and staged moves. A track can favor a build. This exercise checks that players can combine sets and finish races, with legal actions, movement, resources and scoring.

Use the build steps below with `wyrm`, `nexus` and `riviera` as the course IDs. Then run `python build-world-cards.py --second`, `python build-visitors.py` and `node build-mixed.mjs`. The results page reads the saved samples. Run `node playtest/compatibility/run.mjs verify` to replay the large sample or `node playtest/compatibility/custom.mjs` to replay the custom builds.

## Cinder, Bloom and Vesper

Open [Racing worlds](WORLDS.html) on the local server. Each practice example starts with the moves revealed. Reveal responses, drive, then reset the example or pick a different response. The [tabletop rulebook](TABLETOP.html) covers the common timing rules and each course.

| Race and guide | Practice | Mean cycles | Third within two cycles of first | Full kit | Test report |
|---|---|---:|---:|---|---|
| [The Breakyard](index.html?field=cinder) · [Cinder](CINDER.html) | [Swerve out of a shot](index.html?field=cinder&practice=trial) | 9.56 | 199/224 | [PDF](output/pdf/Cinder.pdf) | [Combat](playtest/cinder/README.md) |
| [The Canopy Run](index.html?field=bloom) · [Bloom](BLOOM.html) | [Land on a flower](index.html?field=bloom&practice=trial) | 9.90 | 213/224 | [PDF](output/pdf/Bloom.pdf) | [Routes](playtest/bloom/README.md) |
| [The Mirror Mile](index.html?field=vesper) · [Vesper](VESPER.html) | [Turn on ice](index.html?field=vesper&practice=trial) | 8.82 | 219/224 | [PDF](output/pdf/Vesper.pdf) | [Steering](playtest/vesper/README.md) |

Each row summarizes 224 one-lap AI races with four cars. Each also has 224 matched controls with its course effects disabled. Fields differ between worlds. Compare each world with its own control. Cycles measure play in the simulation. Physical play time still needs a table test.

Try Bloom first. At gate 3, ask whether someone running hot will take the longer flower route. On Cinder, swap in two armed visitors without Plated to see how often someone risks the firing lane. On Vesper, have each player point to their landing and facing before moving their token.

[Print the 36 new cards](output/pdf/World-cards.pdf) for a shared pool. Each individual kit uses pages 1–14 for the expansion including the four A4 board tiles, pages 15–28 for the rest of the game, and pages 29–35 for optional backs. Print at 100% for 25 mm hexes.

To rebuild all three in the print environment, run the following from the project root. The verification runs compare race outcomes with the saved samples and leave those files intact.

```sh
npm run build
node build-pieces.mjs
node build-atlas.mjs
node build-tabletop.mjs
node build-rulebook.mjs
node build-reference.mjs
python -c "import runpy; build=runpy.run_path('build-tracks.py')['build']; [build(only=k) for k in ('cinder','bloom','vesper')]"
pdftoppm -singlefile -scale-to 1250 -png print-tracks/cinder-board.pdf print-tracks/cinder
pdftoppm -singlefile -scale-to 1250 -png print-tracks/bloom-board.pdf print-tracks/bloom
pdftoppm -singlefile -scale-to 1250 -png print-tracks/vesper-board.pdf print-tracks/vesper
python build-table-assets.py
node build-worlds.mjs
python build-world.py cinder
python build-world.py bloom
python build-world.py vesper
python build-world-cards.py
npm test
node playtest/cinder/run.mjs verify
node playtest/bloom/run.mjs verify
node playtest/vesper/run.mjs verify
```

## Brine

[Race The Saltworks](index.html?field=brine) · [Illustrated guide](BRINE.html) · [North basin practice](index.html?field=brine&practice=rough) · [Four-player print kit](output/pdf/Brine.pdf) · [Playtest results](playtest/brine/README.md)

Open [the race](http://127.0.0.1:4173/?field=brine) to drive Sandrail against Dredger, Riptide and Ghostlight. The new terrain uses the gear and heat tracks. Each orange Rough hex costs 2 heat above gear 2, or 1 with Grip. Two paved causeways skirt the salt. Between gates 2 and 3, compare a cool crossing in gear 2 with a fast run on the long route. Any rig can race here.

[Practice the north crossing](http://127.0.0.1:4173/?field=brine&practice=rough) with stock tires, Salt Cleats or a paved detour. Press Submit and Pass on all five reveals. The practice buttons reset the stack. In a full race, automatic Pass pauses before a human would enter Rough at speed.

Print pages 1–14 if you have hands, cars and the base rules. Pages 15–28 supply these and pages 29–35 add optional backs. The [board guide and tiles](print-tracks/brine.pdf) use four landscape A4 sheets at 100% and the same 25 mm hexes as earlier sets. A [single sheet](print-tracks/brine-board.pdf) is available too.

To regenerate Brine, run these commands in the print build environment. The guide replays the practice lines with the live rules. The smoke test leaves the saved 1,632-race study intact.

```sh
npm run build
node build-pieces.mjs
node build-atlas.mjs
node build-tabletop.mjs
python -c "import runpy;runpy.run_path('build-tracks.py')['build'](only='brine')"
pdftoppm -singlefile -scale-to 1250 -png print-tracks/brine-board.pdf print-tracks/brine
python build-table-assets.py
python build-brine.py
node build-brine.mjs
npm test
node playtest/brine/run.mjs smoke
node playtest/brine/summary.mjs
```

## Aerie

[Race the Bell Run](index.html?field=aerie) · [Illustrated guide](AERIE.html) · [Gate 3 practice](index.html?field=aerie&practice=bank) · [Set design and research](playtest/aerie/DESIGN.md) · [Four-player print kit](output/pdf/Aerie.pdf) · [Playtest results](playtest/aerie/README.md) · [Starting grid trials](playtest/aerie/GRID.md)

On the local server, open [the race](http://127.0.0.1:4173/?field=aerie) to control Kestrel against Thunderhead, Harrier and Nightjar. Start with three Forward cards. Pass on the first two. On the third, compare Pass with Swerve Right. The car lands in the same place with a different heading. Once everyone has shifted, the next stack starts from that heading. To try visitors, keep the track and change builds in the Garage.

Use pages 1–14 with existing hands and car tokens. The [board pack](print-tracks/aerie.pdf) uses four landscape A4 sheets with 25 mm hexes. A [one-piece board](print-tracks/aerie-board.pdf) is also available. Pages 15–28 of the kit add race control, car tokens, the base rules and four hands. Pages 29–35 add matching backs for secret choices.

The set adds a driver and a frame for each courier crew, plus an engine, tires, a body and a utility. Ramp placement lives in `track-catalog.mjs`. `aerie.mjs` supplies the geometry to the route planner and generated game. The field uses `printed-parts.mjs` and `garage-stats.js`. The guide replays two opening responses from the third ramp using the playable engine.

To regenerate the Aerie set in the print build environment, run the following from this directory. The track export regenerates only Aerie. The two simulation commands replace the saved race sample and check the five start grids.

```sh
npm run build
node build-pieces.mjs
node build-atlas.mjs
node build-tabletop.mjs
python -c "import runpy;runpy.run_path('build-tracks.py')['build'](only='aerie')"
pdftoppm -singlefile -scale-to 1250 -png print-tracks/aerie-board.pdf print-tracks/aerie
python build-table-assets.py
python build-aerie.py
node build-aerie.mjs
npm test
node playtest/aerie/run.mjs
node playtest/aerie/grid.mjs
```

## Overpass

[Race on Crossroads Eight](index.html?field=overpass) · [Alternate field](index.html?field=alternates) · [Table replay](TABLE.html) · [Balance and playtime results](playtest/README.md)

Open these pages through the local server. In the Garage, load either set of four rigs or mix individual parts. Check heat capacity and turns before spending the last point. Warnings identify cards without the matching weapon or driver. In the replay, compare Switchblade’s Boost to Brake while everyone else makes the same choices. Both outcomes use the live engine.

- [Four-seat kit](output/pdf/Overpass.pdf) includes the rules, board, two fields, four hands and matching dashboards. Print 1–28 at actual size on A4. Include 29–35 for backs if playing without opaque sleeves. Add 36–43 for the alternate field.
- [Two-page update](output/pdf/Overpass-update.pdf) is for owners of the full previous card library. It contains nine new designs, the two replacements and the build list.
- [Card library through Overpass](OUTRUNNERS-CARDS.pdf) includes duplicate parts for First Grid, one hand and matching backs. Print extra copies for duplicate custom builds.

The table images [before](output/reveal.jpg) and [after driving](output/drive.jpg) are rendered at 4 pixels per millimeter. The layout assumes a 114 × 82 cm surface with spare cards in hand. Dashboard and token images come from the assembled PDF. To rebuild, run `npm run build`, `node build-print.mjs`, `python build-card-proof.py`, `python build-table-assets.py`, `node build-replay.mjs`, `python build-overpass.py`, then `python build-update.py`. The print build uses Windows fonts, ReportLab, Pillow, pypdf and Poppler. Serve TABLE.html to view the regenerated state.

## Physical play

[Tabletop 0.6 and cut sheets](TABLETOP.html) · [Rulebook source](TABLETOP_RULES.md) · [Four printable references](PLAYER_REFERENCE.html). Use the current card sheets linked in section 11. Run `node build-print.mjs` to rebuild the handbook and decks.

## Run

Requires Node.js with no package dependencies. Run `npm start`, then open http://127.0.0.1:4173/. Reloading resets the race. Setup selections apply when you click **New race**.

## Play

**Tabletop** opens by default. Select a car to check its dashboard and equipment. Enlarge a card to read the printed rules and check its live cost before playing it. **Follow car** zooms in on the current position. Gear, damage, heat, spent cards and checkpoint markers update automatically. Multiple human seats share one operator's screen. Only AI choices are private.

The printed boards and cards are bundled. To refresh their images after updating the print files, run `node build-pieces.mjs` and `python build-table-assets.py` in the print build environment.

The game opens with the illustrated Starter field. Switch **Track art** off or on during a race without affecting the board. This preference is saved in your browser. Select a driver or frame picture to view it at full size. Basic cars have no equipment artwork. The [track atlas](ATLAS.html) includes all 20 locations and their histories.

**Drivers** sets each seat to Human, Reckless, Planner, Opportunist or Conservative independently of the build. **All human** restores manual testing. AI stacks commit before you plan. Responses use only public positions and the current reveal. AI drivers handle their own shifts, recovery headings, Focus and Signatures.

**Garage** opens 80 presets, four mixed builds and a six-slot editor. The initial field is Speed, Handling, Hunter and Express. Pick each car’s Reserve and optional Signature, then select **Start race**. Open the driver and frame line on a car to inspect equipment. Select actions first for matching modifiers. Overdrive can be armed before choosing a spent action. Focus reactions prompt during resolution. Perfect Line prompts before a reveal when a different order is possible. You can keep your existing stack.

1. Choose Circuit, Cars, Laps and Builds. Reserve selects Burst or Coolant for all starter cars in this prototype. Optional pits work on Foundry Road. The starter field repeats above four cars. Loading an expansion in the Garage fills the next four seats with visiting rigs.
2. Start at gear 1 with three movement cards. Stack length is base speed + gear − 1: normally 3/4/5/6/7. Programmed turn limits are 1/2/2/2/0, before build modifiers. **Fill with forward** completes a stack.
3. Submit all stacks. Only the next card is revealed. Choose your responses and press **Reveal responses** to see everyone's choices together. Press **Drive** to resolve them and inspect the changes. The compact view combines these steps. **Run to next conflict** skips individual reviews and passes for human drivers.
4. Brake consumes only that card without moving or rotating. Swerve replaces it with a Left/Right turn-and-move. Boost, Swerve and Draft each exhaust on use. Boost and Burst cost 3 heat before reductions. Starter actions and reserves use their printed costs and limits.
5. Repeat reveal, response and movement until the stacks are done. Shift only at cleanup. Up normally adds 1 heat; Down cools 2. Double Down pays exertion before cooling. Gear 1 clears heat; sharing a hex blocks Up.

First-gear-only contact is harmless. Rubbing costs 1 hull and exchanges headings. Head-on and pileups cost 2 hull and stop that cycle. Walls cost 1 hull and 1 heat and stop movement. No base bounces; wrecks recover at cleanup.

**Run to next conflict** explicitly passes for human drivers through clean cards and pauses for a human Launch decision or marked terrain. **Undo step** restores the previous state. Finishers leave traffic; after a four-player podium, the remaining car receives fourth place. Same-move finishes tie. After the podium, remaining drivers may agree to share their place.

## Rules and components

- [Complete handbook](RULES.html), [current rules](TABLETOP_RULES.md), [browser v0.4 archive](RULEBOOK.md).
- [Starter builds](STARTER_RULEBOOK.md), [current card sheet](STARTER_KIT_CARDS.html), [card data](STARTER_KIT.json), [theme](STARTER_THEME.md).
- [Track atlas](ATLAS.html), [earlier six-track gallery](simulation-results/balance-tracks/TRACKS.html), [layering framework](LAYERING_FRAMEWORK.md), [backlog](BACKLOG.md).

Play is local with one person entering all choices. Refreshing resets the game. The older browser v0.4 handbook chapters document a previous release.

## Development

Run `npm test` for legacy and current prototype regressions. Run `npm run build` after changing simulation-engine, card or track sources. The browser uses **prototype-engine.js** and generated **browser-core.js / prototype-data.js**, built from the tabletop simulation chain with interactive decisions in interactive-build.mjs. **engine.js** remains the historical simulation input.

Run `node reactive-checks.mjs` for directed reactive checks and `node reactive-suite.mjs` for the latest representative subset. Its [report](simulation-results/reactive-timing/REPORT.md) covers 166 races and 51 checks. Older post-stack reports are historical comparisons: [base speed](simulation-results/base-speed/REPORT.md), [starter set](simulation-results/starter-set/REPORT.md), [Road/endurance](simulation-results/road-course/FINDINGS.md), [six-track balance](BALANCE_AND_TRACKS.md). Use the corresponding suite script to reproduce each; those results do not establish current timing balance.

[Illustrated piece templates](PIECES.html) include editable cards, matching backs, dashboards and tokens. Run `node build-pieces.mjs` after rebuilding the prototype data to refresh card text.
