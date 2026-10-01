import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as live from './engine.js';
import {candidateSource, run, gateCross, nodeKey, gatesDone, auditReport} from './simulate.mjs';

const output='simulation-results/tuning'; await fs.mkdir(output,{recursive:true});
const report={assumptions:[],batches:[],series:[],fixtures:[],grids:[]};
import {fullMaps,grid} from './simulation-geometry.mjs';
function draftEligible(car,race){const ahead=live.destination(car,'F');return race.cars.some(other=>other.id!==car.id&&live.same(other,ahead)&&other.facing===car.facing&&!other.wrecked);}

async function engine({cascade=false,normal=1,draft=1}={}){
  let source=candidateSource;
  if(cascade){
    source=source.replace('const severe = new Set(), involved = new Set();','const severe = new Set(), involved = new Set(), bounceHeadings = new Map();');
    source=source.replace('severe.add(i); destinations[i] =', 'severe.add(i); bounceHeadings.set(i,destinations[i].facing); destinations[i] =');
    const from=source.indexOf('    // Bounces can land'),to=source.indexOf('    newContacts = [];',from);
    assert.ok(from>=0&&to>from);
    source=source.slice(0,from)+`
    // Secondary impacts use the direction of travel of the bounce, opposite
    // the incoming heading, while the eventual token keeps its base heading.
    const primarySevere=new Set(severe);
    const travel = destinations.map((d,i)=>severe.has(i)?wrap(bounceHeadings.get(i)+3):d.facing);
    const resolvedPairs = new Set(encounters.map(([i,j])=>pairId(before[i],before[j])));
    let waves=0;
    while(waves++<before.length*before.length) {
      const links=[], graph=before.map(()=>new Set());
      for(let i=0;i<before.length;i++)for(let j=i+1;j<before.length;j++) {
        const pair=pairId(before[i],before[j]);
        if(same(destinations[i],destinations[j])&&!resolvedPairs.has(pair)&&!next.contacts.includes(pair)) {links.push([i,j]);graph[i].add(j);graph[j].add(i);}
      }
      if(!links.length)break;
      const visited=new Set();
      for(const [root] of links){if(visited.has(root))continue;const group=[],queue=[root];visited.add(root);while(queue.length){const i=queue.pop();group.push(i);for(const j of graph[i])if(!visited.has(j)){visited.add(j);queue.push(j);}}
        const head=group.length===2&&wrap(travel[group[0]]-travel[group[1]])===3;
        next.audit.push({type:'cascade',round:next.round,step:next.tick+1,wave:waves,severity:group.length>=3||head?'severe':'ordinary',cars:group.map(i=>before[i].id)});
        if(group.length>=3||head){for(const i of group){damage(next,next.cars[i],2);severe.add(i);collided.add(before[i].id);next.cars[i].stalled=true;next.cars[i].severeCrash=true;destinations[i]={q:before[i].q,r:before[i].r,facing:before[i].facing};travel[i]=wrap(travel[i]+3);}}
        else {const [i,j]=group,f=destinations[i].facing;destinations[i].facing=destinations[j].facing;destinations[j].facing=f;for(const k of group){damage(next,next.cars[k],1);collided.add(before[k].id);}}
      }
      for(const [i,j] of links)resolvedPairs.add(pairId(before[i],before[j]));
    }
    // The once-per-pair guard prevents infinite re-bounces, and is provisional.
    for(let i=0;i<before.length;i++)for(let j=i+1;j<before.length;j++)if(same(destinations[i],destinations[j])&&resolvedPairs.has(pairId(before[i],before[j]))&&wrap(travel[i]-travel[j])===3)next.audit.push({type:'persistentHeadOn',round:next.round,step:next.tick+1,cars:[before[i].id,before[j].id]});
`+source.slice(to);
    source=source.replace('severe.has(i) ? 2 : 1', 'primarySevere.has(i) ? 2 : 1');
  }
  source=source.replace('const boosts = new Set();','const boosts = new Set(); const boostLengths=new Map();');
  source=source.replace('boosts.add(car.id); car.boostUsed = true;',`boosts.add(car.id); boostLengths.set(car.id,boostDistance(car,next)); car.boostUsed = true;`);
  source=source.replace("boosts.has(car.id) && !collided.has(car.id)","boosts.has(car.id) && (boostLengths.get(car.id)||0)>boostIndex && !collided.has(car.id)");
  source=source.replace('const moveSubstep = boostStep => {','let boostIndex=0; const moveSubstep = boostStep => {');
  source=source.replace("if (boosts.size && next.phase !== 'finished') moveSubstep(true);",`for(boostIndex=0;boostIndex<${Math.max(normal,draft)}&&boosts.size&&next.phase!=='finished';boostIndex++)moveSubstep(true);`);
  source+=`\nexport function boostDistance(car,race){ const ahead=destination(car,'F');return race.cars.some(other=>other.id!==car.id&&same(other,ahead)&&other.facing===car.facing&&!other.wrecked)?${draft}:${normal}; }\n`;
  return import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
}
const baseline=await engine(),cascade=await engine({cascade:true}),draft2=await engine({cascade:true,draft:2}),boost2=await engine({cascade:true,normal:2,draft:2}),draft3=await engine({cascade:true,normal:2,draft:3});

// A directed counterflow test creates a real secondary head-on impact.
let fixture=cascade.createRace(3);fixture.phase='actions';fixture.audit=[];
fixture.cars=fixture.cars.map((c,i)=>({...c,gear:1,plan:['F'],...[{q:-1,r:-6,facing:0},{q:1,r:-6,facing:3},{q:-2,r:-6,facing:0}][i]}));
const outcome=cascade.resolveTick(fixture).race;
assert.ok(outcome.audit.some(e=>e.type==='cascade'&&e.severity==='severe'));
assert.equal(outcome.cars[0].hull,2);assert.equal(outcome.cars[2].hull,4);
report.fixtures.push({name:'Head-on bounce into following car',outcome:outcome.cars.map(c=>({id:c.id,q:c.q,r:c.r,hull:c.hull,stalled:c.stalled})),events:outcome.audit});
fixture=draft3.createRace(2,2,'sprint');Object.assign(fixture.cars[0],{q:0,r:-3,facing:0});Object.assign(fixture.cars[1],{q:1,r:-3,facing:0});
assert.equal(draft3.boostDistance(fixture.cars[0],fixture),3);assert.equal(draft3.boostDistance(fixture.cars[1],fixture),2);
report.fixtures.push({name:'Draft requires exactly one hex ahead and matching heading',passed:true});

const configs=[
  {name:'01-original-grid',E:baseline,grid:'original'},
  {name:'02-stagger-only',E:baseline,grid:'stagger'},
  {name:'03-cascade-only',E:cascade,grid:'original'},
  {name:'04-stagger-cascade',E:cascade,grid:'stagger'},
  {name:'05-draft-extra-2',E:draft2,grid:'stagger'},
  {name:'06-normal-extra-2',E:boost2,grid:'stagger'},
  {name:'07-draft-extra-3',E:draft3,grid:'stagger'}
];
const N=60;
const average=(items,k)=>items.reduce((s,x)=>s+x[k],0)/items.length;
for(const config of configs)for(const count of [2,4,8]){
  const initial=grid('sprint',count,config.grid),data=[];report.grids.push({test:config.name,count,cars:initial.map(c=>({id:c.id,q:c.q,r:c.r,started:c.started,remaining:fullMaps.sprint(c)}))});
  for(let n=0;n<N;n++){
    const x=run(config.E,config.name,'sprint',count,'balanced',88000+count*100+n,false,null,{setup:race=>race.cars.forEach((c,i)=>Object.assign(c,{q:initial[i].q,r:initial[i].r,facing:initial[i].facing,started:initial[i].started,checkpoint:initial[i].checkpoint,lap:0})),ranking:c=>-fullMaps.sprint(c)});
    data.push(x.result);
  }
  const finished=data.filter(x=>x.finished), wins=Array(count).fill(0);for(const x of finished)for(const w of x.winners)wins[w-1]++;
  const entry={test:config.name,count,races:N,completed:finished.length,rounds:average(finished,'rounds'),heat:average(data,'heat'),damage:average(data,'damage'),wrecks:average(data,'wrecks'),overheats:average(data,'overheats'),wins,leaderWon:finished.filter(x=>x.earlyLeaderWon).length,trailerWon:finished.filter(x=>x.earlyTrailerWon).length,trailerCaught:finished.filter(x=>x.catchup).length,earlyDeficit:average(finished,'deficit'),boostChoices:data.reduce((s,x)=>s+x.actions.boost,0)};
  report.batches.push(entry);await fs.writeFile(`${output}/${config.name}-${count}-cars.json`,JSON.stringify({summary:entry,races:data},null,2));console.log(`${config.name}: ${count} cars complete`);
}

// Context control: same one-variable stagger test on the longer ring, one lap.
for(const kind of ['original','stagger'])for(const count of [4,8]){
  const initial=grid('ring',count,kind),data=[];
  for(let n=0;n<N;n++)data.push(run(baseline,`08-long-ring-${kind}`,'ring',count,'balanced',88000+count*100+n,false,null,{setup:race=>race.cars.forEach((c,i)=>Object.assign(c,{q:initial[i].q,r:initial[i].r,started:initial[i].started,checkpoint:initial[i].checkpoint})),ranking:c=>-fullMaps.ring(c)}).result);
  const finished=data.filter(x=>x.finished),wins=Array(count).fill(0);for(const x of finished)for(const w of x.winners)wins[w-1]++;
  report.batches.push({test:`08-long-ring-${kind}`,count,races:N,completed:finished.length,rounds:average(finished,'rounds'),wins,leaderWon:finished.filter(x=>x.earlyLeaderWon).length,trailerWon:finished.filter(x=>x.earlyTrailerWon).length});
  await fs.writeFile(`${output}/08-long-ring-${kind}-${count}-cars.json`,JSON.stringify(data));
}

// Six-race series. Bots pick a preferred seat, not simply accept reversed slots.
// Seat preferences come from baseline measured win frequencies, a strong-information
// assumption. Ties in finish rank break by rotating driver ID each race.
for(const mode of ['fixed','rotate','reverseFinishChoice'])for(const count of [4,8]){
  const initial=grid('sprint',count,'original'), empirical=report.batches.find(x=>x.test==='01-original-grid'&&x.count===count).wins;
  const preferences=Array.from({length:count},(_,i)=>i).sort((a,b)=>empirical[b]-empirical[a]||a-b), all=[];
  for(let series=0;series<30;series++){
    let assignment=Array.from({length:count},(_,i)=>i+1),lastFinish=assignment.slice();const wins=Array(count).fill(0),history=[];
    for(let round=0;round<6;round++){
      if(mode==='rotate')assignment=Array.from({length:count},(_,i)=>(i+round)%count+1);
      if(mode==='reverseFinishChoice'&&round){const available=new Set(preferences);assignment=[];for(const id of [...lastFinish].reverse()){const seat=preferences.find(i=>available.has(i));assignment[seat]=id;available.delete(seat);}}
      const x=run(baseline,mode,'sprint',count,'balanced',99000+series*10+round,false,null,{setup:race=>{race.cars=race.cars.map((c,i)=>({...c,id:assignment[i],name:`Driver ${assignment[i]}`}));},ranking:c=>-fullMaps.sprint(c)});
      const final=x.finalCars;lastFinish=[...final].sort((a,b)=>fullMaps.sprint(a)-fullMaps.sprint(b)||((a.id+round)%count)-((b.id+round)%count)).map(c=>c.id);
      for(const id of x.result.winners)wins[id-1]++;history.push({assignment:[...assignment],winners:x.result.winners,finishOrder:lastFinish});
    }
    all.push({wins,spread:Math.max(...wins)-Math.min(...wins),history});
  }
  report.series.push({mode,count,series:30,racesEach:6,meanWinSpread:average(all,'spread'),driverWins:Array.from({length:count},(_,i)=>all.reduce((s,x)=>s+x.wins[i],0)),details:all});console.log(`Series ${mode}: ${count} cars complete`);
}
report.assumptions=[
  'Each batch has 60 paired seeds, balanced policies, identical cars. Normal boost originally means one extra hex costing 2 heat; draft variants grant extra distance, not extra heat.',
  'Draft: another non-wrecked car exactly one hex ahead, with matching facing, checked before action movement. It is not restricted to trailing racers and can benefit leaders in a pack.',
  'All stronger boosts move hex by hex; walls/contact interrupt them; no jumps. Heat cost stays 2 and use stays once per round.',
  'Stagger positions minimize full remaining shortest movement distance; free lane changes continue. Starts may be beyond the painted line: those cars are already started on lap one, rather than receiving a phantom lap. This is a simulation placement, not a finished physical start procedure.',
  'Cascade waves resolve simultaneously; each new car pair resolves at most once per movement substep. This guard is provisional. Secondary severe impacts return to pre-substep hexes; actual impact-to-impact reversal may instead cause ping-pong. Logged persistent head-ons identify the remaining ambiguity.',
  'Bounce travel is opposite incoming heading; bounced tokens retain pre-move facing. Travel direction and token facing differ during a recoil; this distinction needs physical rule wording.',
  'Series last place is remaining shortest movement distance when the first finisher wins. Winners tied; other finish-order ties rotate by driver ID. Choice bots know measured seat preferences and all share them.',
  'Only ring circuits are modeled. No evidence here tests chicanes, alternating curves, or lane restrictions. Starting stagger alone does not force outer lanes to stay in their lane as foot racers do.',
  'Full remaining shortest distance replaces previous approximate ranking. New percentages should be compared within this test set, not directly with earlier comeback percentages.'
];
report.totalRaces=report.batches.reduce((s,x)=>s+x.races,0)+report.series.reduce((s,x)=>s+x.series*x.racesEach,0);
report.audit={counts:auditReport.issues,examples:auditReport.examples};
await fs.writeFile(`${output}/results.json`,JSON.stringify(report,null,2));
console.log(JSON.stringify({races:report.totalRaces,audit:report.audit.counts},null,2));
