import {pathToFileURL} from 'node:url';
import {cars,report,decode,count,sum,pct,avg} from '../paired.mjs';

const maw=e=>e.type==='maw',bite=e=>maw(e)&&e.active,kill=e=>bite(e)&&e.wrecked;
const gate=e=>e.type==='regrow',boost=e=>['boost','burst'].includes(e.action);
const again=s=>s.falls.some((v,i,a)=>i&&a[i-1]+1===v);
function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log),ms=es.filter(maw),gs=es.filter(gate),bs=ms.filter(bite);
 console.log('Races with entry / kill / heal / all four entering / close mixed podiums',
  ...[maw,kill,e=>e.repaired].map(f=>count(rs,r=>r.log.some(f))),
  count(rs,r=>new Set(r.log.filter(maw).map(e=>e.car)).size===4),count(rs,r=>/\d$/.test(r.group)&&r.gap<=2));
 console.log('Entries / zero heat / bonus / Boost or Burst / their bonus / Draft / shared / already wrecked',
  ms.length,...[e=>!e.heatBefore,e=>e.extraIndex,boost,e=>boost(e)&&e.extraIndex,e=>e.action==='draft',e=>e.shared,e=>e.wreckedOnArrival].map(f=>count(ms,f)));
 console.log('Bites / cold / last stand / wrecks / total cooled / at least 3 heat / boost responses / brakes',
  bs.length,count(bs,e=>!e.heatBefore),count(bs,e=>e.saved),count(bs,kill),sum(bs,e=>e.cooled),count(bs,e=>e.cooled>=3),sum(cs,s=>s.boosts),sum(cs,s=>s.brakes));
 console.log('Regrow checks / repairs / at hull 1–3 / bonus',gs.length,count(gs,e=>e.repaired),...[1,2,3].map(k=>count(gs,e=>e.hullBefore===k&&e.repaired)),count(gs,e=>e.extraIndex&&e.repaired));
 console.log('Wrecks per driver / at least 2 / consecutive cycles / double Maw wreck / max wrecks',avg(cs,s=>s.wrecks),count(cs,s=>s.wrecks>=2),count(cs,again),
  count(cs,s=>count(s.log,kill)>=2),Math.max(...cs.map(s=>s.wrecks)));
 const falls=cs.flatMap(s=>s.falls.map(round=>{
  const prior=s.falls.findLast(n=>n<round)??0,bites=s.log.filter(e=>bite(e)&&e.round>prior&&e.round<=round);
  return {round,bites};
 }));
 console.log('Wrecks with no Maw since recovery / same cycle nonfatal Maw / earlier cycle Maw only / direct Maw',
  count(falls,f=>!f.bites.length),count(falls,f=>f.bites.some(e=>e.round===f.round)&&!f.bites.some(kill)),
  count(falls,f=>f.bites.length&&!f.bites.some(e=>e.round===f.round)),count(falls,f=>f.bites.some(kill)));
 console.log('Entries per car 0–4 / wins with none / wins with four',...[0,1,2,3,4].map(k=>count(cs,s=>count(s.log,maw)===k)),
  sum(cs,s=>s.log.some(maw)?0:s.win),sum(cs,s=>count(s.log,maw)===4?s.win:0));
 console.log('Drivers with Maw then Regrow in same reveal',
  count(cs,s=>s.log.some(e=>bite(e)&&s.log.some(g=>g.repaired&&g.round===e.round&&g.step===e.step&&g.extraIndex>e.extraIndex))));
 console.log('Hex entries / cars / cold / bonus / boost / after boost / kills / cooled');
 for(const k of [...new Set(ms.map(e=>e.q+','+e.r))].sort()){
  const here=e=>maw(e)&&e.q+','+e.r===k,xs=ms.filter(here);
  console.log(k,xs.length,count(cs,s=>s.log.some(here)),count(xs,e=>!e.heatBefore),count(xs,e=>e.extraIndex),
   count(xs,boost),count(xs,e=>boost(e)&&e.extraIndex),count(xs,kill),sum(xs,e=>e.cooled));
 }
 console.log('Starts / any entry / entries / kills / checks / healed drivers / repairs / wrecks / wins');
 const row=(name,xs)=>console.log(name,xs.length,count(xs,s=>s.log.some(maw)),sum(xs,s=>count(s.log,maw)),sum(xs,s=>count(s.log,kill)),
  sum(xs,s=>count(s.log,gate)),count(xs,s=>s.log.some(e=>e.repaired)),sum(xs,s=>count(s.log,e=>e.repaired)),sum(xs,s=>s.wrecks),pct(xs,s=>s.win));
 row('All',cs);
 row('Visitors',cs.filter(s=>!local(s)));
 if(cs.some(s=>s.regrow))row('Regrow',cs.filter(s=>s.regrow));
 const home=rs.filter(r=>r.group==='local');
 row('All local',cars(home));
 console.log('Local close',count(home,r=>r.gap<=2));
 for(const k of [1,2,3,4])row('Seat '+k,cs.filter(s=>s.seat===k));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
 for(const r of home){
  const repair=e=>r.log.find(g=>g.car===e.car&&g.repaired&&g.round===e.round&&g.step>e.step);
  const entry=r.log.find(e=>bite(e)&&boost(e)&&e.extraIndex&&e.cooled>=2&&repair(e));
  if(!entry)continue;
  console.log('Home example',r.seed,r.i,r.j,r.stats.map(s=>s.name),entry,repair(entry));
  break;
 }
}
export function summarize(data){
 const records=data.records.filter(r=>!r.away);
 const checks=r=>r.log.length;
 report({...data,records:records.filter(r=>r.mode!=='standard')},details,checks,{checkOff:true});
 const matched=records.filter(r=>r.group==='local'||/\d$/.test(r.group));
 console.log('Regrow comparison, off means Maw only');
 report({...data,records:matched.filter(r=>r.mode!=='off').map(r=>r.mode==='standard'?{...r,mode:'off'}:r)},details,checks,{checkOff:true});
 for(const id of Object.keys(data.away)){
  for(const mode of ['live','standard']){
   const rs=data.records.filter(r=>r.away===id&&r.mode===mode);
   if(!rs.length)continue;
   const cs=cars(rs),es=rs.flatMap(r=>r.log);
   console.log('Away course / mode / races / cycles / close / checks / repairs / cars healed / wrecks / local wins',id,mode,rs.length,avg(rs,r=>r.counts.cycles),
    count(rs,r=>r.gap<=2),count(es,gate),count(es,e=>e.repaired),count(cs,s=>s.log.some(e=>e.repaired)),sum(cs,s=>s.wrecks),
    ...data.fields.local.map(n=>n+' '+pct(cs.filter(s=>s.name===n),s=>s.win)));
  }
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

