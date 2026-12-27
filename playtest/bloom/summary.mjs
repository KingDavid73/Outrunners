import {pathToFileURL} from 'node:url';
import {cars,decode,report,sum,count,pct} from '../paired.mjs';
const useful=e=>e.cooled||e.repaired;
function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log);
 console.log('Close mixed podiums',count(rs,r=>/\d$/.test(r.group)&&r.gap<=2),
  'wrecked starts',count(cs,s=>s.wrecks),'repeat',count(cs,s=>s.wrecks>1));
 console.log('Races with arrival, cooling, repair, any',...[()=>true,e=>e.cooled,e=>e.repaired,useful].map(f=>count(rs,r=>r.log.some(f))));
 if(es.some(useful)){
  const per={};
  for(const e of es){
   const t=per[e.q+','+e.r]??=[0,0,0];
   t[0]++;t[1]+=e.cooled;t[2]+=e.repaired;
  }
  console.log('By q,r, landings / cooling / repaired',per);
 }
 console.log('Landings',es.length,'skipped',sum(cs,s=>s.skipped),'stationary',sum(cs,s=>s.stationary),
  'on bonus',count(es,e=>e.arrival>0),'bonus useful',count(es,e=>e.arrival>0&&useful(e)),
  'wrecked on arrival',count(es,e=>e.wreckedOnArrival),'stalled',count(es,e=>e.stalled),'hit after landing',count(es,e=>e.hit));
 console.log('Cooling 1 / 2 / heat / repair / both / repair only / useful / cooled under forced shift',
  ...[1,2].map(n=>count(es,e=>e.cooled===n)),sum(es,e=>e.cooled),count(es,e=>e.repaired),
  count(es,e=>e.cooled&&e.repaired),count(es,e=>!e.cooled&&e.repaired),count(es,useful),count(es,e=>e.cooled&&e.forced));
 console.log('Boost + Burst, Swerve, forced flags, starts at heat cap',...['boost','swerve','forced','atCap'].map(k=>sum(cs,s=>s[k])));
 console.log('Starts / Graft / landed / cooled / repaired / useful / total heat removed / total repairs / wrecks / win rate');
 const row=(name,xs)=>console.log(name,xs.length,count(xs,x=>x.graft),
  ...[()=>true,e=>e.cooled,e=>e.repaired,useful].map(f=>count(xs,x=>x.log.some(f))),
  ...['cooled','repaired'].map(k=>sum(xs,x=>sum(x.log,e=>e[k]))),sum(xs,x=>x.wrecks),pct(xs,x=>x.win));
 row('All',cs);
 const south=cs.filter(s=>s.gates>=4);
 console.log('Entered northern flower, southern bridge, bend, both, neither, reached gate 4',
  count(cs,s=>s.north),count(south,s=>s.bridge),count(south,s=>s.bend),count(south,s=>s.bridge&&s.bend),count(south,s=>!s.bridge&&!s.bend),south.length);
 row('Visitors',cs.filter(x=>!local(x)));
 row('Graft',cs.filter(x=>x.graft));
 const home=rs.filter(r=>r.group==='local');
 row('All local',cars(home));
 console.log('Local close / repaired',count(home,r=>r.gap<=2),count(home,r=>r.log.some(e=>e.repaired)));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
 const example=rs.find(r=>r.log.some(e=>e.hit&&e.repaired&&e.cooled));
 if(example)console.log('Before incoming hit',example.group,example.seed,example.i,example.j,
  example.log.find(e=>e.hit&&e.repaired&&e.cooled),example.stats.map(s=>s.name));
}
export const summarize=data=>report(data,details,r=>r.log.length);
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

