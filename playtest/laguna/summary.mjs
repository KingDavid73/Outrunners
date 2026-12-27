import {pathToFileURL} from 'node:url';
import {cars,report,decode,count,sum,pct} from '../paired.mjs';
const carve=e=>e.completed&&e.command!=='F';
function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log),surfs=es.filter(e=>e.active),moved=es.filter(e=>e.completed);
 console.log('Races with Waves / Surf / completion / Carve / bonus wall / close mixed podium',
  ...[()=>true,e=>e.active,e=>e.completed,carve,e=>e.bonusWall].map(f=>count(rs,r=>r.log.some(f))),count(rs,r=>/\d$/.test(r.group)&&r.gap<=2));
 console.log('Wave starts / no card / Forward / Left / Right / available Surf declined by action / boosted instead',
  es.length,...[null,'F','L','R'].map(k=>count(es,e=>e.command===k)),
  count(es,e=>e.command&&(e.command==='F'||e.carve)&&e.action!=='pass'),
  count(es,e=>e.command&&(e.command==='F'||e.carve)&&['boost','burst'].includes(e.action)));
 console.log('Surfs / Carve / completed / Carve completed / canceled before bonus / bonus walls / other missed / crowded main hex / bonus ends on wave / bonus crossings / finish bonus',
  surfs.length,count(surfs,e=>e.command!=='F'),moved.length,count(moved,carve),count(surfs,e=>e.blocked),count(surfs,e=>e.bonusWall),
  count(surfs,e=>!e.completed&&!e.bonusWall&&!e.blocked),count(surfs,e=>e.hit),count(moved,e=>e.landedWave),count(moved,e=>e.bonusGate),count(moved,e=>e.finish));
 console.log('Bonus hexes from all sources / walls / boosts / brakes / swerves',...['bonus','walls','boosts','brakes','swerves'].map(k=>sum(cs,s=>s[k])));
 console.log('Lower lane cut / outer / both / neither',count(cs,s=>s.cut),count(cs,s=>s.outer),count(cs,s=>s.outer&&s.cut),count(cs,s=>!s.outer&&!s.cut));
 console.log('Hex opportunities / Surf completed / Carve completed / bonus walls',...[...new Set(es.map(e=>e.q+','+e.r))].sort().map(k=>{
  const xs=es.filter(e=>e.q+','+e.r===k);
  return k+' '+[count(xs,e=>e.command),count(xs,e=>e.completed),count(xs,carve),count(xs,e=>e.bonusWall)].join('/');
 }));
 console.log('Starts / start on Wave / completed Surf / Carve users / Surf hexes / Carve hexes / walls / wrecks / win rate');
 const row=(name,xs)=>console.log(name,xs.length,...[()=>true,e=>e.completed,carve].map(f=>count(xs,s=>s.log.some(f))),
  sum(xs,s=>count(s.log,e=>e.completed)),sum(xs,s=>count(s.log,carve)),sum(xs,s=>s.walls),sum(xs,s=>s.wrecks),pct(xs,s=>s.win));
 row('All',cs);
 row('Visitors',cs.filter(s=>!local(s)));
 if(cs.some(s=>s.carve))row('Carve',cs.filter(s=>s.carve));
 const home=rs.filter(r=>r.group==='local');
 row('All local',cars(home));
 console.log('Local close',count(home,r=>r.gap<=2));
 for(const k of [1,2,3,4])row('Seat '+k,cs.filter(s=>s.seat===k));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
 for(const pick of [e=>e.landedWave,carve,e=>e.bonusWall]){
  const r=home.find(r=>r.log.some(pick))??rs.find(r=>r.log.some(pick));
  if(r)console.log('Example',r.group,r.seed,r.i,r.j,r.log.find(pick),r.stats.map(s=>s.name));
 }
}
export function summarize(data){
 const checks=r=>count(r.log,e=>e.command);
 report({...data,records:data.records.filter(r=>r.mode!=='standard')},details,checks);
 const matched=data.records.filter(r=>r.group==='local'||/\d$/.test(r.group));
 console.log('Carve comparison, off means Surf only');
 report({...data,records:matched.filter(r=>r.mode!=='off').map(r=>r.mode==='standard'?{...r,mode:'off'}:r)},details,checks,{checkOff:true});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

