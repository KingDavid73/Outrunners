import {handlingRunner} from './handling-suite.mjs';
import assert from 'node:assert/strict';
let s=await handlingRunner();
function edit(a,b){assert.ok(s.includes(a),String(a));s=s.replace(a,b);}
const a=s.indexOf('const preset='),b=s.indexOf('Object.assign(race.cars[i],start[i])',a);
assert.ok(a>=0&&b>a);
s=s.slice(0,a)+'const ids=kit(race.cars[i],cohort.lineup[i],cohort.weapon,cohort.defense);'+s.slice(b);
edit('race.cars[i].buildName=preset?.color??cohort.name;',`
 const car=race.cars[i];car.buildName=ids.join('-');
 Object.assign(car.mods,{siphon:ids.includes('D07'),shield:ids.includes('A03'),evade:ids.includes('D08')});
 if(ids.includes('U04')||ids.includes('U05')){car.weapon=ids.at(-1);car.ammo=2;}
 if(car.weapon&&cohort.reload){car.reload=true;car.mods.siphon=false;ids[0]='D09';}
`);
edit('const choices=view.cars.map(c=>chooseResponse(E,c,view,random,{...styles[c.profile],stackSize:movementLength(c)}));',`
 const choices=view.cars.map(c=>hunt(E,c,view,chooseResponse(E,c,view,random,{...styles[c.profile],stackSize:movementLength(c)}),cohort.focusFire));`);
edit('if(o.action===\'brake\'){d.brakes++;', "if(o.action==='fire'){d.shots++;c.mark=o.target;}if(o.action==='brake'){d.brakes++;");
edit('resolve({reactive:true});',`
 if(!finishes.length)tally.before={ko:eventCounts.hunterKO??0,fired:eventCounts.fired??0};
 const eventsStart=race.audit.length;
 resolve({reactive:true});
 tally.damage=(tally.damage??0)+race.audit.slice(eventsStart).filter(e=>e.type==='racerDamage').reduce((v,e)=>v+e.amount,0);`);
s=s.slice(0,s.indexOf('const saved='));
s+=`
import {kit,hunt,combatEngine} from './combat-engine.mjs';
E=await combatEngine();trial='boost';
styles.Hunter={contact:.75,heat:.48,overflow:4,avoid:3,bias:{boost:-.35,draft:.4,chargePulse:1.4}};
for(const [weapon,defense,pack,focusFire=false,reload=false] of [
 ['U03','none',false],['U04','none',false],['U05','none',false],
 ['U04','shield',false],['U04','evade',false],
 ['U04','none',true],['U04','shield',true],['U04','evade',true],
 ['U04','none',false,true],['U05','none',false,true],['U05','shield',false,true],['U05','evade',false,true],
 ...[false,true].flatMap(pack=>['none','shield','evade'].map(d=>['U04',d,pack,false,true]))
]){
 for(const track of ['road','figure8','ring']){
  for(let seed=0;seed<2;seed++)for(let rotation=0;rotation<4;rotation++){
   const order=pack?['Hunter','Hunter','Hunter','Reckless']:['Hunter','Reckless','Planner','Opportunist'];
   if(seed)order.reverse();
   const lineup=order.map((_,i)=>order[(i+rotation)%4]);
   tally={windows:0,allPass:0,cleanAction:0,actions:0,changes:0,freeChanges:0,afterStack:0,maxShared:0};
   await run({kind:'mixed',name:weapon+'-'+defense,weapon,defense,focusFire,reload,balanced:true,tuning:'burst',laps:1,lineup},track,4,720000+seed,rotation);
   const r=results.at(-1);
   const tie=f=>f.round===r.winnerCycles&&f.step===r.finishes[0].step&&f.extraIndex===r.finishes[0].extraIndex;
   const winners=r.finishes.filter(tie);
   rows.push({pack,defense,weapon,focusFire,reload,...r,damage:tally.damage,before:tally.before,hunterWins:winners.filter(f=>f.profile==='Hunter').length/winners.length});
  }
 }
 console.log(weapon,defense,pack,rows.length);
}
assert.equal(invalid.length,0);
await fs.writeFile('combat-results.json',JSON.stringify(rows,null,2));
`;
await import('data:text/javascript;base64,'+Buffer.from(s.replaceAll(/from '(\.\/[^']+)'/g,(_,p)=>"from '"+new URL(p,import.meta.url).href+"'")).toString('base64'));
