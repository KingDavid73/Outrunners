import {pathToFileURL} from 'node:url';
import {cars,report,decode,count,sum,pct} from '../paired.mjs';
const saved=e=>e.paddle&&!e.off&&e.later>0;
function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log),bs=es.filter(e=>e.blocked);
 console.log('Races with Bog / losses / preserved with Paddle / close mixed podiums',...[()=>true,e=>e.blocked,saved].map(f=>count(rs,r=>r.log.some(f))),
  count(rs,r=>/\d$/.test(r.group)&&r.gap<=2));
 console.log('Entries / bonus / gear 1 / shared / wrecked / committed bonus remaining / unopposed Pass with Boost available',
  es.length,count(es,e=>e.extraIndex),count(es,e=>e.gear===1),count(es,e=>e.landingShared),count(es,e=>e.wreckedOnArrival),count(es,e=>e.remaining),sum(cs,s=>s.opportunities));
 console.log('Bog stops / blocked on bonus / would move later / planned loss / matched replays / actual hex loss / moved later in stack',
  bs.length,count(bs,e=>e.extraIndex),count(bs,e=>e.replayed),sum(bs,e=>e.remaining),count(bs,e=>e.replayed!=null),sum(bs,e=>e.replayed??0),count(bs,e=>e.continued));
 console.log('Paddle preserved opportunities / moved later / affected hexes',count(es,e=>e.paddle&&!e.off&&e.remaining),count(es,saved),sum(es,e=>e.kept??0));
 console.log('Boost / Burst / Draft / free Draft shifts earned / Brake / all bonus hexes',
  ...['boost','burst','draft','draftUps','brake','bonus'].map(k=>sum(cs,s=>s[k])));
 for(const action of ['boost','burst','draft']){
  const xs=es.filter(e=>e.action===action);
  console.log(action,'arrivals / remaining / stopped / loss / Paddle use',xs.length,count(xs,e=>e.remaining),count(xs,e=>e.blocked),sum(xs,e=>e.replayed??0),count(xs,saved));
 }
 console.log('Opening Burst by reveal 1–3',...[1,2,3].map(k=>count(cs,s=>s.opening===k)));
 const path=(name,xs)=>console.log(name,'starts / east / outer / both / west / bypass / both',
  xs.length,count(xs,s=>s.east),count(xs,s=>s.outer),count(xs,s=>s.east&&s.outer),count(xs,s=>s.west),count(xs,s=>s.bypass),count(xs,s=>s.west&&s.bypass));
 path('All',cs);
 if(cs.some(s=>s.paddle))path('Paddle',cs.filter(s=>s.paddle));
 path('Others',cs.filter(s=>!s.paddle));
 console.log('By hex arrivals / blocked / Paddle used',...[...new Set(es.map(e=>e.q+','+e.r))].sort().map(k=>{
  const xs=es.filter(e=>e.q+','+e.r===k);
  return k+' '+[xs.length,count(xs,e=>e.blocked),count(xs,saved)].join('/');
 }));
 console.log('Starts / entered / blocked / Paddle users / active opening Burst / first-cycle entries / opening stops / bonus hexes / wrecks / win rate');
 const row=(name,xs)=>console.log(name,xs.length,...[()=>true,e=>e.blocked,saved].map(f=>count(xs,s=>s.log.some(f))),
  count(xs,s=>s.opening),sum(xs,s=>count(s.log,e=>e.round===1)),sum(xs,s=>count(s.log,e=>e.round===1&&e.blocked)),
  sum(xs,s=>s.bonus),sum(xs,s=>s.wrecks),pct(xs,s=>s.win));
 row('All',cs);
 row('Visitors',cs.filter(s=>!local(s)));
 if(cs.some(s=>s.paddle))row('Paddle',cs.filter(s=>s.paddle));
 const home=rs.filter(r=>r.group==='local');
 row('All local',cars(home));
 console.log('Local close',count(home,r=>r.gap<=2));
 for(const k of [1,2,3,4])row('Seat '+k,cs.filter(s=>s.seat===k));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
 for(const pick of [e=>e.blocked&&e.continued&&e.replayed,e=>saved(e)&&e.extraIndex]){
  const r=home.find(r=>r.log.some(pick))??rs.find(r=>r.log.some(pick));
  if(r)console.log('Example',r.group,r.seed,r.i,r.j,r.stats.map(s=>s.name),JSON.stringify(r.log.find(pick)));
 }
}
export function summarize(data){
 const checks=r=>count(r.log,e=>e.remaining);
 report({...data,records:data.records.filter(r=>r.mode!=='standard')},details,checks);
 const matched=data.records.filter(r=>r.group==='local'||/\d$/.test(r.group));
 console.log('Paddle comparison, off means Bog only');
 report({...data,records:matched.filter(r=>r.mode!=='off').map(r=>r.mode==='standard'?{...r,mode:'off'}:r)},details,checks,{checkOff:true});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

