# Stompy / Racing through traffic

[Print the six cards](STOMPY.html) · [Drivers and Mammoth](DUAL_FOCUS.html) · [Primary data](stompy-results.json) · [Follow-up data](stompy-extra.json)

**Start with Express.** Ash, Mammoth, Industrial Diesel, Oversized Tires, Freight Train and Ram Plate. Give it a crowded lane and a long exit. The other option, Tank, uses Ash, Rolling Fortress, Cooling Engine, Standard Tires, Freight Train and Unstoppable. Both cost 10 points and carry no weapon. Costs and slots are provisional. Ram Plate and Unstoppable use the utility mount so neither can be paired with a weapon in this test.

## Can contact win a race?

Four cars, one lap. Each comparison reuses 36 starts across Foundry Road, Crossroads Eight and Hex Ring. Four seat rotations and three rival orders per course. Each race includes Kit / Speed, Vera / Handling and Zed / Hunter. All have the same underlying Opportunist response policy with equipment-specific decisions. The heavy bot rewards predicted rubs when above two hull, especially in gear four or higher. It still penalizes predicted head-ons and pileups. Its stack planner optimizes racing progress. It does not hunt a victim across cycles or see secret actions.

| Contact-seeking field | Heavy wins | Speed | Handling | Hunter |
|---|---:|---:|---:|---:|
| Express | 13.5 | 7 | 13.5 | 2 |
| Tank | 7 | 12 | 10 | 7 |

| Variant | Wins / 36 | Mean place | Rubs | Opposing hull lost in rubs | Rival wrecks from rubs |
|---|---:|---:|---:|---:|---:|
| Express, ordinary racing | 8 | 2.56 | 37 | 51 | 2 |
| Express, seek | 13.5 | 2.19 | 74 | 94 | 3 |
| Express, seek without Freight Train | 14.5 | 2.17 | 75 | 75 | 2 |
| Express, seek without Mammoth ability | 9 | 2.36 | 74 | 96 | 4 |
| Tank, ordinary racing | 7 | 2.58 | 41 | 47 | 1 |
| Tank, seek | 7 | 2.47 | 78 | 94 | 5 |
| Tank, seek without Freight Train | 7 | 2.54 | 79 | 79 | 3 |
| Tank, reserve Focus for Unstoppable | 7 | 2.47 | 79 | 93 | 4 |

Rubs include incidental contact. Damage counts actual hull lost by the other participant, including the basic collision penalty. A wreck here means that rub depleted the rival's remaining hull. No credit for a later weapon hit, wall or pileup. Tied wins split credit. Count through the podium step.

Mammoth kept a different heading 39 times. Turning off both its heading and bonus movement protection cut wins even though rival damage increased. Express earned 6.5 wins on Hex Ring, 4 on Road and 3 on Eight. These 12-start samples suggest a useful track contrast for tabletop play.

Freight Train triggered 22 times for Express and 17 for Tank. Neither gained wins versus leaving the slot blank. Keep damage unchanged until a human tries it. No Ram Plate saves and only one Oversized Tires save in the two seek fields. These bots avoid head-ons and walls. Ash used Repair 46 times in Tank, leaving no opportunity for Unstoppable. Reserving all Focus for Unstoppable produced 17 uses, four own wrecks instead of zero, and identical win credit. Try a driver who can bank Focus before contact.

## When to use the one-shot Burst

| Policy | Express wins | Tank wins | Express unused | Tank unused |
|---|---:|---:|---:|---:|
| Strong opening preference | 16.5 | 5.5 | 0 | 0 |
| Normal scoring | 13.5 | 7 | 0 | 0 |
| Available from cycle 2 | 11.5 | 8 | 4 | 1 |
| Available from cycle 5 | 6 | 7 | 5 | 6 |

Only the heavyweight's Burst policy changed. The opening bias produced a cycle-one Burst in all 36 starts per build. Normal scoring already spent it in cycle one 25 times per build. Delaying access is a bot decision for this test. Players have Burst from the start. Unused includes cars still running at the podium cutoff. Tank's best win count came from waiting one cycle, but its mean finish was a little worse than normal (2.63 versus 2.47). Do not infer a universal optimum.

**Table question.** Before the opening reveal, ask the heavy driver which stretch they want to save Burst for. Afterward ask whether a rival changed that plan. If the answer is always the opening straight, try a circuit starting just before a bend before adding new timing rules.

## Reproduce

Run `node stompy-checks.mjs`, `node dual-checks.mjs`, `node stompy-suite.mjs`, `node stompy-suite.mjs --extra`, `node stompy-summary.mjs` and `node build-stompy.mjs`. The 360 primary and 144 follow-up runs all reached the podium. The harness checked zero shots by heavies and no fifth gear for Tank. The matched rows share seeds and are not independent samples. The two builds change multiple components. The simulation and print sheet are separate from the interactive prototype.
