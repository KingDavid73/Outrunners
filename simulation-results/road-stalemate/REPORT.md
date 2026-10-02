# Foundry Road, lap triggers and pit service

2 races, 35 directed checks. All use base speed 3, initial gear 1, 1/3/5 laps, max-straight base steering, post-stack actions and exerted double downshift. Foundry Road: seat-rotated mixed starter builds, 1/3/5 laps; starter, trigger drivers, charged weapons without pits, and charged weapons with pits. Eight-car stress uses 3 laps.

| Field | Track | Finished | Winner cycles | Podium gap | Within 2 | Mean heat | Wrecked/entrants | Specials used |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| original-policy | road | 0/1 | n/a | n/a | 0 | 0.64 | 7/8 | 8 |
| visible-head-on-avoidance | road | 1/1 | 26.00 | 9.00 | 0 | 1.25 | 7/8 | 8 |

## Mixed fields: seats rotated, ties share wins

| Field | Track | Build | Entries | Mean place | Win share | Mean finish cycle | Gap behind winner |
|---|---|---|---:|---:|---:|---:|---:|
| original-policy | road | Blue | 0 | n/a | 0.00 | n/a | n/a |
| original-policy | road | Purple | 0 | n/a | 0.00 | n/a | n/a |
| original-policy | road | Orange | 0 | n/a | 0.00 | n/a | n/a |
| original-policy | road | Yellow | 0 | n/a | 0.00 | n/a | n/a |
| visible-head-on-avoidance | road | Blue | 2 | 5.75 | 0.00 | 38.50 | 12.50 |
| visible-head-on-avoidance | road | Purple | 2 | 4.25 | 0.00 | 36.00 | 10.00 |
| visible-head-on-avoidance | road | Orange | 2 | 1.50 | 1.00 | 29.00 | 3.00 |
| visible-head-on-avoidance | road | Yellow | 2 | 6.50 | 0.00 | 38.50 | 12.50 |

## Rules under test

- D05 Gate Reader (2 points): replace Purple driver; remove one heat on each correct ordered checkpoint crossing. D06 Lapper (2 points): replace Yellow driver, drop Street Tires to Standard to preserve 10 points; refresh spent engine tuning at each completed nonfinal lap, never on the first start crossing. Other starter cards unchanged.
- U03 Capacitor Pulse (2 points): replaces Blue/Orange Pulse; two charges per race, one heat and two hull damage per locked adjacent shot. Costs spent even on misses; no regular Pulse fallback when empty. Wreck recovery does not reload.
- Pit: end an action phase on the green lane and choose Pit instead of another action. If still in the lane and not stopped/wrecked at cleanup, commit service. Next cycle stay put, Pass, and at cleanup heal up to two hull and refill Capacitor Pulse to two charges. No engine-special refresh or free instant repair. Other cars can still hit the servicing car; a wreck cancels service and follows base recovery. Ordinary shifts remain available.
- Greedy pit policy seeks service near the finish approach with empty ammo or at/below half hull, only with a later lap remaining. It values eventual replenishment without optimizing whether a shot/pit wins the race. Ending in the lane is checked again at cleanup.
- New driver/weapon definitions are experimental replacements, not changes to the shipped First Grid card file. Comparing lap-checkpoint against starter changes both driver effects and Yellow tires. Do not claim it isolates only lap refresh.

## Limits

- Reproduce: node road-suite.mjs. Engine adapters are simulation-only; browser remains unchanged. Road map and localized directional gates are saved in TRACK.json and TRACK.svg.
- Six seed families and four seat rotations per field; eight-car fields repeat builds beyond box inventory. Gates are reachable from all road cells in at least one orientation; an outward-facing car may need base wall recovery.
- Bot choices provide tie-break variation, not random ability outcomes. Base turn quotas, committed stacks, and collision consequences remain. The planner targets ordered gates and explicitly seeks the pit when service is indicated.
- Historical connected-contact grouping still differs from intended hex-local pileups. Pit service/charged-weapon integration needs human testing. Finishes record tied ranks and fractional wins; per-place gaps are in results.json.
- Wreck recovery is still full hull at gear 1 with three movement. Pit repairs may be less valuable than accepting a wreck under that generous base. No elimination or damage-carryover rule was added.
