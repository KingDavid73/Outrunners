# Foundry Road — checkpoint, lap and pit experiments

Experimental add-on to [First Grid](STARTER_SET.md), October 1, 2026. These mechanics run in the simulation candidate; the browser remains on its historical rules. Source cards and their values remain provisional.

## Course

[Foundry Road map](simulation-results/road-course/TRACK.svg) is a three-hex-wide loop with a fourteen-hex centerline straight, offset sections, tight bends and a one-hex-wide pit lane alongside the start straight. It is a road course rather than a circular ring. Geometry and ordered directional gates are saved in [TRACK.json](simulation-results/road-course/TRACK.json).

Crossing a correctly ordered gate generates one event. Staying on a gate or crossing it backward does not activate these abilities. The pit route crosses the same start/finish cut; it never grants a free lap. As in the base game, the first start-line crossing starts racing rather than completing a lap.

Compare **1, 3 and 5 laps** to distinguish short-race specials from repeatable endurance value. Six seed families with four starting-seat rotations are used for each four-car field. Eight-car stress fields repeat the builds beyond physical starter inventory.

## Proposed cards

| Card | Type / cost | Text |
| --- | --- | --- |
| D05 — Gate Reader | Driver / 2 points | When you cross your next required checkpoint, remove 1 heat. |
| D06 — Lapper | Driver / 2 points | After completing a lap, refresh your used engine tuning special. |
| U03 — Capacitor Pulse | Weapon / 2 points | Two charges. Action: spend one charge and add 1 heat; choose a car in the adjacent hex directly ahead. After action movement, if it remains in that hex, it loses 2 hull. |

Gate Reader triggers on checkpoints 1/2/3, not the start/finish line. No persistent “on checkpoint” state or extra counter is necessary: ordered progress already limits repeated activation. Gear-1 heat clearing still applies, so the ability can have zero benefit at low gear.

Lapper uses the existing ready/spent marker. No refresh from merely crossing the start line, wreck recovery, or sitting in a pit. A final-lap finish grants no usable refresh in these tests. Tuning stays the same; this ability does not choose a new alternative. Lap-based limits/refresh are intentionally distinct from once-per-race specials.

Capacitor Pulse inherits Pulse's locked car/hex target, miss and simultaneous-hit rules. A legal shot spends charge and heat even if it misses or its cost wrecks the shooter. Invalid selection does not spend a charge. There is no unlimited ordinary Pulse fallback after the weapon is empty. Wreck recovery does not reload it. This extra ammunition tracker belongs only to vehicles with this weapon.

## Pit service

1. Finish movement in a pit hex and choose **Pit** as your one secret action.
2. At cleanup, if still in the lane and not stopped/wrecked, commit to service.
3. On the next cycle, stay in your hex, commit no movement cards, and Pass. You remain an obstacle and can take damage.
4. At that cycle's cleanup, if not wrecked and still in the lane, repair up to **2 hull** and reload Capacitor Pulse to **2 charges**. Ordinary shifts still occur.

There is no instant repair on arrival, cooling bonus, engine-special refresh, or parts swap. A wreck cancels service and follows normal wreck recovery. Use one service marker during the waiting cycle; no pit order tracker or queue subsystem. Several cars can occupy the lane under base contact rules.

The test bot seeks pits on its finish approach only when another lap remains and its charged weapon is empty or hull is at/below half capacity. This is a deliberately simple service policy, not an optimal decision about whether ammunition will repay the lost time.

## Comparisons

- **Starter:** original four mixed presets, Burst tuning.
- **Lap/checkpoint:** Gate Reader replaces Purple's Iri; Lapper replaces Yellow's Sol. Yellow downgrades Street Tires to Standard to keep its build at ten points.
- **Charged/no pit:** those drivers plus Capacitor Pulse replacing Blue/Orange's ordinary Pulse, same two-point slot cost.
- **Charged/pit:** identical charged builds with pit service enabled.

The driver comparison changes ability packages and Yellow's tires; it is not a pure single-variable estimate of refresh strength. All other starter effects, turn quotas, base speed and wreck rules remain. Any emerging advantage still needs points testing and human play.

## Questions this should answer

Does Arrow finally have useful straights? Does Gate Reader reduce heat often enough to justify losing a Swerve discount? Does a recurring Burst reward Lapper on long races? Does a limited weapon make service worthwhile? Do pits help damaged cars despite full-hull wreck recovery? Do podium gaps grow across laps, or do build interactions keep racers close?

Read the [simulation report](simulation-results/road-course/REPORT.md) for results and per-build/per-place metrics. Historical connected-contact grouping remains a limitation; the intended physical hex-local pileup rule is not yet matched by this engine.
