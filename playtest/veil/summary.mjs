import {pathToFileURL} from 'node:url';
import {cars,report,decode,count,sum,pct} from '../paired.mjs';
const entry=e=>e.type==='lantern',ghost=e=>e.type==='mist'&&e.active;
function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log),visits=es.filter(entry),pairs=es.filter(e=>e.type==='mist');
 const people=pairs.flatMap(e=>e.people),comparable=people.filter(p=>p.kept!=null);
 console.log('Races with Mist arrivals / candidate pairs / harmless / preserved bonus / cooled / close mixed podium',
  ...[entry,e=>e.type==='mist',ghost,e=>e.people?.some(p=>p.kept),e=>e.cooled].map(f=>count(rs,r=>r.log.some(f))),count(rs,r=>/\d$/.test(r.group)&&r.gap<=2));
 console.log('Normal Rub / head-on / pileup / gear 1 / Mist candidates / harmless / on bonus / both moving',
  ...['rub','headOn','pileup','lowSpeedContact','mist'].map(t=>count(es,e=>e.type===t)),
  count(pairs,ghost),count(pairs,e=>e.extraIndex),count(pairs,e=>e.people.every(p=>p.moved)));
 console.log('Unchanged on Mist low speed / head-on / pileup / passing pairs by 0, 60 and 120 degrees',
  ...['slow','headOn','pileup'].map(k=>count(es,e=>e.type==='otherMist'&&e.severity===k)),...[0,1,2].map(k=>count(pairs,e=>e.active&&e.angle===k)));
 console.log('Participants / later bonus movers / later hexes / matched in replay / headings saved / hull difference / kept movers / extra hexes',
  people.length,count(people,p=>p.later),sum(people,p=>p.later),comparable.length,
  count(comparable,p=>p.redirected),sum(comparable,p=>p.prevented),count(comparable,p=>p.kept),sum(comparable,p=>p.kept));
 console.log('Pairs saving bonus / both saving / pairs keeping heading / Lantern users with multiple Cool 1 on same reveal',
  count(pairs,e=>e.people.some(p=>p.kept)),count(pairs,e=>e.people.every(p=>p.kept)),count(pairs,e=>e.people.some(p=>p.redirected)),
  count(cs,s=>s.log.some(e=>e.cooled&&s.log.some(x=>x.cooled&&x.round===e.round&&x.step===e.step&&x.extraIndex>e.extraIndex))));
 console.log('Actions in pairs / extra hexes by action',...[...new Set(people.map(p=>p.action))].sort().map(k=>
  k+' '+count(people,p=>p.action===k)+'/'+sum(comparable,p=>p.action===k?p.kept:0)));
 console.log('Entries / fresh bonus / wrecked / Lantern active / cooled / cooled on bonus / with no heat',
  visits.length,count(visits,e=>e.extraIndex),count(visits,e=>e.wreckedOnArrival),count(visits,e=>e.active),
  count(visits,e=>e.cooled),count(visits,e=>e.cooled&&e.extraIndex),count(visits,e=>e.active&&!e.heatBefore));
 console.log('Boost / draft / brake / swerve',...['boosts','drafts','brakes','swerves'].map(k=>sum(cs,s=>s[k])));
 console.log('Mist visits / pairs / cooled by hex',...[...new Set(visits.map(e=>e.q+','+e.r))].sort().map(k=>{
  const at=e=>e.q+','+e.r===k;
  return k+' '+[count(visits,at),count(pairs,at),count(visits,e=>at(e)&&e.cooled)].join('/');
 }));
 console.log('Starts / entered / harmless pass / extra bonus users / extra hexes / cool users / cooled / wrecks / win rate');
 const row=(name,xs)=>console.log(name,xs.length,count(xs,s=>s.log.some(entry)),count(xs,s=>s.ghosts),count(xs,s=>s.kept),sum(xs,s=>s.kept),
  count(xs,s=>s.log.some(e=>e.cooled)),sum(xs,s=>count(s.log,e=>e.cooled)),sum(xs,s=>s.wrecks),pct(xs,s=>s.win));
 row('All',cs);
 row('Visitors',cs.filter(s=>!local(s)));
 if(cs.some(s=>s.lantern))row('Lantern',cs.filter(s=>s.lantern));
 const home=rs.filter(r=>r.group==='local');
 row('All local',cars(home));
 console.log('Local close',count(home,r=>r.gap<=2));
 for(const k of [1,2,3,4])row('Seat '+k,cs.filter(s=>s.seat===k));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
 const pick=e=>ghost(e)&&e.people.some(p=>p.kept);
 const sample=home.find(r=>r.log.some(pick))??rs.find(r=>r.log.some(pick));
 if(sample)console.log('Bonus example',sample.group,sample.seed,sample.i,sample.j,sample.stats.map(s=>s.name),JSON.stringify(sample.log.find(pick)));
}
export function summarize(data){
 const checks=r=>count(r.log,e=>e.type==='mist'||entry(e)&&e.lantern);
 report({...data,records:data.records.filter(r=>r.mode!=='standard')},details,checks);
 const matched=data.records.filter(r=>r.group==='local'||/\d$/.test(r.group));
 console.log('Lantern comparison, off means Mist only');
 report({...data,records:matched.filter(r=>r.mode!=='off').map(r=>r.mode==='standard'?{...r,mode:'off'}:r)},details,checks,{checkOff:true});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

