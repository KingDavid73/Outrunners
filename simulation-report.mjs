import fs from 'node:fs/promises';
const r=JSON.parse(await fs.readFile('simulation-results/results.json','utf8'));
const races=JSON.parse(await fs.readFile('simulation-results/races.json','utf8'));
const group=(rules,count,policy='balanced',circuit='sprint')=>r.groups.find(g=>g.rules===rules&&g.count===count&&g.policy===policy&&g.circuit===circuit);
const percent=(n,d)=>d?`${(100*n/d).toFixed(1)}%`:'n/a';
const fixed=n=>n===null?'n/a':n.toFixed(2);
let text=`# Race simulation findings — October 1, 2026

Ran **${r.totalRaces.toLocaleString()} deterministic automated races**. This is a rules and strategy stress test, not a substitute for human playtesting. The playable browser prototype was not changed by these experiments.

## What was simulated

- 2, 3, 4, 6, and 8 cars; both circuits.
- Sprint: two laps. Original ring: one lap, approximately comparable total distance.
- 100 seeds per combination of circuit, player count, ruleset, and strategy: 10,000 main races.
- 600 controlled setback races plus their 600 baseline runs: car 1 receives gear 1, heat 6, hull 1 at the start of round 4; position is unchanged. This is a resource setback, not a controlled positional gap.
- 500 mixed-strategy races: one challenger versus three balanced cars, rotating the challenger's starting seat. Each compares with the balanced baseline at the same seed and seat.
- Strategies: balanced, cautious, aggressive, no boost, and no swerve. These are simple heuristics with the same shift policy, not expert agents. They use exact shortest oriented distances to the next checkpoint, search their whole movement stack, and react to currently revealed moves. They do not read future opponent commands or chosen opponent actions. Seeded tie-breaking creates route variation.
- A 150-round cutoff prevents infinite runs. Cutoff races are excluded from completed-game duration and comeback percentages, but retained in raw data.

The **current** rules are the browser engine. The **candidate** exchanges headings on ordinary contact (1 hull each), and bounces head-on/tangled groups of 3+ cars to their pre-move positions (2 hull each, stop the rest of the round). Collision heat is removed. Remaining stacks stay locked. No free heading recovery after severe crashes. Instant wreck repair from the current engine is retained.

## Race length and comeback results

The following uses the candidate rules and balanced drivers on Sprint, two laps, 100 races per row. A round is one full stack/resolution/shift cycle; a movement step is one simultaneous card reveal and action window.

| Cars | Completed | Mean rounds | Mean movement steps | Early leader won | Early last-place car won | Early last-place car later reached lead |
|---|---:|---:|---:|---:|---:|---:|
`;
for(const n of [2,3,4,6,8]) {const g=group('candidate',n);text+=`| ${n} | ${g.finished}/100 | ${fixed(g.rounds)} | ${fixed(g.steps)} | ${percent(g.leaderWins,g.earlySamples)} | ${percent(g.trailerWins,g.earlySamples)} | ${percent(g.trailerCaughtLeader,g.earlySamples)} |\n`;}
text+=`
“Early” is the first movement step when any car has reached checkpoint 1 after starting. Ranking uses ordered checkpoint progress plus shortest oriented distance to the next gate. Gaps are approximate hex equivalents, not exact track distance or real time. Ranking ties use car ID order; shared finishers all count as winners, so leader/trailer win percentages can overlap. A later lead includes a tie. These metrics are descriptive, not causal probabilities.

### Cars substantially behind

Define a substantial deficit as at least six approximate hex equivalents at the early observation. For candidate/balanced Sprint:

| Cars | Substantial deficits observed | Trailer later reached lead | Trailer won |
|---|---:|---:|---:|
`;
for(const n of [2,3,4,6,8]) {const g=group('candidate',n);text+=`| ${n} | ${g.farBehindSamples} | ${g.farBehindCaughtLeader} | ${g.farBehindWins} |\n`;}
text+=`
Large deficits rarely disappeared in these policies. However, this is heavily confounded by starting lane and route length. It does not demonstrate that a comeback mechanic is already necessary.

### Starting-position bias

| Cars | Winners by starting car ID (ties counted for each winner) |
|---|---|
`;
for(const n of [2,4,8]) {const wins=Array(n).fill(0);for(const x of races.filter(x=>x.rules==='candidate'&&x.circuit==='sprint'&&x.count===n&&x.policy==='balanced'))for(const id of x.winners)wins[id-1]++;text+=`| ${n} | ${wins.map((v,i)=>`Car ${i+1}: ${v}`).join('; ')} |\n`;}
text+=`
The four-lane starting grid is not distance-neutral. Car 4 starts nearest the inside and can take a shorter route. Car 8 has the same lane but begins one hex farther back. Fix or compare the starting grid before attributing sustained leads to the collision/heat system. The bots strongly favor shortest routes; human traffic and attacks could change this.

## Heat, hull, and action balance

Candidate rules, four cars, Sprint, 100 homogeneous races per strategy. Damage and wrecks are totals across all cars per race; heat is a per-race mean across cars and movement steps, then averaged across races. Actions count every available per-car selection, including Pass for inactive cars.

| Strategy | Mean rounds | Mean heat / 6 | Hull damage / race | Overheats / race | Wrecks / race | Boost choices | Swerve choices | Brake choices | Pass share |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
`;
for(const p of ['balanced','cautious','aggressive','noBoost','noSwerve']) {const g=group('candidate',4,p),a=g.actions,total=Object.values(a).reduce((s,v)=>s+v,0);text+=`| ${p} | ${fixed(g.rounds)} | ${fixed(g.meanHeat)} | ${fixed(g.damage)} | ${fixed(g.overheats)} | ${fixed(g.wrecks)} | ${a.boost} | ${a.left+a.straight+a.right} | ${a.brake} | ${percent(a.pass,total)} |\n`;}
text+=`
Homogeneous race duration is not a strategy win-rate comparison. More boost use can consume heat, alter the position from which locked future commands resolve, and lead to braking/corrections. The aggressive policy frequently overheats and wrecks; this is policy behavior, not proof that Boost itself is weak. No policy samples wall hits in these batches because the bots explicitly avoid them; collision-induced wall errors and human planning mistakes are underrepresented.

### Mixed-strategy comparison

One challenger against three balanced cars; 100 races per strategy with seats rotated equally. Same seed/seat balanced baseline is the control. Paired results reflect each entire policy, including heat preferences, rather than isolating the effect of one action. Shared wins count.

| Challenger | Wins | Same-seat balanced baseline wins | Completed |
|---|---:|---:|---:|
`;
for(const g of r.mixed)text+=`| ${g.policy} | ${g.results.filter(x=>x.won).length} | ${g.results.filter(x=>x.baselineWon).length} | ${g.results.filter(x=>x.finished).length}/100 |\n`;
text+=`
### Controlled resource setbacks

| Rules | Cars | Baseline car 1 wins | Setback car 1 wins | Setback games completed |
|---|---:|---:|---:|---:|
`;
for(const g of r.setbacks)text+=`| ${g.rules} | ${g.count} | ${g.results.filter(x=>x.normalWon).length} | ${g.results.filter(x=>x.stressWon).length} | ${g.results.filter(x=>x.finished).length}/100 |\n`;
text+=`
Instant wreck recovery can turn a low-hull/high-heat state into a full repair and heat reset. Some setback runs therefore recover surprisingly well; this is not evidence of positional catch-up. Avoid rewarding intentional wrecks accidentally when choosing the eventual repair rule.

## Unresolved rules and assumptions to decide

1. **Bounce into an occupied hex.** Detected ${r.issues.bounceOverlap||0} car-pair instances across all batches (a single crash can create multiple instances). A returned car lands on a car it was not already sharing with. This run permits sharing and does not recursively damage or turn the new pair. Decide whether to use that exception or a single simultaneous crash-group resolution. Seeded coordinates are in results.json.
2. **Three-car contact graph versus one hex.** Detected ${r.issues.pileup||0} severe connected-group events. The candidate treats connected chains/swaps as a pileup even if three cars never occupy one common destination. The physical wording currently covers “three-car pileup” but not this distinction.
3. **Heading-exchange heat.** The candidate retains the engine's high-gear test comparing before/after headings. It can therefore charge turn heat for an involuntary collision turn, or erase turn heat when exchanged headings cancel a planned turn. Decide whether heat is based on the maneuver executed or final heading.
4. **Boost and contact timing.** Current engine cancels the extra boost hex after any initial contact, even ordinary rubbing; paid boost heat remains. A boost substep may also hit a car that already finished its stack. Decide whether ordinary contact cancels boost and whether that stalled/finished car can react.
5. **Shared pair changes orientation without separating.** Persistent contact is immune to repeat damage. If two overlapping cars later become head-on without separating, the candidate still treats this as persistent contact rather than a new severe crash. Decide whether persistent sharing requires compatible headings.
6. **Head-on thresholds and headings after bounce.** Exactly opposite incoming headings are severe; 120-degree impacts exchange headings. Bounced cars keep pre-move headings, not commanded incoming headings. Confirm both conventions. Only ${r.issues.headOn||0} head-on events arose naturally: clockwise bots do not adequately cover counterflow. Explicit ordinary, head-on swap, and three-car collision fixtures pass before the batch starts.
7. **Recovery versus infinite bad driving.** ${r.issues.roundLimit||0} races hit the 150-round cutoff. Repeating an aggressive policy can overheat, repair, and repeat without finishing. These are not proven unavoidable board deadlocks. Seeds and final position samples are logged for investigation.
8. **Damage, checkpoint, and finish precedence.** The current engine counts crossings before contact damage. A car wrecked on a finish crossing can still win. Candidate severe bounces prevent the crossing entirely. Decide the general rule before abilities modify it.
9. **Unequal movement counts.** Cars with shorter stacks wait during later reveals, and can still use an unused boost. Pass frequency includes those idle opportunities. Decide whether an idle car should get all the same future reactions.

## What to tackle first

1. Decide bounce overlap and what precisely makes a pileup. These affect deterministic physical resolution.
2. Make starting distance fair, then rerun the same seeds. Compare with the original grid rather than introducing a catch-up meter immediately.
3. Decide involuntary-turn heat and whether ordinary contact cancels boost.
4. Revisit cooling and recovery if human play shows the same heat saturation. Test one rule at a time.
5. Measure human round/action-window duration: simulated rounds are not minutes at the table.

## Reproduce and inspect

Run \`node simulate.mjs\`, then \`node simulation-report.mjs\`. Override \`SIM_RACES\` to change races per group (default 100). No dependencies or network services are used. Results are generated locally and no scheduled automation has been created.

- summary.csv: main-batch aggregate metrics.
- races.json: every main-batch race's metrics and seed.
- results.json: all groups, mixed matches, paired setbacks, assumptions, and example event coordinates/traces. Race traces keep at most 120 movement snapshots.

Simulation code constructs the candidate from a copy of engine.js and runs three collision assertions. It should fail or be reviewed if engine.js changes; this is an experiment harness, not a second production engine.
`;
await fs.writeFile('simulation-results/REPORT.md',text);
console.log('Wrote simulation-results/REPORT.md');
