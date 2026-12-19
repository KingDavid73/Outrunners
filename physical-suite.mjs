import {podiumRunner} from './tabletop-audit.mjs';
let s=await podiumRunner();
s=s.replace('const E=await reactiveEngine(),', "import {physicalEngine} from './physical-engine.mjs';let E;const ")
.replace('const choices=view.cars.map(c=>chooseResponse(E,c,view,random));',`
  const choices=view.cars.map(c=>chooseResponse(E,c,view,random));
  for(const [i,c] of view.cars.entries()){
    const action=choices[i].action;
    const key=c.id+'-'+race.round;
    const steering=['left','right'].includes(action);
    if(steering){
      tally.swerves++;
      if(c.gear===1)tally.low++;
      if(used.has(key))tally.repeats++;
      used.add(key);
    }
    if(action==='brake'){
      tally.brakes++;
      if(used.has(key))tally.brakeAfter++;
    }
    if(E.canMove(c,race.tick)){
      tally.cards++;
      if(c.plan[race.tick]!=='F'&&!steering&&action!=='brake')tally.plannedTurns++;
    }
  }`)
.replace('walls+=race.log', "tally.walls+=race.log.filter(x=>x.message.includes('track edge')).length;walls+=race.log");
s+=`
const races=JSON.parse(await fs.readFile('simulation-results/reactive-timing/races.json','utf8'));
const rows=[];
let used,tally;
for(const version of ['old','limit','physical']){
 E=await physicalEngine(version);
 for(const r of races.filter(r=>r.count===4&&r.cohort.startsWith('reactive-')&&r.laps===1&&r.seed<605002)){
  used=new Set();
  tally={windows:0,allPass:0,cleanAction:0,actions:0,changes:0,freeChanges:0,afterStack:0,maxShared:0,swerves:0,low:0,repeats:0,brakes:0,brakeAfter:0,cards:0,plannedTurns:0,walls:0};
  const kind=r.cohort.includes('mixed')?'mixed':'baseline';
  await run({name:r.cohort,kind,balanced:true,tuning:'burst',laps:r.laps},r.track,4,r.seed,r.rotation);
  const replay=results.at(-1),f=replay.finishes;
  if(version==='old')assert.deepEqual(f.slice(0,3),r.finishes.slice(0,3));
  else assert.equal(tally.repeats,0);
  const e=replay.eventCounts;
  rows.push({version,kind,track:r.track,seed:r.seed,rotation:r.rotation,winner:f[0]?.round,podium:f[2]?.round,gap:replay.podiumGap,within:Number(replay.podiumGap!==null&&replay.podiumGap<=2),wrecks:replay.stats.reduce((s,c)=>s+c.wrecks,0),overheat:e.overheat||0,rubs:e.rub||0,severe:(e.pileup||0)+(e.headOn||0),...tally,finishers:f.map(c=>[c.build,c.round,c.step,c.extraIndex]),cutoff:f.length<3?replay.cutoff:undefined});
 }
 console.log(version,rows.length);
}
assert.equal(invalid.length,0);
await fs.writeFile('physical-results.json',JSON.stringify(rows,null,2));
`;
await import('data:text/javascript;base64,'+Buffer.from(s.replaceAll(/from '(\.\/[^']+)'/g,(_,p)=>"from '"+new URL(p,import.meta.url).href+"'")).toString('base64'));
