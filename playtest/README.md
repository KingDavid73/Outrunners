# Four-player race tests

**Play Sprint Ring to learn, then run Crossroads Eight for a competitive test.** Eight had the closest starting positions by win share, just five ties for first in 200 races and 191 podiums within two cycles. Sprint was about half as long, but 82 of its 200 races ended in a tie for first.

All **1,600 races finished**. Third crossed within two cycles of first in **1,460 races (91.25%)**. The four cars averaged 9.2 cycles per race, with 44.3 simultaneous response windows. A 45-cycle cutoff caught no stalls. The longest race took 23 cycles.

## How much time to set aside

Each row covers 200 races. A cycle runs from programming through the last revealed move and cleanup. A step is one simultaneous reveal, response and drive. Times are **estimates for four humans**, excluding setup, deck construction, teaching and breaks. The two columns show median modeled time at different assumed speeds.

| Race | Mean cycles | Mean steps | Familiar | Learning | Third within 2 cycles | Tied first |
|---|---:|---:|---:|---:|---:|---:|
| Sprint Ring | 4.2 | 14.6 | 7 min | 15 min | 99.5% | 82 |
| Sprint Ring, 2 laps | 7.4 | 31.1 | 14 min | 30 min | 97% | 53 |
| Crossroads Eight | 7.4 | 32.4 | 14 min | 30 min | 95.5% | 5 |
| Switchback Rally | 7.1 | 32.3 | 14 min | 29 min | 96% | 13 |
| Hex Ring | 7.9 | 35.8 | 15 min | 33 min | 97.5% | 20 |
| City Scramble | 9.6 | 50.7 | 18 min | 40 min | 87.5% | 7 |
| Foundry Road | 10.5 | 52.6 | 21 min | 45 min | 89.5% | 14 |
| Foundry Road, 2 laps | 19.5 | 105.3 | 40 min | 86 min | 67.5% | 17 |

The [time model](summary.mjs) budgets 34/70 seconds per cycle for planning and shifting, plus 12/28 per step. Add 5/9 seconds per bonus movement window, 12/24 per damaging contact group, 4/8 per low-speed encounter, 7/14 per shot, 6/12 per prompted reaction and 2/4 per gate or line crossing. Some groups will handle tokens in parallel. Others will spend longer checking headings or discussing rules. These assumptions need a human stopwatch test. On Eight, adding five seconds per step adds almost three minutes.

## Builds

Each row is its own field of opponents. Read percentages across a row. Each build entered 256 races against its three listed rivals. Tied winners split one win. A fourth-place car assigned last by rule has no finish time. The separate Basic control ran 64 races with identical cars and produced 52 close podiums.

| Field | First-place credit by build | Close podiums |
|---|---|---:|
| First Grid | Afterburn 24.5%, Needle 31.4%, Shiftbreaker 17.8%, Longlight 26.2% | 242 / 256 |
| Advanced | Speed 25.2%, Handling 34.6%, Hunter 17.1%, Express 23.0% | 235 / 256 |
| Overpass | Crosswind 37.5%, Breaker 14.7%, Switchblade 30.1%, Bandolier 17.7% | 233 / 256 |
| Alternate | Cutlass 11.8%, Undertow 29.0%, Bastion 34.1%, Interceptor 25.0% | 230 / 256 |
| Weapons | Tank 29.2%, Predator 27.7%, Shield 25.9%, Sniper 17.2% | 230 / 256 |
| Defense | Chassis 21.1%, Salvage 17.2%, Ace 26.7%, Decoy 35.0% | 238 / 256 |

- **Hunter** gained from picking its moments. A baseline run on `d8f3e16` gave Hunter 11% of wins against Speed, Handling and Express. With revised shooting priority it took 16% in an intermediate run, and 17% after all updates. An alternative Predator body gave 14% with revised priority. Keep the standard build for now. Multiple fixes landed during the comparison, so the final difference includes more than AI behavior.
- **Breaker** had no Last Stand saves in 256 exploratory races. Afterburner got used in 230 of 256 final races. It gives this high-hull driver a decision about pace, even if nobody can bring it down. A one-card tuning option is swapping Oversized Tires for Street Tires. That configuration reached 19% win credit in a separate batch.
- **Cutlass** took only 11.8% of its field and suffered 140 wreck events to Bastion's 19. Before improving Breach Cannon, try a human player who can time the run into its narrow firing position. **Crosswind** reached 57% on Hex Ring in its group but only 23% on two-lap Sprint. Test the same build on both courses before raising its cost.
- **Long races** caused the largest podium spread. For groups waiting on finishers, try a one-lap Road event or two separate heats with reverse finishing order for slot selection. The shorter courses give little support for a blanket catch-up rule.

## Physical checks

1. **Starting position.** Slot 3 earned 4.6% on Sprint, 46.5% on Hex Ring and 48.9% on City. A [separate 400-race trial](shifted.json) moved slot 3 one hex forward on Sprint. It then led at 41.2% on one lap and 37.8% on two. Keep the existing layout for this test. Reverse slot selection between heats and record positions. On Eight, every slot earned between 23.3% and 26.5%.
2. **Movement supply.** In 536 stacks a driver needed more than seven Forward or more than two of one turn. Keep all eight Forward and three of each turn available for constructed play. With basic cars the smaller supply always sufficed.
3. **Tracking burden.** The bots committed 11,923 Drafts. They earned 2,436 Free Up markers and spent 1,072. Test whether players remember to clear unused markers during cleanup. Count how often anyone has to ask which cards are still ready. There were 4,442 rub groups, 251 pileups and only 14 head-on events. Keep the common rub rules in view.
4. **Time a real table.** For the first two cycles on Eight, record seconds spent planning and shifting, seconds per clear reveal, extra time for contacts and how often a player needs the rulebook. Leave the cards face up after each reveal until everyone can point to the affected car. Record any marker that needs a verbal reminder. Use these observations to replace the assumed seconds in the time model.

## Reproduction

The harness calls the shipped [game engine](../prototype-engine.js) and [bot controller](../bots.js) under Node 24.14.1. The same two seeds, 20261227 and 719723, cover every race configuration. Four cyclic build rotations cross four independent rotations of Reckless, Conservative, Planner and Opportunist, giving 32 races per constructed group and layout. Basic uses four profile rotations per seed. All equipped cars use Burst and pits are off. Tests end at the four-player podium with ties preserved. Every completed race checks legal target selection, four retained car records, bounded hull and heat and one total unit of winner credit. The limited seeds, bot policies and fixed opposing builds constrain what can be inferred about humans and custom decks.

Run from the project root. The first command prints the saved results. The others create local comparison files.

```sh
node playtest/summary.mjs
node playtest/benchmark.mjs rerun
node playtest/summary.mjs rerun
node playtest/benchmark.mjs grid-test --stagger
node playtest/benchmark.mjs tires Crosswind,Breaker/T01,Switchblade,Bandolier
```

[Current results](results.json) include the source fingerprints, preset cards, profile and seat, finish stamps, actions, event counts and flags. A second run reproduced all 1,600 race records. [Baseline](baseline.json) records four illegal Pulse responses in 576 starts on `d8f3e16`. All four cases finished in the updated engine. [Exploratory comparisons](variants.json) include intermediate source fingerprints, variants and any failures. They are excluded from the final totals.
