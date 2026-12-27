# The Crawdad 500 playtest

**Bog changed when drivers spent their bonuses.** Drivers chose Draft 583 fewer times and Boost 238 fewer times. Bog actually stopped a bonus 73 times. Players should try timing a Boost to **leave** a patch of Bog. Only entering a new Bog hex can stop the extra movement.

## Pace and incidents

All **608 simulated races** reached a podium. For the main comparison, each live race had a control with identical drivers, builds, grid and seed. The control treated Bog as ordinary road. Drivers chose responses with the rules in effect.

| Measure | Bog and Paddle | Ordinary road |
|---|---:|---:|
| Four-car races | 224 | 224 |
| Average cycles to podium | 9.96 | 10.18 |
| Average reveals | 51.36 | 51.87 |
| Third within two cycles of first | 201 | 197 |
| Mean gap from first to third | 1.41 | 1.42 |
| Shared firsts | 10 | 16 |
| Overheats | 288 | 360 |
| Wrecks including repeats | 306 | 396 |
| Boost responses | 2,672 | 2,910 |
| Burst responses | 896 | 896 |
| Draft responses | 1,936 | 2,519 |
| Free Ups earned through Draft | 428 | 671 |
| Brake responses | 1,913 | 2,251 |
| Bonus hexes traveled | 6,464 | 7,226 |

The winner or tie changed in 115 pairs. With Bog, 114 races took fewer reveals, 20 took just as many and 90 took more. The [table time model](../README.md) gives **20 minutes for experienced players or 43 while learning** before setup and teaching. It adds two or five seconds per Bog entry with a pending bonus. Check this estimate at the table.

## Where drivers lost movement

Every driver entered Bog. Of 10,940 entries, 930 came on a bonus hex. Only 353 entries had more bonus movement due after contact. Paddle covered 280 of those.

- **Bog stopped 73 bonuses across 58 races.** Each stop came on the first extra hex of a two-hex Draft. Replaying the same reveals with the same choices on ordinary road restored 69 hexes. Four still failed to move. Drivers continued moving later in the same stack after 42 stops.
- The busiest spot was (−9, 2), with 41 stops. Of 512 visiting starts, 45 lost a bonus somewhere on the course. The [directed tests](../../mire-mechanics.test.mjs) cover deliberately spending Boost or Burst into Bog, a side Draft, overheat and contact protection.
- The bots avoided committing a Boost or Burst that Bog would cancel. When Boost was legal in gear 2 or higher, drivers passed into unshared Bog without crashing 6,469 times, up from 5,074 on the corresponding ordinary road. Every one of the 896 starts in each condition used Burst on the first reveal. Only A reached Bog in the first cycle, with zero stops. **Try saving Burst for later** to see what these bots missed.
- Drivers used the eastern Bog cut on 692 starts, down from 760. The outer crossing rose from 277 to 304. The western cut held steady at 858 versus 855, with just 36 taking its bypass. A driver can touch both routes during one race. The [runner](run.mjs) lists the exact coordinates.

For a side-by-side example, use the local field with seed 20270116, build rotation 1 and profile rotation 0. Mudbug reached (−9, 2) on the first Draft bonus in cycle 8, reveal 6. Paddle kept its second bonus. In cycle 10, reveal 3, Firefly hit the same spot on the first Draft bonus. It lost the second hex and moved again later in the stack.

## Paddle

**141 of 192 equipped starts used Paddle** to keep moving after a Bog entry. Of 280 entries with a pending bonus, drivers moved farther on 274. Those opportunities kept 277 bonus hexes, counting each traveled hex only once even across consecutive Bog tiles. Paddle cannot revive movement already lost to contact.

The final 160 races repeated the home and mixed fields with only Paddle disabled. Restoring it raised travel from 4,504 to 4,668 bonus hexes. Wrecks barely moved, from 207 to 209. The winner or tie changed in 40 pairs.

| Rig | Mixed live | Mixed without Paddle | Mixed ordinary road | Mire only live |
|---|---:|---:|---:|---:|
| Grits | 32.0% | 34.4% | 32.0% | 46.9% |
| Moonshine | 38.3% | 27.3% | 37.5% | 21.9% |
| Mudbug | 28.1% | 24.2% | 25.0% | 25.0% |
| Firefly | 22.7% | 25.0% | 21.9% | 6.3% |

Each Mire rig had 64 mixed starts and 32 local starts per condition. Ties split first-place credit. Mire took 60.5% of mixed credit, 62.5% against Veil and 58.6% against Laguna. Its overall share was 55.5% without Paddle and 58.2% on ordinary road. Grits and Mudbug carried Paddle. The biggest change came from **Moonshine**, which lacks Paddle. Altering the other drivers' choices also changes the opportunities for everyone else.

Rotate Firefly and Grits through the same opponents before adjusting either. Seats A through D took 17.6%, 32.8%, 17.6% and 31.9% of live first-place credit. On ordinary road those shares were 16.1%, 25.9%, 19.6% and 38.4%. Reckless took 52.5% of live credit, Opportunist 22.5%, Planner 16.7% and Conservative 8.3%.

## Reproduce

After `npm run build`, run the following from the repository root.

```sh
node playtest/mire/run.mjs smoke
node playtest/mire/run.mjs verify
node playtest/mire/summary.mjs
```

Smoke runs 96 races. Verification repeats all 608 and compares the board, grid, builds, fields and every race to [results.json](results.json). The summary reads the archive and warns about source changes. Running `node playtest/mire/run.mjs` without arguments replaces the saved sample.

The [shared runner](../paired.mjs) rotates the build order and four AI profiles independently with Burst tuning. Each main condition has 32 home races, 16 each for Veil, Laguna, Marrow and Cinder, and eight mixed groups of 16. Each Mire build faces every Veil and Laguna build. The main seed is 20270116, with 20270117 added for the home field.

The [Mire checks](run.mjs) compare each movement frame to Bog entries, actions, contact, remaining movement and Paddle. They check for duplicate penalties, free refunds and movement beyond the paid bonus. General checks include response legality, weapon locks, resource bounds, gear recovery, checkpoint order, podium completion and win credit.
