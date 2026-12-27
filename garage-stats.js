import {library,actionCost,movementLength,turnCap} from './prototype-data.js';
import {createRace} from './prototype-engine.js';
export const fields=[['Crosswind','Breaker','Switchblade','Bandolier'],['Cutlass','Undertow','Bastion','Interceptor']];
export function inspectBuild(b){
 const {ids,signature}=b,parts=library.parts;
 const points=ids.reduce((sum,key)=>sum+parts[key].points,0);
 const warnings=[];
 const weapon=['U03','U04','U05'].includes(ids[5]);
 if(signature==='Heavy Round'&&!ids.includes('U04'))warnings.push('Heavy Round needs Seeker.');
 if(ids.includes('U06')&&!parts[ids[0]].powers)warnings.push('Unstoppable needs a Focus driver.');
 if(ids.includes('T03')&&!['U04','U05'].includes(ids[5]))warnings.push('Targeting Computer needs Seeker or Breach Cannon.');
 if(!weapon)for(const id of ids)if(['D07','D09','D14','A04','A05','A11'].includes(id))warnings.push(parts[id].name+' needs a weapon.');
 if(points>10)return {points,warnings:[...warnings,'Free up '+(points-10)+' pt.']};
 const c=createRace(1,1,'sprint','garage','burst',false,[b]).cars[0];
 const gears=Array.from({length:c.mods.fort?4:5},(_,i)=>({...c,gear:i+1}));
 return {points,warnings,hull:c.maxHull,heat:c.heatCap,ammo:c.ammo??0,focus:!!parts[ids[0]].powers,
   boost:actionCost(c,'boost'),swerve:actionCost(c,'left'),up:c.mods.efficient?0:1,down:c.mods.cooling?3:2,
   moves:gears.map(movementLength),turns:gears.map(turnCap)};
}
