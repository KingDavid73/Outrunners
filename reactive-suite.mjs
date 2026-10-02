import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {buildBalanceRunnerPrefix} from './balance-track-suite.mjs';
let source=await buildBalanceRunnerPrefix();
const rep=(a,b)=>{assert.ok(source.includes(a),'Reactive suite hook missing '+a);source=source.replace(a,b);};
rep("import {trackEngine} from './track-engine.mjs';", "import {reactiveEngine} from './reactive-engine.mjs';\nimport {chooseResponse} from './reactive-policy.mjs';\nimport {reactiveChecks} from './reactive-checks.mjs';");
rep('const E=await trackEngine()', 'const E=await reactiveEngine()');
rep("const folder='simulation-results/balance-tracks'", "const folder='simulation-results/reactive-timing'");
rep('[...await checks(),...await trackChecks()]','[...await checks(),...await trackChecks(),...await reactiveChecks()]');
const begin=source.indexOf(' while(race.cars.length&&E.hasMoves(race))'),end=source.indexOf(" if(!race.cars.length)break;\n race.phase='cleanup'",begin);
assert.ok(begin>0&&end>begin);
const control=source.slice(begin,end);
source=source.slice(0,begin)+` if(cohort.reactive){
 while(race.cars.length&&E.hasMoves(race)){
 race.phase='actions';race.cars.forEach(c=>c.action='pass');
 const view=structuredClone(race);view.cars.forEach(c=>c.plan=c.plan.slice(0,view.tick+1));
 const chosen=view.cars.map(c=>chooseResponse(E,c,view,random));
 race.cars.forEach((c,i)=>{c.action=chosen[i].action;c.draftSide=chosen[i].side??'L';c.pulseTarget=chosen[i].target;actionCounts[c.action]=(actionCounts[c.action]??0)+1;});
 resolve({reactive:true});
 }
 }else{
${control}
 }
`+source.slice(end);
source+=`
const cases=[['sprint',1],['road',1],['road',3],['figure8',1],['rally',1]];
for(const reactive of [false,true])for(const kind of ['baseline','mixed'])for(const [track,laps]of cases){
const cohort={name:(reactive?'reactive':'post-stack')+'-'+kind+'-'+laps+'lap',kind,tuning:'burst',laps,balanced:true,reactive};
for(let seed=0;seed<3;seed++)for(let rotation=0;rotation<(kind==='mixed'?4:1);rotation++)await run(cohort,track,4,605000+seed,rotation);
console.log(cohort.name+' '+track+' done');
}
for(const reactive of [false,true])for(let seed=0;seed<2;seed++)for(let rotation=0;rotation<4;rotation++)await run({name:(reactive?'reactive':'post-stack')+'-eight',kind:'mixed',tuning:'burst',laps:1,balanced:true,reactive},'figure8',8,605000+seed,rotation);
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,summaries=[];
for(const cohort of [...new Set(results.map(r=>r.cohort))])for(const track of Object.keys(catalog)){
 const all=results.filter(r=>r.cohort===cohort&&r.track===track);if(!all.length)continue;
 const done=all.filter(r=>r.complete),stats=all.flatMap(r=>r.stats),samples=stats.reduce((s,c)=>s+c.samples,0),events={},actions={};
 for(const r of all){for(const [k,v]of Object.entries(r.eventCounts))events[k]=(events[k]??0)+v;for(const [k,v]of Object.entries(r.actionCounts))actions[k]=(actions[k]??0)+v;}
 summaries.push({cohort,track,races:all.length,completed:done.length,winnerCycles:mean(done.map(r=>r.winnerCycles)),podiumGap:mean(done.map(r=>r.podiumGap)),within2:done.filter(r=>r.podiumGap<=2).length,placeGaps:Array.from({length:all[0].count},(_,i)=>mean(done.map(r=>r.placeGaps[i]))),meanHeat:stats.reduce((s,c)=>s+c.heat,0)/samples,gear1Pct:100*stats.reduce((s,c)=>s+c.gear1,0)/samples,wrecks:stats.reduce((s,c)=>s+c.wrecks,0),entrants:stats.length,events,actions});
}
await fs.writeFile(folder+'/races.json',JSON.stringify(results,null,2));
await fs.writeFile(folder+'/results.json',JSON.stringify({total:results.length,completed:results.filter(r=>r.complete).length,invalid,checksPassed,summaries},null,2));
await fs.writeFile(folder+'/unresolved.json',JSON.stringify({invalid,cutoffs:results.filter(r=>!r.complete),known:['Connected collision groups can span multiple hexes; physical hex-local handling remains open.','Same-substep finish ties remain provisional.','Reactive policy predicts rivals will follow revealed cards; it cannot see secret responses or future cards.','Timing comparisons also change the response policy; this is a playable-loop comparison, not a pure causal estimate.']},null,2));
let md='# Reactive timing subset\\n\\n'+results.length+' races; '+checksPassed.length+' directed checks. Three seed families, four seat rotations for starter fields. Same base movement, costs, parts and cleanup shifts. Sprint, Road (one and three laps), figure eight and Rally; eight-car figure-eight stress.\\n\\n| Timing / field | Track | Finished | Winner cycles | Podium gap | Within two | Heat | Wrecks |\\n|---|---|---:|---:|---:|---:|---:|---:|\\n';
const f=x=>x===null?'n/a':x.toFixed(2);for(const s of summaries)md+='| '+s.cohort+' | '+s.track+' | '+s.completed+'/'+s.races+' | '+f(s.winnerCycles)+' | '+f(s.podiumGap)+' | '+s.within2+' | '+f(s.meanHeat)+' | '+s.wrecks+' |\\n';
md+='\\nReactive: reveal only the current card, select all responses from one shared pre-response snapshot, resolve movement and extras, repeat; shift only after the stack. Brake consumes one card; Swerve replaces its direction. Boost and Draft remain once per cycle. Starter specials retain their usage limits.\\n\\nResponses see no future opposing cards and no opposing secret actions. Bots anticipate public intentions assuming rivals Pass, so competing evasions can still collide. The post-stack control uses its existing policy; it never chose Brake. This compares the whole candidate loop, not timing alone. Matched seeds do not guarantee identical random streams once trajectories diverge. More response windows mean more human decisions per cycle; simulated cycles are not minutes of play. Heat is sampled at cycle starts. Partial races are excluded from finish-gap means and logged in unresolved.json. Existing collision locality and tie questions remain open. Browser gameplay is unchanged.\\n';
await fs.writeFile(folder+'/REPORT.md',md);assert.equal(invalid.length,0);console.log(JSON.stringify({total:results.length,complete:results.filter(r=>r.complete).length,checks:checksPassed.length,invalid:invalid.length}));
`;
await import('data:text/javascript;base64,'+Buffer.from(source.replaceAll(/from '(\.\/[^']+)'/g,(_,p)=>`from '${new URL(p,import.meta.url).href}'`)).toString('base64'));
