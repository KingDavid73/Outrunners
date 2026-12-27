import {advance,pace,inCoursePit} from './track-catalog.mjs';
import {actionCost as cost} from './starter-engine.mjs';
// This policy reads positions and the current revealed direction only. Caller
// supplies one frozen/redacted view before selecting any player's response.
export function chooseResponse(E,c,race,random=()=>0,style={}){
 if(c.stalled||c.wrecked||c.serviceThisCycle)return {action:'pass'};
 const moving=E.canMove(c,race.tick),options=[{action:'pass'}];
 if(moving){options.push({action:'brake'});if(c.gear<5)for(const action of ['left','right'])if(E.actionAllowed(c,race.tick,action))options.push({action});}
 if(!c.boostUsed)options.push({action:'boost'});
 for(const side of ['L','R'])if(E.draftSelection({...c,draftSide:side},race))options.push({action:'draft',side});
 if(c.mods.vent&&c.heat)options.push({action:'vent'});
 if(c.mods.engineSpecial&&!c.specialSpent){if(c.tuning==='burst'&&!c.boostUsed)options.push({action:'burst'});else if(c.tuning==='coolant'&&c.heat>=2)options.push({action:'coolant'});}
 const target=race.cars.find(o=>o.id!==c.id&&E.same(o,E.destination(c,'F'))&&!o.finishStamp);
 if(c.mods.chargedWeapon&&c.ammo>0&&target)options.push({action:'chargePulse',target:target.id});
 if(race.pitsEnabled&&inCoursePit(c)&&c.lap<race.laps-1&&(c.ammo===0||c.hull<=c.maxHull/2))options.push({action:'pit'});
 const opponentIntents=race.cars.filter(o=>o.id!==c.id).map(o=>({car:o,to:E.intent(o,race.tick,false)}));
 const lagoon=race.circuit==='laguna';
 // Assume Pass for unrevealed responses. An opponent's first landing
 // matters for contact even when a wave would carry them farther.
 if(lagoon)for(const o of opponentIntents){
  if(!E.canSurf(o.car,race.tick))continue;
  const extra=E.destination(o.to,'F');
  if(E.road(extra.q,extra.r,race.circuit))o.surf=extra;
 }
 const yard=race.circuit==='cinder'&&!race.cinderOff;
 const toll=race.circuit==='wyrm'&&!race.wyrmOff;
 const nexus=race.circuit==='nexus';
 const coast=race.circuit==='riviera';
 const marrow=race.circuit==='marrow';
 const hungry=marrow&&!race.marrowOff;
 const vigil=race.circuit==='veil'&&!race.veilOff;
 const bog=race.circuit==='mire'&&!race.mireOff&&!c.mods.paddle;
 const atRisk=coast&&!race.rivieraOff&&!c.forcedDownshift&&(c.gear===5||c.gear===4&&!c.mods.heelToe);
 const threatened=yard&&!c.mods.plated&&opponentIntents.some(({car})=>car.ammo&&!car.wrecked&&!car.stalled&&
  E.targets(car,race,car.weapon?'fire':'chargePulse').some(t=>t.id===c.id));
 function risk(p,previous,extra=false){if(!E.road(p.q,p.r,race.circuit))return 16;
 const encounters=opponentIntents.filter(({car,to,surf})=>E.same(p,extra&&surf?surf:to)||!extra&&E.same(p,car)&&E.same(to,previous));
 if(!encounters.length||c.gear===1&&encounters.every(o=>o.car.gear===1))return 0;
 const severe=encounters.length>=2||encounters.some(o=>E.wrap(o.to.facing-p.facing)===3);
 // Only a two-car Rub in a shared hex is harmless. Keep the usual
 // estimate for swaps, head-ons or another car joining the pile.
 if(vigil&&!severe&&E.onMist(c,p)&&encounters.every(({to})=>E.same(p,to)))return 0;
 if(style.ram&&!severe&&c.hull>2&&encounters.every(({car,to})=>E.same(p,to)&&!E.same(previous,car)))return c.gear>=4?-2.5:-.5;
 return (severe?9:3.5)*(style.contact??1);
 }
 for(const o of options){const action=['burst','chargePulse','vent','coolant','pit'].includes(o.action)?o.action==='burst'?'boost':'pass':o.action;
 const sky=race.circuit==='aerie';
 const launch=sky&&E.launchDestination?.({...c,action:o.action},race.tick,true);
 let p=E.intent({...c,action:sky?o.action:action},race.tick,true),penalty=risk(p,c),end=E.road(p.q,p.r,race.circuit)?advance(c,p):c;
 const salt=race.circuit==='brine'&&E.terrainCost;
 let rough=salt?E.terrainCost(c,end):0;
 let resupply=yard&&!E.same(c,end)&&E.onDepot(end);
 let rune=toll&&!E.same(c,end)&&E.onRune(end);
 let synced=Number(nexus&&c.mods.sync&&E.hexDistance(c.q-end.q,c.r-end.r)>1);
 let forced=atRisk&&!E.same(c,end)&&E.onHairpin(end);
 let maws=Number(hungry&&!E.same(c,end)&&E.onMaw(end));
 let lantern=Number(vigil&&c.mods.lantern&&!E.same(c,end)&&E.onMist(end));
 const surf=lagoon&&E.canSurf(c,race.tick,o.action);
 if(surf||o.action==='boost'||o.action==='burst'||o.action==='draft'){
 // A new entry on this reveal cancels the bonus, even with Full Send.
 // Starting in Bog is fine, including when the stack is exhausted.
 if(bog&&!E.same(c,end)&&E.onBog(end)){o.score=-Infinity;continue;}
 let extras=o.action==='burst'?2:1,selection=o.action==='draft'?E.draftSelection({...c,draftSide:o.side},race):null;if(selection)extras=selection.gap===3?2:1;
 for(let i=0;i<extras;i++){if(end.lap>=race.laps)break;
 const cmd=selection?.gap===1?selection.side:'F';
 const t=nexus?E.bonusDestination(end,cmd):{...E.destination(end,cmd),facing:end.facing};
 if(selection&&selection.gap!==1&&E.same(t,opponentIntents.find(o=>o.car.id===selection.id)?.to??{}))break;
 const hit=risk(t,end,true);penalty+=hit;if(!E.road(t.q,t.r,race.circuit))break;
 if(nexus&&c.mods.sync&&E.hexDistance(end.q-t.q,end.r-t.r)>1)synced++;
 if(salt)rough+=E.terrainCost(end,t);
 if(yard&&E.onDepot(c,t))resupply=true;
 if(toll&&E.onRune(c,t))rune=true;
 if(atRisk&&E.onHairpin(c,t))forced=true;
 if(hungry&&E.onMaw(c,t))maws++;
 if(vigil&&c.mods.lantern&&E.onMist(c,t))lantern++;
 end=advance(end,t);if(hit||bog&&E.onBog(end))break;}
 }
 const heatCost=launch&&o.action==='pass'?Number(!c.mods.freeLaunch):o.action==='chargePulse'?1:o.action==='brake'?E.RULES.costs.brake:
   ['boost','burst'].includes(o.action)?Math.max(0,E.RULES.costs.boost-(c.mods.boostDiscount??0)):cost(c,o.action);
 const heatPenalty=c.gear===1?0:(style.heat??.65);
 o.score=pace(end,race.circuit)-pace(c,race.circuit)-penalty-heatCost*heatPenalty;
 if(synced)o.score+=Math.min(synced,c.heat+heatCost)*heatPenalty;
 if(lantern)o.score+=Math.min(lantern,c.heat+heatCost)*heatPenalty;
 if(forced&&end.lap<race.laps)o.score-=.6+heatPenalty*.5;
 // Crossing a Maw on a bonus hex also costs hull. The action must be
 // paid before the heat clears, so overflow can make a shortcut lethal.
 if(maws){
  const hot=c.heat+heatCost;
  const hull=c.hull-Number(hot>c.heatCap&&c.gear>1);
  o.score+=Math.min(hot,c.heatCap)*heatPenalty*.85;
  o.score-=maws>=hull?15:maws*(hull<=3?2.15:1.1)*(.7+.3*(style.contact??1));
 }
 if(threatened&&E.onExposed(end))o.score-=style.contact??1;
 if(resupply&&(c.weapon||c.mods.chargedWeapon)&&c.ammo<2)o.score+=c.ammo===0?1.2:.6;
 // Estimate Roar from this reveal, after the driver's bonus movement.
 // An opponent can still deny it by choosing Brake or leaving the lane.
 if(race.circuit==='aurum'&&!race.aurumOff&&!E.same(c,end)&&E.onCheers(end)&&opponentIntents.some(({car,to})=>
  !car.wrecked&&E.road(to.q,to.r,race.circuit)&&E.hexDistance(end.q-to.q,end.r-to.r)===1)){
  o.score+=Math.min(c.heat+heatCost,c.mods.fanFavorite?2:1)*heatPenalty;
  if(!c.draftShift&&!c.forcedDownshift&&c.gear<(c.mods.fort?4:5)&&(!c.mods.efficient||c.mods.sol))o.score+=.55;
 }
 // Only the final landing pays Nectar. Holding position on a flower
 // never cools the car, and a bonus move may carry it past the flower.
 if(race.circuit==='bloom'&&!race.bloomOff&&!E.same(c,end)&&E.onFlower(end)){
  o.score+=Math.min(2,c.heat+heatCost)*heatPenalty;
  if(c.mods.graft&&c.hull<c.maxHull)o.score+=c.hull<=2?1.65:.95;
 }
 if(rough&&c.activeRule!=='Speed'){
  // Brake can delay the crossing until a downshift. A full-heat Brake
  // still costs hull, so value forward progress on a committed crossing.
  o.score-=rough*heatPenalty*.65;
  if(c.heat+heatCost<=c.heatCap&&c.heat+heatCost+rough>c.heatCap)o.score-=style.overflow??5;
 }
 if(rune&&race.tick+1<style.stackSize){
  // A Rune can refund the action just played, even before a bonus hex.
  // It cannot grant two actions in one reveal or restore a spent Burst.
  if(c.gear<5&&(c.swerveUsed||['left','right'].includes(o.action)))o.score+=.65;
  if(c.mods.spellbound&&(c.boostUsed||['boost','burst'].includes(o.action)))o.score+=.85;
 }
 if(launch||race.circuit==='vesper'||race.circuit==='wyrm'||nexus||coast||marrow||lagoon||race.circuit==='veil'||race.circuit==='mire'||race.circuit==='axiom'){
  let next=end;
  for(const cmd of c.plan.slice(race.tick+1,race.tick+3)){
   if(next.lap>=race.laps)break;
   const t=launch?E.rampExit(next,cmd)??E.destination(next,cmd):E.driveDestination(next,cmd);
   if(!E.road(t.q,t.r,race.circuit)){o.score-=3;break;}
   let n=advance(next,t);
   if(lagoon&&n.lap<race.laps&&E.canSurf({...next,plan:[cmd]},0)){
    const extra=E.destination(n,'F');
    if(!E.road(extra.q,extra.r,race.circuit)){o.score-=3;break;}
    n=advance(n,extra);
   }
   o.score+=Math.min(lagoon?2:1,Math.max(-2,pace(n)-pace(next)));
   next=n;
  }
 }
 // Completed races are terminal successes; reset checkpoint state must not
 // make a finish look like a backward step, particularly on point-to-point routes.
 if(end.lap>=race.laps)o.score+=1000;
 // A Pad offers a Hold only where the car finally rests. Never count
 // a mid-stack crossing or assume it prevents a current overflow.
 if(race.circuit==='axiom'&&!race.axiomOff&&race.tick+1>=style.stackSize&&end.lap<race.laps&&E.onPad(end)&&c.gear>1&&c.heat+heatCost<=c.heatCap){
  o.score+=.25*Math.min(c.heat+heatCost,E.holdCooling(end,race))*heatPenalty;
 }
 if(c.gear>1&&c.heat+heatCost>c.heatCap)o.score-=style.overflow??5;
 if(o.action==='vent'||o.action==='coolant')o.score+=Math.min(o.action==='vent'?2:3,c.heat)*.65;
 if(o.action==='chargePulse'){const after=opponentIntents.find(o=>o.car.id===target.id)?.to;if(after&&E.same(target,after))o.score+=1.3+(target.hull<=2?2:0);else o.score-=.8;}
 if(o.action==='draft'){const s=E.draftSelection({...c,draftSide:o.side},race);if(s.gap===2&&c.gear<5)o.score+=.4;}
 if(o.action==='burst')o.score-=.15;
 if(o.action==='pit')o.score+=2.5;
 o.score+=style.bias?.[o.action]??0;
 if(!rune&&style.reserve && ['left','right'].includes(o.action) && race.tick+1<style.stackSize)o.score-=style.reserve;
 o.score+=random()*.15;
 }
 options.sort((a,b)=>b.score-a.score);return options[0];
}
