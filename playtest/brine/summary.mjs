import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const sum=(xs,f)=>xs.reduce((n,x)=>n+Number(f(x)),0);
const mean=(xs,f)=>sum(xs,f)/xs.length;
const avg=(xs,f)=>mean(xs,f).toFixed(2);
const pct=(n,d=1)=>d?(100*n/d).toFixed(1)+'%':'–';
const n=(xs,f)=>sum(xs,x=>!!f(x));
const raceKey=r=>[r.seed,r.group,r.i,r.j].join('/');
const median=(xs,f)=>xs.map(f).sort((a,b)=>a-b)[Math.ceil(xs.length/2)-1];
function estimate(r,learning){
 const {cycles,steps,bonus,contacts,slow,shots,prompts,crossings,jumps}=r.counts;
 const checked=r.mode==='paved'?0:r.log.length;
 const weights=learning?[70,28,9,24,8,14,12,4,5]:[34,12,5,12,4,7,6,2,2];
 return [cycles,steps,bonus,contacts,slow,shots,prompts,crossings,checked+jumps].reduce((total,v,i)=>total+weights[i]*v,0)/60;
}
export function summarize({records,fields,profiles,rough}){
 const local=d=>fields.brine.includes(d.name);
 const gripNames=new Set(records.filter(r=>r.mode==='live').flatMap(r=>r.stats.filter(d=>d.grip).map(d=>d.name)));
 const grip=d=>gripNames.has(d.name);
 const mixed=r=>/\d$/.test(r.group);
 const flat=rs=>rs.flatMap(r=>r.stats.map((s,k)=>({...s,seat:k+1,profile:profiles[(k+r.j)%4],log:r.log.filter(e=>e[2]===k+1)})));
 const win=xs=>pct(mean(xs,d=>d.win));
 const share=(xs,f)=>pct(sum(xs,d=>f(d)?d.win:0),xs.length/4);
 // A cut summary is visitors / eligible / fast starts / all cells visited.
 // Eligible cars reached the next checkpoint and had a chance to choose.
 const compare=(tag,runs)=>{
  if(!runs.length)return;
  const cars=flat(runs),logs=runs.flatMap(r=>r.log);
  console.log(tag,runs.length,'cycles',avg(runs,r=>r.counts.cycles),'steps',avg(runs,r=>r.counts.steps),
   'close',n(runs,r=>r.gap<=2),'gap',avg(runs,r=>r.gap),'wrecks',sum(cars,d=>d.wrecks),
   'walls',sum(cars,d=>d.walls),'net hull',sum(cars,d=>d.lost),'overheats',sum(cars,d=>d.over),
   'forced',sum(cars,d=>d.forced),'down',sum(cars,d=>d.downs),'contacts',sum(runs,r=>r.counts.contacts),
   'cells',logs.length,'paid',n(logs,e=>e[8]),'salt over',sum(logs,e=>e[9]),'time',...[false,true].map(v=>Math.round(median(runs,r=>estimate(r,v)))));
 };
 function behavior(label,cars){
  const entries=cars.flatMap(d=>d.log);
  const gears=Array.from({length:5},(_,i)=>n(entries,e=>e[6]===i+1));
  const coverage=[1,2].map(k=>{
   const eligible=cars.filter(d=>d.gates>=k*2-1);
   const visits=eligible.map(d=>d.log.filter(e=>e[4]===k));
   return [n(visits,l=>l.length),eligible.length,n(visits,l=>l[0]?.[6]>=3),n(visits,l=>new Set(l.map(e=>e[5])).size===rough.filter(t=>k===1?t.r<0:t.r>0).length)].join('/');
  });
  console.log(label,cars.length,'any',n(cars,d=>d.log.length),'fast',n(cars,d=>d.log.some(e=>e[6]>=3)),
   'both',n(cars,d=>new Set(d.log.map(e=>e[4])).size===2),'cuts',...coverage,
   'gear',gears.join('/'),'salt heat',sum(entries,e=>e[8]),'bonus entries',n(entries,e=>e[3]>0),
   'salt over',sum(entries,e=>e[9]),'fatal',n(entries,e=>e[9]&&e[10]));
 }
 const enduro=records.filter(r=>r.mode==='enduro');
 if(enduro.length){
  compare('enduro',enduro);
  const entries=enduro.flatMap(r=>r.log);
  for(const lap of [1,2])for(const cut of [1,2]){
   const eligible=flat(enduro).filter(d=>d.gates>=4*(lap-1)+cut*2-1);
   const visits=eligible.map(d=>d.log.filter(e=>e[11]===lap&&e[4]===cut));
   const logs=entries.filter(e=>e[11]===lap&&e[4]===cut);
   console.log('lap',lap,'cut',cut,'took/eligible',n(visits,v=>v.length),eligible.length,'fast first hex',n(visits,v=>v[0]?.[6]>=3),'hexes',logs.length,'paid',n(logs,e=>e[8]),'overflow',sum(logs,e=>e[9]));
  }
 }
 const live=records.filter(r=>r.mode==='live'),index=new Map(live.map(r=>[raceKey(r),r]));
 console.log('Longest',Math.max(...records.map(r=>r.counts.cycles)),'longest single Brine',Math.max(...live.map(r=>r.counts.cycles)),'ties on Brine',n(live,r=>r.stats.filter(d=>d.win).length>1));
 for(const mode of ['live','paved','bare','aerie','figure8']){
  const runs=records.filter(r=>r.mode===mode);
  if(!runs.length)continue;
  const mix=runs.filter(mixed),cars=flat(runs),field=flat(mix);
  compare(mode,runs);
  if(mix.length!==runs.length)compare('mix',mix);
  console.log('Brine share against visitors',share(field,local),'Grip rigs',share(field,grip),'vs Aerie',share(flat(mix.filter(r=>r.group.startsWith('aerie'))),local),'vs Overpass',share(flat(mix.filter(r=>r.group.startsWith('overpass'))),local));
  console.log('Mixed results',...[...new Set(field.map(d=>d.name))].map(name=>name+' '+win(field.filter(d=>d.name===name))));
  if(!['live','paved','bare'].includes(mode))continue;
  console.log('Seats',...[1,2,3,4].map(seat=>win(cars.filter(d=>d.seat===seat))),'profiles',...profiles.map(p=>p+' '+win(cars.filter(d=>d.profile===p))));
  console.log('Cycle gears',...[0,1,2,3,4].map(i=>sum(cars,d=>d.gears[i])));
  behavior('All',cars);
  behavior('Grip builds',cars.filter(grip));
  behavior('Visitor',cars.filter(d=>!local(d)));
  if(mode==='live'){
   compare('all local',runs.filter(r=>r.group==='brine'));
   for(const name of Object.keys(fields).slice(0,3).flatMap(k=>fields[k])){
    const xs=cars.filter(d=>d.name===name);
    behavior(name,xs);
   }
   console.log('All local field',...fields.brine.map(name=>name+' '+win(flat(live.filter(r=>r.group==='brine')).filter(d=>d.name===name))));
   for(const k of [1,2]){
    const logs=live.flatMap(r=>r.log).filter(e=>e[4]===k);
    console.log('Cut',k,logs.length,'hot',n(logs,e=>e[8]),'overflow',n(logs,e=>e[9]),'fast',n(logs,e=>e[6]>=3));
   }
  }else{
   const paired=runs.map(r=>index.get(raceKey(r)));
   compare('matched live',paired);
   const diff=r=>index.get(raceKey(r)).counts.steps-r.counts.steps;
   const route=(r,k)=>{
    if(r.stats[k].gates<3)return 'unfinished';
    const e=r.log.find(e=>e[2]===k+1&&e[4]===2);
    return !e?'paved':e[6]<3?'slow':'fast';
   };
   const switches={};
   for(const r of runs)for(const [k,d] of r.stats.entries()){
    if(mode==='bare'&&!grip(d))continue;
    const before=route(r,k),after=route(index.get(raceKey(r)),k);
    (switches[before]??={})[after]=(switches[before][after]??0)+1;
   }
   console.log('South choice before vs live',switches);
   console.log('Matched live vs',mode,'steps diff',avg(runs,diff),'faster/equal/slower',n(runs,r=>diff(r)<0),n(runs,r=>diff(r)===0),n(runs,r=>diff(r)>0),'Grip rig shares',share(flat(paired),grip),share(cars,grip));
  }
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const data=JSON.parse(readFileSync(new URL('results.json',import.meta.url)));
 for(const [name,expected] of Object.entries(data.fingerprint)){
  const actual=createHash('sha256').update(readFileSync(new URL('../../'+name,import.meta.url))).digest('hex').slice(0,16);
  if(actual!==expected)console.warn(name,'differs from recorded sample');
 }
 assert.equal(data.records.length,1632);
 assert.equal(data.records.filter(r=>r.error).length,0);
 summarize(data);
}

