import * as core from './browser-core.js';
import {grids,kit,library,equip,finalizeEquipment,movementLength,turnCap} from './prototype-data.js';
export * from './browser-core.js';
export {movementLength,turnCap} from './prototype-data.js';
export const stackLength=c=>c.serviceThisCycle?0:movementLength(c);
export function createRace(count=4,laps=1,circuit='sprint',mode='basic',tuning='burst',pits=false,loadouts=[]){
 const r=core.createRace(count,laps,circuit);r.audit=[];r.finishedCars=[];r.pitsEnabled=pits&&circuit==='road';
 r.cars.forEach((c,i)=>{
  const b=mode==='starter'?kit.builds[i%4]:mode==='garage'?loadouts[i]:null,ids=b?.ids??[];
  Object.assign(c,grids[circuit][count-1][i]);finalizeEquipment(equip(c,ids,b?.tuning??tuning,!!b));c.balanced=true;
  if(ids.includes('F03'))c.hull=--c.maxHull;
  Object.assign(c.mods,{checkpointCool:ids.includes('D05'),lapRefresh:ids.includes('D06'),chargedWeapon:ids.includes('U03')});
  if(ids.includes('U03')){c.mods.pulse=true;c.ammo=2;}c.buildName=b?.color??'Basic';if(mode==='starter')c.color={Blue:'#54c7ff',Purple:'#c4a0ff',Orange:'#ff8667',Yellow:'#f6d570'}[b.color];configure(c,b);c.name=`Car ${i+1}${b?' · '+(b.name??b.color):''}`;
 });return r;
}
export const planReady=r=>r.cars.every(c=>c.plan.length===stackLength(c)&&c.plan.every(p=>core.COMMANDS.includes(p))&&c.plan.filter(p=>p!=='F').length<=turnCap(c));
export function submitPlans(r){if(r.phase!=='planning'||!planReady(r))throw new Error('Complete legal movement stacks first.');const n=core.clone(r);n.tick=0;n.cars.forEach(c=>c.action='pass');n.phase=core.hasMoves(n)?'actions':'cleanup';return n;}
export function resolveTick(r,react){
 // Validate against the shared reveal, before any car pays a cost or moves.
 // An illegal response is a Pass. A legal lock can miss after movement.
 const cars=r.cars.map(c=>{
  const legal=responseAllowed(c,r,c.action)&&
   (!['fire','chargePulse'].includes(c.action)||targets(c,r,c.action).some(t=>t.id===c.pulseTarget));
  const committed=legal?c:{...c,action:'pass',spend:0,pulseTarget:null};
  return committed.activate&&!canArm(committed)?{...committed,activate:false}:committed;
 });
 const result=core.resolveTick({...r,cars},{reactive:true,react}),n=result.race;
 for(const e of n.audit.slice(r.audit.length)){
  const car=n.cars.find(c=>c.id===e.car);
  if(!car)continue;
  const label={signature:car.card,focus:'+1 Focus',guard:'Guard',surge:'Surge',tow:'Free Boost',launch:'Double Boost',drift:'Swerve and Cool 2',pivot:'Free Swerve',brace:'Prevent 1',patch:'Repair 2',magazine:'Reload 1',purge:'Cool 2',shield:'Shield',unstoppable:'Unstoppable',missed:'Missed',landed:'Hit',pulseHit:'Pulse hit',pulseMiss:'Pulse missed',jammed:'Jammed',jamBrake:'Countermeasures',dodged:'Evaded',prize:'Boost ready',salvage:'Repair 1',saved:'Last Stand',redSaved:'Overheat prevented',draftShiftEarned:'Free Up',freight:'Freight Train',specialBurst:'Burst',coolant:'Coolant',vent:'Vent',siphon:'Siphon',wallSaved:'Oversized Tires'}[e.type];
  if(label)n.log.push({round:r.round,tick:r.tick+1,message:car.name+' · '+label});
 }
 for(const c of n.cars){c.guard=false;c.activate=false;c.spend=0;c.pulseTarget=null;c.reaction=null;}
 const done=n.cars.filter(c=>c.finishStamp).sort((a,b)=>a.finishStamp.extraIndex-b.finishStamp.extraIndex);n.finishedCars??=[];
 for(const c of done)n.finishedCars.push(c);
 n.cars=n.cars.filter(c=>!c.finishStamp);
 if(done.length&&!n.winners.length){const first=done.reduce((a,b)=>a.finishStamp.extraIndex<=b.finishStamp.extraIndex?a:b);n.winners=done.filter(c=>c.finishStamp.extraIndex===first.finishStamp.extraIndex).map(c=>c.id);}
 // Complete the simultaneous window before removing finishers. Preserve ties.
 if(n.finishedCars.length&&n.cars.length===1){const last=n.cars.pop();last.assignedLast=true;n.finishedCars.push(last);}
 if(!n.cars.length)n.phase='finished';else if(n.phase==='actions'&&!core.hasMoves(n))n.phase='cleanup';
 result.frames=result.frames.map(f=>({...f,cars:f.cars.filter(c=>!c.finishStamp)}));return result;
}
export function nextRound(r,shifts={},facings={}){const n=core.nextRound(r,shifts,facings);n.cars.forEach(c=>{c.serviceThisCycle=!!c.pitDue;c.pitDue=false;});return n;}
export function responseAllowed(c,r,action){
 if(c.serviceThisCycle||c.stalled||c.wrecked)return action==='pass';
 c=effective(c);
 if(action==='fire'||action==='chargePulse')return c.ammo>0&&targets(c,r,action).length>0;
 if(action==='draft')return !c.draftUsed&&['L','R'].some(side=>core.draftSelection({...c,draftSide:side},r));
 if(action==='vent')return !!c.mods.vent&&c.heat>0;
 if(action==='burst')return c.mods.engineSpecial&&c.tuning==='burst'&&!c.specialSpent&&!c.boostUsed;
 if(action==='coolant')return c.mods.engineSpecial&&c.tuning==='coolant'&&!c.specialSpent;
 if(action==='pit')return r.pitsEnabled&&!c.pitIntent&&c.r===-10&&c.q>=-4&&c.q<=4;
 return action!=='straight'&&core.actionAllowed(c,r.tick,action);
}
export function configure(c,b){
 const ids=c.buildIds,has=id=>ids.includes(id);
 c.pilot=ids[0];c.focus=0;c.card=b?.signature||'';c.buildName=b?.name??c.buildName;
 if(b?.name){
  if(ids.map(id=>id[0]).join('')!=='DFETAU'||ids.reduce((n,id)=>n+library.parts[id].points,0)>10)throw Error('Invalid build');
 }
 const sig=library.signatures[c.card];
 if(sig)c[sig.exception?'exception':'signature']=sig.key;
 for(const [id,mod] of Object.entries({D07:'siphon',D08:'evade',D10:'ace',A04:'predator',A05:'salvage',T03:'scope',A06:'reactive',A07:'reinforced',A08:'decoy',A09:'train',F05:'mammoth',F06:'fort',U06:'unstoppable',U07:'plate',T04:'tires',E03:'diesel'}))c.mods[mod]=has(id);
 c.mods.shield=c.mods.reactive||has('A03');c.reload=has('D09');
 if(has('F06'))c.maxHull=9+Number(has('A01'));
 if(has('U04')||has('U05')){c.weapon=ids[5];c.ammo=2;}
 // Resolve equipment once. Effects from different slots are additive.
 if(has('F07')||has('F09'))c.maxHull=5+Number(has('A01'));
 if(has('F08')){c.maxHull=8+Number(has('A01'));c.heatCap=5;}
 if(has('F09')){c.mods.switchback=true;c.mods.swerveDiscount++;}
 if(has('E04'))c.mods.boostDiscount++;
 if(has('E05')){c.mods.checkpointCool=true;c.mods.checkpointCooling=has('D05')?3:1;}
 if(has('T05')){c.mods.sol=true;c.mods.draftCooling=has('D04')?3:2;}
 if(has('A10')){c.maxHull=Math.min(10,c.maxHull+2);c.heatCap--;}
 if(has('A11')){c.reload=true;c.mods.reloadAmount=has('D09')?2:1;}
 if(has('U08'))c.mods.jammer=true;
 c.hull=c.maxHull;
}
export const effective=c=>c.activate&&c.card==='Overdrive'&&!c.spentCard?{...c,boostUsed:false,draftUsed:false}:c;
export function targets(c,r,action){
 if(action==='fire'&&c.weapon)return core.arc(c,r.cars,r.circuit);
 if(action==='chargePulse'&&c.mods.pulse)return r.cars.filter(o=>o.id!==c.id&&!o.wrecked&&core.same(o,core.destination(c,'F')));
 return [];
}
export function canArm(c){
 if(!c.card||c.spentCard||c.wrecked||c.serviceThisCycle||c.stalled)return false;
 switch(c.card){
 case 'Afterburner':return c.action==='boost';
 case 'Hairpin':return ['left','right'].includes(c.action);
 case 'Heavy Round':return c.action==='fire'&&c.weapon==='U04';
 case 'Field Repair':return c.hull<c.maxHull;
 case 'Overdrive':return c.boostUsed||c.draftUsed;
 case 'Perfect Line':return false;
 default:return true;
 }
}
export function canReorder(c,r){
 return c.card==='Perfect Line'&&!c.spentCard&&!c.wrecked&&!c.stalled&&r.phase==='actions'&&new Set(c.plan.slice(r.tick)).size>1;
}
export function changeLine(c,r,line){
 if(!canReorder(c,r)||[...line].sort().join()!==c.plan.slice(r.tick).sort().join())throw Error('Cannot change these cards');
 c.plan.splice(r.tick,line.length,...line);c.spentCard=true;
 r.log.push({round:r.round,tick:r.tick+1,message:c.name+' · Perfect Line'});
}
