import assert from 'node:assert/strict';
import {dualEngine,install as equipDriver,decide as respond,builds} from './dual-engine.mjs';
import {movementLength} from './starter-engine.mjs';
export const garage={
 Express:'D13 F05 E03 T04 A09 U07',Tank:'D13 F06 E01 T00 A09 U06',
 Speed:'D11 '+builds.Speed,Handling:'D12 '+builds.Handling,Hunter:'D14 '+builds.Hunter
};
export function install(c,ids,mode){
 equipDriver(c,ids,'adaptive');
 if(mode==='normalFrame')c.mods.mammoth=false;
 c.heavy=ids.includes('A09');c.strategy=mode;
 Object.assign(c.mods,{train:c.heavy&&mode!=='blank',tires:ids.includes('T04'),plate:ids.includes('U07'),diesel:ids.includes('E03'),fort:ids.includes('F06'),unstoppable:ids.includes('U06')});
 if(c.mods.fort)c.maxHull=c.hull=9;
}
export const length=c=>movementLength(c)+Number(c.mods.diesel&&c.gear===4);
export function decide(E,c,r,choose,style,random){
 if(!c.heavy)return respond(E,c,r,choose,style,random);
 const opts={...style,ram:c.strategy!=='race',bias:{...style.bias}};
 if(c.strategy==='early')opts.bias.burst=7;
 const view=(c.strategy==='late'&&r.round<5||c.strategy==='wait'&&r.round===1)?{...c,specialSpent:true}:c;
 return respond(E,view,r,choose,opts,random);
}
export function stompyEngine(transform=s=>s){
 return dualEngine(s=>{
  function rep(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
  rep("if(c.pilot==='D13'&&!c.braced&&!c.wrecked", "if(c.strategy!=='bank'&&c.pilot==='D13'&&!c.braced&&!c.wrecked");
  rep("const brace=c.policy", "const brace=c.strategy==='bank'?false:c.policy");
  rep('car.gear < RULES.maxGear','car.gear < (car.mods.fort?4:RULES.maxGear)');
  rep('hits the track edge: −1 hull, +1 heat.', 'hits the track edge, +1 heat.');
  rep('car.swerveUsed=false;', 'car.wallSaved=false;car.swerveUsed=false;');
  rep('damage(next, car, 1); heat(next, car, 1);',`
    if(car.mods.tires&&!car.wallSaved){car.wallSaved=true;event(car,'wallSaved');}
    else damage(next,car,1);
    heat(next,car,1);`);
  rep('const encounters=[], severe=',`const frontal=new Set(), rubPartner=new Map(),protectedCars=new Set();
    function protect(k,turn,amount){
      const c=next.cars[k];
      if(!c.mods.unstoppable||c.focus<2||c.braced||c.wrecked||!(turn||amount>=2||c.hull<=2))return;
      c.focus-=2;c.braced=true;protectedCars.add(k);event(c,'unstoppable');
    }
    const encounters=[], severe=`);
  rep("record('headOn');","record('headOn');group.forEach(k=>frontal.add(k));");
  rep("record(group.length>=3?'pileup':'headOn');","if(group.length===2)group.forEach(k=>frontal.add(k));record(group.length>=3?'pileup':'headOn');");
  rep("record('rub');",`record('rub');
    for(const k of group){
      const other=k===i?j:i;
      rubPartner.set(k,other);
      const bonus=before[other].mods.train&&before[other].gear>=4&&!before[other].stalled&&!before[other].wrecked;
      protect(k,f!==g,bonus?2:1);
      event(before[k],'pair');
    }`);
  rep('if(!before[k].mods.mammoth','if(!protectedCars.has(k)&&!before[k].mods.mammoth');
  rep('let amount=severe.has(i)?2:1;',`let amount=severe.has(i)?2:1;
    const other=before[rubPartner.get(i)];
    const bonus=other?.mods.train&&other.gear>=4&&!other.stalled&&!other.wrecked;
    if(bonus){amount++;event(other,'freight');}
    if(frontal.has(i)&&c.mods.plate){amount--;event(c,'plate');}
    if(!protectedCars.has(i))protect(i,false,amount);
    if(protectedCars.has(i))amount=Math.max(0,amount-2);
    const prior=c.hull;`);
  rep('damage(next,c,amount); });',`damage(next,c,amount);
    if(other&&prior>0){
      for(let n=c.hull;n<prior;n++)event(other,'rubDamage');
      if(c.wrecked)event(other,'rubKO');
    }
    if(c.heavy)event(c,'collision');
    });`);
  return transform(s);
 });
}
