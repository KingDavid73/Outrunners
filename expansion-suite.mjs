import {handlingRunner} from './handling-suite.mjs';
import assert from 'node:assert/strict';
export async function expansionRunner(){
let s=await handlingRunner();
function edit(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
const a=s.indexOf('const preset='),b=s.indexOf('Object.assign(race.cars[i],start[i])',a);
assert.ok(a>0&&b>a);
s=s.slice(0,a)+"const ids=rigs[cohort.lineup[i]].split(' ');"+s.slice(b);
edit('race.cars[i].buildName=preset?.color??cohort.name;', 'install(race.cars[i],ids);race.cars[i].buildName=ids.join("-");');
edit('const choices=view.cars.map(c=>chooseResponse(E,c,view,random,{...styles[c.profile],stackSize:movementLength(c)}));',`
 const choices=view.cars.map(c=>decide(E,c,view,chooseResponse,{...styles[c.profile],stackSize:movementLength(c)},random));`);
edit('const o=choices[i],d=stats[c.id];',`
 const o=choices[i],d=stats[c.id];c.guard=o.guard;c.spend=o.spend;
 if(o.action==='fire')d.shots++;`);
edit('finishes.sort(',`
 for(const e of race.audit)if(e.car&&stats[e.car]){const counts=stats[e.car].effects??={};counts[e.type]=(counts[e.type]??0)+1;}
 finishes.sort(`);
s=s.slice(0,s.indexOf('const saved='));
return s;
}
if(process.argv[1]?.endsWith("expansion-suite.mjs")){
let s=await expansionRunner();
s+=`
import {expandedEngine,rigs,install,decide} from './expansion-engine.mjs';
const alternate=process.argv.includes('--alternate');
E=await expandedEngine(alternate);trial='boost';
styles.Speed=styles.Reckless;styles.Handling=styles.Planner;
for(const name of ['Hunter','Predator','Salvage','Sniper'])styles[name]={contact:.75,heat:.48,overflow:4,avoid:3,bias:{boost:-.35,draft:.4}};
for(const name of ['Shield','Chassis','Decoy','Ace','Stock','Armor'])styles[name]=styles.Opportunist;
rigs.Stock='D01 F04 E02 T00 A01 U03';
rigs.Armor='D01 F04 E02 T01 A01 U01';
const groups=[
 ...['Hunter','Predator','Salvage','Sniper'].map(n=>[n,'Speed','Handling','Ace']),
 ...['Stock','Shield','Chassis','Decoy','Armor','Ace'].map(n=>[n,'Sniper','Hunter','Speed'])
];
for(const group of groups){
 if(alternate&&!['Predator','Salvage','Decoy'].includes(group[0]))continue;
 for(const track of ['road','figure8','ring','rally']){
  for(let seed=0;seed<2;seed++)for(let rotation=0;rotation<4;rotation++){
   const order=seed?[group[0],group[3],group[1],group[2]]:group;
   const lineup=order.map((_,i)=>order[(i+rotation)%4]);
   tally={windows:0,allPass:0,cleanAction:0,actions:0,changes:0,freeChanges:0,afterStack:0,maxShared:0};
   await run({kind:'mixed',name:group[0],balanced:true,tuning:'burst',laps:1,lineup},track,4,850000+seed,rotation);
   const r=results.at(-1);
   if(r.finishes.length>=3){
    const stamp=f=>[f.round,f.step,f.extraIndex].join('/');
    for(const d of r.stats){
     const f=r.finishes.find(x=>x.id===d.id);
     const first=f?r.finishes.findIndex(x=>stamp(x)===stamp(f)):3;
     const count=f?r.finishes.filter(x=>stamp(x)===stamp(f)).length:1;
     d.place=first+1+(count-1)/2;d.win=first===0?1/count:0;
    }
    assert.ok(Math.abs(r.stats.reduce((n,d)=>n+d.win,0)-1)<1e-8);
   }
   rows.push(r);
  }
 }
 console.log(group[0],rows.length);
}
assert.equal(invalid.length,0);
await fs.writeFile(alternate?'expansion-alternate.json':'expansion-results.json',JSON.stringify(rows,null,2));
`;
await import('data:text/javascript;base64,'+Buffer.from(s.replaceAll(/from '(\.\/[^']+)'/g,(_,p)=>"from '"+new URL(p,import.meta.url).href+"'")).toString('base64'));

}
