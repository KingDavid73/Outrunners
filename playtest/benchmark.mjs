/**
 * Falsifiable checks: can a four-player field reach the podium in 45 cycles,
 * is third within two cycles of first, and how often does one seat or rig
 * take >=50% of first-place credit after rotating every profile?
 * No engine patches. The timing model estimates physical overhead, not CPU time.
 * Run node playtest/benchmark.mjs my-run [Preset1,Preset2,Preset3,Preset4]
 * To try an alternate card, append /id or /Signature e.g. Hunter/A04.
 */
import {writeFileSync,readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads';
import {availableParallelism} from 'node:os';
import assert from 'node:assert/strict';
import * as E from '../prototype-engine.js';
import * as B from '../bots.js';
import {library} from '../prototype-data.js';

const label=process.argv[2]||'sample';
assert.match(label,/^[\w.-]+$/);
const courses=['sprint','ring','road','figure8','city','rally','sprint2','road2'];
const stagger=process.argv[3]==='--stagger';
const groups=process.argv[3]&&!stagger?{comparison:process.argv[3].split(',')}:
 {basic:null,starter:['Afterburn','Needle','Shiftbreaker','Longlight'],advanced:['Speed','Handling','Hunter','Express']};
if(!groups.comparison&&library.presets.Crosswind){
 groups.overpass=['Crosswind','Breaker','Switchblade','Bandolier'];
 groups.alternate=['Cutlass','Undertow','Bastion','Interceptor'];
 groups.weapons=['Tank','Predator','Shield','Sniper'];
 groups.defense=['Chassis','Salvage','Ace','Decoy'];
}
function loadout(name){
 const [base,...cards]=name.split('/');
 assert.ok(library.presets[base],base);
 const b=structuredClone(library.presets[base]);
 for(const id of cards){
  if(library.signatures[id]){b.signature=id;continue;}
  assert.ok(library.parts[id],id);
  b.ids[b.ids.findIndex(k=>k[0]===id[0])]=id;
 }
 return {...b,name,tuning:'burst'};
}
for(const names of Object.values(groups))if(names){
 assert.equal(names.length,4);
 for(const name of names)loadout(name);
}
const source=Object.fromEntries(['prototype-engine.js','prototype-data.js','bots.js','browser-core.js','browser-policy.js']
 .map(path=>[path,createHash('sha256').update(readFileSync(new URL('../'+path,import.meta.url))).digest('hex').slice(0,16)]));
const seeds=[20261227,719723];
const rotate=(a,n)=>a.slice(n).concat(a.slice(0,n));
const inc=(obj,key,amount=1)=>obj[key]=(obj[key]||0)+amount;
function race({course,group,seed,i,j}){
 const circuit=course.replace('2',''),laps=course.endsWith('2')?2:1;
 const names=groups[group]?rotate(groups[group],i):Array(4).fill('Basic');
 const profiles=rotate(B.profiles,j);
 const field=groups[group]?names.map(loadout):[];
 const r0=E.createRace(4,laps,circuit,field.length?'garage':'basic','burst',false,field);
 if(stagger)r0.cars[2].q++;
 let r=B.assignDrivers(r0,profiles,seed);
 assert.equal(r.circuit,circuit);
 assert.deepEqual(r.cars.map(c=>c.buildName),names);
 const counts={},events={},actions=names.map(()=>({})),mismatches=[],trace=[];
 while(r.phase!=='finished'&&r.round<=45){
  inc(counts,'cycles');
  for(const c of r.cars){
   const a=actions[c.id-1];
   inc(a,'gear'+c.gear);
   if(c.plan.filter(x=>x==='F').length>7||['L','R'].some(m=>c.plan.filter(x=>x===m).length>2))inc(a,'shortHand');
  }
  r=E.submitPlans(r);
  while(r.phase==='actions'){
   for(const c of r.cars)if(E.canReorder(c,r))B.reorderBot(c,r);
   B.respondBots(r);
   inc(counts,'steps');
   for(const c of r.cars)if(!c.stalled&&!c.wrecked&&!c.serviceThisCycle){
    inc(actions[c.id-1],c.action);
    if(!E.canMove(c,r.tick))inc(counts,'emptyStackSeats');
    if(['chargePulse','fire'].includes(c.action)&&!E.targets(c,r,c.action).some(t=>t.id===c.pulseTarget))mismatches.push([r.round,r.tick,c.id,'weapon target']);
    if(c.action==='draft'&&!E.draftSelection(E.effective(c),r))mismatches.push([r.round,r.tick,c.id,'draft side']);
   }
   const {race:n,frames}=E.resolveTick(r,(...args)=>{inc(counts,'prompts');return B.botReaction(...args);});
   inc(counts,'bonus',frames.length-1);
   inc(counts,'crossings',n.crossings.length);
   const fieldAfter=[...n.cars,...n.finishedCars];
   assert.equal(new Set(fieldAfter.map(c=>c.id)).size,4);
   for(const c of r.cars){
    const after=fieldAfter.find(t=>t.id===c.id);
    const a=actions[c.id-1];
    if(!c.wrecked&&after.wrecked)inc(a,'wrecks');
    if(!c.stalled&&after.stalled&&!after.severeCrash&&!after.finishStamp)inc(a,'walls');
    assert.ok(after.hull>=0&&after.hull<=after.maxHull&&after.heat>=0&&after.heat<=after.heatCap);
   }
   trace.push([r.round,r.tick+1,r.cars.map(c=>[c.id,c.q,c.r,c.facing,c.plan[r.tick],c.action])]);
   if(trace.length>10)trace.shift();
   r=n;
  }
  if(r.phase==='cleanup')r=B.shiftBots(r);
 }
 for(const e of r.audit)inc(events,e.type);
 for(const c of [...r.finishedCars,...r.cars])if(c.spentCard)inc(actions[c.id-1],'signatureSpent');
 const done=r.phase==='finished';
 const stamps=r.finishedCars.map(c=>c.finishStamp&&[c.finishStamp.round,c.finishStamp.step,c.finishStamp.extraIndex]);
 const drivers=names.map((name,k)=>{
  const index=r.finishedCars.findIndex(c=>c.id===k+1),stamp=stamps[index];
  const ties=stamp?stamps.filter(t=>String(t)===String(stamp)).length:1;
  return {name,profile:profiles[k],seat:k+1,actions:actions[k],stamp:stamp||null,
   rank:index<0?null:stamp?1+stamps.findIndex(t=>String(t)===String(stamp))+(ties-1)/2:4,
   win:r.winners.includes(k+1)?1/r.winners.length:0};
 });
 if(done){
  assert.ok(stamps[2]);
  assert.ok(Math.abs(drivers.reduce((s,d)=>s+d.win,0)-1)<1e-6);
 }
 const gap=done?stamps[2][0]-stamps[0][0]:null;
 return {course,group,seed,i,j,done,counts,events,drivers,gap,...(mismatches.length?{mismatches}:{}),...(!done?{trace}:{})};
}
if(!isMainThread){
 parentPort.postMessage({source,rows:workerData.map(spec=>{try{return race(spec);}catch(e){return {...spec,done:false,error:String(e)};}})});
}else{
 const specs=[];
 for(const seed of seeds)for(const course of courses)for(const group of Object.keys(groups)){
  if(stagger&&!course.startsWith('sprint'))continue;
  for(let i=0;i<(groups[group]?4:1);i++)for(let j=0;j<4;j++)specs.push({course,group,seed,i,j});
 }
 const threads=Math.max(1,Math.min(6,availableParallelism()-1));
 const rows=(await Promise.all(Array.from({length:threads},(_,k)=>new Promise((resolve,reject)=>{
  const worker=new Worker(new URL(import.meta.url),{argv:process.argv.slice(2),workerData:specs.filter((_,i)=>i%threads===k)});
  worker.once('message',data=>{try{assert.deepEqual(data.source,source);resolve(data.rows);}catch(e){reject(e);}});
  worker.once('error',reject);
 })))).flat().sort((a,b)=>a.seed-b.seed||courses.indexOf(a.course)-courses.indexOf(b.course)||a.group.localeCompare(b.group)||a.i-b.i||a.j-b.j);
 const file=new URL(label+'.json',import.meta.url);
 const loadouts=Object.fromEntries(Object.values(groups).filter(Boolean).flat().map(name=>[name,loadout(name)]));
 writeFileSync(file,JSON.stringify({node:process.version,source,groups,loadouts,...(stagger?{stagger}:{}),rows}));
 const failed=rows.filter(r=>!r.done||r.mismatches);
 console.log(file.href,rows.length,'races',failed.length,'flagged',failed.slice(0,2));
 if(failed.length)process.exitCode=1;
}
