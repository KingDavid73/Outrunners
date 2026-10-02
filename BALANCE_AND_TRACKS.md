# Track lab and modest tuning pass

October 1, 2026. One adjusted configuration was compared with the previous values. These are simulation implementations; the playable browser still uses its earlier engine. Maps are collected in [the track gallery](simulation-results/balance-tracks/TRACKS.html), with geometry in TRACKS.json.

## Trial values

| Card / rule | Previous | Adjusted trial |
| --- | --- | --- |
| Bulwark frame | 8 base hull | 7 base hull |
| Dax driver | Keep incoming heading after ordinary rubbing at any gear | Keep incoming heading at gears 1–3; normal heading exchange at gears 4–5 |
| Gate Reader | Remove up to 1 heat at each newly earned checkpoint | Remove up to 2 heat |
| Lapper | Refresh spent engine special on each nonfinal completed lap | Also remove up to 2 heat |
| Pit service | Repair up to 2 hull | Repair up to 3 hull |

Points, base speed, steering allowances, weapon damage/charges, action costs and wreck recovery stay at their previous values. Armor still adds hull after applying the frame value. Dax never changes severe-contact stopping or damage. Harmless gear-1 sharing remains harmless. Cooling cannot go below zero.

Lapper's cooling happens at a completed nonfinal lap even if the engine special was already ready. It does not activate on the first start crossing, a final finish, or an intermediate rally checkpoint. Pit service still costs an entire stationary movement/action cycle, reloads a charged weapon to two charges, and does not refresh an engine special. The new adapter enforces staying still during service even if a movement/action is submitted.

This is a trial profile, not a claim that the starter box is now balanced. Historical card sheets/reports retain their original values. The adjusted profile is selected by `balanced: true` in this suite; its Bulwark starting hull reduction is applied during equipment setup.

## Courses and race formats

The catalog now contains six courses: Sprint Ring, Hex Ring, Foundry Road, and the following three additions. All support 1–8 cars in simulation. Starting positions are unique and reachable; seat rotations reduce build/starting-position confounding, but do not prove every slot equally good.

### Fourth course: Crossroads Eight

[Figure-eight map](simulation-results/balance-tracks/figure8.svg). Two lobes share a central road intersection at the same level. Cars from different approaches can enter the same central hex and use ordinary collision rules. There is no overpass, bounce rule, or special intersection priority.

Visit checkpoints 1 → 2 → 3 → 4, then enter the central finish zone. This prevents completing laps by circling only one lobe. One to five laps are supported; the comparison tested one and three, plus eight-car two-lap fields. The track is roughly three hexes wide, with the crossing naturally wider where approaches merge.

### City Scramble

[City map](simulation-results/balance-tracks/city.svg). Open connected streets and intersections offer alternate routes. Collect the three marked checkpoints in **any order**, then return to the finish in the upper-left district. Entering the finish before collecting all three does not finish the race.

Each checkpoint counts once. Leaving and reentering an already collected checkpoint gives no additional progress or checkpoint ability activation. Track three checked boxes rather than a numbered next-checkpoint marker. There is one route per race, so lap-refresh abilities do not activate. All six checkpoint orders are tested.

The bot searches shortest remaining oriented movement distance through the unvisited checkpoints and finish, rather than assuming a fixed order. Its gear and action decisions remain greedy. This is a checkpoint collection race, not a new weapon or traffic subsystem.

### Switchback Rally

[Rally map](simulation-results/balance-tracks/rally.svg). A point-to-point road with successive bends, short straights, and four ordered checkpoints. Visit 1 → 2 → 3 → 4, then reach the far-end finish. There are no laps and no return trip.

Checkpoint effects work normally. Lapper has no mid-stage refresh; that is an intentional build-selection consequence of a one-stage event. No new surface penalties, random hazards, or rally-specific car mechanics were added.

### Markings

On the three new maps, a marked zone consists of its labeled hex and immediately adjacent road hexes. **Entering** the zone earns progress; merely occupying it does not. A finish uses the same entry rule after all required checkpoints. Existing circuit tracks retain their localized directional line crossings. A pit lane exists only on Foundry Road in this test.

## Outcomes

**256/256 races finished**, with no invalid board/resource states. The suite includes three seed families and all four build/seat rotations for each four-car field; eight-car figure-eight stress uses two seed families and four rotations. Original and adjusted use the same public-board head-on avoidance policy, the same experimental checkpoint/lap drivers, and the same charged weapons.

| Field | Previous average podium gap | Adjusted average podium gap |
| --- | ---: | ---: |
| Road, three laps | 7.75 cycles | 6.83 cycles |
| Ring, three laps | 5.75 | 5.42 |
| Figure eight, three laps | 10.50 | 10.08 |
| City, single route | 3.33 | 3.25 |
| Rally, single stage | 1.42 | 1.50 |
| Sprint, three laps | 3.17 | 3.67 |
| Figure eight, eight cars/two laps | 2.88 | 4.38 |

The changes help some longer fields slightly and worsen others. Road's Yellow build averages 8.00 cycles behind the winner instead of 10.42, but durable Orange remains strong. On three-lap figure eight it averages place 1.13 after the adjustment, versus 1.00 before. The thermal/lap build is still far behind there. Cross traffic produces meaningful incidents without needing special intersection rules, while exposing recovery/build differences over repeated laps.

Rally is the closest new format: adjusted winners average 6.83 cycles and 11/12 podiums finish within two cycles. City winners average 8.58 cycles, with 6/12 podiums within two. Three-lap road winners average 28.50 cycles, with 2/12 podiums within two. Small numerical adjustments alone do not reach the podium goal across long races.

Keep the trial available for human testing, especially one-stage rally and one-lap figure eight. Do not increase the nerfs repeatedly to force these bots into equal finishes. City/rally demonstrate why race-length-specific builds matter: a lap-refresh driver contributes no refresh in those formats. A road-appropriate endurance package is not a universal starter choice.

## Verification and limits

Run `node balance-track-suite.mjs`; `node track-checks.mjs` runs the new directed checks. Full field data, per-place gaps, trigger/pit totals and unresolved items are in [results.json](simulation-results/balance-tracks/results.json), [REPORT.md](simulation-results/balance-tracks/REPORT.md) and [unresolved.json](simulation-results/balance-tracks/unresolved.json).

Tests cover unique legal starts, checkpoint reachability, unordered city progress, repeated-zone suppression, finish locks, both figure-eight lobes, actual crossing damage, tuned cooling, Dax gear restriction, pit repair and compulsory service immobility. Browser and historical base checks remain separate.

The simulation still retains historical connected-contact grouping that can join incidents across multiple hexes; the intended physical rule is hex-local. This limits collision-heavy figure-eight balance conclusions. Tie ranking is provisional, bots are not optimal human racers, and starting-slot fairness remains open. No new undefined scenario or cutoff occurred in this batch; those existing issues remain in the backlog.
