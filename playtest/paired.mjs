// Paired four-seat, one-lap runs for expansion playtests. Hooks add terrain
// checks without changing the playable engine or the AI decision order.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {availableParallelism} from 'node:os';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import * as E from '../prototype-engine.js';
import * as B from '../bots.js';
import {library,tracks,grids} from '../prototype-data.js';

const digest=x=>createHash('sha256').update(x).digest('hex').slice(0,16);
const fingerprint=()=>Object.fromEntries(['browser-core.js','browser-policy.js','prototype-engine.js','prototype-data.js','bots.js','garage-stats.js'].map(path=>[path,digest(readFileSync(new URL('../'+path,import.meta.url)))]));
const rotate=(a,i)=>a.slice(i).concat(a.slice(0,i));
const preset=name=>({name,...library.presets[name],tuning:'burst'});

export function race(spec,hooks,fields){
 const {mode,group,seed,i,j}=spec;
 const circuit=spec.away??hooks.circuit,track=tracks[circuit];
 const names=rotate(fields[group],i),profiles=rotate(B.profiles,j);
 const initial=E.createRace(4,1,circuit,'garage','burst',false,names.map(hooks.loadout??preset));
 assert.equal(initial.circuit,circuit);
 assert.deepEqual(initial.cars.map(c=>c.buildName),names);
 hooks.setup?.(initial,mode);
 let r=B.assignDrivers(initial,profiles,seed);
 const stats=r.cars.map(c=>({name:c.buildName,profile:c.profile,shots:0,hits:0,wrecks:0,overheat:0,lost:0,gates:0,laps:0,...hooks.car?.(c)}));
 const counts={steps:0,bonus:0,crossings:0,prompts:0,contacts:0,slow:0};
 const log=[];
 const react=(...args)=>{counts.prompts++;return B.botReaction(...args);};
 while(r.phase!=='finished'&&r.round<=40){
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
    if(e.kind==='checkpoint')assert.equal(++s.gates,e.gate,'Gate skipped or repeated');
    if(e.kind==='lap')assert.equal(++s.laps*(track.checkpoints?.length??3),s.gates,'Early lap credit');
   }
   const events=n.audit.slice(r.audit.length);
   for(const e of events){
    if(['rub','headOn','pileup'].includes(e.type))counts.contacts++;
    if(e.type==='lowSpeedContact')counts.slow++;
    if(e.type==='overheat')stats[e.car-1].overheat++;
    if(['landed','pulseHit'].includes(e.type))stats[e.car-1].hits++;
   }
   for(const c of r.cars){
    const s=stats[c.id-1],next=all.find(t=>t.id===c.id);
    if(!c.stalled&&!c.wrecked){
     assert.ok(E.responseAllowed(c,r,c.action),'Illegal '+c.action);
     if(['fire','chargePulse'].includes(c.action)){
      s.shots++;
      assert.ok(E.targets(c,r,c.action).some(t=>t.id===c.pulseTarget),'Illegal lock');
     }
     if(c.action==='draft')assert.ok(E.draftSelection(E.effective(c),r),'Illegal Draft');
    }
    if(!c.wrecked&&next.wrecked)s.wrecks++;
    s.lost+=Math.max(0,c.hull-next.hull);
    assert.ok(next.hull>=0&&next.hull<=next.maxHull&&next.heat>=0&&next.heat<=next.heatCap,'Meter bounds');
    for(const key of ['ammo','focus'])if(next[key]!=null)assert.ok(next[key]>=0&&next[key]<=2,key+' outside range');
    if(next.finishStamp)assert.equal(s.laps,1,'Early finish');
    else assert.ok(E.road(next.q,next.r,circuit),'Left road');
   }
   hooks.tick({r,n,all,frames,stats,events,mode,log,track});
   r=n;
  }
  if(r.phase==='cleanup'){
   const n=B.shiftBots(r);
   for(const c of r.cars){
    const after=n.cars.find(t=>t.id===c.id);
    if(c.wrecked)assert.deepEqual([after.gear,after.hull,after.heat],[1,c.maxHull,0]);
    else if(c.forcedDownshift)assert.equal(after.gear,Math.max(1,c.gear-1));
   }
   hooks.cleanup?.({r,n,stats,track,log});
   r=n;
  }
 }
 assert.equal(r.phase,'finished','40-cycle cutoff');
 counts.cycles=r.round;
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

export async function run(url,hooks,summarize){
 const source=fingerprint();
 const {circuit,local,visitors,seed,extras={}}=hooks;
 const fields={local,...visitors,...extras};
 let k=0;
 for(const [key,others] of Object.entries(visitors)){
  const pairs=k++%2?[[0,2],[1,3]]:[[0,1],[2,3]];
  let id=1;
  for(const [a,b] of pairs)for(const [c,d] of [[0,1],[2,3]]){
   fields[key+id++]=[local[a],others[c],local[b],others[d]];
  }
 }
 if(!isMainThread){
  const records=workerData.map(spec=>{
   try{return race(spec,hooks,fields);}
   catch(e){return {...spec,error:e.stack};}
  });
  parentPort.postMessage({source,records});
  return;
 }
 const smoke=process.argv[2]==='smoke',verify=process.argv[2]==='verify';
 assert.ok(smoke||verify||!process.argv[2]);
 const specs=[];
 for(const mode of hooks.modes??['live','off'])for(const group in fields){
  if(hooks.include&&!hooks.include(mode,group))continue;
  if(smoke&&group!=='local'&&group!==Object.keys(visitors)[0]+'1')continue;
  for(const value of group==='local'&&!smoke?[seed,seed+1]:[seed]){
   for(let i=0;i<4;i++)for(let j=0;j<4;j++)specs.push({mode,group,seed:value,i,j});
  }
 }
 // Optional matched runs for the same local field on other ordered boards.
 for(const away of hooks.away??[])for(const mode of ['live','standard']){
  if(smoke&&away!==hooks.away[0])continue;
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)specs.push({mode,group:'local',away,seed,i,j});
 }
 const threads=Math.max(1,Math.min(10,availableParallelism()-1));
 const jobs=Array.from({length:threads},(_,k)=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(url),{workerData:specs.filter((_,index)=>index%threads===k)});
  w.once('error',reject);
  w.once('message',data=>{
   try{assert.deepEqual(data.source,source);resolve(data.records);}
   catch(error){reject(error);}
  });
  w.once('exit',code=>{if(code)reject(Error('Worker exit '+code));});
 }));
 const records=(await Promise.all(jobs)).flat().sort((a,b)=>a.mode.localeCompare(b.mode)||a.group.localeCompare(b.group)||(a.away??'').localeCompare(b.away??'')||a.seed-b.seed||a.i-b.i||a.j-b.j);
 assert.equal(records.length,specs.length);
 assert.deepEqual(fingerprint(),source,'Build changed during run');
 const failed=records.filter(r=>r.error);
 console.log(records.length,'races,',failed.length,'flagged',failed.slice(0,2));
 if(failed.length){process.exitCode=1;return;}
 const rigs=[...new Set(Object.values(fields).flat())].map(preset);
 const data={node:process.version,source,circuit,track:tracks[circuit],grid:grids[circuit][3],rigs,fields,records};
 if(hooks.away)data.away=Object.fromEntries(hooks.away.map(id=>[id,{track:tracks[id],grid:grids[id][3]}]));
 summarize(data);
 if(verify){
  // Other boards, engine comments and Node versions can change hashes
  // without changing this course. Compare the entire historical sample.
  const saved=JSON.parse(readFileSync(new URL('results.json',url)));
  for(const key of ['circuit','track','grid','rigs','fields','records',...(hooks.away?['away']:[])]){
   const previous=digest(JSON.stringify(saved[key])),current=digest(JSON.stringify(data[key]));
   assert.equal(current,previous,key+' drifted from the recorded sample');
  }
  console.log('Archived course, grid, rigs, fields and every race reproduced.');
 }else if(!smoke)writeFileSync(new URL('results.json',url),JSON.stringify(data));
}

export const sum=(xs,f)=>xs.reduce((n,x)=>n+Number(f(x)),0);
export const mean=(xs,f)=>sum(xs,f)/xs.length;
export const avg=(xs,f)=>mean(xs,f).toFixed(2);
export const pct=(xs,f)=>(100*mean(xs,f)).toFixed(1)+'%';
export const count=(xs,f)=>sum(xs,x=>!!f(x));
export const cars=rs=>rs.flatMap(r=>r.stats.map((s,k)=>({...s,seat:k+1,log:r.log.filter(e=>e.car===k+1)})));
export function medianTime(rs,learn,checks){
 const weights=learn?[70,28,9,24,8,14,12,4,5]:[34,12,5,12,4,7,6,2,2];
 const times=rs.map(r=>{
  const {cycles,steps,bonus,contacts,slow,prompts,crossings}=r.counts;
  return [cycles,steps,bonus,contacts,slow,sum(r.stats,c=>c.shots),prompts,crossings,checks(r)].reduce((total,v,i)=>total+weights[i]*v,0)/60;
 }).sort((a,b)=>a-b);
 return Math.round((times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2);
}
export function decode(url,summarize){
 const data=JSON.parse(readFileSync(new URL('results.json',url)));
 const current=fingerprint();
 for(const [path,value] of Object.entries(data.source)){
  if(current[path]!==value)console.warn(path,'differs from recorded sample');
 }
 summarize(data);
}
export function report({fields,records},details,checks,{checkOff=false}={}){
 const mixed=r=>/\d$/.test(r.group);
 const local=s=>fields.local.includes(s.name);
 const key=r=>[r.group,r.i,r.j,r.seed].join('/');
 const off=new Map(records.filter(r=>r.mode==='off').map(r=>[key(r),r]));
 const on=records.filter(r=>r.mode==='live');
 assert.equal(records.length,2*on.length);
 assert.equal(off.size,on.length);
 for(const r of on){
  const ctrl=off.get(key(r));
  assert.deepEqual(ctrl.stats.map(s=>[s.name,s.profile]),r.stats.map(s=>[s.name,s.profile]));
 }
 for(const mode of ['live','off']){
  const rs=records.filter(r=>r.mode===mode);
  const cs=cars(rs),ms=cars(rs.filter(mixed));
  console.log(mode,rs.length,'cycles',avg(rs,r=>r.counts.cycles),'steps',avg(rs,r=>r.counts.steps),
   'close',count(rs,r=>r.gap<=2),'gap',avg(rs,r=>r.gap),'ties',count(rs,r=>r.stats.filter(s=>s.win).length>1),
   'longest',Math.max(...rs.map(r=>r.counts.cycles)),'minutes',...[false,true].map(learn=>medianTime(rs,learn,r=>mode==='off'&&!checkOff?0:checks(r))));
  console.log('Overheat/wrecks/net hull/shots/hits',...['overheat','wrecks','lost','shots','hits'].map(k=>sum(cs,s=>s[k])));
  for(const k of ['seat','profile'])console.log(k,...[...new Set(cs.map(x=>x[k]))].map(v=>v+' '+pct(cs.filter(s=>s[k]===v),s=>s.win)));
  console.log('Local field',...fields.local.map(name=>name+' '+pct(cars(rs.filter(r=>r.group==='local')).filter(s=>s.name===name),s=>s.win)));
  console.log('Mixed starts',ms.length,'local share',pct(ms,s=>local(s)?4*s.win:0),...[...new Set(ms.map(s=>s.name))].map(name=>name+' '+pct(ms.filter(s=>s.name===name),s=>s.win)));
  for(const group of Object.keys(fields).filter(g=>fields[g+'1'])){
   const pair=rs.filter(r=>mixed(r)&&r.group.startsWith(group));
   if(pair.length)console.log('Local share vs',group,pct(cars(pair),s=>local(s)?4*s.win:0));
  }
  details(rs,local);
 }
 const delta=r=>r.counts.steps-off.get(key(r)).counts.steps;
 const winners=r=>r.stats.map(s=>s.win).join(',');
 console.log('Pairs faster/equal/slower',count(on,r=>delta(r)<0),count(on,r=>delta(r)===0),count(on,r=>delta(r)>0),'different winner or tie',count(on,r=>winners(r)!==winners(off.get(key(r)))));
}

