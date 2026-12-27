import {pathToFileURL} from 'node:url';
import {cars,decode,report,sum,count} from '../paired.mjs';
const volley=e=>e.type==='exposed',depot=e=>e.type==='depot';
function details(rs,local){
 const cs=cars(rs),terrain=rs.flatMap(r=>r.log);
 console.log('Close mixed podiums',count(rs,r=>/\d$/.test(r.group)&&r.gap<=2),
  'wrecked starts',count(cs,s=>s.wrecks),'repeat',count(cs,s=>s.wrecks>1));
 const example=rs.find(r=>r.log.some(e=>e.hits>=2&&e.bonus&&e.prevented));
 if(example)console.log('Multiple hits and prevention',example.group,example.seed,example.i,example.j,
  example.log.find(e=>e.hits>=2&&e.bonus&&e.prevented));
 const v=terrain.filter(volley),d=terrain.filter(depot);
 console.log('Races with volley, bonus, reload, either change',...[volley,e=>e.bonus,e=>e.reloaded,e=>e.bonus||e.reloaded].map(f=>count(rs,r=>r.log.some(f))));
 console.log('Volleys',v.length,'plated',count(v,e=>e.plated),'multiple hits',count(v,e=>e.hits>1),'bonus',sum(v,e=>e.bonus),
  'prevented some',count(v,e=>e.prevented),'fully blocked',count(v,e=>!e.hullLost),'wrecked',count(v,e=>e.wrecked));
 console.log('Depots',d.length,'reloaded',count(d,e=>e.reloaded),'empty',count(d,e=>e.reloaded&&!e.ammoBefore),'on bonus',count(d,e=>e.reloaded&&e.extraIndex),'wrecked',count(d,e=>e.wreckedOnArrival));
 console.log('Starts / armed / took cut / exposed / hit exposed / bonus / depot / reloaded / shots / hits / wrecks');
 const row=(name,xs)=>console.log(name,xs.length,count(xs,x=>x.capacity),count(xs,x=>x.cut),count(xs,x=>x.exposure),
  ...[volley,e=>e.bonus,depot,e=>e.reloaded].map(f=>count(xs,x=>x.log.some(f))),...['shots','hits','wrecks'].map(k=>sum(xs,x=>x[k])));
 row('All',cs);
 const eligible=cs.filter(s=>s.gates>=2);
 console.log('Gate 2 reached, cut, lane, both, neither',eligible.length,count(eligible,s=>s.cut),count(eligible,s=>s.lane),count(eligible,s=>s.cut&&s.lane),count(eligible,s=>!s.cut&&!s.lane));
 row('Visitors',cs.filter(x=>!local(x)));
 for(const group of ['local','armed']){
  const gs=rs.filter(r=>r.group===group);
  if(!gs.length)continue;
  row(group,cars(gs));
  console.log(group,'races, close, saw bonus, saw reload',gs.length,count(gs,r=>r.gap<=2),count(gs,r=>r.log.some(e=>e.bonus)),count(gs,r=>r.log.some(e=>e.reloaded)));
 }
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
}
export const summarize=data=>report(data,details,r=>r.log.length);
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

