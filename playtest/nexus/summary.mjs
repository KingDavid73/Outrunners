import {pathToFileURL} from 'node:url';
import {cars,report,decode,count,sum,pct} from '../paired.mjs';
function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log);
 console.log('Races with transit, cooling, shared exit, bonus transit, close mixed podiums',
  ...[()=>true,e=>e.cooled,e=>e.shared,e=>e.extraIndex].map(f=>count(rs,r=>r.log.some(f))),count(rs,r=>/\d$/.test(r.group)&&r.gap<=2));
 console.log('Walls / contacts / low speed / moves / IN used',
  sum(cs,s=>s.walls),sum(rs,r=>r.counts.contacts),sum(rs,r=>r.counts.slow),sum(cs,s=>s.moves),sum(cs,s=>s.inVisits));
 console.log('Portal / transits / turns / Swerve / bonus / Draft / shared / redirected / wrecked / Sync / cooled / after overflow');
 const row=(name,xs)=>console.log(name,xs.length,...[e=>e.turn,e=>e.swerve,e=>e.extraIndex,e=>e.extraIndex&&e.action==='draft',e=>e.shared,
  e=>e.facing!==e.endFacing,e=>e.wreckedOnArrival,e=>e.sync,e=>e.cooled,e=>e.cooled&&e.forced].map(f=>count(xs,f)));
 row('All',es);
 for(const k of [...new Set(es.map(e=>e.portal))].sort())row(k,es.filter(e=>e.portal===k));
 console.log('Starts / transited / all / cooled / moves / overheats / wrecks / win rate');
 const max=new Set(es.map(e=>e.portal)).size;
 const carsRow=(name,xs)=>console.log(name,xs.length,count(xs,s=>s.log.length),count(xs,s=>s.log.length&&new Set(s.log.map(e=>e.portal)).size===max),
  count(xs,s=>s.log.some(e=>e.cooled)),sum(xs,s=>s.moves),sum(xs,s=>s.overheat),sum(xs,s=>s.wrecks),pct(xs,s=>s.win));
 carsRow('All',cs);
 carsRow('Visitors',cs.filter(s=>!local(s)));
 const home=rs.filter(r=>r.group==='local');
 carsRow('All local',cars(home));
 console.log('Local close',count(home,r=>r.gap<=2));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))carsRow(name,cs.filter(s=>s.name===name));
 for(const seat of [1,2,3,4]){
  const first=rs.map(r=>r.log.find(e=>e.car===seat&&e.portal===1)).filter(Boolean);
  if(first.length)console.log('Seat, first portal visits, by 1.2, shared',seat,first.length,count(first,e=>e.round===1&&e.step<=2),count(first,e=>e.shared));
 }
 const pick=e=>e.shared&&e.cooled;
 const example=rs.find(r=>r.log.some(pick));
 if(example)console.log('Shared arrival',example.group,example.seed,example.i,example.j,
  example.log.find(pick),example.stats.map(s=>s.name));
}
export function summarize(data){
 const checks=r=>r.log.length;
 report({...data,records:data.records.filter(r=>r.mode!=='standard')},details,checks);
 const matched=data.records.filter(r=>r.group==='local'||/\d$/.test(r.group));
 console.log('Sync comparison, off means portals only');
 report({...data,records:matched.filter(r=>r.mode!=='off').map(r=>r.mode==='standard'?{...r,mode:'off'}:r)},details,checks,{checkOff:true});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

