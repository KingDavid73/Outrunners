/**
 * Matched Saltworks experiments. Compare both salt crossings, the fast
 * entry cost and Grip. Run from the repository root after npm run build.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {availableParallelism} from 'node:os';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import * as E from '../../prototype-engine.js';
import * as B from '../../bots.js';
import {library,tracks,grids} from '../../prototype-data.js';

const fields={
 brine:['Sandrail','Dredger','Riptide','Ghostlight'],
 aerie:['Kestrel','Thunderhead','Harrier','Nightjar'],
 overpass:['Crosswind','Breaker','Switchblade','Bandolier']
};
// Each Brine rig faces each visiting rig once in these eight fields.
for(const set of ['aerie','overpass']){
 let k=1;
 const pairs=set==='aerie'?[[0,1],[2,3]]:[[0,2],[1,3]];
 for(const [a,b] of pairs)for(const [c,d] of [[0,1],[2,3]]){
  fields[set+k++]=[fields.brine[a],fields[set][c],fields.brine[b],fields[set][d]];
 }
}
const mixed=group=>/\d$/.test(group);
const profiles=B.profiles, seeds=[391775,20261229];
const source=()=>Object.fromEntries(['browser-core.js','browser-policy.js','prototype-engine.js','prototype-data.js','bots.js'].map(path=>[path,createHash('sha256').update(readFileSync(new URL('../../'+path,import.meta.url))).digest('hex').slice(0,16)]));
const fingerprint=source();
const rotate=(a,i)=>a.slice(i).concat(a.slice(0,i));
const preset=name=>({name,...library.presets[name],tuning:'burst'});
const rough=tracks.brine.rough;
const rows=[...new Set(rough.map(t=>t.r))].sort((a,b)=>a-b);
assert.equal(rows.length,2,'Expect two separated east-west Rough crossings');
const cutAt=car=>rough.some(t=>E.same(t,car))?rows.indexOf(car.r)+1:0;
const modes=['live','paved','bare','aerie','figure8','enduro'];

function simulate(spec){
 const {mode,group,seed,i,j}=spec;
 const circuit=['aerie','figure8'].includes(mode)?mode:'brine';
 const names=rotate(fields[group],i),seats=rotate(profiles,j);
 const laps=mode==='enduro'?2:1;
 const r0=E.createRace(4,laps,circuit,'garage','burst',false,names.map(preset));
 assert.equal(r0.circuit,circuit);
 assert.deepEqual(r0.cars.map(c=>c.buildName),names);
 if(mode==='paved')for(const c of r0.cars)c.roughOff=true;
 if(mode==='bare')for(const c of r0.cars)c.mods.grip=false;
 let r=B.assignDrivers(r0,seats,seed);
 assert.deepEqual(r.cars.map(c=>c.profile),seats);
 const stats=r.cars.map(c=>({name:c.buildName,grip:!!c.mods.grip,gears:[0,0,0,0,0],wrecks:0,walls:0,lost:0,over:0,forced:0,downs:0,gates:0,laps:0}));
 const counts={steps:0,bonus:0,crossings:0,shots:0,prompts:0,contacts:0,slow:0,jumps:0};
 const log=[];
 const react=(...args)=>{counts.prompts++;return B.botReaction(...args);};
 while(r.phase!=='finished'&&r.round<=40){
  for(const c of r.cars)stats[c.id-1].gears[c.gear-1]++;
  r=E.submitPlans(r);
  while(r.phase==='actions'){
   for(const c of r.cars)if(E.canReorder(c,r))B.reorderBot(c,r);
   B.respondBots(r);
   counts.steps++;
   const {race:n,frames}=E.resolveTick(r,react);
   counts.bonus+=frames.length-1;
   counts.crossings+=n.crossings.length;
   const all=n.cars.concat(n.finishedCars);
   assert.equal(all.length,4);
   assert.equal(new Set(all.map(c=>c.id)).size,4);
   for(const e of n.crossings){
    const s=stats[e.carId-1];
    if(e.kind==='checkpoint')assert.equal(++s.gates,s.laps*4+e.gate,'Gate skipped or repeated');
    if(e.kind==='lap')assert.equal(++s.laps*4,s.gates,'Early lap credit');
   }
   const terrain=n.audit.slice(r.audit.length).filter(e=>e.type==='rough');
   let checked=0;
   for(const c of r.cars){
    const s=stats[c.id-1],next=all.find(t=>t.id===c.id);
    if(!c.stalled&&!c.wrecked){
     assert.ok(E.responseAllowed(c,r,c.action),'Illegal '+c.action);
     if(['fire','chargePulse'].includes(c.action)){
      counts.shots++;
      assert.ok(E.targets(c,r,c.action).some(t=>t.id===c.pulseTarget),'Illegal lock');
     }
     if(c.action==='draft')assert.ok(E.draftSelection(E.effective(c),r),'Illegal Draft');
    }
    if(!c.stalled&&next.stalled&&!next.severeCrash&&!next.finishStamp)s.walls++;
    if(!c.wrecked&&next.wrecked)s.wrecks++;
    s.lost+=Math.max(0,c.hull-next.hull);
    assert.ok(next.hull>=0&&next.hull<=next.maxHull&&next.heat>=0&&next.heat<=next.heatCap,'Meter bounds');
    for(const key of ['ammo','focus'])if(next[key]!=null)assert.ok(next[key]>=0&&next[key]<=2,key+' outside range');
    if(next.finishStamp)assert.equal(s.laps,laps,'Early finish');
    else assert.ok(E.road(next.q,next.r,circuit),'Left road');
    if(circuit!=='brine')continue;
    let prev=c;
    for(const [sub,frame] of frames.entries()){
     const pos=frame.cars.find(x=>x.id===c.id);
     if(!pos){assert.ok(next.finishStamp,'Car missing');break;}
     const cut=cutAt(pos);
     if(cut&&!E.same(pos,prev)){
      const e=terrain.find(x=>x.car===c.id&&x.extraIndex===sub);
      assert.ok(e&&E.same(e,pos),'Missing terrain arrival');
      checked++;
      const cost=mode==='paved'||e.wreckedOnArrival||c.gear<=2?0:s.grip?1:2;
      assert.equal(e.grip,s.grip);
      assert.equal(e.gear,c.gear);
      assert.equal(e.heat,cost,'Wrong Rough cost');
      assert.equal(e.overflow,e.heatBefore+cost>c.heatCap&&pos.activeRule!=='Speed','Overflow mismatch');
      if(e.overflow)assert.ok(pos.forcedDownshift);
      log.push([r.round,r.tick+1,c.id,sub,cut,e.q,e.gear,e.heatBefore,cost,+e.overflow,+pos.wrecked,pos.lap+1]);
     }
     prev=pos;
    }
   }
   assert.equal(checked,terrain.length,'Unmatched Rough event');
   r=n;
  }
  if(r.phase==='cleanup'){
   const n=B.shiftBots(r);
   for(const c of r.cars){
    const s=stats[c.id-1],after=n.cars.find(t=>t.id===c.id);
    if(c.wrecked)assert.deepEqual([after.gear,after.hull,after.heat],[1,c.maxHull,0]);
    else if(c.forcedDownshift){
     s.forced++;
     assert.equal(after.gear,Math.max(1,c.gear-1));
    }else if(after.gear<c.gear)s.downs++;
   }
   r=n;
  }
 }
 assert.equal(r.phase,'finished','40-cycle cutoff');
 counts.cycles=r.round;
 for(const e of r.audit){
  if(['rub','headOn','pileup'].includes(e.type))counts.contacts++;
  if(e.type==='lowSpeedContact')counts.slow++;
  if(e.type==='rampLaunch')counts.jumps++;
  if(e.type==='overheat')stats[e.car-1].over++;
 }
 const podium=r.finishedCars.map(c=>c.finishStamp?.round||null);
 assert.ok(podium[2]&&podium.length===4,'Missing podium');
 for(const [idx,s] of stats.entries()){
  const f=r.finishedCars.find(c=>c.id===idx+1).finishStamp;
  s.finish=f?[f.round,f.step,f.extraIndex]:null;
  s.win=r.winners.includes(idx+1)?1/r.winners.length:0;
 }
 assert.ok(Math.abs(stats.reduce((sum,s)=>sum+s.win,0)-1)<1e-6);
 return {...spec,counts,stats,gap:podium[2]-podium[0],log};
}

if(isMainThread){
 const label=process.argv[2]??'results';
 assert.ok(['smoke','probe','results'].includes(label));
 const specs=[];
 for(const mode of modes)for(const group in fields){
  if(mode==='enduro'&&!['aerie1','aerie4','overpass1','overpass4'].includes(group))continue;
  if(mode==='bare'&&['aerie','overpass'].includes(group))continue;
  if(['aerie','figure8'].includes(mode)&&!mixed(group))continue;
  if(label==='smoke'&&group!=='aerie1')continue;
  if(label==='probe'&&['aerie','figure8','enduro'].includes(mode))continue;
  for(const seed of seeds.slice(0,label==='results'?2:1))for(let i=0;i<4;i++)for(let j=0;j<4;j++)specs.push({mode,group,seed,i,j});
 }
 const threads=Math.max(1,Math.min(6,availableParallelism()-1));
 const jobs=Array.from({length:threads},(_,k)=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url),{workerData:specs.filter((_,index)=>index%threads===k)});
  w.once('error',reject);
  w.once('message',data=>{
   try{assert.deepEqual(data.fingerprint,fingerprint);resolve(data.records);}
   catch(error){reject(error);}
  });
  w.once('exit',code=>{if(code)reject(Error('Worker exit '+code));});
 }));
 const records=(await Promise.all(jobs)).flat().sort((a,b)=>a.mode.localeCompare(b.mode)||a.group.localeCompare(b.group)||a.seed-b.seed||a.i-b.i||a.j-b.j);
 assert.equal(records.length,specs.length);
 assert.deepEqual(source(),fingerprint,'Build changed during run');
 const failed=records.filter(r=>r.error);
 console.log(records.length,'races,',failed.length,'flagged',failed.slice(0,2));
 const rigs=[...new Set(Object.values(fields).flat())].map(preset);
 const batch={node:process.version,fingerprint,rigs,profiles,fields,seeds,grid:grids.brine[3],rough,records};
 if(failed.length)process.exitCode=1;
 else if(label==='results')writeFileSync(new URL('results.json',import.meta.url),JSON.stringify(batch));
 if(!failed.length)(await import('./summary.mjs')).summarize(batch);
}else{
 const records=workerData.map(spec=>{
  try{return simulate(spec);}
  catch(e){return {...spec,error:e.stack};}
 });
 parentPort.postMessage({fingerprint,records});
}

