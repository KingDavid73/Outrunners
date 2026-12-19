# Driver styles • Tabletop 0.5

One aggressive car won often despite frequent overheating. A whole field driving aggressively created far more contact for almost the same winning pace. Keep the profiles for future comparisons. No gameplay or card changes were made.

## Who drove?

Each bot plans its stack within the same gear and turn restrictions. They vary how much they avoid potential head-on starts, when they shift, and how they value current responses. Only their preferences change. They see public positions and this step's revealed movement, and choose together assuming opponents follow those cards.

| Style | Driving priorities |
|---|---|
| Reckless | Push Up at higher heat, favor Boost and Burst, tolerate contact, avoid braking. |
| Conservative | Back off earlier, avoid traffic and overflow, favor Brake and cooling. |
| Planner | Prefer the programmed line and save Swerve before the last card. This is a preference, with no search of future reactions. |
| Opportunist | Prioritize drafting and firing, accept moderate contact and favor an opening over braking. |

## Mixed field

One of each style in each of 160 races. Ties share win credit and average tied places. The sole unfinished driver receives fourth. Counts below are per entrant through podium resolution, so early finishers have fewer opportunities. Boost includes Burst.

| Style | Win share | Mean place | Boost | Brake | Swerve | Draft | Overheats | Wrecks total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Reckless | 40.9% | 2.07 | 6.00 | 3.48 | 3.61 | 1.13 | 1.43 | 22 |
| Conservative | 19.3% | 2.62 | 3.02 | 5.40 | 2.69 | 1.70 | 0.19 | 2 |
| Planner | 21.1% | 2.75 | 3.44 | 4.93 | 1.99 | 1.53 | 0.23 | 1 |
| Opportunist | 18.6% | 2.56 | 3.42 | 4.76 | 3.23 | 2.04 | 0.42 | 5 |

| Course | Reckless | Conservative | Planner | Opportunist |
|---|---:|---:|---:|---:|
| Sprint | 21.7% | 32.5% | 7.1% | 38.8% |
| Road | 46.3% | 16.3% | 27.5% | 10.0% |
| Eight | 58.8% | 8.8% | 22.5% | 10.0% |
| Rally | 37.1% | 19.6% | 27.5% | 15.8% |

Reckless won 39.1% with basic cars and 41.4% with presets. Its average cycle-start gear was 2.28 versus 2.41 for Planner. Extra movement and less braking deserve separate tests before changing gear or damage rules. Planner braked after spending Swerve 86 times versus 189 for Reckless and 215 for Opportunist. Holding Swerve helped avoid that sequence but had no clear overall advantage.

## Field comparison

| Four-driver field | Races | Winner cycle | Gap to third | Within two | Windows | Rubs per race | Severe incidents per race | Wrecks per race |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Original bots | 40 | 6.78 | 1.38 | 85% | 39.5 | 0.90 | 0.08 | 0.05 |
| One of each | 160 | 6.87 | 1.04 | 90% | 37.6 | 1.99 | 0.12 | 0.19 |
| Four Reckless | 40 | 6.83 | 1.28 | 87.5% | 35.0 | 3.38 | 0.78 | 0.75 |

All 240 reached the podium. No invalid board or resource states were flagged. Severe incidents count head-on and pileup events. Windows exclude extra hexes resolved inside a step. More crowded contacts could cost table time even when there are fewer reveals.

## Reproduction and limits

Run `node profile-suite.mjs` for the controls and mixed fields, then `node profile-suite.mjs --reckless` for the stress run. Raw outputs are [mixed and controls](profile-results.json) and [stress races](reckless-results.json). Filter offset −1 for controls, 0–3 for mixed and −2 for stress. The inherited runner records complete only when all four cross. Use at least three finish stamps to check podium completion.

Sprint, Foundry Road, Crossroads Eight and Rally each ran one lap or stage. Two seeds each used one basic field and four seat rotations of starter builds with Burst. Each scenario had four profile rotations, so every style tried every starting seat and every starter build equally often. The two seed families vary neighbor order but do not cover all permutations. Controls matched prior v0.5 windows and podium gaps. Bots use seeded scoring noise, with streams diverging when options change. Results describe these preferences against these opponents. Short races, simplified prediction and no human negotiation limit generalization.

Recommended next comparison • Keep all four profiles and vary just Reckless's Boost preference, then its braking penalty. Use the same four rotation schedules. Test whether drivers who take similar risks without the Boost preference still outperform on Eight. No new balancing rule is justified by this batch alone.
