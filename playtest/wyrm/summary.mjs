import {pathToFileURL} from 'node:url';
import {cars,decode,report,sum,count,pct} from '../paired.mjs';

function details(rs,local){
 const cs=cars(rs),es=rs.flatMap(r=>r.log);
 const refreshed=e=>e.swerveReady||e.boostReady;
 const spent=e=>e.swerveUse||e.boostUse;
 console.log('Races with a Rune / refresh / Swerve reuse / Boost reuse / either',
  ...[()=>true,refreshed,e=>e.swerveUse,e=>e.boostUse,spent].map(f=>count(rs,r=>r.log.some(f))));
 console.log('All entries / bonus / wrecked / refreshed / both / reused / cycles / heat / walls',
  es.length,count(es,e=>e.extraIndex),count(es,e=>e.wreckedOnArrival),count(es,refreshed),
  count(es,e=>e.swerveReady&&e.boostReady),count(es,spent),...['cycles','cost','walls'].map(k=>sum(cs,s=>s[k])));
 for(const key of ['swerve','boost']){
  const uses=es.filter(e=>e[key+'Use']);
  console.log(key,'actions, ready, window, used, heat, overheat on use, after stack, next step',
   sum(cs,s=>s[key]),count(es,e=>e[key+'Ready']),count(es,e=>e[key+'Window']),uses.length,
   sum(uses,e=>e[key+'Use'].cost),count(uses,e=>e[key+'Use'].overheat),count(uses,e=>e[key+'Use'].afterStack),count(uses,e=>e[key+'Use'].step===e.step+1));
 }
 console.log('Starts / visited / refreshed / reused / Swerve reuse / Boost reuse / Swerve count / Boost count / wrecks / win rate');
 const row=(name,xs)=>console.log(name,xs.length,
  ...[()=>true,refreshed,spent,e=>e.swerveUse,e=>e.boostUse].map(f=>count(xs,x=>x.log.some(f))),
  ...['swerve','boost','wrecks'].map(k=>sum(xs,x=>x[k])),pct(xs,x=>x.win));
 row('All',cs);
 row('Visitors',cs.filter(x=>!local(x)));
 const home=rs.filter(r=>r.group==='local');
 row('All local',cars(home));
 console.log('Local close',count(home,r=>r.gap<=2));
 for(const name of new Set(cs.filter(local).map(s=>s.name)))row(name,cs.filter(s=>s.name===name));
 const casters=cs.filter(s=>['Coinshot','Pyre'].includes(s.name));
 console.log('Spellbound rigs starts / wins / overheating / wrecks',casters.length,pct(casters,s=>s.win),
  sum(casters,s=>s.overheat),sum(casters,s=>s.wrecks));
 const reuse=new Map();
 for(const r of rs)for(const e of r.log.filter(spent)){
  const k=[r.group,r.seed,r.i,r.j,e.car,e.round].join('/');
  reuse.set(k,(reuse.get(k)||0)+Number(!!e.boostUse)+Number(!!e.swerveUse));
 }
 console.log('Driver cycles with one / two / more refresh uses',
  ...[1,2].map(n=>count([...reuse.values()],v=>v===n)),count([...reuse.values()],v=>v>2));
 const pick=e=>e.swerveUse&&e.boostUse;
 const example=rs.find(r=>r.log.some(pick));
 if(example)console.log('Both reused',example.group,example.seed,example.i,example.j,
  example.log.find(pick),example.stats.map(s=>s.name));
}
export function summarize(data){
 const checks=r=>r.log.length;
 report({...data,records:data.records.filter(r=>r.mode!=='standard')},details,checks);
 const matched=data.records.filter(r=>r.group==='local'||/\d$/.test(r.group));
 console.log('Spellbound comparison, off means Swerve only');
 report({...data,records:matched.filter(r=>r.mode!=='off').map(r=>r.mode==='standard'?{...r,mode:'off'}:r)},details,checks,{checkOff:true});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)decode(import.meta.url,summarize);

