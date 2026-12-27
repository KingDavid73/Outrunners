# Mixing expansion cards

[Play the four mixed rigs](../../index.html?field=visitors&track=nexus) · [Compare tracks](../../MIXED.html) · [Print cards and dashboards](../../output/pdf/Mixed-rigs.pdf)

Keep all six slots and the 10-point limit. The course supplies its terrain. A card still does everything else it says when a terrain keyword has nothing to act on. In the Garage, “Inactive here” tells you which effects will wait for a different board. The card is legal.

For a physical comparison, use one of the fourteen four-gate world boards and keep the same builds for a second race on another world. Pages 1–4 contain seven cards per car. Pages 5–8 contain their dashboards and markers. Add the tokens, hands and rules from the world kit. Print single-sided A4 at 100%.

| Driver and frame | What to check |
|---|---|
| Sabine / Seedpod | Graft repairs hull on Bloom. On Cinder, Plated blocks the Exposed bonus instead. In both races Sabine pays 1 less heat for Swerve. |
| Lucia / Manta | Heel-toe protects fourth gear on Riviera, Sync cools after transit on Nexus, Grip reduces Rough heat on Brine and Spellbound readies Boost on Wyrm. The driver and engine still cool 2 together at required checkpoints. |
| Sela / Icebreaker | Bank a ramp on Aerie. On Vesper, use Studs to turn before moving. Check Seeker against final positions even if a target travels through a portal on Nexus. |
| Ash / Rosso | Try a driver with no terrain powers. Pollen Tires offset Crash Cage’s heat penalty. Ash can spend Focus on Unstoppable, subject to the one-spend limit. |

## Checks

1. [Equipment pairs](pairs.mjs) put every pair of the 223 garage cards that uses two different slots into a legal six-card build. All 19,322 passed. The checks compare hull, heat capacity, discounts, range of gears, stack sizes, turn caps, terrain flags and weapon supply against the card definitions. Low-cost cards fill the other four slots. The results are in [pairs.json](pairs.json).
2. [Terrain fixtures](terrain.mjs) use nine deliberately mixed cars and a control with no terrain skills. Each visits all fourteen worlds and a base checkpoint. All 150 tests passed over 410 reveals and 60 cleanup choices. For example, Lucia with Manta, Polar Dynamo, Salt Cleats, Blast Skirt and Wyrm Seal has five terrain abilities but only the relevant one applies to each arrival. Another car uses Yune, Icebreaker, Polar Dynamo, Mud Paddles, Blast Skirt and Governor. Try the same build on all three new boards. Lantern and Paddle depend on terrain. Regulator works on any board and stacks with a Pad.
3. [Custom races](custom.mjs) ran 680 four-car races, totaling 29,414 reveals. Races lasted 4–15 cycles. The four printable cars ran 16 times on each of 20 tracks with seats and profiles rotated. Another 72 custom builds ran once on every track. As a group those 72 used all 223 cards, both Reserve choices and all ten Signatures. Some pairings intentionally have abilities without the usual supporting equipment. Checks include legal moves, responses, targets, terrain events, meter bounds, positions and podium completion. [Full records](custom.json) preserve builds by card ID, both Reserve choices across the sample, drivers, seeds and event counts.

These checks cover every two-slot pairing at setup. Later gameplay tests sample combinations of six cards, an optional Signature, turns, opponents and terrain. The [separate preset study](README.md) compares race results. A card that contributes little on a particular board can still work as written.

## Swapping parts

[Try these setups](../../MIXED.html#exchange) with a four-player kit. Keep all four drivers, Signatures and Burst reserves in place. Trade the indicated cards between the first and fourth players. Each car still costs 10 points and all 24 pieces of equipment stay in play. A frame trade changes the token you use. Keep the heading triangle and player number clear.

The [runner](exchange.mjs) tested each kit on all three new boards. It rotated the four builds and four AI profiles independently, using seed 20270123. The [576 results](exchange.json) cover 16 races per board per setup. Each cell below shows the two drivers’ shares of first place across 48 races. Ties split the credit.

| Drivers, in order | Original | Trade frames | Trade tires | Trade both |
|---|---:|---:|---:|---:|
| Yune / Vell | 38.5% / 18.8% | 39.6% / 20.8% | 41.7% / 21.9% | 39.6% / 21.9% |
| Skeet / Lulubelle | 30.2% / 16.7% | 42.7% / 19.8% | 31.3% / 10.4% | 42.2% / 18.2% |
| Iso / Prime | 42.7% / 15.6% | 28.1% / 17.7% | 38.5% / 16.7% | 30.2% / 13.5% |

Try [Iso in Redshift and Prime in Vector](../../index.html?track=axiom&crew=axiom&swap=frames) against the [original field](../../index.html?track=axiom&crew=axiom&swap=stock). Across the three tracks, the biggest gain from that trade went to Servo Nine, whose build stayed the same. His share went from 22.9% to 36.5%. In the [separate Regulator test](../axiom/README.md#regulator), Iso kept the same share with cooling disabled on that keyword. Keep the printed builds intact for a human rematch. The AI samples cover one set of opponents for each driver and give little evidence for a universal adjustment.

## Reproduce

Run from the project root after building the prototype. The commands below verify the saved samples. Use the optional `--save` flag on the pair, custom, or exchange scripts only to replace their results deliberately.

```sh
node playtest/compatibility/pairs.mjs
node --test playtest/compatibility/terrain.mjs
node playtest/compatibility/custom.mjs
node playtest/compatibility/exchange.mjs
```

