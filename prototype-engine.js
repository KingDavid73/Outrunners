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
  const label={signature:car.card,focus:'+1 Focus',guard:'Guard',surge:'Surge',tow:'Free Boost',launch:'Double Boost',drift:'Swerve and Cool 2',pivot:'Free Swerve',brace:'Prevent 1',patch:'Repair 2',magazine:'Reload 1',purge:'Cool 2',shield:'Shield',unstoppable:'Unstoppable',missed:'Missed',landed:'Hit',pulseHit:'Pulse hit',pulseMiss:'Pulse missed',jammed:'Jammed',jamBrake:'Countermeasures',dodged:'Evaded',prize:'Boost ready',salvage:'Repair 1',saved:'Last Stand',redSaved:'Overheat prevented',draftShiftEarned:'Free Up',freight:'Freight Train',specialBurst:'Burst',coolant:'Coolant',vent:'Vent',siphon:'Siphon',wallSaved:car.pilot==='D33'||car.pilot==='D45'||car.pilot==='D66'||car.buildIds.includes('A17')?'Wall guard':car.buildIds.includes('T08')?'Slag Tires':'Oversized Tires'}[e.type];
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
 c.mods.shield=c.mods.reactive||has('A03');c.reload=has('D09')||has('D26')||has('D59')||has('D67')||has('D75');
 if(has('F06'))c.maxHull=9+Number(has('A01'));
 if(has('U04')||has('U05')){c.weapon=ids[5];c.ammo=2;}
 // Resolve equipment once. Effects from different slots are additive.
 if(has('F07')||has('F09'))c.maxHull=5+Number(has('A01'));
 if(has('F08')){c.maxHull=8+Number(has('A01'));c.heatCap=5;}
 if(has('F09')){c.mods.switchback=true;c.mods.swerveDiscount++;}
 if(has('E04'))c.mods.boostDiscount++;
 if(has('F10')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.arrow=true;}
 if(has('F11'))c.maxHull=7+Number(has('A01'));
 if(has('F11')||has('F12')||has('F13'))c.heatCap=5;
 if(has('D20')||has('F12'))c.mods.bank=true;
 if(has('D21')||has('E06'))c.mods.freeLaunch=true;
 if(has('D22')||has('F11'))c.mods.dax=true;
 if(has('D23'))c.mods.switchback=true;
 if(has('F13'))c.mods.efficient=true;
 if(has('A12'))c.mods.reinforced=true;
 if(has('D24')||has('F15')||has('T07'))c.mods.grip=true;
 if(has('D25'))c.mods.cooling=true;
 if(has('D26')||has('A13'))c.mods.dax=true;
 if(has('D27'))c.mods.swerveDiscount++;
 if(has('F14')){c.maxHull=5+Number(has('A01'));c.mods.cornering=true;}
 if(has('F15')){c.maxHull=7+Number(has('A01'));c.heatCap=5;}
 if(has('F16')){c.heatCap=5;c.mods.boostDiscount++;}
 if(has('F17')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.switchback=true;}
 if(has('D28'))c.mods.scope=1+Number(c.mods.scope);
 if(has('D29')){c.mods.reinforced=1+Number(c.mods.reinforced);c.mods.dax=true;}
 if(has('D30')||has('F18')||has('A14'))c.mods.plated=true;
 if(has('D30'))c.mods.cooling=true;
 if(has('D31'))c.mods.boostDiscount++;
 if(has('F19')){c.maxHull=8+Number(has('A01'));c.heatCap=5;}
 if(has('F20')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.switchback=true;}
 if(has('F21')){c.heatCap=5;c.mods.cornering=true;}
 if(has('T08'))c.mods.tires=true;
 if(has('D32')||has('F22')||has('U12'))c.mods.graft=true;
 if(has('D33')){c.mods.swerveDiscount++;c.mods.tires=true;}
 if(has('D34')){c.mods.efficient=true;c.mods.dax=true;}
 if(has('F22'))c.maxHull=5+Number(has('A01'));
 if(has('F23'))c.mods.switchback=true;
 if(has('F24')){c.heatCap=5;c.mods.swerveDiscount++;}
 if(has('F25')){c.maxHull=7+Number(has('A01'));c.heatCap=5;c.mods.cornering=true;}
 if(has('D36')||has('F27'))c.mods.studs=true;
 if(has('D37'))c.mods.swerveDiscount++;
 if(has('D38'))c.mods.cornering=true;
 if(has('D38')||has('T10'))c.mods.dax=true;
 if(has('D39'))c.mods.efficient=true;
 if(has('F26'))c.mods.arrow=true;
 if(has('F27')){c.maxHull=7+Number(has('A01'));c.heatCap=5;}
 if(has('F28')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.boostDiscount++;}
 if(has('F29')){c.heatCap=5;c.mods.switchback=true;c.mods.cooling=true;}
 if(has('D40')){c.mods.swerveDiscount++;c.mods.dax=true;}
 if(has('D41'))c.mods.boostDiscount++;
 if(has('D42')||has('U14'))c.mods.spellbound=true;
 if(has('D43'))c.mods.reinforced=1+Number(c.mods.reinforced);
 if(has('F30'))c.mods.switchback=true;
 if(has('F31')){c.maxHull=5+Number(has('A01'));c.mods.arrow=true;}
 if(has('F32')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.cornering=true;}
 if(has('F33')){c.maxHull=8+Number(has('A01'));c.heatCap=5;}
 if(has('E11'))c.mods.cooling=true;
 if(has('A17'))c.mods.tires=true;
 if(has('D44')||has('F36')||has('U15'))c.mods.sync=true;
 if(has('D44'))c.mods.efficient=true;
 if(has('D45')){c.mods.dax=true;c.mods.tires=true;}
 if(has('D46'))c.mods.swerveDiscount++;
 if(has('D47'))c.mods.switchback=true;
 if(has('F34'))c.mods.arrow=true;
 if(has('F35')){c.maxHull=7+Number(has('A01'));c.heatCap=5;c.mods.cornering=true;}
 if(has('F36')){c.maxHull=5+Number(has('A01'));c.heatCap=7;}
 if(has('F37')){c.heatCap=5;c.mods.boostDiscount++;}
 if(has('T12'))c.mods.swerveDiscount++;
 if(has('A18'))c.mods.reinforced=1+Number(c.mods.reinforced);
 if(has('D48')||has('F39'))c.mods.heelToe=true;
 if(has('D49'))c.mods.swerveDiscount++;
 if(has('D50')){c.mods.switchback=true;c.mods.efficient=true;}
 if(has('D51'))c.mods.dax=true;
 if(has('F38')||has('T13'))c.mods.cornering=true;
 if(has('F39')){c.maxHull=5+Number(has('A01'));c.heatCap=7;}
 if(has('F40')){c.maxHull=5+Number(has('A01'));c.mods.arrow=true;}
 if(has('F41')){c.maxHull=7+Number(has('A01'));c.heatCap=5;c.mods.boostDiscount++;}
 if(has('E13'))c.mods.boostDiscount++;
 if(has('D52')||has('U17'))c.mods.fanFavorite=true;
 if(has('D53')||has('A20'))c.mods.dax=true;
 if(has('D53'))c.mods.reinforced=1+Number(c.mods.reinforced);
 if(has('D54'))c.mods.swerveDiscount++;
 if(has('D55')){c.mods.switchback=true;c.mods.efficient=true;}
 if(has('F42'))c.mods.cornering=true;
 if(has('F43')){c.maxHull=8+Number(has('A01'));c.heatCap=5;}
 if(has('F44')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.boostDiscount++;}
 if(has('F45')){c.maxHull=5+Number(has('A01'));c.mods.arrow=true;}
 if(has('E14'))c.mods.boostDiscount++;
 if(has('D56')||has('U18'))c.mods.regrow=true;
 if(has('D57'))c.mods.cornering=true;
 if(has('D57')||has('T15'))c.mods.dax=true;
 if(has('D58'))c.mods.swerveDiscount++;
 if(has('D59'))c.mods.scope=1+Number(c.mods.scope);
 if(has('F46')){c.maxHull=5+Number(has('A01'));c.mods.arrow=true;}
 if(has('F47')){c.maxHull=8+Number(has('A01'));c.heatCap=5;}
 if(has('F48')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.switchback=true;}
 if(has('F49')){c.heatCap=5;c.mods.boostDiscount++;}
 if(has('E15'))c.mods.cooling=true;
 if(has('D60')||has('U19'))c.mods.carve=true;
 if(has('D61')){c.mods.reinforced=1+Number(c.mods.reinforced);c.mods.dax=true;}
 if(has('D62'))c.mods.efficient=true;
 if(has('D63'))c.mods.swerveDiscount++;
 if(has('F50')){c.maxHull=5+Number(has('A01'));c.mods.arrow=true;}
 if(has('F51')){c.maxHull=7+Number(has('A01'));c.heatCap=5;c.mods.cornering=true;}
 if(has('F52')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.switchback=true;}
 if(has('F53'))c.mods.boostDiscount++;
 if(has('E16'))c.mods.boostDiscount++;
 if(has('T16'))c.mods.swerveDiscount++;
 if(has('D64')||has('U20'))c.mods.lantern=true;
 if(has('D64'))c.mods.switchback=true;
 if(has('D65')){c.mods.reinforced=1+Number(c.mods.reinforced);c.mods.cooling=true;}
 if(has('D66'))c.mods.tires=true;
 if(has('D67'))c.mods.boostDiscount++;
 if(has('F54')){c.heatCap=5;c.mods.cornering=true;}
 if(has('F55')){c.maxHull=8+Number(has('A01'));c.heatCap=5;}
 if(has('F56')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.arrow=true;}
 if(has('F57'))c.heatCap=5;
 if(has('E17'))c.mods.boostDiscount++;
 if(has('T17'))c.mods.swerveDiscount++;
 if(has('D68')||has('T18'))c.mods.paddle=true;
 if(has('D68'))c.mods.swerveDiscount++;
 if(has('D69'))c.mods.reinforced=1+Number(c.mods.reinforced);
 if(has('D70')){c.mods.cornering=true;c.mods.efficient=true;}
 if(has('D71'))c.mods.scope=1+Number(c.mods.scope);
 if(has('F58'))c.mods.switchback=true;
 if(has('F59')){c.maxHull=8+Number(has('A01'));c.heatCap=5;}
 if(has('F60')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.arrow=true;}
 if(has('F61')){c.maxHull=5+Number(has('A01'));c.mods.boostDiscount++;}
 if(has('E18'))c.mods.boostDiscount++;
 if(has('D72')||has('U22'))c.mods.regulator=true;
 if(has('D72'))c.mods.switchback=true;
 if(has('D73')){c.mods.reinforced=1+Number(c.mods.reinforced);c.mods.dax=true;}
 if(has('D74'))c.mods.swerveDiscount++;
 if(has('D75'))c.mods.scope=1+Number(c.mods.scope);
 if(has('F62')){c.heatCap=5;c.mods.cornering=true;}
 if(has('F63')){c.maxHull=8+Number(has('A01'));c.heatCap=5;}
 if(has('F64')){c.maxHull=5+Number(has('A01'));c.heatCap=7;c.mods.boostDiscount++;}
 if(has('F65')){c.maxHull=5+Number(has('A01'));c.mods.arrow=true;}
 if(has('E19'))c.mods.boostDiscount++;
 if(has('T19'))c.mods.cooling=true;
 // Apply hull bonuses only after the last frame has set its base stats.
 // A01 is included by equip and by each replacement frame above.
 if(['A12','A13','A14','A15','A16','A17','A18','A19','A20','A21','A22','A24','A25'].some(has))c.maxHull++;
 const cooling=2*['D05','D35','D51','E08','U21'].filter(has).length+['D21','D25','D27','D28','D36','D39','D41','D43','D47','D48','D54','D58','D60','D63','D66','D69','D71','D74','F57','E05','E10','E12','E15','T11','A15','U09','U11','U16'].filter(has).length;
 if(cooling){c.mods.checkpointCooling=cooling;c.mods.checkpointCool=true;}
 const draftCooling=3*has('E09')+2*['D46','T05','T14','E07','E12','A16'].filter(has).length+['D04','D22','D31','D32','D37','D42','D49','D52','D62','E10','E11','T08','T09','T15','T16','U10','U16'].filter(has).length;
 if(draftCooling){c.mods.sol=true;c.mods.draftCooling=draftCooling;}
 if(has('A10')){c.maxHull=Math.min(10,c.maxHull+2);c.heatCap--;}
 // Apply all capacity modifiers before capping the printed track at seven.
 c.heatCap=Math.min(7,c.heatCap+['T06','T09','T10','T11','T12','A19','A22','A23','U13'].filter(has).length);
 if(has('A11')){c.mods.reloadAmount=c.reload?2:1;c.reload=true;}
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
