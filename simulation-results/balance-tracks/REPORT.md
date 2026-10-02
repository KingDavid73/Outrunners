# One balance pass and six-track suite

256 races. Matched seeds and four seat rotations; three seed families per four-car field, two per eight-car field. Both configurations use the same public-board head-on avoidance.

| Values | Track | Finished | Winner cycles | Podium gap | Within two |
|---|---|---:|---:|---:|---:|
| original-1lap | sprint | 12/12 | 4.00 | 1.83 | 12 |
| original-1lap | ring | 12/12 | 7.17 | 1.17 | 12 |
| original-1lap | road | 12/12 | 9.75 | 3.42 | 4 |
| original-1lap | figure8 | 12/12 | 7.50 | 2.33 | 7 |
| original-1lap | city | 12/12 | 8.75 | 3.33 | 6 |
| original-1lap | rally | 12/12 | 6.83 | 1.42 | 12 |
| original-3lap | sprint | 12/12 | 12.25 | 3.17 | 6 |
| original-3lap | ring | 12/12 | 19.08 | 5.75 | 1 |
| original-3lap | road | 12/12 | 27.58 | 7.75 | 0 |
| original-3lap | figure8 | 12/12 | 21.83 | 10.50 | 0 |
| adjusted-1lap | sprint | 12/12 | 4.00 | 1.83 | 12 |
| adjusted-1lap | ring | 12/12 | 7.17 | 1.17 | 12 |
| adjusted-1lap | road | 12/12 | 9.83 | 3.50 | 4 |
| adjusted-1lap | figure8 | 12/12 | 7.50 | 2.33 | 7 |
| adjusted-1lap | city | 12/12 | 8.58 | 3.25 | 6 |
| adjusted-1lap | rally | 12/12 | 6.83 | 1.50 | 11 |
| adjusted-3lap | sprint | 12/12 | 12.25 | 3.67 | 3 |
| adjusted-3lap | ring | 12/12 | 19.08 | 5.42 | 1 |
| adjusted-3lap | road | 12/12 | 28.50 | 6.83 | 2 |
| adjusted-3lap | figure8 | 12/12 | 21.25 | 10.08 | 0 |
| original-eight | figure8 | 8/8 | 14.25 | 2.88 | 4 |
| adjusted-eight | figure8 | 8/8 | 14.50 | 4.38 | 2 |

One tuning configuration: Bulwark hull 8 to 7; Dax heading retention limited to gears 1–3; Gate Reader cooling 1 to 2; Lapper additionally cools 2 at nonfinal completed laps; pit repair 2 to 3. Other costs, charges, base speed and collision rules unchanged. Original and adjusted both use experimental trigger drivers and charged weapons.

City collects three unique checkpoints in any order then returns to finish. Rally uses ordered checkpoints and a single finish. Figure eight has a shared central crossing and four ordered checkpoints. Circuit formats use one/three laps; eight-car figure-eight stress uses two. Pit lane exists only on Foundry Road. No new city/rally service or weapon mechanics.

Full finishing fields determine cycle means; partial fields and invalid states are retained in unresolved.json. Counts and results are exploratory, with greedy bots and known collision locality limitations. These are simulation courses and modifiers; the browser engine remains on its earlier rules. Reproduce: node balance-track-suite.mjs.
