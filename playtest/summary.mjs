import {readFileSync} from 'node:fs';
const args=process.argv.slice(2);
const runs=(args.length?args:['results']).map(f=>JSON.parse(readFileSync(new URL(f+'.json',import.meta.url))));
const pct=x=>Math.round(100*x)+'%';
const mean=a=>a.reduce((s,n)=>s+n,0)/a.length;
const quant=(a,p)=>[...a].sort((a,b)=>a-b)[Math.ceil(p*a.length)-1];
const minutes=(r,learning=false)=>{
 const {cycles,steps,bonus,crossings,prompts=0}=r.counts;
 const e=r.events;
 const contact=(e.pileup||0)+(e.rub||0)+(e.headOn||0);
 const close=(e.lowSpeedContact||0);
 const shots=r.drivers.reduce((s,d)=>s+(d.actions.chargePulse||0)+(d.actions.fire||0),0);
 const seconds=learning?[70,28,9,24,8,14,12,4]:[34,12,5,12,4,7,6,2];
 return [cycles,steps,bonus,contact,close,shots,prompts,crossings].reduce((s,v,i)=>s+v*seconds[i],0)/60;
};
const all=runs.flatMap(d=>d.rows).filter(r=>r.done);
console.log('Finished',all.length,'of',runs.reduce((n,d)=>n+d.rows.length,0),'races. Podium within 2 cycles',all.filter(r=>r.gap<=2).length);
for(const course of new Set(all.map(r=>r.course))){
 const rows=all.filter(r=>r.course===course);
 const seats=Array.from({length:4},(_,i)=>(100*mean(rows.map(r=>r.drivers[i].win))).toFixed(1));
 const stats=fn=>[mean(rows.map(fn)).toFixed(1),quant(rows.map(fn),.9)];
 const time=[false,true].map(learning=>Math.round(quant(rows.map(r=>minutes(r,learning)),.5)));
 console.log(course,rows.length,'cycles (mean, P90)',stats(r=>r.counts.cycles),'steps (mean, P90)',stats(r=>r.counts.steps),
  'table minutes',time,'close podiums',rows.filter(r=>r.gap<=2).length,'seat shares %',seats,'shared firsts',rows.filter(r=>r.drivers.filter(d=>d.win>0).length>1).length);
}
for(const run of runs){
 console.log(run.source);
 for(const field in run.groups){
  const f=run.rows.filter(r=>r.group===field&&r.done);
  console.log(field, f.length);
  for(const course of new Set([...f.map(r=>r.course),'all'])){
   const races=course==='all'?f:f.filter(r=>r.course===course);
   const by=fn=>races.map(fn);
   const drivers=races.flatMap(r=>r.drivers);
   const shares=key=>[...new Set(drivers.map(d=>d[key]))].sort().map(name=>name+' '+pct(mean(drivers.filter(d=>d[key]===name).map(d=>d.win)))).join('  ');
   const times=[false,true].map(slow=>Math.round(quant(by(r=>minutes(r,slow)),.5)));
   console.log(course,'Cycles',mean(by(r=>r.counts.cycles)).toFixed(1),quant(by(r=>r.counts.cycles),.9),'Steps',mean(by(r=>r.counts.steps)).toFixed(1),'Minutes',times.join('–'),'within 2',pct(mean(by(r=>+(r.gap<=2)))),'gap',mean(by(r=>r.gap)).toFixed(1),'| Seats',shares('seat'),'|',shares('name'));
   if(course==='all'){
    console.log('Profiles',shares('profile'));
    const sum=a=>a.reduce((o,c)=>{for(const [k,v] of Object.entries(c))o[k]=(o[k]||0)+v;return o;},{});
    console.log('Events',sum(by(r=>r.events)));
    for(const name of new Set(drivers.map(d=>d.name))){
     const entries=drivers.filter(d=>d.name===name);
     console.log(name,'n='+entries.length,'rank '+mean(entries.map(d=>d.rank)).toFixed(2),sum(entries.map(d=>d.actions)));
    }
   }
  }
 }
}
