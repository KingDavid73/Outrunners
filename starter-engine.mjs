// Simulation-only implementation of First Grid. Historical collision grouping retained.
import assert from 'node:assert/strict';
import {build} from './locked-draft-engine.mjs';
export function equip(car,ids=[],tuning='burst',enabled=true){
 const has=id=>enabled&&ids.includes(id);
 return Object.assign(car,{buildIds:ids,gear:1,baseSpeed:3,maxHull:(has('F03')?8:6)+(+has('A01')),heatCap:has('F04')?7:6,
 mods:{arrow:has('F01'),switchback:has('F02'),dax:has('D03'),sol:has('D04'),cooling:has('E01'),efficient:has('E02'),boostDiscount:+has('D01'),swerveDiscount:+has('D02')+(+has('T01')),cornering:has('T02'),bumper:has('A02'),vent:has('U01'),pulse:has('U02'),engineSpecial:enabled&&ids.some(id=>id.startsWith('E'))},tuning,specialSpent:false,bumperUsed:false,burstActive:false});
}
export function finalizeEquipment(car){car.hull=car.maxHull;return car;}
export const movementLength=c=>3+c.gear-1+(c.mods?.arrow&&c.gear===5?1:0);
export const turnCap=c=>c.gear===5?0:c.gear===1?1:c.gear===2&&c.mods?.switchback?3:c.gear>=3&&c.mods?.cornering?3:2;
export const actionCost=(c,a)=>Math.max(0,(['boost','burst'].includes(a)?2-(c.mods?.boostDiscount??0):['left','right'].includes(a)?2-(c.mods?.swerveDiscount??0):a==='pulse'?2:a==='brake'?1:0));
export async function starterEngine({transformSource}={}){return build({lowGearSafe:true,draft:true,freeShift:true,fullRace:true,redesignedDraft:true,blockSharingShift:true,rollingWindows:true,maxStraight:true,gearOneReset:true,downCooling:2,cornerHeat:false,doubleDownshift:true,transformSource:s=>{
 const rep=(a,b)=>{assert.ok(s.includes(a),'Missing starter hook: '+a);s=s.replace(a,b);};
 s=s.replaceAll('car.hull = RULES.hull','car.hull = car.maxHull??RULES.hull').replaceAll('car.heat > RULES.heatCap','car.heat > (car.heatCap??RULES.heatCap)').replaceAll('car.heat = RULES.heatCap','car.heat = car.heatCap??RULES.heatCap');
 rep('heat(next, car, RULES.costs[action]);',`heat(next,car,Math.max(0,RULES.costs[action]-(action==='boost'?(car.mods?.boostDiscount??0):['left','right'].includes(action)?(car.mods?.swerveDiscount??0):0)));`);
 rep('car.heat = Math.max(0, car.heat - 2);','car.heat = Math.max(0, car.heat - 2-(car.mods?.cooling?1:0));');
 rep("if(car.draftShift)next.audit.push({type:'freeDraftShiftUsed',round:next.round,car:car.id});else heat(next, car, 1);", "if(car.draftShift){next.audit.push({type:'freeDraftShiftUsed',round:next.round,car:car.id});if(car.mods?.sol)car.heat=Math.max(0,car.heat-1);}else heat(next,car,car.mods?.efficient?0:1);");
 rep('destinations[j].facing = f;', 'destinations[j].facing = f; if(before[i].mods?.dax)destinations[i].facing=before[i].facing; if(before[j].mods?.dax)destinations[j].facing=before[j].facing;');
 rep('damage(next, next.cars[i], severe.has(i) ? 2 : 1);', `const c=next.cars[i];let amount=severe.has(i)?2:1;if(c.mods?.bumper&&!c.bumperUsed){amount--;c.bumperUsed=true;next.audit.push({type:'bumper',car:c.id,round:next.round});}damage(next,c,amount);`);
 rep('return extraIndex===1?destination(car,\'F\'):still;',"return extraIndex<=(car.burstActive?2:1)?destination(car,'F'):still;");
 rep("[...draftMoves.values()].some(n=>n===2)","([...draftMoves.values()].some(n=>n===2)||next.cars.some(c=>c.burstActive))");
 rep('  const selectionRace = clone(next);','  const selectionRace = clone(next); const pending=[];');
 rep("    if(movementOnly)car.action='pass';",`    if(movementOnly)car.action='pass';
    car.burstActive=false;
    if(actionsOnly&&['vent','coolant','pulse','burst'].includes(car.action)){
      const chosen=car.action,alive=!car.stalled&&!car.wrecked;
      const special=['coolant','burst'].includes(chosen);
      const legal=alive&&(special?car.mods?.engineSpecial&&!car.specialSpent&&car.tuning===(chosen==='burst'?'burst':'coolant'):car.mods?.[chosen]);
      const t=selectionRace.cars.find(c=>c.id===car.pulseTarget),ahead=destination(car,'F');
      if(!legal||(chosen==='pulse'&&(!t||!same(t,ahead)))){car.action='pass';}
      else if(chosen==='burst'){car.specialSpent=true;car.burstActive=true;car.action='boost';next.audit.push({type:'specialBurst',car:car.id,round:next.round});}
      else {if(special)car.specialSpent=true;heat(next,car,chosen==='pulse'?2:0);if(!car.wrecked)pending.push({kind:chosen,shooter:car.id,target:t?.id,hex:chosen==='pulse'?{q:t.q,r:t.r}:null});car.action='pass';}
    }`);
 rep('  next.tick += 1;',`  const hits=[];
  for(const p of pending){const c=next.cars.find(x=>x.id===p.shooter);if(!c||c.wrecked||c.stalled||c.finishStamp)continue;
    if(p.kind==='pulse'){const target=next.cars.find(x=>x.id===p.target&&!x.finishStamp);const hit=target&&same(target,p.hex);next.audit.push({type:hit?'pulseHit':'pulseMiss',car:c.id,target:p.target,round:next.round});if(hit)hits.push(target);}
    else{const n=p.kind==='coolant'?3:2,removed=Math.min(n,c.heat);c.heat-=removed;next.audit.push({type:p.kind,car:c.id,removed,round:next.round});}
  }
  for(const target of hits)damage(next,target,1);
  next.tick += 1;`);
 rep('car.plan = []; car.action', 'car.bumperUsed=false;car.burstActive=false;car.plan = []; car.action');
 s+='\nexport {heat as testHeat,damage as testDamage};\n';return transformSource?transformSource(s):s;
 }});}
