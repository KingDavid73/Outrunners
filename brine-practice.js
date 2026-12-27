import {createRace,destination,terrainCost,road,same,intent,draftSelection,effective} from './prototype-engine.js';
import {tracks} from './prototype-data.js';

export const practicePlans={cut:'FFFFF',grip:'FFFFF',pave:'LFRFF'};
export function northBasin(choice='cut'){
 const loadout={name:choice==='grip'?'Salt Cleats':'Stock tires',ids:['D03','F14','E00',choice==='grip'?'T07':'T00','A01','U00']};
 const r=createRace(1,1,'brine','garage','burst',false,[loadout]);
 Object.assign(r.cars[0],{q:1,r:-3,facing:0,gear:3,heat:2,plan:[...practicePlans[choice]]});
 return r;
}

export function onSalt(p){
 return tracks.brine.rough.some(h=>same(h,p));
}

// Show the separate payments. A collision or a moving Draft target can change the route.
export function saltPreview(c,r,action=c.action,side=c.draftSide){
 if(r.circuit!=='brine'||c.stalled||c.wrecked)return null;
 const paid=[];
 let pos=c;
 function visit(next){
  if(!road(next.q,next.r,'brine'))return false;
  if(!same(pos,next)&&onSalt(next))paid.push(terrainCost(pos,next));
  pos={...pos,...next};
  return true;
 }
 if(r.phase==='planning'){
  for(const m of c.plan)if(!visit(destination(pos,m)))break;
 }else if(r.phase==='actions'){
  const chosen={...effective(c),action,draftSide:side};
  const draft=action==='draft'&&draftSelection(chosen,r);
  const double=action==='burst'||action==='boost'&&(c.activate&&c.card==='Afterburner'||c.pilot==='D11'&&c.spend===2);
  const bonus=double?2:action==='boost'?1:draft?(draft.gap===3?2:1):0;
  if(visit(intent(chosen,r.tick,true))){
   for(let j=0;j<bonus;j++)if(!visit(destination(pos,draft?.gap===1?draft.side:'F')))break;
  }
 }
 return paid.length?{entries:paid.length,heat:paid.reduce((a,b)=>a+b,0)}:null;
}
export function saltLabel(p){
 return p?'Rough '+(p.heat?'+'+p.heat+' heat':'free')+(p.entries>1?' · '+p.entries+' hexes':''):'';
}
