import {pathToFileURL} from 'node:url';
import {cars,report,decode,count,sum,pct,avg} from '../paired.mjs';
const cooled=e=>e.cooled>0,pad=e=>e.pad,used=e=>e.padCool>0,bonus=e=>e.extra>0;
function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log),ps=es.filter(pad),hs=ps.filter(e=>e.eligible);
 console.log('Races with Pad arrival / Hold / Pad cooling / Regulator cooling / full stack / close mixed podiums',
  count(rs,r=>r.stats.some(s=>s.entries)),...[e=>e.pad&&e.eligible,used,bonus,e=>e.cooled===3].map(f=>count(rs,r=>r.log.some(f))),
  count(rs,r=>/\d$/.test(r.group)&&r.gap<=2));
 console.log('Cleanup / Hold / up / down / double / forced / recovery / chose high gear / Boost+Burst / Swerve / Brake',
  ...['cleanups','hold','up','down','double','forced','recovery','high','boosts','swerves','brakes'].map(k=>sum(cs,s=>s[k])));
 console.log('Pad arrivals / cleanups / Hold / Up / Down / Double / Forced / Recovery / shared Hold / stalled Hold / cold Hold',
  sum(cs,s=>s.entries),ps.length,hs.length,...['up','down','double','forced','recovery'].map(k=>count(ps,e=>e.choice===k)),
  count(hs,e=>e.shared),count(hs,e=>e.stalled),count(hs,e=>!e.heatBefore));
 console.log('Pad cooled / heat / at high gear / followed by Boost or Swerve / Hold by gear 1–5',
  count(ps,used),sum(ps,e=>e.padCool),count(ps,e=>used(e)&&e.gear>=4),count(ps,e=>used(e)&&e.nextPush),
  ...[1,2,3,4,5].map(k=>count(hs,e=>e.gear===k)));
 console.log('Opening Hold / Up / automatic / Pad Hold / Pad Up / all Pad Holds heat before / removed (including Regulator)',count(cs,s=>s.opening==='hold'),
  count(cs,s=>s.opening==='up'),count(cs,s=>['forced','recovery'].includes(s.opening)),count(hs,e=>e.round===1),count(ps,e=>e.round===1&&e.choice==='up'),
  sum(hs,e=>e.heatBefore),sum(hs,e=>e.cooled));
 const reg=es.filter(e=>e.regulator);
 console.log('Regulator Hold / added cooling / away from Pad / full stack / followed by Boost or Swerve / total heat',
  count(reg,e=>e.eligible),count(reg,bonus),count(reg,e=>!e.pad&&bonus(e)),count(reg,e=>e.cooled===3),count(reg,e=>bonus(e)&&e.nextPush),sum(es,e=>e.cooled));
 console.log('Cleanups / Holds / Pad cooled by location',...[...new Set(ps.map(e=>e.q+','+e.r))].sort().map(k=>{
  const xs=ps.filter(e=>e.q+','+e.r===k);
  return k+' '+[xs.length,count(xs,e=>e.eligible),count(xs,used)].join('/');
 }));
 console.log('Starts / touched / held on Pad / used Pad / used Regulator / all Holds / overheats / wrecks / wins');
 const row=(name,xs)=>console.log(name,xs.length,count(xs,s=>s.entries),
  ...[e=>e.pad&&e.eligible,used,bonus].map(f=>count(xs,s=>s.log.some(f))),
  sum(xs,s=>s.hold),sum(xs,s=>s.overheat),sum(xs,s=>s.wrecks),pct(xs,s=>s.win));
 row('All',cs);
 row('Visitors',cs.filter(s=>!local(s)));
 if(cs.some(s=>s.regulator))row('Regulator',cs.filter(s=>s.regulator));
 const home=rs.filter(r=>r.group==='local');
 row('All local',cars(home));
 console.log('Local close',count(home,r=>r.gap<=2));
 for(const k of [1,2,3,4])row('Seat '+k,cs.filter(s=>s.seat===k));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
 for(const pick of [e=>e.cooled===3&&e.nextPush,e=>used(e)&&e.shared]){
  const r=home.find(r=>r.log.some(pick))??rs.find(r=>r.log.some(pick));
  if(r)console.log('Example',r.group,r.seed,r.i,r.j,r.stats.map(s=>s.name),JSON.stringify(r.log.find(pick)));
 }
}
export function summarize(data){
 const records=data.records.filter(r=>!r.away);
 const checks=r=>count(r.log,e=>e.eligible&&(e.regulator||e.pad&&!e.off));
 report({...data,records:records.filter(r=>r.mode!=='standard')},details,checks,{checkOff:true});
 const matched=records.filter(r=>r.group==='local'||/\d$/.test(r.group));
 console.log('Regulator comparison, off means Pad only');
 report({...data,records:matched.filter(r=>r.mode!=='off').map(r=>r.mode==='standard'?{...r,mode:'off'}:r)},details,checks,{checkOff:true});
 for(const id of Object.keys(data.away)){
  for(const mode of ['live','standard']){
   const rs=data.records.filter(r=>r.away===id&&r.mode===mode);
   if(!rs.length)continue;
   const cs=cars(rs),es=rs.flatMap(r=>r.log);
   console.log('Away course / mode / races / cycles / close / Hold / heat cooled / cars cooled / overheats / wrecks / wins',id,mode,rs.length,
    avg(rs,r=>r.counts.cycles),count(rs,r=>r.gap<=2),sum(cs,s=>s.hold),sum(es,e=>e.cooled),count(cs,s=>s.log.some(cooled)),
    sum(cs,s=>s.overheat),sum(cs,s=>s.wrecks),...data.fields.local.map(n=>n+' '+pct(cs.filter(s=>s.name===n),s=>s.win)));
  }
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);
