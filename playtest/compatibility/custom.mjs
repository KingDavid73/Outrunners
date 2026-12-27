// Repeatable all-board races with custom loadouts. No changes to bot policy.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import * as E from '../../prototype-engine.js';
import * as B from '../../bots.js';
import * as P from '../../printed-parts.mjs';
import {inspectBuild} from '../../garage-stats.js';
import {library,tracks} from '../../prototype-data.js';
import {visitors} from '../../visitors.js';
import {Worker,workerData,isMainThread,parentPort} from 'node:worker_threads';
const {parts,signatures}=library;
const keys=Object.keys(parts).sort();
const origin={};
for(const [name,x] of Object.entries(P))if(name.endsWith('Parts'))for(const [key] of x)origin[key]=name.slice(0,-5);
let seed=86425;
const pick=xs=>xs[(seed=48271*seed%2147483647)%xs.length];
const slots=Array.from('DFETAU',ch=>keys.filter(k=>k[0]===ch));
const used=new Set(),roster=[];
const sigs=Object.keys(signatures).sort();
const sampleSize=Math.ceil(Math.max(...slots.map(a=>a.length))/4)*4;
for(let i=0;i<sampleSize;i++){
 // When every remaining build needs a fresh driver, guarantee coverage.
 const missing=slots[0].filter(k=>!used.has(k));
 let best,score=-1;
 for(let j=0;j<250;j++){
  const ids=slots.map(pick);
  if(missing.length&&missing.length>=sampleSize-i)ids[0]=missing[j%missing.length];
  const points=ids.reduce((n,k)=>n+parts[k].points,0);
  if(points>10)continue;
  const worlds=new Set(ids.map(k=>origin[k]??'core'));
  if(worlds.size<3)continue;
  const value=1000*ids.filter(k=>!used.has(k)).length+10*worlds.size+points;
  if(value>score){score=value;best=ids;}
 }
 assert.ok(best);
 best.forEach(k=>used.add(k));
 const signature=sigs[i%sigs.length];
 roster.push({ids:best,name:'Mix '+(i+1),signature,tuning:i%3?'burst':'coolant'});
}
assert.deepEqual(keys.filter(k=>!used.has(k)),[]);
assert.equal(new Set(visitors.flatMap(b=>b.ids)).size,24);
assert.equal(new Set(visitors.map(b=>b.signature)).size,4);
const lineups=[...visitors,...roster];
for(const b of lineups)assert.ok(inspectBuild(b).points<=10,b.name);
const homes={bog:'mire',mist:'veil',lantern:'veil',surf:'laguna',roar:'aurum',maw:'marrow',rough:'brine',rampLaunch:'aerie',exposed:'cinder',depot:'cinder',nectar:'bloom',slide:'vesper',rune:'wyrm',portal:'nexus',hairpin:'riviera'};
const rotate=(a,i)=>a.slice(i).concat(a.slice(0,i));
function race(circuit,builds,profiles,seed){
 let r=E.createRace(4,1,circuit,'garage','burst',false,builds);
 for(const [i,c] of r.cars.entries()){
  assert.deepEqual(c.buildIds,builds[i].ids);
  assert.equal(c.tuning,builds[i].tuning);
  assert.equal(c.card,builds[i].signature);
 }
 r=B.assignDrivers(r,profiles,seed);
 const counts={};
 let steps=0;
 while(r.phase!=='finished'&&r.round<=45){
  assert.ok(E.planReady(r));
  r=E.submitPlans(r);
  while(r.phase==='actions'){
   for(const c of r.cars)if(E.canReorder(c,r))B.reorderBot(c,r);
   B.respondBots(r);
   for(const c of r.cars){
    assert.ok(E.responseAllowed(c,r,c.action),c.action);
    if(['fire','chargePulse'].includes(c.action))assert.ok(E.targets(c,r,c.action).some(t=>t.id===c.pulseTarget));
   }
   const {race:n,frames}=E.resolveTick(r,B.botReaction);
   assert.ok(frames.length>=1&&frames.length<=3);
   for(const e of n.audit.slice(r.audit.length)){
    if(e.type in homes)assert.equal(circuit,homes[e.type]);
    counts[e.type]=(counts[e.type]??0)+1;
   }
   const all=n.cars.concat(n.finishedCars);
   assert.equal(new Set(all.map(c=>c.id)).size,4);
   for(const c of all){
    if(c.finishStamp)assert.equal(c.lap,n.laps);
    else assert.ok(E.road(c.q,c.r,circuit));
    assert.ok(c.hull>=0&&c.hull<=c.maxHull&&c.wrecked===(c.hull===0));
    assert.ok(c.heat>=0&&c.heat<=c.heatCap&&c.focus>=0&&c.focus<=2);
    assert.ok(Number.isInteger(c.facing)&&c.facing>=0&&c.facing<6);
    if(c.ammo!=null)assert.ok(c.ammo>=0&&c.ammo<=2);
   }
   steps++;r=n;
  }
  if(r.phase==='cleanup'){
   const before=r.audit.length;
   r=B.shiftBots(r);
   for(const e of r.audit.slice(before)){
    if(e.type!=='holdCool')continue;
    if(e.pad)assert.equal(circuit,'axiom');
    if(e.cooled)assert.ok(e.eligible&&(e.pad||e.regulator));
    counts.holdCool=(counts.holdCool??0)+1;
   }
  }
 }
 assert.equal(r.phase,'finished',circuit+' '+seed);
 assert.ok(r.winners.length&&r.finishedCars[2].finishStamp);
 return {circuit,seed,names:builds.map(b=>b.name),profiles,cycles:r.round,steps,winners:r.winners,events:counts};
}
const file=new URL('custom.json',import.meta.url);
if(!isMainThread){
 const rows=[],track=workerData;
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)rows.push(race(track,rotate(visitors,i),rotate(B.profiles,j),4816));
 for(let i=0;i<roster.length;i+=4)rows.push(race(track,roster.slice(i,i+4),rotate(B.profiles,i/4%4),4820+i));
 parentPort.postMessage(rows);
}else{
 const jobs=Object.keys(tracks).sort(),races=[];
 for(let i=0;i<jobs.length;i+=5){
  const groups=await Promise.all(jobs.slice(i,i+5).map(board=>new Promise((resolve,reject)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:board});
   w.once('message',resolve);w.once('error',reject);
  })));
  races.push(...groups.flat());
 }
 const data={lineups,races};
 const totals={};
 for(const r of races)for(const [name,n] of Object.entries(r.events))totals[name]=(totals[name]??0)+n;
 console.log(lineups.length,'custom rigs',used.size,'cards',races.length,'races',races.reduce((n,r)=>n+r.steps,0),'reveals',totals);
 if(process.argv.includes('--save'))writeFileSync(file,JSON.stringify(data));
 else assert.deepEqual(JSON.parse(readFileSync(file,'utf8')),data);
}
