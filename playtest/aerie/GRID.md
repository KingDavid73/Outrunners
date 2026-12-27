# The Bell Run starting grid

Keep the printed grid for the first human playtest. **C won 15.4% of races**, the lowest of the four starts. Moving C one hex west helped, but the gain varied by seat. B lost 6.3 percentage points, D became the strongest start, and seven fewer races finished with a close podium. Both layouts kept the first landing clear. That makes the western start worth a second heat before changing the board.

| C (q, r) | A | B | C | D | Range | Podium within 2 | Shared at ramp 1 |
|---|---:|---:|---:|---:|---:|---:|---:|
| (-1, -7) | 28.0% | 29.5% | 15.4% | 27.1% | 14.0 | 302/320 | 0/701 |
| (-2, -7) | 28.5% | 23.2% | 18.9% | 29.5% | 10.6 | 295/320 | 0/716 |
| (0, -7) | 25.4% | 29.9% | 16.4% | 28.3% | 13.5 | 295/320 | 0/720 |
| (-2, -5) | 29.1% | 23.8% | 19.7% | 27.5% | 9.4 | 301/320 | 460/790 |
| (0, -5) | 19.1% | 31.3% | 23.8% | 25.8% | 12.2 | 302/320 | 360/780 |

The first row uses the printed C. Win shares split tied wins equally. Range is the strongest seat's share minus the weakest, in percentage points before rounding. A close podium means third finished within two cycles of first. The last column counts individual Launches that landed with another car, divided by all Launches from ramp 1. Two cars landing together count twice.

The narrowest win range came from (-2, -5), but 58% of those Launches shared the first landing. Moving C to (0, -5) also crowded the landing and made A the weakest seat. Either change would make an early merge much more common before players have tried the ramp.

## Table test

Run a pair of one-lap races with the same drivers and builds. Use the printed grid first. For the second race, slide C one hex left along the same row and keep its heading. Record who wins, when third crosses, and which cars share the first landing. If you repeat the pair, rotate drivers through the seats and reverse the order of the two grids.

## Reproduce

From the project root, run `node playtest/aerie/grid.mjs`. It prints the table without changing the board, game or saved results. After changing the game, rebuild with `npm run build` and refresh the reference results with `node playtest/aerie/run.mjs` first.

Each row replays the same 320 one-lap races from [the main suite](run.mjs). Ten fields of four cars use two seeds, four build rotations and four independent profile rotations. Only C's starting hex changes, before bots plan their first stack. The script reruns all 1,600 races and checks the printed row against [the saved baseline](results.json). Those repeated matchups make comparisons useful, but two seeds and four bot profiles give limited evidence about human opening choices.
