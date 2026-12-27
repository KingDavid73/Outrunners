// Exercise every garage preset, including both Overpass fields, across
// every board. No changes to policy, terrain or equipment in this trial.
import assert from 'node:assert/strict';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {availableParallelism} from 'node:os';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as G from '../../garage-stats.js';
import * as B from '../../bots.js';
import * as E from '../../prototype-engine.js';
import {tracks,library,kit} from '../../prototype-data.js';
import {matrix,summarize} from './summary.mjs';

const sha=x=>createHash('sha256').update(x).digest('hex');
const files=['prototype-engine.js','browser-core.js','browser-policy.js','prototype-data.js','bots.js','garage-stats.js'];
const source=Object.fromEntries(files.map(f=>[f,sha(readFileSync(new URL('../../'+f,import.meta.url)))]));
const fields={
 starter:['Afterburn','Needle','Shiftbreaker','Longlight'],
 advanced:['Speed','Handling','Hunter','Express'],
 weapons:['Tank','Predator','Shield','Sniper'],
 defense:['Chassis','Salvage','Ace','Decoy'],
 overpass:G.fields[0],alternate:G.fields[1],
 ...Object.fromEntries(Object.entries(G).filter(([k])=>k.endsWith('Field')).map(([k,v])=>[k.slice(0,-5),v]))
};
const home=Object.keys(fields),presets=Object.values(fields).flat().sort();
assert.deepEqual(presets,Object.keys(library.presets).sort(),'Assign every new preset to one four-car field');
assert.deepEqual(Object.keys(tracks).sort(),Object.keys(E.CIRCUITS).sort(),'Board selector and engine disagree');
for(const group of home)assert.equal(fields[group].length,4);
for(let i=0;i<home.length;i++)fields['mix'+i]=[0,1,2,3].map(k=>fields[home[(i+k)%home.length]][k]);
fields.basic=Array(4).fill('Basic');
fields.kit=kit.builds.map(b=>b.name);
const rotate=(a,n)=>a.slice(n).concat(a.slice(0,n));
const inPit=c=>c.r===-10&&c.q>=-4&&c.q<=4;
const int=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
const gates=(t)=>t.format==='unordered'?(1<<t.checkpoints.length)-1:t.checkpoints?.length??3;
const terrain={rough:'rough',exposed:'exposed',depot:'depots',rampLaunch:'ramps',slide:'ice',nectar:'flowers',rune:'runes',portal:'portals',hairpin:'hairpins',roar:'cheers',maw:'maws',surf:'waves',mist:'mist',lantern:'mist',bog:'bog'};
function validate(c,r){
 const t=tracks[r.circuit];
 assert.equal(c.course,r.circuit);
 assert.ok(int(c.gear,1,c.mods.fort?4:5)&&int(c.facing,0,5),'Invalid gear or heading');
 assert.ok(int(c.q,-200,200)&&int(c.r,-200,200),'Invalid coordinates');
 assert.ok(int(c.maxHull,1,20)&&int(c.hull,0,c.maxHull)&&int(c.heatCap,1,20)&&int(c.heat,0,c.heatCap),'Invalid hull or heat');
 assert.equal(c.wrecked,c.hull===0,'Unmarked wreck');
 assert.ok(int(c.ammo??0,0,2)&&int(c.focus??0,0,2),'Invalid ammo or focus');
 assert.ok(int(c.lap,0,r.laps)&&int(c.checkpoint,0,gates(t)+1),'Invalid lap or checkpoint');
 if(!t.legacy)assert.ok(int(c.routeState,0,gates(t)),'Invalid route state');
 if(!c.finishStamp){
  assert.ok(E.road(c.q,c.r,r.circuit),'Off course');
  assert.ok(!t.portals?.some(t=>E.same(t,c)),'Portal IN occupied');
 }
}
// Compute checkpoint credit independently from the movement frames.
// Ordered tracks require entering the next zone. City uses a bit per zone.
function checkpoint(previous,pos,t){
 const zone=(car,z)=>Math.max(Math.abs(car.q-z.q),Math.abs(car.r-z.r),Math.abs(car.q+car.r-z.q-z.r))<=1;
 const entered=z=>z&&!zone(previous,z)&&zone(pos,z);
 let state=previous.routeState;
 if(t.format==='unordered'){
  t.checkpoints.forEach((z,i)=>{if(entered(z))state|=1<<i;});
 }else if(entered(t.checkpoints[state]))state++;
 assert.equal(pos.routeState,state,'Gate credit does not match landing');
 assert.ok(!t.portals?.some(t=>E.same(t,pos)),'Intermediate portal IN occupied');
}
function progress(s,e,t){
 if(e.kind==='start'){
  assert.ok(!s.started&&!s.gate&&!s.lap&&e.gate===0,'Unexpected start crossing');
  s.started=true;
 }else if(e.kind==='checkpoint'){
  assert.ok(s.started&&e.gate<=gates(t),'Checkpoint before start or out of range');
  if(t.format==='unordered'){
   const added=e.gate^s.gate;
   assert.ok((e.gate&s.gate)===s.gate&&added>0&&!(added&(added-1)),'City gate reset or duplicate');
  }else assert.equal(e.gate,s.gate+1,'Wrong checkpoint order');
  s.gate=e.gate;
 }else{
  assert.ok(e.kind==='lap'&&e.gate===0&&s.started&&s.gate===gates(t),'Invalid lap');
  s.gate=0;s.lap++;
 }
}
const meter=c=>[c.id,c.q,c.r,c.facing,c.gear,c.heat,c.hull,c.lap,c.checkpoint,c.routeState];
function simulate(spec,trace){
 const {circuit,group,seed,i,j,pits}=spec,track=tracks[circuit];
 const mode=group==='basic'?'basic':group==='kit'?'starter':'garage';
 const names=rotate(fields[group],i),profiles=rotate(B.profiles,j);
 const builds=mode==='garage'?names.map(name=>({...library.presets[name],name,tuning:'burst'})):[];
 let r=E.createRace(4,pits?2:1,circuit,mode,'burst',pits,builds);
 assert.deepEqual(r.cars.map(c=>c.buildName),names);
 assert.equal(r.circuit,circuit);
 assert.equal(r.pitsEnabled,pits);
 const state=r.cars.map(c=>({started:c.started,gate:0,lap:0}));
 const counts={steps:0,moves:0,checks:0,contacts:0,wrecks:0,overheats:0,stops:0,services:0};
 const audit={};
 const event=e=>{
  if(terrain[e.type]){
   assert.ok(track[terrain[e.type]]?.length,'Off-world '+e.type);
   audit[e.type]=(audit[e.type]??0)+1;
  }
  if(['rub','headOn','pileup'].includes(e.type))counts.contacts++;
  if(e.type==='overheat')counts.overheats++;
  if(e.type==='pitCommitted'){assert.ok(pits);counts.stops++;}
  if(e.type==='pitService'){assert.ok(pits);counts.services++;}
 };
 r=B.assignDrivers(r,profiles,seed);
 while(r.phase!=='finished'&&r.round<=45){
  trace.push([r.round,r.cars.map(meter)]);
  if(trace.length>4)trace.shift();
  assert.equal(r.phase,'planning');
  for(const c of r.cars){
   validate(c,r);
   if(c.serviceThisCycle)assert.ok(pits&&inPit(c)&&!c.plan.length,'Invalid service position');
  }
  r=E.submitPlans(r);
  while(r.phase==='actions'){
   for(const c of r.cars)if(E.canReorder(c,r))B.reorderBot(c,r);
   B.respondBots(r);
   for(const c of r.cars){
    assert.ok(E.responseAllowed(c,r,c.action),'Illegal '+c.action);
    if(['fire','chargePulse'].includes(c.action))assert.ok(E.targets(c,r,c.action).some(t=>t.id===c.pulseTarget),'Illegal lock');
    if(c.action==='draft')assert.ok(E.draftSelection(E.effective(c),r),'Illegal Draft');
    if(c.action==='pit')assert.ok(pits&&inPit(c));
   }
   const {race:n,frames}=E.resolveTick(r,B.botReaction);
   assert.equal(n.tick,r.tick+1);
   assert.ok(int(frames.length,1,3));
   counts.steps++;
   const all=n.cars.concat(n.finishedCars);
   assert.equal(all.length,4);
   assert.equal(new Set(all.map(c=>c.id)).size,4);
   for(const e of n.crossings){
    assert.ok(e.round===r.round&&e.step===n.tick,'Crossing timestamp');
    progress(state[e.carId-1],e,track);
    if(e.kind==='checkpoint')counts.checks++;
   }
   const events=n.audit.slice(r.audit.length);
   for(const e of events)event(e);
   // Regrow travels with the equipment. Each numbered gate gets at
   // most one repair, including on ring tracks and the City bit mask.
   const regrowth=events.filter(e=>e.type==='regrow');
   const qualifying=n.crossings.filter(e=>e.kind==='checkpoint'&&r.cars.find(c=>c.id===e.carId).mods.regrow);
   assert.equal(regrowth.length,qualifying.length,'Missing or extra Regrow event');
   for(const e of regrowth){
    const c=frames[e.extraIndex].cars.find(c=>c.id===e.car);
    assert.ok(c&&E.same(e,c)&&qualifying.some(x=>x.gate===e.gate&&x.carId===e.car),'Regrow not at a required gate');
    assert.equal(e.repaired,Number(e.hullBefore>=1&&e.hullBefore<=3&&e.hullBefore<c.maxHull));
    assert.equal(c.hull,e.hullBefore+e.repaired,'Incorrect Regrow amount');
    audit.regrow=(audit.regrow??0)+e.repaired;
   }
   for(const c of r.cars){
    const next=all.find(x=>x.id===c.id),s=state[c.id-1];
    let previous=c;
    for(const f of frames){
     const pos=f.cars.find(x=>x.id===c.id);
     if(!pos){assert.ok(next.finishStamp,'Car disappeared');break;}
     if(!E.same(pos,previous)){
      assert.ok(!c.serviceThisCycle&&!c.wrecked&&!c.stalled,'Moved while stopped');
      assert.ok(E.road(pos.q,pos.r,circuit),'Off course intermediate');
      if(!track.legacy)checkpoint(previous,pos,track);
      counts.moves++;
     }
     previous=pos;
    }
    validate(next,n);
    if(!c.wrecked&&next.wrecked)counts.wrecks++;
    assert.equal(next.started,s.started);
    assert.equal(next.lap,s.lap);
    if(!track.legacy)assert.equal(next.routeState,s.gate);
    else assert.equal(next.checkpoint,s.started?(s.gate+1)%4:0);
    if(next.finishStamp){
     const stamp=next.finishStamp;
     assert.ok(s.lap===n.laps&&s.gate===0&&stamp.round===n.round&&stamp.step===n.tick&&int(stamp.extraIndex,0,frames.length-1),'Bad finish stamp');
    }
   }
   r=n;
  }
  if(r.phase==='cleanup'){
   const n=B.shiftBots(r);
   const updates=n.audit.slice(r.audit.length);
   for(const e of updates)event(e);
   const holds=updates.filter(e=>e.type==='holdCool');
   let checked=0;
   for(const c of r.cars){
    const after=n.cars.find(o=>o.id===c.id);
    const pad=!!track.pads?.some(p=>E.same(p,c)),regulator=!!c.mods.regulator;
    if(pad||regulator){
     const e=holds.find(h=>h.car===c.id);
     assert.ok(e&&E.same(e,c)&&e.round===r.round,'Missing or misplaced Hold');
     assert.deepEqual([e.pad,e.regulator,e.off,e.heatBefore],[pad,regulator,false,c.heat]);
     const eligible=e.requested===0&&!c.forcedDownshift&&!c.wrecked&&!c.serviceThisCycle;
     assert.equal(e.eligible,eligible,'Invalid cooling at cleanup');
     const padCool=eligible&&pad?Math.min(2,c.heat):0;
     const extra=Number(eligible&&regulator&&c.heat>padCool);
     assert.equal(e.cooled,padCool+extra,'Incorrect Hold cooling');
     if(eligible)assert.deepEqual([after.gear,after.heat],[c.gear,c.heat-e.cooled]);
     if(pad)audit.pad=(audit.pad??0)+padCool;
     if(regulator)audit.regulator=(audit.regulator??0)+extra;
     checked++;
    }
    if(c.wrecked)assert.deepEqual([after.hull,after.heat,after.gear],[after.maxHull,0,1]);
    else if(c.forcedDownshift)assert.equal(after.gear,Math.max(1,c.gear-1));
    if(c.serviceThisCycle&&!c.wrecked&&inPit(c)){
     // Service restores hull and ammunition. Heat follows normal shifting.
     const repair=n.audit.slice(r.audit.length).find(e=>e.type==='pitService'&&e.car===c.id);
     assert.ok(repair&&int(repair.healed,0,3)&&int(repair.ammo,0,2),'Invalid Pit service');
     if(c.weapon||c.mods.chargedWeapon)assert.equal(after.ammo,2,'Pit failed to refill weapon');
    }
   }
   assert.equal(checked,holds.length,'Extra Hold event');
   r=n;
  }
 }
 assert.equal(r.phase,'finished','45-cycle cutoff');
 const finish=r.finishedCars.map(c=>c.finishStamp?.round??null);
 assert.ok(finish[2]&&finish.length===4&&r.winners.length,'Incomplete podium');
 const order=c=>c.finishStamp?1000*c.finishStamp.round+10*c.finishStamp.step+c.finishStamp.extraIndex:Infinity;
 const rank=r.finishedCars.map(order);
 assert.deepEqual(rank,[...rank].sort((a,b)=>a-b),'Finish order');
 assert.deepEqual([...r.winners].sort(),r.finishedCars.filter(c=>order(c)===rank[0]).map(c=>c.id).sort(),'Incorrect first-place credit');
 return {...spec,cycles:r.round,counts,audit,gap:finish[2]-finish[0],winners:r.winners,order:r.finishedCars.map(c=>c.id),finish,stamps:rank.map(v=>Number.isFinite(v)?v:null)};
}
function trial(spec){
 const trace=[];
 try{return simulate(spec,trace);}
 catch(e){return {...spec,error:e.stack,trace};}
}
const url=new URL('results.json',import.meta.url);
if(!isMainThread){
 parentPort.postMessage({source,records:workerData.map(trial)});
}else{
 const label=process.argv[2]??'run';
 assert.ok(['run','smoke','verify','regression'].includes(label));
 const smoke=label==='smoke',specs=[];
 for(const circuit of Object.keys(tracks).sort()){
  for(const group of Object.keys(fields)){
   const fixed=['basic','kit'].includes(group);
   const pure=home.includes(group);
   for(let i=0;i<(smoke||fixed?1:4);i++)for(let j=0;j<(smoke?1:pure||fixed?4:1);j++){
    specs.push({circuit,group,seed:20270106,i,j,pits:false});
   }
   if(circuit==='road'&&pure)for(let i=0;i<(smoke?1:4);i++)specs.push({circuit,group,seed:20270107,i,j:0,pits:true});
  }
 }
 if(label==='regression'){
  const match=specs.find(s=>s.pits&&s.group==='cinder'&&s.i===1&&s.j===0);
  const result=trial(match);
  console.log(JSON.stringify(result));
  assert.ok(!result.error);
  process.exit(0);
 }
 const threads=Math.min(16,Math.max(1,availableParallelism()-2));
 const jobs=Array.from({length:threads},(_,k)=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:specs.filter((_,i)=>i%threads===k)});
  w.once('error',reject);
  w.once('message',data=>{
   try{assert.deepEqual(data.source,source);resolve(data.records);}
   catch(e){reject(e);}
  });
  w.once('exit',code=>{if(code)reject(Error('Worker exit '+code));});
 }));
 const records=(await Promise.all(jobs)).flat().sort((a,b)=>JSON.stringify([a.circuit,a.group,a.pits,a.i,a.j]).localeCompare(JSON.stringify([b.circuit,b.group,b.pits,b.i,b.j])));
 assert.equal(records.length,specs.length);
 const drift=files.filter(f=>sha(readFileSync(new URL('../../'+f,import.meta.url)))!==source[f]);
 if(drift.length)console.warn('Loaded build predates changes to',drift);
 const data={source,node:process.version,fields,presets:library.presets,profiles:B.profiles,boards:Object.fromEntries(Object.entries(tracks).map(([id,t])=>[id,t.name])),records};
 const errors=summarize(data);
 if(errors)process.exitCode=1;
 if(label==='verify'){
  const saved=JSON.parse(readFileSync(url));
  for(const key of ['fields','presets','profiles','boards','records'])assert.equal(sha(JSON.stringify(data[key])),sha(JSON.stringify(saved[key])),key+' drift');
  assert.equal(matrix(data),readFileSync(new URL('wins.csv',url),'utf8').replaceAll('\r\n','\n'));
  console.log('Reproduced all race records and the comparison matrix');
 }
 if(label==='run'){
  if(errors){
   writeFileSync(new URL('issues.json',import.meta.url),JSON.stringify(records.filter(r=>r.error),null,2));
   writeFileSync(new URL('partial.json',import.meta.url),JSON.stringify(data));
  }
  else{
   const csv=matrix(data);
   writeFileSync(url,JSON.stringify(data));
   writeFileSync(new URL('wins.csv',url),csv);
  }
 }
}

