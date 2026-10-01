import fs from 'node:fs/promises';
const folder='simulation-results/tuning';
const r=JSON.parse(await fs.readFile(`${folder}/results.json`,'utf8'));
const fmt=x=>typeof x==='number'?x.toFixed(2):'—';
const names={'01-original-grid':'Original grid','02-stagger-only':'Stagger only','03-cascade-only':'Cascades only','04-stagger-cascade':'Stagger + cascades','05-draft-extra-2':'Draft: +2 extra hexes','06-normal-extra-2':'All boosts: +2 extra hexes','07-draft-extra-3':'Normal +2; draft +3','08-long-ring-original':'Long ring: original grid','08-long-ring-stagger':'Long ring: stagger'};
let md=`# Small-batch tuning experiments — October 1, 2026

**${r.totalRaces.toLocaleString()} races**, split into separate tests. The browser game remains unchanged. Full data and example collisions are saved alongside this report.

## Experimental controls

Each track/rule comparison uses 60 identical seeds with 2, 4, or 8 balanced cars. Cars, action costs, cooling, shifting and wreck recovery are held constant. The original larger ring is a separate geometry control, not an alternating-turn track. Sprint runs two laps; the long ring runs one lap.

Comparisons to use:

- 02 versus 01: start placement only.
- 03 versus 01: secondary collisions only.
- 04 versus 02: secondary collisions with staggered starts.
- 05 versus 04: drafting adds one extra hex, normal boost still +1.
- 06 versus 04: all boosts gain one extra hex, without drafting advantage.
- 07 versus 06: drafting grants +3 instead of +2 extra hexes.

“+2” and “+3” here mean **extra hexes beyond the normal command**, not heat cost or total distance. All boosts still cost 2 heat and are limited to once per round. Draft requires a non-wrecked car exactly one hex directly ahead with matching heading, checked before movement. All movement is checked hex by hex; boosts cannot jump cars.

Ranking and start calibration use exact shortest remaining command distance through all required gates, ignoring heat and traffic. This replaces the first report's approximate checkpoint-gap ranking; compare comeback statistics within this report. Equal command distance does not guarantee equal travel time under heat/collision rules.

## Short-track results

Wins count shared winners individually, so a row can sum to more than 60. “Trailer wins” identifies the last-place car at the first time anyone reaches checkpoint 1 after starting. Completed-game mean rounds excludes cutoffs. Heat/damage statistics retain cutoff races.

| Test | Cars | Completed | Mean rounds | Wins by starting car | Early trailer wins | Hull damage / race |
|---|---:|---:|---:|---|---:|---:|
`;
for(const b of r.batches.filter(x=>!x.test.startsWith('08')&&x.count!==2))md+=`| ${names[b.test]} | ${b.count} | ${b.completed}/60 | ${fmt(b.rounds)} | ${b.wins.join(', ')} | ${b.trailerWon} | ${fmt(b.damage)} |\n`;
md+=`
### What staggering changed

Calibrated four-car Sprint start:

| Car | Axial hex | Shortest remaining moves |
|---|---|---:|
`;
for(const c of r.grids.find(g=>g.test==='02-stagger-only'&&g.count===4).cars)md+=`| ${c.id} | (${c.q}, ${c.r}) | ${c.remaining} |\n`;
md+=`
The first row has equal remaining command distance. For eight cars, the second row starts one hex behind its corresponding lane. Free lane changes are allowed immediately. Unlike a foot race, cars are not required to stay in lanes; a lane-locked foot-race offset would overcompensate for distance the outer car can avoid by cutting inward.

The equal-distance four-car grid still has a favored position. Turn count, heat, traffic, and the bot's checkpoint-oriented planning can differ even at equal total distance. Staggering substantially reduces the original advantage without proving every seat is fair. The starting geometry itself is a variable worth testing physically.

### Bigger-ring control

| Test | Cars | Mean rounds | Wins by starting car |
|---|---:|---:|---|
`;
for(const b of r.batches.filter(x=>x.test.startsWith('08')))md+=`| ${names[b.test]} | ${b.count} | ${fmt(b.rounds)} | ${b.wins.join(', ')} |\n`;
md+=`
More complex tracks may change the balance, but these results do not test chicanes or alternating left/right curves. The oval/ring should still have a workable start rule independently.

## Drafting interpretation

The one-hex draft bonus has relatively little effect in four-car races. The larger +3 versus +2 bonus changes crowded eight-car outcomes more, with additional collision/damage costs. It should not be treated as a free fix for catch-up.

A trailing car boosting straight toward an unboosted leader enters the leader's hex and makes contact. Sharing ends the boost, per the retained collision rule. To make drafting support clean overtaking, separately test an optional lane change, cheaper heat, or a movement allowance spent through chosen directions. Each is another rule variable; none was silently added here.

Both leaders and trailers can draft. This is pack interaction rather than a positional rubber-band reward. Low encounter rates in two-car clockwise races limit evidence about drafting there. Full two-car data is retained in the batch JSON files.

## Secondary collision rules

Secondary impacts apply ordinary/head-on/pileup rules based on the **bounce's travel direction**. A returning car can take damage again from a different car. Simultaneous wave resolution avoids choosing a privileged first car. Explicit counterflow fixture confirms a head-on bounce hits a following car as another head-on impact.

The simulation retains two provisional conventions that need a physical decision:

1. Each car pair can resolve only once per movement substep. This stops endless back-and-forth re-collisions. Decide if that belongs in the base rules or if each car should instead have a one-crash-per-step limit.
2. A secondary severe impact returns each car to its original pre-substep hex. If “bounce back” instead means reversing the most recent impact-to-impact movement, a returning car could bounce forward again and create ping-pong. These tests do not establish that physical interpretation.

Token facing remains its pre-move heading while recoil travel points opposite its incoming heading. Those can differ during the bounce. That distinction needs clear wording; using only token facing produces a different collision classification.

### Logged events

`;
for(const [k,v] of Object.entries(r.audit.counts))md+=`- ${k}: ${v} events/instances across the entire set.\n`;
md+=`
Counts include ordinary baseline bounce-overlap events as well as cascade variants; they are not all unresolved failures. One collision can log several pairs/waves. Cutoff examples and collision coordinates are in results.json. Counterflow/head-on cases are too rare in clockwise bots to infer their general frequency.

## Reverse-finish-order choice across a series

30 series per format, six races each. Cars have identical strategies. Fixed and choice formats use the original grid so the handicap is visible. In the choice format, last place picks first, then next-to-last, etc.; each bot prefers seats ranked by measured baseline wins. Finish order is remaining command distance when the winner crosses, with deterministic rotating tie breaks. This models informed choices, not arbitrary slot reversal.

| Format | Cars | Mean most-wins minus fewest-wins within a series | Total wins by driver |
|---|---:|---:|---|
`;
for(const s of r.series)md+=`| ${s.mode} | ${s.count} | ${fmt(s.meanWinSpread)} | ${s.driverWins.join(', ')} |\n`;
md+=`
Reverse-order choice redistributes access to strong positions across races; it does not make the positions equally strong within one race. Rotation also helps. Six races is not a full eight-seat rotation, so some drivers never receive the strongest seat in that control. Scores from shared wins can exceed the number of races.

## Suggested next physical rules trial

1. Start with the calibrated stagger and normal boosts. Preserve freedom to change lanes.
2. Last finisher chooses their starting position first next race. Use a simple finish-order rule for cars that have not crossed when the race ends; shortest-path computation is a simulation metric, not a tabletop procedure.
3. Keep secondary collisions, but explicitly limit repeated collisions and define where secondary bounces return.
4. Try drafting as a separate optional rule. The +3 movement version changes outcomes but can create a damaging contact pattern; it needs playtesting before becoming the base rule.

No changes to the live circuit, collisions, drafting, or GitHub deployment were made by this test set.

## Reproduce

Run \`node tuning-tests.mjs\`, then \`node tuning-report.mjs\`. Each main test has its own JSON file so one variable can be inspected independently. The executable harness, exact starts, seeds, outcomes, series history and assumptions are all retained.

### Complete assumption log

${r.assumptions.map(s=>`- ${s}`).join('\n')}
`;
await fs.writeFile(`${folder}/REPORT.md`,md);console.log(`${folder}/REPORT.md`);
