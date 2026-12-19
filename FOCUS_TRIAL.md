# Furnace Run / Focus trial

[Printable drivers](FOCUS.html) · [Race data](focus-results.json) · [Tabletop rules](TABLETOP_RULES.md)

**Keep one public 0–2 track per driver.** The best first question for testers is “Did you ever change your intended move because of your driver?” A frequent discount can still feel like bookkeeping. Juno is the only driver with two competing ways to spend. The specialists test whether one linked pair of effects is enough.

## What translates from card games

| Pattern | Racing application | Boundary |
|---|---|---|
| [Magic aggro](https://magic.wizards.com/en/news/feature/aggro-decks-2014-09-29) trades resources for early pressure. | Vera takes heat now to afford a correction later. Try accelerating before a bend. | A Swerve still needs a legal response. No steering in fifth. |
| [Magic control](https://magic.wizards.com/en/news/feature/control-decks-2014-10-06) survives to exploit a longer game. | Ash can risk a crowded inside line. Juno can reserve protection. A future defensive part might absorb the heat from one emergency Brake. | Damage prevention leaves the collision and lost movement intact. Keep opponents playing. |
| [Planeswalker loyalty](https://www.magic.wizards.com/en/news/feature/foundations-mechanics) makes different powers compete for a common supply. | Juno can spend a checkpoint now on Guard or reach two for Surge. This gives a flexible midrace role. | No separate driver health or additional activation phase. |
| [Magic combo design](https://magic.wizards.com/en/news/feature/philosophy-combo-2017-08-04) considers speed and opportunities to disrupt a payoff. | Kit sets up Draft into Boost. A rival can break formation before commitment or leave Kit without a safe straight. Zed turns two charges into three shots. | Never cancel a committed Draft. No self-refunding shot or extra response. |
| [Flesh and Blood defense](https://legacy.fabtcg.com/en/articles/optimizing-your-defense/) forces difficult choices between blocking and retaining offense. | If Juno feels automatic, test Guard using the response slot to stop a full shot. | Test only if players find the choice weak. This would compete with Brake. |
| [Star Wars Unlimited initiative](https://www.starwarsunlimited.com/articles/launch-sequence) exchanges remaining actions for a future advantage. | A later driver could gain Focus for ending a cycle with Boost unused. | Check the existing Boost marker once. Avoid tracking consecutive Passes. |

The last two proposals are untested. Preserve one victory condition. A weapon needs to buy time or a better line for the shooter. In a four-car race, hurting the leader can just hand second place the win.

## Matched races

160 four-car fields played three ways. Mode 0 disables driver powers, mode 1 uses the first designs and mode 2 uses the printable revisions. Each track uses five possible omitted drivers, four seat rotations and four independent build rotations. Identical start, seed and equipment within each trio. All use the Opportunist response policy with two-cycle routing, plus Seeker targeting where equipped. A changed decision can change subsequent random draws. Each race runs one lap through the podium step. Tied winners split credit.

| Mode | Mean winning cycles | Podium within two cycles | Wrecks | Shots chosen |
|---|---:|---:|---:|---:|
| Off | 7.19 | 134/160 | 47 | 397 |
| First | 7.26 | 142/160 | 49 | 400 |
| Revised | 7.29 | 142/160 | 51 | 424 |

All 480 reached the podium and passed the harness checks. The eight extra close podiums are encouraging. The experiment changes the whole field together, so it cannot isolate an individual driver's contribution. Cycle counts cannot establish tabletop duration.

### Revised drivers

Each has 128 starts. Active means at least one spend. Win columns are split credits per 32 starts in that build.

| Driver | Earned / spent | Active | Speed | Handling | Hunter | Shield | Total wins | Wrecks |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Juno | 427 / 316 | 125 | 6 | 15 | 5 | 9 | 35 | 16 |
| Kit | 276 / 253 | 102 | 7 | 13 | 6 | 8 | 34 | 11 |
| Vera | 216 / 136 | 78 | 2 | 13 | 2 | 7 | 24 | 14 |
| Ash | 181 / 61 | 49 | 9 | 14 | 3 | 11 | 37 | 2 |
| Zed | 113 / 72 | 36 | 5 | 13.5 | 3.5 | 8 | 30 | 8 |

- **Juno** used 151 Surges and 14 Guards. The bot favors Boost and checks loaded Seeker threats or low hull for Guard. Ask humans when they would save the second point.
- **Kit** spent 77 points with Hunter and 53 with Handling. Draft gives a reason to stay near a rival without a standings check.
- **Vera** spent more often with Hunter than Handling yet won far less. Watch whether humans can plan a Boost into a bend. Do not lift the Swerve cap based on this sample.
- **Ash** originally spent on weapon protection in only 6 starts. Switching to automatic contact prevention raised that to 49. Wrecks dropped from 7 to 2 with win credit unchanged. Watch for deliberate wall hits to charge Focus.
- **Zed** originally needed two hits and reloaded in only 9 starts. Counting shots instead produced 36 reloads, including all 32 Hunter starts. Hunter fired 96 shots across those starts. Zed's overall win credit stayed at 30. Handling carries Vent and cannot trigger Zed at all. Treat that pairing as a deliberate negative control.

### Build and track matter

| Build | Equipment after driver | Road off → revised | Eight off → revised |
|---|---|---:|---:|
| Speed | F01 E02 T00 A01 U03 | 25 → 18 | 16.5 → 11 |
| Handling | F02 E01 T02 A01 U01 | 32.5 → 26.5 | 36.5 → 42 |
| Hunter | F04 E02 T00 A01 U04 | 1 → 9 | 8.5 → 10.5 |
| Shield | F04 E02 T00 A06 U03 | 21.5 → 26.5 | 18.5 → 16.5 |

Handling was already strong without Focus. Zed won more often in the car that disabled his power than in the car that guaranteed it. For the first human race, use the pairings on the sheet and ask whether anyone spent a shot helping someone else win. Before adjusting weapon damage, compare a Hunter who saves the last shot for a pass with one who fires whenever possible.

Run `node focus-checks.mjs`, `node expansion-checks.mjs`, `node focus-suite.mjs` and `node build-focus.mjs` from the project directory. The trial uses the simulation adapter only. The browser game is unchanged.
