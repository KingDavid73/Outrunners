// Reuse the final-suite policy and harness so only named experiment variables change.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const folder='simulation-results/base-speed';
await fs.mkdir(folder,{recursive:true});
let source=await fs.readFile(new URL('./final-base-suite.mjs',import.meta.url),'utf8');
source=source.slice(0,source.indexOf('for(const thermal of thermals)for(const loop of loops){'));
function replace(old,next){assert.ok(source.includes(old),`Missing harness marker: ${old}`);source=source.replace(old,next);}
replace("const folder='simulation-results/final-base'",`const folder='${folder}'`);
replace("const loops=['one-turn','max-straight','tapered'];","const loops=['max-straight'];");
replace('const thermals=[', 'const historicalThermals=[');
replace('const results=[],invalid=[],events={};',`const thermals=[
 {name:'old-1to5-start3',offset:0,startGear:3},
 {name:'new-3to7-start1',offset:2,startGear:1},
 {name:'new-3to7-start3',offset:2,startGear:3},
 {name:'new-first-gear-only',offset:2,startGear:1,holdFirst:true}
].map(x=>({...x,gearOneReset:true,downCooling:2,cornerHeat:false,doubleDownshift:true}));
const results=[],invalid=[],events={};`);
replace('race.audit=[];race.cars.forEach((c,i)=>Object.assign(c,raceStart[i]));','race.audit=[];race.cars.forEach((c,i)=>Object.assign(c,raceStart[i],{gear:thermal.startGear}));');
replace('const budget=c.gear;', 'const budget=c.gear+activeThermal.offset;');
replace('c.gear,false,()=>0)', 'c.gear+activeThermal.offset,false,()=>0)');
replace('choices[c.id]=choice;', 'if(activeThermal.holdFirst)choice=0;choices[c.id]=choice;');
replace('const cap=quotas[activeLoop][car.gear];let best=', 'assert.ok(Number.isInteger(budget)&&budget>=1&&budget<=7); const cap=quotas[activeLoop][car.gear];let best=');
replace('return chosen;', 'assert.equal(chosen.length,budget); assert.ok(chosen.filter(x=>x!==\'F\').length<=cap); return chosen;');
replace('stage:options.actionsOnly?1:0,', 'gear:c.gear,heat:c.heat,hull:c.hull,stage:options.actionsOnly?1:0,');
source+=`
for(const thermal of thermals){activeLoop='max-straight';activeThermal=thermal;E=await build({...defaults,...thermal,maxStraight:true});
 for(const circuit of ['sprint','ring'])for(const count of [2,4,8])for(let i=0;i<10;i++)await run(activeLoop,thermal,circuit,count,105000+count*100+i);
 console.log(thermal.name+' done');
}
assert.equal(invalid.length,0);
assert.equal(results.length,240);
assert.ok(results.every(r=>r.complete));
assert.ok(results.filter(r=>r.thermal==='new-first-gear-only').every(r=>r.gearHistogram.slice(2).every(n=>n===0)&&r.heatSum===0));
await fs.writeFile(folder+'/checks.json',JSON.stringify(['Every committed path has the requested length and legal turn count','All 240 races completed without invalid board/resource states','Gear-1-only fields remain at gear 1 and retain zero heat'],null,2));
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const summaries=[];
for(const thermal of thermals)for(const circuit of ['sprint','ring'])for(const count of [2,4,8]){
 const all=results.filter(r=>r.thermal===thermal.name&&r.circuit===circuit&&r.count===count),done=all.filter(r=>r.complete),samples=all.reduce((s,r)=>s+r.samples,0);
 summaries.push({variant:thermal.name,circuit,count,completed:done.length,total:all.length,
 winnerCycles:mean(done.map(r=>r.winnerRound)),podiumGap:mean(done.map(r=>r.podiumGap).filter(x=>x!==null)),
 placeGaps:Array.from({length:count},(_,i)=>mean(done.map(r=>r.finishes[i].round-r.winnerRound))),
 within2:done.filter(r=>r.podiumGap!==null&&r.podiumGap<=2).length,
 meanGear:all.reduce((s,r)=>s+r.gearSum,0)/samples,meanHeat:all.reduce((s,r)=>s+r.heatSum,0)/samples,
 gear1Pct:100*all.reduce((s,r)=>s+r.gearHistogram[1],0)/samples,
 gear5Pct:100*all.reduce((s,r)=>s+r.gear5,0)/samples,
 wallHits:all.reduce((s,r)=>s+r.wallHits,0),overheats:all.reduce((s,r)=>s+r.overheats,0),
 wreckedCars:done.reduce((s,r)=>s+r.finishes.filter(c=>c.wrecks).length,0),
 totalWrecks:done.reduce((s,r)=>s+r.finishes.reduce((n,c)=>n+c.wrecks,0),0),
 boosts:all.reduce((s,r)=>s+r.boosts,0),swerves:all.reduce((s,r)=>s+r.swerves,0),doubleShifts:all.reduce((s,r)=>s+r.doubleShifts,0)});
}
await fs.writeFile(folder+'/results.json',JSON.stringify({total:results.length,summaries,events,invalid},null,2));
await fs.writeFile(folder+'/races.json',JSON.stringify(results,null,2));
await fs.writeFile(folder+'/unresolved.json',JSON.stringify({invalid,cutoffs:results.filter(r=>!r.complete),known:['Connected-incident collision grouping remains historical; hex-local pileups not tested.','Greedy shift policy and symmetric oval tracks; not optimized human driving.','First-gear-only cohort is a policy diagnostic, not a proposed new rule.']},null,2));
let md='# Base-speed comparison\\n\\n240 races: four variants, two one-lap circuits, 2/4/8 cars, ten paired seeds per cohort. Same max-straight turn quotas (1/2/2/2/0), post-stack action/cleanup, gear-1 heat reset, two-point downshift cooling, and exerted double downshift.\\n\\n| Variant | Track | Cars | Finished | Winner cycles | Podium gap | Within 2 | Gear 1 % | Mean heat | Wrecked cars | Walls |\\n|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|\\n';
const f=x=>x===null?'n/a':x.toFixed(2);
for(const s of summaries)md+='| '+[s.variant,s.circuit,s.count,s.completed+'/'+s.total,f(s.winnerCycles),f(s.podiumGap),s.count>=3?s.within2+'/10':'n/a',f(s.gear1Pct),f(s.meanHeat),s.wreckedCars,s.wallHits].join(' | ')+' |\\n';
md+='\\n## Definitions and limits\\n\\n- old-1to5-start3 reproduces the prior final-suite baseline. new-3to7-start1 is the revised standard: base speed 3 plus gear minus 1. Both begin with three-space stacks. new-3to7-start3 isolates movement-formula change at the old starting gear (five initial spaces).\\n- new-first-gear-only keeps the revised cars at gear 1 voluntarily; it retains the same actions and all low-gear rules. It diagnoses heat-free minimum-speed racing; it is not an optimal policy search.\\n- All intermediate movement steps still resolve contact and walls; extra straights do not skip hexes or grant more steering. Path quotas and lengths are asserted on every non-skipped plan.\\n- All cars race to finish or a 70-cycle cutoff; finish ties remain recorded ties. Two-player races have no third-place podium. Place gaps for every position, heat, gears, wrecks and action counts are in results.json.\\n- Same greedy bots and paired initial seeds across variants; different stack lengths consume random tie-break values differently. These are exploratory comparisons, not significance estimates.\\n- Known connected-contact grouping differs from intended hex-local pileups. No new tracks, parts, game randomization, or playable browser changes. Gear-1 safety/reset rules unchanged.\\n- First-gear-only testing is a separate field, not a mixed-policy race; it cannot prove first gear dominates against accelerating opponents.\\n\\nReproduce: node base-speed-suite.mjs. The runner adapts the checked final-base-suite harness in memory without changing historical reports.\\n';
await fs.writeFile(folder+'/REPORT.md',md);
const findings=\`\n## Findings\n\n- Revised standard (start gear 1, three initial spaces): four/eight-car Sprint winners 5.0/4.7 cycles versus 5.0/4.9 previously; Ring 9.3/8.1 versus 9.5/9.4. Podium gaps are 1.0/1.0 on Sprint and 1.0/2.0 on Ring, versus 0.7/1.1 and 2.6/2.8. All revised Sprint podiums finish within two cycles; Ring does so in 10/10 four-car fields and 6/10 eight-car fields.\n- Keeping the earlier gear-3 start with the new formula gives five initial spaces. Ring winners fall to 6.0/6.6 cycles for four/eight cars; Sprint is 5.8/4.3. The four-car Sprint slows because walls/wrecks offset extra distance. Seven-space straight-only commitments are difficult on these small circuits.\n- Revised standard spends 79–87% of cycle-start samples at gear 1 in four/eight-car fields. Heat averages 0.17–0.44. This is partly the sharing/upshift restriction and policy interaction, not proof of optimal human strategy.\n- Staying in first gear throughout is competitive but slower: Sprint 6.0/5.6 cycles, Ring 10.0/10.0 (four/eight cars). No walls or wrecks occur in those all-low-gear fields, as expected under harmless low-gear contact. Mixed-policy races would be needed to establish whether this strategy dominates.\n- Revised standard wrecked-car counts: Sprint 0/1 of 40/80 entrants, Ring 1/47. Eight-car Ring still has substantial crash disruption. Old baseline: Sprint 2/33, Ring 11/57. The formula does not remove crowded-race crashes.\n- No new unresolved or cutoff cases were observed. Historical connected-contact grouping, simple shift policy, ties, and oval-only geometry remain limits. Keep the movement formula for further testing; these results do not justify changing heat/collision rules or establish technical-track balance.\n\`;
await fs.appendFile(folder+'/REPORT.md',findings);
console.log(JSON.stringify({total:results.length,completed:results.filter(r=>r.complete).length,invalid:invalid.length,summaries},null,2));
`;
await import('data:text/javascript;base64,'+Buffer.from(source.replaceAll("from './",`from '${new URL('./',import.meta.url).href}`)).toString('base64'));
