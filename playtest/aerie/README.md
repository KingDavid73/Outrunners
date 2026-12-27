# Aerie playtest

**Keep the ramps for the first table test.** Visiting cars took them in 617 of 640 starts. Races averaged almost three fewer movement reveals with the ramps open. The cost was more wrecks, and the third starting slot lagged. Bank saw play on all four ramps, but the bots struggled to turn that option into wins.

All **1,440** four-car simulations reached the podium in 12 cycles or fewer. The checks in [run.mjs](run.mjs) flagged no errors. These results describe the prototype bots playing one lap with Burst tuning and no pits. They cannot tell us whether people enjoy a crowded landing or can read the arrows at a glance.

## How the race changed

| Test | Races | Mean cycles | Mean reveals | Third within 2 cycles of first | Wrecks per race |
|---|---:|---:|---:|---:|---:|
| The Bell Run | 320 | 8.48 | 40.85 | 302 (94.4%) | 1.37 |
| Same course, ramps off | 320 | 8.73 | 43.72 | 304 (95.0%) | 1.05 |
| The Bell Run, mixed builds | 256 | 8.50 | 40.96 | 241 (94.1%) | 1.43 |
| Same mixed fields, Bank off | 256 | 8.46 | 40.70 | 237 (92.6%) | 1.39 |
| Crossroads Eight, mixed builds | 256 | 7.37 | 32.16 | 245 (95.7%) | 0.84 |
| Switchback Rally, mixed builds | 256 | 7.25 | 32.71 | 235 (91.8%) | 0.71 |

The mixed Bell Run row is a subset of the first row. Each reveal gives everyone a simultaneous response window. Compared with their matched road-only runs, **228** live races used fewer reveals, **21** used the same number and **71** used more. Wrecks went from 336 to 437. These count cars entering a wrecked state, including repeat wrecks. The comparison changes routing and traffic as well as heat, so it cannot attribute all those wrecks to landings.

The Bell Run had 24 shared firsts and a mean gap of 1.23 cycles between first and third. Budget about **17 minutes** for familiar players or **36 minutes** while learning, plus setup and teaching. Those are modeled medians using the [existing timing assumptions](../README.md) and another 2 or 5 seconds per launch. Time an actual game before planning a tournament.

## Launch and Bank

The bots launched on 3,101 of 3,660 aligned Forward reveals (85%). Every race saw a launch. At least one launch came from 1,246 of 1,280 car starts. In 70 races a car landed on a shared hex. The 136 shared arrivals below count both cars when two launch together, even in first gear. A shared arrival does not imply damage.

| Ramp hex | Launches | Of those, Banks | Arrivals on shared hexes |
|---|---:|---:|---:|
| (1, −6) | 701 | 47 | 0 |
| (8, −2) | 730 | 36 | 48 |
| (−2, 5) | 974 | 71 | 50 |
| (−8, 0) | 696 | 25 | 38 |

Kestrel and Harrier chose Bank in **179 of 898** legal windows. They used it at least once in 149 of 320 starts. Across the 288 races with a Bank build, those rigs together earned **26.1%** of first-place credit with Bank available versus **29.4%** with Bank disabled. Kestrel banked 115 times and Harrier only 64. Before changing the card cost, test whether a human uses Bank to set up the next two cards more effectively.

One useful position comes from `mixed1`, seed `20261228`, rotations `i=0` and `j=0`. In cycle 8, step 3, Kestrel banked left on the fourth ramp while Switchblade jumped straight. Both landed together in first gear for zero heat. Ask each player to point out their final facing and next destination before anyone moves the tokens. They later shared first with Thunderhead.

## Builds and starting positions

Each mixed field paired two Aerie builds with two Overpass builds. Each rig started 128 times per column. The percentages are wins per start with first-place ties split equally, so the rig rows in a column add up to 200%. The last row measures the Aerie pair's combined share of all race wins.

| Rig | Bell Run | Bank off | Ramps off | Eight | Rally |
|---|---:|---:|---:|---:|---:|
| Kestrel | 31.5% | 35.2% | 26.0% | 30.1% | 22.0% |
| Thunderhead | 35.3% | 35.4% | 25.8% | 21.5% | 35.4% |
| Harrier | 16.3% | 20.8% | 27.3% | 30.9% | 19.8% |
| Nightjar | 35.4% | 37.9% | 31.1% | 29.7% | 32.7% |
| Crosswind | 27.3% | 20.1% | 27.0% | 21.5% | 28.9% |
| Breaker | 7.5% | 6.9% | 22.7% | 17.2% | 16.4% |
| Switchblade | 28.0% | 22.7% | 12.7% | 29.3% | 26.4% |
| Bandolier | 18.8% | 21.1% | 27.5% | 19.9% | 18.4% |
| **Aerie pair** | **59.2%** | **64.6%** | **55.1%** | **56.1%** | **54.9%** |

The local advantage persisted on two older tracks. Breaker in particular lost ground when ramps opened. Harrier did much better on Eight. Try these two against Nightjar and Crosswind to see whether players can protect a weaker build by taking a different line.

On The Bell Run the first four slots took **28.0%, 29.5%, 15.4% and 27.1%** of wins. Rotate the grid between heats and watch whether the third car has a good approach to the first ramp. The Reckless profile earned 44.0% of wins, Opportunist 23.0%, Planner 18.5% and Conservative 14.5%. Treat a weak result as a reason to try a different line or driver. Two seeds and four fixed bot policies give limited evidence about human skill.

The [grid experiment](GRID.md) tested four alternative starts for C. See the [set design notes](DESIGN.md) for the source material and the tabletop questions behind the trials.

## Reproduce

Run from the repository root with the prototype built. The first command replaces [results.json](results.json). Run the second alone to inspect the saved sample.

```sh
node playtest/aerie/run.mjs
node playtest/aerie/summary.mjs
```

Each field uses two seeds, four cyclic grid rotations and four independent cyclic profile rotations. Every Aerie build meets every visiting build in two mixed fields. The full and ground tests use eight mixed fields plus one all-Aerie and one all-Overpass field. The Bank control omits the all-Overpass field because none of those cars have Bank. Eight and Rally use only the eight mixed fields. Matching holds the starting conditions constant. Different decisions during the race can change later events.

The runner checks response legality, targeting, draft selection, car counts, meter bounds, road positions, ramp alignment, landing coordinates, clear landing headings, launch heat, podium completion and win credit. The stored data includes source fingerprints, presets, bot profiles, seeds, per-seat stats and launch logs. Each launch lists cycle, step, seat, ramp number, Bank direction or empty string, gear, heat cost and shared arrival flag, in that order.
