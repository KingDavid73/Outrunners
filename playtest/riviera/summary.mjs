import {pathToFileURL} from 'node:url';
import {cars,report,decode,count,sum,pct} from '../paired.mjs';
const exempt=e=>e.gear===4&&e.heelToe&&!e.off&&!e.wreckedOnArrival&&!e.alreadyForced;
function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log),marks=es.filter(e=>e.forced);
 console.log('Races with visits, new warning, shift, exemption, close mixed podiums',
  ...[()=>true,e=>e.forced,e=>e.shifted,exempt].map(f=>count(rs,r=>r.log.some(f))),count(rs,r=>/\d$/.test(r.group)&&r.gap<=2));
 console.log('Entries / gear 1–5 / bonus / already marked / wrecked / exempt',es.length,
  ...[1,2,3,4,5].map(k=>count(es,e=>e.gear===k)),count(es,e=>e.extraIndex),count(es,e=>e.alreadyForced),count(es,e=>e.wreckedOnArrival),count(es,exempt));
 console.log('Warnings / fourth / fifth / bonus / continued / later reveal / shifted / wrecked / race end',marks.length,
  ...[e=>e.gear===4,e=>e.gear===5,e=>e.extraIndex,e=>e.moves,e=>e.later,e=>e.shifted,e=>e.wrecked,e=>e.finished].map(f=>count(marks,f)));
 console.log('Gear starts / walls / brakes / voluntary Downs / forced shifts',
  ...[0,1,2,3,4].map(k=>sum(cs,s=>s.gears[k])),...['walls','brakes','down','forced'].map(k=>sum(cs,s=>s[k])));
 console.log('Starts / entered / marked / shifted / exempt / gear 4 cycles / gear 5 cycles / wrecks / win rate');
 const row=(name,xs)=>console.log(name,xs.length,...[()=>true,e=>e.forced,e=>e.shifted,exempt].map(f=>count(xs,s=>s.log.some(f))),
  sum(xs,s=>s.gears[3]),sum(xs,s=>s.gears[4]),sum(xs,s=>s.wrecks),pct(xs,s=>s.win));
 row('All',cs);
 console.log('Cut, outer, both, neither',count(cs,s=>s.cut),count(cs,s=>s.outer),count(cs,s=>s.cut&&s.outer),count(cs,s=>!s.cut&&!s.outer));
 row('Visitors',cs.filter(s=>!local(s)));
 const home=rs.filter(r=>r.group==='local');
 row('All local',cars(home));
 console.log('Local close',count(home,r=>r.gap<=2));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
 const pick=e=>e.shifted&&e.later&&e.extraIndex;
 const example=rs.find(r=>r.log.some(pick));
 if(example)console.log('Warning on a bonus',example.group,example.seed,example.i,example.j,
  example.log.find(pick),example.stats.map(s=>s.name));
}
export function summarize(data){
 const checks=r=>r.log.length;
 report({...data,records:data.records.filter(r=>r.mode!=='standard')},details,checks);
 const matched=data.records.filter(r=>r.group==='local'||/\d$/.test(r.group));
 console.log('Heel-toe comparison, off means hairpins only');
 report({...data,records:matched.filter(r=>r.mode!=='off').map(r=>r.mode==='standard'?{...r,mode:'off'}:r)},details,checks,{checkOff:true});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

