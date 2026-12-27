import {readFileSync} from 'node:fs';
const data=JSON.parse(readFileSync(new URL((process.argv[2]||'results')+'.json',import.meta.url)));
const rows=data.rows.filter(r=>!r.error);
const local=d=>data.fields.local.includes(d.name);
const bankRig=d=>['Kestrel','Harrier'].includes(d.name);
const sum=(xs,fn)=>xs.reduce((n,x)=>n+Number(fn(x)),0);
const mean=(xs,fn)=>sum(xs,fn)/xs.length;
const pct=(n,d=1)=>(100*n/d).toFixed(1)+'%';
const avg=(xs,fn)=>mean(xs,fn).toFixed(2);
const roster=xs=>xs.flatMap(r=>r.stats.map((d,k)=>({...d,seat:k+1,profile:data.profiles[(k+r.j)%4]})));
const timing=(r,slow=false)=>{
  const {steps,cycles,bonus,shots,prompts,crossings,contacts,slow:low}=r.counts;
  const weights=slow?[70,28,9,24,8,14,12,4,5]:[34,12,5,12,4,7,6,2,2];
  return [cycles,steps,bonus,contacts,low,shots,prompts,crossings,r.log.length].reduce((s,v,i)=>s+weights[i]*v,0)/60;
};
const median=(xs,fn)=>xs.map(fn).sort((a,b)=>a-b)[Math.ceil(xs.length/2)-1];
const n=(xs,fn)=>sum(xs,x=>fn(x)?1:0);
console.log('Completed',rows.length,'of',data.rows.length);
for(const mode of ['live','straight','ground','figure8','rally']){
  const runs=rows.filter(r=>r.mode===mode);
  if(!runs.length)continue;
  const drivers=roster(runs);
  const mixed=runs.filter(r=>r.group.startsWith('mixed'));
  const banks=drivers.filter(bankRig),visitors=drivers.filter(d=>!local(d));
  const show=(label,xs)=>{
    if(!xs.length)return;
    const cars=roster(xs);
    console.log(label,xs.length,'cycles',avg(xs,r=>r.counts.cycles),'steps',avg(xs,r=>r.counts.steps),'gap',avg(xs,r=>r.gap),
     'within2',n(xs,r=>r.gap<=2),'jumps',sum(cars,d=>d.jumps),'banks',sum(cars,d=>d.banks),'wrecks',sum(cars,d=>d.wrecks),
     'wall stops',sum(cars,d=>d.walls),'contacts',sum(xs,r=>r.counts.contacts),'local win',pct(sum(cars,d=>local(d)*d.win),xs.length),
     'time',...[false,true].map(v=>Math.round(median(xs,r=>timing(r,v)))));
  };
  show(mode,runs);
  show('- mixed',mixed);
  if(mode==='live'||mode==='ground')for(const group of ['visitor','local'])show('- '+group,runs.filter(r=>r.group===group));
  console.log('Seats',...[1,2,3,4].map(seat=>pct(sum(drivers,d=>d.seat===seat?d.win:0),runs.length)));
  console.log('Profiles',...data.profiles.map(p=>p+' '+pct(sum(drivers,d=>d.profile===p?d.win:0),runs.length)));
  const credit=xs=>[...new Set(xs.map(d=>d.name))].map(name=>name+' '+pct(mean(xs.filter(d=>d.name===name),d=>d.win)));
  console.log('Rig wins',...credit(drivers));
  if(mixed.length&&mixed.length!==runs.length)console.log('Mixed',...credit(roster(mixed)));
  if(mode==='live'){
    console.log('Local',...credit(roster(runs.filter(r=>r.group==='local'))));
    console.log('Visitor',...credit(roster(runs.filter(r=>r.group==='visitor'))));
    console.log('Ties',n(runs,r=>r.stats.filter(d=>d.win).length>1),'longest',Math.max(...runs.map(r=>r.counts.cycles)));
    const logs=runs.flatMap(r=>r.log);
    for(const [i,ramp] of data.ramps.entries()){
      const jumps=logs.filter(e=>e[3]===i+1);
      console.log('ramp',i+1,ramp,'launched',jumps.length,'banked',n(jumps,e=>e[4]),'shared',n(jumps,e=>e[7]));
    }
    console.log('Races with launch',n(runs,r=>r.log.length),'bank',n(runs,r=>r.log.some(e=>e[4])),'shared landing',n(runs,r=>r.log.some(e=>e[7])));
    console.log('Cars with launch',n(drivers,d=>d.jumps),drivers.length,'visitors',n(visitors,d=>d.jumps),visitors.length,'offers',sum(drivers,d=>d.offers));
    console.log('Bank cars using Bank',n(banks,d=>d.banks),banks.length,'Bank windows',sum(banks,d=>d.bankOptions));
    console.log('First gear leaps',n(logs,e=>e[5]===1),'heated leaps',n(logs,e=>e[6]),'shared landings',n(logs,e=>e[7]));
    for(const name of [...new Set(drivers.map(d=>d.name))]){
      const xs=drivers.filter(d=>d.name===name);
      console.log(name,xs.length,'jumps',sum(xs,d=>d.jumps),'banks',sum(xs,d=>d.banks),'opps',sum(xs,d=>d.bankOptions),'walls',sum(xs,d=>d.walls));
    }
  }
}
const key=r=>[r.seed,r.group,r.i,r.j].join('/');
const live=new Map(rows.filter(r=>r.mode==='live').map(r=>[key(r),r]));
console.log('All modes longest',Math.max(...rows.map(r=>r.counts.cycles)));
for(const mode of ['ground','straight']){
  const control=rows.filter(r=>r.mode===mode&&live.has(key(r)));
  if(!control.length)continue;
  const diff=r=>live.get(key(r)).counts.steps-r.counts.steps;
  const credit=r=>sum(r.stats,d=>bankRig(d)?d.win:0);
  console.log(mode,'paired races',control.length,'step change',avg(control,diff),'faster',n(control,r=>diff(r)<0),
   'unchanged',n(control,r=>diff(r)===0),'slower',n(control,r=>diff(r)>0),
   'bank rig win share live vs control',pct(mean(control,r=>credit(live.get(key(r))))),pct(mean(control,credit)));
}
