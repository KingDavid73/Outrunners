import {pathToFileURL} from 'node:url';
import {cars,report,decode,count,sum,pct} from '../paired.mjs';
const used=e=>e.cleanup==='used';
function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log),roars=es.filter(e=>e.active),earned=roars.filter(e=>e.earnedFreeUp);
 console.log('Races with checks / reward / Roar Free Up given / spent / cool 2 / close mixed podiums',
  ...[()=>true,e=>e.active,e=>e.earnedFreeUp,used,e=>e.cooled===2].map(f=>count(rs,r=>r.log.some(f))),count(rs,r=>/\d$/.test(r.group)&&r.gap<=2));
 console.log('Gold checks / 0–3 neighbors / bonus / passed through / wrecked before / after / shared and no neighbor',es.length,
  ...[0,1,2,3].map(k=>count(es,e=>e.neighbors.length===k)),count(es,e=>e.extraIndex),sum(cs,s=>s.passed),
  count(es,e=>e.wreckedOnArrival),count(es,e=>e.wreckedAfter),count(es,e=>e.shared&&!e.neighbors.length));
 console.log('Rewards / 1–3 neighbors / bonus / already had / draft this reveal / no cooling / total heat / extra Fan Favorite',roars.length,
  ...[1,2,3].map(k=>count(roars,e=>e.neighbors.length===k)),count(roars,e=>e.extraIndex),count(roars,e=>e.hadFreeUp),
  count(roars,e=>e.drafted),count(roars,e=>!e.cooled),sum(roars,e=>e.cooled),count(roars,e=>e.cooled===2));
 console.log('Free Up from Roar / used / declined / shared / forced / wreck / top / finished / spent after Draft overlap / extra shift cooling',
  earned.length,...['used','declined','shared','forced','wreck','top',undefined].map(k=>count(earned,e=>e.cleanup===k)),
  count(earned,e=>used(e)&&e.draftedLater),sum(earned,e=>e.shiftCooling??0));
 const spent=cs.flatMap(s=>s.log.filter(used).map(e=>({...e,efficient:s.efficient})));
 console.log('Spent from Roar / already free passive / earned Draft later / neither / shift cooling without later Draft',
  spent.length,count(spent,e=>e.efficient),count(spent,e=>e.draftedLater),count(spent,e=>!e.efficient&&!e.draftedLater),sum(spent,e=>e.draftedLater?0:e.shiftCooling));
 console.log('First-cycle Roars / newly earned / used by seat',
  ...[1,2,3,4].map(k=>{
   const xs=roars.filter(e=>e.round===1&&e.car===k);
   return [xs.length,count(xs,e=>e.earnedFreeUp),count(xs,used)].join('/');
  }));
 console.log('Draft rewards / all free shifts spent / all Ups',...['draftEarned','freeSpent','ups'].map(k=>sum(cs,s=>s[k])));
 console.log('By hex checked/active/used',...[...new Set(es.map(e=>e.q+','+e.r))].sort().map(k=>{
  const xs=es.filter(e=>e.q+','+e.r===k);
  return k+' '+[xs.length,count(xs,e=>e.active),count(xs,used)].join('/');
 }));
 console.log('Starts / checked / reward / newly earned / spent / cool 2 / total heat removed on Roar / total Roars / Free Ups used from Roar / wrecks / win rate');
 const row=(name,xs)=>console.log(name,xs.length,...[()=>true,e=>e.active,e=>e.earnedFreeUp,used,e=>e.cooled===2].map(f=>count(xs,s=>s.log.some(f))),
  sum(xs,s=>sum(s.log,e=>e.cooled)),sum(xs,s=>count(s.log,e=>e.active)),sum(xs,s=>count(s.log,used)),sum(xs,s=>s.wrecks),pct(xs,s=>s.win));
 row('All',cs);
 row('Visitors',cs.filter(s=>!local(s)));
 if(cs.some(s=>s.fanFavorite))row('Fan Favorite',cs.filter(s=>s.fanFavorite));
 const home=rs.filter(r=>r.group==='local');
 row('All local',cars(home));
 console.log('Local close',count(home,r=>r.gap<=2));
 for(const k of [1,2,3,4])row('Seat '+k,cs.filter(s=>s.seat===k));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
 const pick=e=>used(e)&&e.neighbors.length>1&&e.cooled===2&&!e.draftedLater;
 const example=home.find(r=>r.log.some(pick))??rs.find(r=>r.log.some(pick));
 if(example)console.log('Double cooling',example.group,example.seed,example.i,example.j,
  example.log.find(pick),example.stats.map(s=>s.name));
}
export function summarize(data){
 const checks=r=>r.log.length;
 report({...data,records:data.records.filter(r=>r.mode!=='standard')},details,checks);
 const matched=data.records.filter(r=>r.group==='local'||/\d$/.test(r.group));
 console.log('Fan Favorite comparison, off means Roar only');
 report({...data,records:matched.filter(r=>r.mode!=='off').map(r=>r.mode==='standard'?{...r,mode:'off'}:r)},details,checks,{checkOff:true});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

