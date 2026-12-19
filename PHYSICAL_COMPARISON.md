# Tabletop 0.5 • Swerve comparison

Forty matched four-car, one-lap scenarios per version. Each course used two seeds (605000 and 605001), each with one basic field and four starter seat rotations using Burst. All 120 runs reached third place. All 40 original podium records matched the saved reactive races. No invalid resource or board states were flagged. Counts include the whole response window that produced third place. Fourth place was not required.

| Across 40 races | Reactive 0.4 | Only cap Swerve | Tabletop 0.5 |
|---|---:|---:|---:|
| Mean winner cycle | 6.60 | 6.75 | 6.78 |
| Mean third-place cycle | 7.85 | 8.18 | 8.15 |
| Mean first-to-third gap | 1.25 | 1.43 | 1.38 |
| Third within two cycles | 34 | 34 | 34 |
| Group response windows | 1,506 | 1,598 | 1,581 |
| Revealed moves available | 4,718 | 4,997 | 4,968 |
| Swerves | 592 | 479 | 481 |
| Swerves after the first per car per cycle | 138 | 0 | 0 |
| Gear-one Swerves | 366 | 278 | 280 |
| Brakes | 611 | 847 | 827 |
| Brakes later in a cycle after that car Swerved | 55 | 260 | 263 |
| Brake or Swerve per 100 available moves | 25.5 | 26.5 | 26.3 |
| Overheats | 33 | 43 | 45 |
| Wall hits | 2 | 0 | 0 |
| Wreck incidents | 2 | 2 | 2 |

## What changed with only the Swerve cap?

The cap is shared between Left and Right and resets at cleanup. Second and later Swerves accounted for 23% of the old total. In the capped races, 28 of 40 fields braked more often, 10 less often and two equally often. Brakes after a Swerve increased by 205 of the 236 additional Brakes. These are timing counts, not proof that any individual Brake replaced a Swerve.

| Course, ten races each | Brakes old → cap | Windows old → cap | Average gap old → cap | Within two old → cap |
|---|---:|---:|---:|---:|
| Sprint | 9 → 22 | 133 → 134 | 0.1 → 0.1 | 10 → 10 |
| Rally | 198 → 234 | 393 → 402 | 1.4 → 1.7 | 8 → 9 |
| Eight | 181 → 247 | 396 → 427 | 2.3 → 2.1 | 7 → 8 |
| Road | 223 → 344 | 584 → 635 | 1.2 → 1.8 | 9 → 7 |

Eight basic races went from 78 to 75 Brakes and 300 to 267 windows. The 32 starter races went from 533 to 772 Brakes and 1,206 to 1,331 windows. Results are weighted toward starter builds. The basic sample is small. No individual part can be blamed from this design.

## Interpretation

Keep the limit as a physical trial if the goal is making the timing of a correction matter. It did not reduce how often drivers changed or skipped a move. Keep repeatable Brake for now. On Road ask drivers whether they saved Swerve for a planned bend or spent it on an unexpected threat. Record repeated Brakes after a Swerve and whether the driver felt they had a meaningful alternative.

The third arm also blocks swaps before resolving local contacts, preserves stopped headings, checks multiple Draft leaders and requires heat room for Double Down. Only five of 40 scenarios differed in recorded results between the two capped arms. The bots already avoided unaffordable Double Downs. Shared tuning, legal submissions and podium stopping hold constant. Secret gestures, component handling and elapsed time require human play. The bots use the same greedy scoring throughout and do not deliberately save a Swerve for a later card. Removing options changes seeded tie-break streams. The trials describe these policies and courses, with no estimate of human play time or statistical certainty.

Run `node physical-checks.mjs` and `node physical-suite.mjs`. See [per-race results](physical-results.json) and the [physical rules](TABLETOP_RULES.md). The browser rules remain unchanged.
