// Replay the four-player reactive sample through the podium, counting table decisions.
import assert from 'node:assert/strict';
import {buildBalanceRunnerPrefix} from './balance-track-suite.mjs';

export async function podiumRunner(){
let source = await buildBalanceRunnerPrefix();
function spliceBetween(first, last, replacement) {
  const a = source.indexOf(first), b = source.indexOf(last, a);
  assert.ok(a >= 0 && b > a);
  source = source.slice(0, a) + replacement + source.slice(b);
}
spliceBetween('const folder=', 'const results=', `
import {reactiveEngine} from './reactive-engine.mjs';
import {chooseResponse} from './reactive-policy.mjs';
const E=await reactiveEngine(), builds=JSON.parse(await fs.readFile('STARTER_CARDS.json','utf8')).builds;
`);
spliceBetween(' while(race.cars.length&&E.hasMoves(race))', " race.phase='cleanup'", `
 while(E.hasMoves(race) && finishes.length<3){
  race.phase='actions';
  const view=structuredClone(race);
  for(const c of view.cars){c.action='pass';c.plan=c.plan.slice(0,view.tick+1);}
  const choices=view.cars.map(c=>chooseResponse(E,c,view,random));
  tally.windows++;
  if(choices.every(o=>o.action==='pass'))tally.allPass++;
  if(E.predictedConflicts(view).length===0 && choices.some(o=>o.action!=='pass'))tally.cleanAction++;
  race.cars.forEach((c,i)=>{
    const o=choices[i];
    c.action=o.action;c.draftSide=o.side??'L';c.pulseTarget=o.target;
    if(o.action!=='pass')tally.actions++;
    if(['left','right','brake'].includes(o.action)){
      tally.changes++;
      if(c.gear===1)tally.freeChanges++;
    }
    if(!E.canMove(c,race.tick)&&o.action!=='pass')tally.afterStack++;
  });
  resolve({reactive:true});
  tally.maxShared=Math.max(tally.maxShared,...race.cars.map(c=>race.cars.filter(o=>E.same(c,o)).length));
 }
 if(finishes.length>=3)break;
`);
return source;
}
if(process.argv[1]?.endsWith("tabletop-audit.mjs")){
let source=await podiumRunner();
source+=`
const races=JSON.parse(await fs.readFile('simulation-results/reactive-timing/races.json','utf8'));
let tally;
const rows=[];
for(const r of races.filter(r=>r.count===4&&r.cohort.startsWith('reactive-'))){
 tally={windows:0,allPass:0,cleanAction:0,actions:0,changes:0,freeChanges:0,afterStack:0,maxShared:0};
 const kind=r.cohort.includes('mixed')?'mixed':'baseline';
 await run({name:r.cohort,kind,balanced:true,tuning:'burst',laps:r.laps},r.track,r.count,r.seed,r.rotation);
 const replay=results.at(-1);
 assert.deepEqual(replay.finishes.slice(0,3),r.finishes.slice(0,3));
 rows.push({track:r.track,laps:r.laps,kind,seed:r.seed,rotation:r.rotation,cycles:r.finishes[2].round,...tally});
}
assert.equal(invalid.length,0);
console.log(JSON.stringify(rows,null,2));
`;
await import('data:text/javascript;base64,'+Buffer.from(source.replaceAll(/from '(\.\/[^']+)'/g,(_,p)=>`from '${new URL(p,import.meta.url).href}'`)).toString('base64'));

}
