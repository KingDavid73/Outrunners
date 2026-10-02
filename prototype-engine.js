import * as core from './browser-core.js';
import {grids,kit,equip,finalizeEquipment,movementLength,turnCap} from './prototype-data.js';
export * from './browser-core.js';
export {movementLength,turnCap} from './prototype-data.js';
export const stackLength=c=>c.serviceThisCycle?0:movementLength(c);
export function createRace(count=4,laps=1,circuit='sprint',mode='basic',tuning='burst',pits=false){
 const r=core.createRace(count,laps,circuit);r.audit=[];r.finishedCars=[];r.pitsEnabled=pits&&circuit==='road';
 r.cars.forEach((c,i)=>{
  const b=mode==='starter'?kit.builds[i%4]:null,ids=b?.ids??[];
  Object.assign(c,grids[circuit][count-1][i]);finalizeEquipment(equip(c,ids,tuning,mode==='starter'));c.balanced=true;
  if(ids.includes('F03'))c.hull=--c.maxHull;
  Object.assign(c.mods,{checkpointCool:ids.includes('D05'),lapRefresh:ids.includes('D06'),chargedWeapon:ids.includes('U03')});
  if(ids.includes('U03')){c.mods.pulse=true;c.ammo=2;}c.buildName=b?.color??'Basic';if(b)c.color={Blue:'#54c7ff',Purple:'#c4a0ff',Orange:'#ff8667',Yellow:'#f6d570'}[b.color];c.name=`Car ${i+1}${b?' · '+b.color:''}`;
 });return r;
}
export const planReady=r=>r.cars.every(c=>c.plan.length===stackLength(c)&&c.plan.every(p=>core.COMMANDS.includes(p))&&c.plan.filter(p=>p!=='F').length<=turnCap(c));
export function submitPlans(r){if(r.phase!=='planning'||!planReady(r))throw new Error('Complete legal movement stacks first.');const n=core.clone(r);n.tick=0;n.cars.forEach(c=>c.action='pass');n.phase=core.hasMoves(n)?'actions':'cleanup';return n;}
export function resolveTick(r){
 const result=core.resolveTick(r,{reactive:true}),n=result.race;
 const done=n.cars.filter(c=>c.finishStamp);n.finishedCars??=[];
 for(const c of done)n.finishedCars.push(c);
 n.cars=n.cars.filter(c=>!c.finishStamp);
 if(done.length&&!n.winners.length){const first=done.reduce((a,b)=>a.finishStamp.extraIndex<=b.finishStamp.extraIndex?a:b);n.winners=done.filter(c=>c.finishStamp.extraIndex===first.finishStamp.extraIndex).map(c=>c.id);}
 // Complete the simultaneous window before removing finishers. Preserve ties.
 if(n.finishedCars.length>=3&&n.cars.length===1){const last=n.cars.pop();last.assignedLast=true;n.finishedCars.push(last);}
 if(!n.cars.length)n.phase='finished';
 result.frames=result.frames.map(f=>({...f,cars:f.cars.filter(c=>!c.finishStamp)}));return result;
}
export function nextRound(r,shifts={},facings={}){const n=core.nextRound(r,shifts,facings);n.cars.forEach(c=>{c.serviceThisCycle=!!c.pitDue;c.pitDue=false;});return n;}
export function responseAllowed(c,r,action){
 if(c.serviceThisCycle||c.stalled||c.wrecked)return action==='pass';
 if(action==='draft')return !c.draftUsed&&['L','R'].some(side=>core.draftSelection({...c,draftSide:side},r));
 if(action==='vent')return !!c.mods.vent&&c.heat>0;
 if(action==='burst')return c.mods.engineSpecial&&c.tuning==='burst'&&!c.specialSpent&&!c.boostUsed;
 if(action==='coolant')return c.mods.engineSpecial&&c.tuning==='coolant'&&!c.specialSpent;
 if(action==='chargePulse')return c.mods.chargedWeapon&&c.ammo>0&&r.cars.some(o=>o.id!==c.id&&core.same(o,core.destination(c,'F')));
 if(action==='pit')return r.pitsEnabled&&c.r===-10&&c.q>=-4&&c.q<=4;
 return core.actionAllowed(c,r.tick,action);
}
