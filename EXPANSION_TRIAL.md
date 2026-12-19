# Open Garage • Tabletop 0.5 + Crossfire

[Printable trial cards and builds](EXPANSION.html) • [Main data](expansion-results.json) • [Revised triggers](expansion-alternate.json)

Four drivers, one lap or stage, Burst tuning, 3-heat Boost, two-cycle routing. Each comparison uses 32 races across Foundry Road, Crossroads Eight, Hex Ring and Rally with two seed/order combinations and four seat rotations per course. The 320 initial and 96 follow-up races all reached third. 377/416 placed third within two cycles. No invalid board or resource states were flagged. All figures stop at the podium window. Tied wins split credit. Last counts only outright fourth, so a tie for third does not count.

## Racing alongside combat

Each field has Speed (Reckless), Handling (Planner), Ace (Opportunist) and one of four Hunters. For the 128 initial races:

| Entry | Win credit | Outright last | Wreck incidents |
|---|---:|---:|---:|
| Speed | 46.5 | 11 | 64 |
| Handling | 27 | 27 | 9 |
| Ace | 28 | 38 | 28 |
| Hunter slot combined | 26.5 | 41 | 32 |

Speed rewarded risk. Handling survived, but rarely converted that advantage into a win. Ace earned 434 Focus, spent one point on Guard 83 times and two on Surge 131 times. The bot picks Surge at full Focus above gear one if unthreatened or above three hull. It arms Guard against visible Seeker threats or at low hull. It does not see opponents' choices.

| Hunter slot | Win credit / 32 | Mean place | Last | Wrecks | Activity |
|---|---:|---:|---:|---:|---|
| Light Armor | 6.5 | 2.77 | 11 | 6 | 95/136 hits |
| Predator on wreck | 6.5 | 2.77 | 10 | 9 | 4 rewards used |
| Predator on first damage each cycle | 6 | 2.67 | 10 | 4 | 61 of 65 rewards used |
| Salvage on wreck | 6.5 | 2.77 | 10 | 8 | 3 repairs |
| Salvage on first damage each cycle | 6.5 | 2.77 | 11 | 5 | 33 repairs |
| Sniper | 7 | 2.73 | 10 | 9 | 105/138 hits |

The new trigger is more visible. Better placing is uncertain. Predator readies Boost and waives heat on the next ordinary Boost. The driver must still choose it. Salvage repairs one hull only if damaged. Both require surviving the volley. Sniper trades Light Armor for a third hex of range.

## Two armed Hunters and Speed against one test car

The test car always uses the Opportunist policy. Each alternative has 32 starts. Match Shield, Chassis and Ace to Stock. Match Decoy to Armor, which also carries Street Tires and Vent. The Decoy driver weighs Brake more heavily when within a loaded Seeker's arc, especially at low hull.

| Test car | Win credit | Last | Wreck incidents | Activity |
|---|---:|---:|---:|---|
| Stock | 9 | 10 | 10 | Light Armor and Pulse |
| Reactive Armor | 11 | 9 | 7 | 41 blocks, 35 refreshes |
| Reinforced Chassis | 9 | 8 | 15 | No severe contact reductions |
| Ace | 10 | 6 | 11 | 29 Guards and 28 Surges |
| Armor | 12 | 7 | 11 | Light Armor and Vent |
| Countermeasures for one step | 10 | 5 | 10 | 2 canceled shots |
| Countermeasures through cleanup | 9 | 4 | 5 | 12 canceled shots |

Keep the longer protection as a trial. The shield improves survival without spending a response. Reinforced Chassis needs a high-contact field before judging it. The printed sheet uses the revised triggers. The three revised effects were tested separately, not all together.

## Limits and reproduction

Fixed equipment and behavior travel together. An archetype's results describe that pairing. The repeated seeds and opponent orders are correlated. Hunters use the same two-ray-distance prediction policy extended to three hexes with a computer. Bots follow visible intentions and do not anticipate concealed responses. Race results cannot measure human enjoyment, physical handling or bluffing. No base rules, browser gameplay or existing printed sheets changed.

Run node expansion-checks.mjs, node expansion-suite.mjs, node expansion-suite.mjs --alternate and node build-expansion.mjs. Use finishes.length >= 3 for podium completion. The inherited complete flag refers to all four crossing.
