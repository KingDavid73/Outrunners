import assert from 'node:assert/strict';
import {starterEngine} from './starter-engine.mjs';
import {roadCells,roadGate} from './road-course.mjs';
export async function roadEngine({transformSource}={}){return starterEngine({transformSource:s=>{
 const rep=(a,b)=>{assert.ok(s.includes(a),'Missing road hook: '+a);s=s.replace(a,b);};
 s+='\nconst ROAD_CELLS=new Set('+JSON.stringify(roadCells.map(c=>`${c.q},${c.r}`))+');\nconst roadGate='+roadGate.toString()+';\nconst inPit=c=>c.r===-10&&c.q>=-4&&c.q<=4;\n';
 rep("laps > 3) throw new Error('Choose 1–3 laps.');", "laps > 5) throw new Error('Choose 1–5 laps.');");
 rep("export const CIRCUITS = { ring:","export const CIRCUITS = { road: {name:'Foundry Road'}, ring:");
 rep("const track = CIRCUITS[circuit]; return hexDistance", "if(circuit==='road')return ROAD_CELLS.has(`${q},${r}`);const track = CIRCUITS[circuit]; return hexDistance");
 rep('function crossedGate(from, to, gate) {',"function crossedGate(from,to,gate,circuit){if(circuit==='road')return roadGate(from,to,gate);");
 rep('crossedGate(from, car, car.checkpoint)', 'crossedGate(from,car,car.checkpoint,race.circuit)');
 rep('  const gate = car.checkpoint;',`  const gate = car.checkpoint;
  if(car.mods?.checkpointCool&&gate!==0){const removed=Math.min(1,car.heat);car.heat-=removed;race.audit.push({type:'checkpointCool',car:car.id,removed,gate,round:race.round});}
  if(gate===0&&car.started&&car.mods?.lapRefresh&&car.lap+1<race.laps){if(car.specialSpent){car.specialSpent=false;race.audit.push({type:'lapRefresh',car:car.id,round:race.round});}}
`);
 rep("    if(actionsOnly&&['vent'",`    car.heavyShot=false;
    if(actionsOnly&&car.action==='pit'){
      car.pitIntent=!!race.pitsEnabled&&inPit(car)&&!car.stalled&&!car.wrecked;car.action='pass';
    }
    if(actionsOnly&&car.action==='chargePulse'){
      const target=selectionRace.cars.find(c=>c.id===car.pulseTarget);
      if(car.mods?.chargedWeapon&&car.ammo>0&&!car.stalled&&!car.wrecked&&target&&same(target,destination(car,'F'))){car.ammo--;car.heavyShot=true;car.action='pulse';next.audit.push({type:'ammoSpent',car:car.id,round:next.round});}else car.action='pass';
    }else if(actionsOnly&&car.action==='pulse'&&car.mods?.chargedWeapon)car.action='pass';
    if(actionsOnly&&['vent'`);
 rep("heat(next,car,chosen==='pulse'?2:0);", "heat(next,car,chosen==='pulse'?(car.heavyShot?1:2):0);");
 rep("pending.push({kind:chosen,shooter:car.id", "pending.push({amount:car.heavyShot?2:1,kind:chosen,shooter:car.id");
 rep('if(hit)hits.push(target);', 'if(hit)hits.push({target,amount:p.amount});');
 rep('for(const target of hits)damage(next,target,1);', 'for(const hit of hits)damage(next,hit.target,hit.amount);');
 rep('  next.round += 1;',`  for(const car of next.cars){
    const old=race.cars.find(c=>c.id===car.id);
    if(old.serviceThisCycle&&!old.wrecked&&inPit(old)){
      const healed=Math.min(2,car.maxHull-car.hull);car.hull+=healed;
      const ammo=car.mods?.chargedWeapon?2-(car.ammo??0):0;if(car.mods?.chargedWeapon)car.ammo=2;
      next.audit.push({type:'pitService',car:car.id,healed,ammo,round:race.round});
    }
    car.serviceThisCycle=false;
    car.pitDue=!!old.pitIntent&&!old.wrecked&&!old.stalled&&inPit(old);car.pitIntent=false;
    if(car.pitDue)next.audit.push({type:'pitCommitted',car:car.id,round:race.round});
  }
  next.round += 1;`);
 return transformSource?transformSource(s):s;
 }});}
