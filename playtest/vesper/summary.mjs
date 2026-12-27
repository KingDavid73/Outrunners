import {pathToFileURL} from 'node:url';
import {cars,decode,report,sum,count,pct} from '../paired.mjs';
import {geometry} from './geometry.mjs';
function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log),moves=es.filter(e=>e.slid);
 console.log('Close mixed podiums',count(rs,r=>/\d$/.test(r.group)&&r.gap<=2),
  'wrecked starts',count(cs,s=>s.wrecks),'repeat',count(cs,s=>s.wrecks>1));
 console.log('Races with turn on ice, slide, Studs, Swerve slide, wall',
  ...[()=>true,e=>e.slid,e=>e.studs,e=>e.slid&&e.swerve].map(f=>count(rs,r=>r.log.some(f))),
  count(rs,r=>r.stats.some(s=>s.wall)));
 console.log('Ice turns, slide attempts, main walls, blocked swaps, shared landings, swerves, altered heading',
  es.length,moves.length,count(moves,e=>e.wall),count(moves,e=>e.blocked&&!e.wall),count(moves,e=>e.contact&&!e.blocked),
  count(moves,e=>e.swerve),sum(cs,s=>s.changed));
 console.log('Ice hexes used for slides',new Set(moves.map(e=>[e.fromQ,e.fromR].join(','))).size,
  'races opening new lines',count(rs,r=>r.log.some(e=>e.slid&&!e.ordinaryRoad&&!e.blocked)));
 console.log('Gears',...[1,2,3,4,5].map(g=>count(moves,e=>e.gear===g)),
  'would otherwise hit wall',count(moves,e=>!e.ordinaryRoad&&!e.blocked),'would avoid wall',count(moves,e=>e.ordinaryRoad&&e.wall));
 console.log('All collisions / low speed / walls / ice edge recovery / Brake on ice / wreck before turn',
  sum(rs,r=>r.counts.contacts),sum(rs,r=>r.counts.slow),...['wall','edgeRecoveries','braked','cancelled'].map(k=>sum(cs,s=>s[k])));
 console.log('Starts / began move on ice / turned on ice / slides / slide turns / walls / wrecks / win rate');
 const row=(name,xs)=>console.log(name,xs.length,count(xs,x=>x.onIce),count(xs,x=>x.log.length),
  count(xs,x=>x.log.some(e=>e.slid)),sum(xs,x=>count(x.log,e=>e.slid)),sum(xs,x=>x.wall),sum(xs,x=>x.wrecks),pct(xs,x=>x.win));
 row('All',cs);
 row('Visitors',cs.filter(x=>!local(x)));
 row('Studs',cs.filter(x=>x.studs));
 const home=rs.filter(r=>r.group==='local');
 row('All local',cars(home));
 console.log('Local close / slide',count(home,r=>r.gap<=2),count(home,r=>r.log.some(e=>e.slid)));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
 const pick=e=>e.slid&&e.swerve&&!e.ordinaryRoad&&!e.blocked;
 const example=rs.find(r=>r.log.some(pick));
 if(example)console.log('Swerve that avoids a wall',example.group,example.seed,example.i,example.j,
  example.log.find(pick),example.stats.map(s=>s.name));
}
export function summarize(data){
 geometry(data.track);
 report(data,details,r=>r.log.length);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

