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
 function risk(p,previous,extra=false){if(!E.road(p.q,p.r,race.circuit))return 16;
 const encounters=opponentIntents.filter(({car,to})=>E.same(p,to)||!extra&&E.same(p,car)&&E.same(to,previous));
 if(!encounters.length||c.gear===1&&encounters.every(o=>o.car.gear===1))return 0;
 const severe=encounters.length>=2||encounters.some(o=>E.wrap(o.to.facing-p.facing)===3);
 if(style.ram&&!severe&&c.hull>2&&encounters.every(({car,to})=>E.same(p,to)&&!E.same(previous,car)))return c.gear>=4?-2.5:-.5;
 return (severe?9:3.5)*(style.contact??1);
 }
 for(const o of options){const action=['burst','chargePulse','vent','coolant','pit'].includes(o.action)?o.action==='burst'?'boost':'pass':o.action;
 let p=E.intent({...c,action},race.tick,true),penalty=risk(p,c),end=E.road(p.q,p.r,race.circuit)?advance(c,p):c;
 if(o.action==='boost'||o.action==='burst'||o.action==='draft'){
 let extras=o.action==='burst'?2:1,selection=o.action==='draft'?E.draftSelection({...c,draftSide:o.side},race):null;if(selection)extras=selection.gap===3?2:1;
 for(let i=0;i<extras;i++){if(end.lap>=race.laps)break;const t=selection?.gap===1?{...E.destination(end,selection.side),facing:end.facing}:E.destination(end,'F');if(selection&&selection.gap!==1&&E.same(t,opponentIntents.find(o=>o.car.id===selection.id)?.to??{}))break;const hit=risk(t,end,true);penalty+=hit;if(!E.road(t.q,t.r,race.circuit))break;end=advance(end,t);if(hit)break;}
 }
 const heatCost=o.action==='chargePulse'?1:o.action==='brake'?E.RULES.costs.brake:
   ['boost','burst'].includes(o.action)?Math.max(0,E.RULES.costs.boost-(c.mods.boostDiscount??0)):cost(c,o.action);
 const heatPenalty=c.gear===1?0:(style.heat??.65);
 o.score=pace(end,race.circuit)-pace(c,race.circuit)-penalty-heatCost*heatPenalty;
 // Completed races are terminal successes; reset checkpoint state must not
 // make a finish look like a backward step, particularly on point-to-point routes.
 if(end.lap>=race.laps)o.score+=1000;
 if(c.gear>1&&c.heat+heatCost>c.heatCap)o.score-=style.overflow??5;
 if(o.action==='vent'||o.action==='coolant')o.score+=Math.min(o.action==='vent'?2:3,c.heat)*.65;
 if(o.action==='chargePulse'){const after=opponentIntents.find(o=>o.car.id===target.id)?.to;if(after&&E.same(target,after))o.score+=1.3+(target.hull<=2?2:0);else o.score-=.8;}
 if(o.action==='draft'){const s=E.draftSelection({...c,draftSide:o.side},race);if(s.gap===2&&c.gear<5)o.score+=.4;}
 if(o.action==='burst')o.score-=.15;
 if(o.action==='pit')o.score+=2.5;
 o.score+=style.bias?.[o.action]??0;
 if(style.reserve && ['left','right'].includes(o.action) && race.tick+1<style.stackSize)o.score-=style.reserve;
 o.score+=random()*.15;
 }
 options.sort((a,b)=>b.score-a.score);return options[0];
}
