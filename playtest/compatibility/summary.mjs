import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const sum=(rs,f)=>rs.reduce((a,r)=>a+Number(f(r)),0);
const avg=(rs,f)=>(sum(rs,f)/rs.length).toFixed(2);
export function matrix({fields,boards,records}){
 const names=Object.entries(fields).filter(([k])=>!['basic','kit'].includes(k)&&!k.startsWith('mix')).flatMap(([group,xs])=>xs.map(name=>[group,name]));
 const rows=[['Field','Preset','Board','Starts','Split firsts','First credit','First credit %','Mean classified place']];
 for(const [group,name] of names)for(const [id,board] of Object.entries(boards)){
  let starts=0,credit=0,place=0,ties=0;
  for(const r of records){
   if(r.circuit!==id||r.pits||r.error||['basic','kit'].includes(r.group))continue;
   const index=fields[r.group].indexOf(name);
   if(index<0)continue;
   const seat=1+(index+4-r.i)%4;
   starts++;
   if(r.winners.includes(seat)){
    credit+=1/r.winners.length;
    if(r.winners.length>1)ties++;
   }
   const stamp=r.stamps[r.order.indexOf(seat)];
   const sorted=r.stamps.map(v=>v??Infinity),rank=sorted.indexOf(stamp??Infinity);
   place+=1+rank+(sorted.filter(v=>v===(stamp??Infinity)).length-1)/2;
  }
  if(starts!==20)throw Error('Expected 20 starts for '+name+' on '+board+', got '+starts);
  rows.push([group,name,board,starts,ties,credit.toFixed(4),(100*credit/starts).toFixed(2),(place/starts).toFixed(3)]);
 }
 return rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n')+'\n';
}
export function summarize({fields,boards,records}){
 const failed=records.filter(r=>r.error),valid=records.filter(r=>!r.error);
 console.log('Records',records.length,'flagged',failed.length);
 if(failed.length){
  const types={};
  for(const r of failed){
   const key=r.error.split('\n')[0];
   if(!types[key])console.log(JSON.stringify(r));
   types[key]=(types[key]??0)+1;
  }
  console.log(types);
 }
 console.log('Board, races, cycles, steps, close, gap, longest, wrecks, contacts, presets, terrain events');
 for(const circuit in boards){
  const rs=valid.filter(r=>r.circuit===circuit&&!r.pits);
  const names=new Set(rs.filter(r=>!['kit','basic'].includes(r.group)).flatMap(r=>fields[r.group]));
  const audit={};
  for(const r of rs)for(const k in r.audit)audit[k]=(audit[k]??0)+r.audit[k];
  console.log(circuit,rs.length,avg(rs,r=>r.cycles),avg(rs,r=>r.counts.steps),sum(rs,r=>r.gap<=2),avg(rs,r=>r.gap),
   Math.max(...rs.map(r=>r.cycles)),sum(rs,r=>r.counts.wrecks),sum(rs,r=>r.counts.contacts),names.size,audit);
 }
 for(const circuit in boards){
  const rs=valid.filter(r=>r.circuit===circuit&&!r.pits&&!['basic','kit'].includes(r.group));
  const balanced=rs.filter(r=>!r.group.startsWith('mix'));
  const seats=[1,2,3,4].map(k=>sum(balanced,r=>r.winners.includes(k)?1/r.winners.length:0));
  const win={};
  for(const r of rs)for(let k=0;k<4;k++){
   const name=fields[r.group][(k+r.i)%4],stat=win[name]??={starts:0,credit:0};
   stat.starts++;
   if(r.winners.includes(k+1))stat.credit+=1/r.winners.length;
  }
  const sorted=Object.entries(win).map(([name,s])=>[name,s.starts,100*s.credit/s.starts]).sort((a,b)=>a[2]-b[2]);
  console.log(circuit,'rotated seat credit',seats.map(v=>(100*v/balanced.length).toFixed(1)).join('/'),
   'low/high',...[sorted[0],sorted.at(-1)].filter(Boolean).map(([name,starts,win])=>name+' '+win.toFixed(1)+'% in '+starts));
 }
 const pits=valid.filter(r=>r.pits);
 console.log('Two-lap / stops / services / longest',pits.length,sum(pits,r=>r.counts.stops),sum(pits,r=>r.counts.services),Math.max(...pits.map(r=>r.cycles)));
 console.log('Reveals / checkpoints / total wrecks / close one-lap podiums',sum(valid,r=>r.counts.steps),sum(valid,r=>r.counts.checks),
  sum(valid,r=>r.counts.wrecks),sum(valid,r=>!r.pits&&r.gap<=2));
 return failed.length;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const data=JSON.parse(readFileSync(new URL('results.json',import.meta.url)));
 for(const [name,expected] of Object.entries(data.source)){
  const actual=createHash('sha256').update(readFileSync(new URL('../../'+name,import.meta.url))).digest('hex');
  if(actual!==expected)console.warn(name,'differs from recorded sample');
 }
 if(summarize(data))process.exitCode=1;
}

