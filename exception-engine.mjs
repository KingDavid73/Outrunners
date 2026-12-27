import assert from 'node:assert/strict';
import {signatureEngine as base,install as fit,decide as old} from './signature-engine.mjs';
import {advance,pace} from './track-catalog.mjs';
export {garage,length} from './signature-engine.mjs';
export const cards={
 Speed:['Redline','Ignore overheating for the rest of this cycle.','Heat still rises to its limit. Earlier damage and forced downshifts stand.'],
 Handling:['Perfect Line','Before the next reveal, rearrange your remaining face-down moves.','Keep the same cards. No changes to revealed moves.'],
 Hunter:['Overdrive','Ready Boost and Draft before resolving your response.','Use a normal response to play either. No additional Burst, free shift or action.'],
 Express:['Full Send','Car contact cannot cancel your remaining movement this cycle.','Take damage and heading changes. Blocked swaps stay blocked. Walls and wrecks still stop you.'],
 Tank:['Last Stand','The next time you would wreck this cycle, keep 1 hull instead.','One save only. Other penalties still apply.']
};
export function install(c,ids,mode){
 fit(c,ids,mode);
 if(['new','delay','cross','fragile','bonus'].includes(mode))c.exception=mode==='fragile'?'Tank':['cross','bonus'].includes(mode)?'Express':c.signature;
}
export function available(c,r){
 return c.exception&&!c.spentCard&&!c.stalled&&!c.wrecked&&!c.serviceThisCycle&&(c.timing!=='delay'||r.round>=5);
}
function spend(r,c){
 c.spentCard=true;c.activeRule=c.exception;
 r.audit.push({type:'signature',car:c.id,round:r.round});
}
// Only the driver's own hidden cards and current board positions are consulted.
export function reorder(E,c,r){
 const remaining=c.plan.slice(r.tick);
 if(new Set(remaining).size<2)return null;
 function score(seq){
  let p=c;
  for(let i=0;i<seq.length;i++){
   const t=E.destination(p,seq[i]);
   if(!E.road(t.q,t.r,r.circuit))return -1000+i;
   const surf=r.circuit==='laguna'&&E.canSurf({...p,plan:[seq[i]]},0);
   p=advance(p,t);
   if(p.lap>=r.laps)return 1000-i;
   if(surf){
    const extra=E.destination(p,'F');
    if(!E.road(extra.q,extra.r,r.circuit))return -1000+i;
    p=advance(p,extra);
    if(p.lap>=r.laps)return 1000-i;
   }
  }
  return pace(p,r.circuit);
 }
 let best=remaining,value=score(best);
 function walk(rest,seq){
  if(!rest.length){
   const v=score(seq);
   if(v>value+0.001){value=v;best=seq;}
   return;
  }
  for(const cmd of new Set(rest)){
   const a=rest.slice();a.splice(a.indexOf(cmd),1);walk(a,[...seq,cmd]);
  }
 }
 walk(remaining,[]);
 return best===remaining?null:best;
}
export function prepare(E,r){
 for(const c of r.cars)if(available(c,r)&&c.exception==='Handling'){
  const plan=reorder(E,c,r);
  if(plan){spend(r,c);c.plan.splice(r.tick,plan.length,...plan);r.audit.push({type:'rerouted',car:c.id});}
 }
}
export function decide(E,c,r,choose,style,random){
 if(!c.exception)return old(E,c,r,choose,style,random);
 const ready=available(c,r);
 let view=c,activate=false;
 if(ready&&c.exception==='Hunter'&&(c.boostUsed||c.draftUsed)){
  const fresh={...c,boostUsed:false,draftUsed:false};
  const preview=old(E,fresh,r,choose,style,()=>.5);
  if(c.boostUsed&&['boost','burst'].includes(preview.action)||c.draftUsed&&preview.action==='draft'){
   view=fresh;activate=true;
  }
 }
 const red=c.activeRule==='Speed'||ready&&c.exception==='Speed'&&c.gear>1&&c.heat+3>c.heatCap;
 if(red)view={...c,heatCap:100};
 const o=old(E,view,r,choose,style,random);
 if(ready){
  if(c.exception==='Speed')activate=red&&c.heat+({boost:o.spend?0:3,burst:3,left:2,right:2,brake:1}[o.action]??0)>c.heatCap;
  if(c.exception==='Tank')activate=c.hull<=2||c.timing==='fragile'&&c.hull<=4&&r.cars.some(t=>t.weapon&&t.ammo&&E.same(E.destination(t,'F'),c));
  if(c.exception==='Express'){
   const p=E.intent({...c,action:o.action},r.tick,true);
   const extra=['boost','burst','draft'].includes(o.action);
   activate=r.cars.some(t=>{
    const q=E.intent(t,r.tick);
    if(c.id===t.id||c.gear===1&&t.gear===1)return false;
    const swap=E.same(p,t)&&E.same(q,c)&&!E.same(c,t);
    const landing=E.same(p,q)&&!E.same(c,t);
    return swap||landing&&((!c.mods.mammoth&&(c.timing!=='bonus'||extra))||E.wrap(p.facing-q.facing)===3||r.cars.some(v=>v.id!==c.id&&v.id!==t.id&&E.same(p,E.intent(v,r.tick))));
   });
  }
 }
 return {...o,activate};
}
export function signatureEngine(transform=s=>s){
 return base(s=>{
  function rep(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
  rep('const selectionRace = clone(next);',`
  const spendRule=${spend.toString()};
  for(const c of next.cars)if(c.exception&&c.activate){
    c.activate=false;
    if(c.spentCard||c.wrecked||c.stalled||c.serviceThisCycle||c.exception==='Handling')continue;
    if(c.exception==='Hunter'){
      if(!c.boostUsed&&!c.draftUsed)continue;
      c.resetBoost=c.boostUsed;c.resetDraft=c.draftUsed;c.boostUsed=c.draftUsed=false;
    }
    spendRule(next,c);
  }
  const selectionRace = clone(next);`);
  rep('car.boostUsed = true;', "if(car.resetBoost){event(car,'extraBoost');car.resetBoost=false;}car.boostUsed = true;");
  rep('car.draftUsed=true;', "if(car.resetDraft){event(car,'extraDraft');car.resetDraft=false;}car.draftUsed=true;");
  rep('car.heat += amount;',`car.heat += amount;
  if(car.activeRule==='Speed'&&car.heat>car.heatCap){
    car.heat=car.heatCap;race.audit.push({type:'redSaved',car:car.id});return;
  }`);
  rep('car.hull = 0; car.wrecked = true;',`if(car.activeRule==='Tank'){
    car.hull=1;car.activeRule=null;race.audit.push({type:'saved',car:car.id});return;
  }
  car.hull = 0; car.wrecked = true;`);
  rep('next.cars[i].stalled=true;next.cars[i].severeCrash=true;',`if(next.cars[i].activeRule==='Express'){
    event(next.cars[i],'stopIgnored');return;
  }
  next.cars[i].stalled=true;next.cars[i].severeCrash=true;`);
  rep('if(!boosts.has(car.id)||collided.has(car.id)||car.stalled||car.wrecked)return still;',`if(!boosts.has(car.id)||car.stalled||car.wrecked)return still;
    if(collided.has(car.id)){
      if(car.activeRule!=='Express')return still;
      if(extraIndex<=(draftMoves.get(car.id)??(car.burstActive?2:1)))event(car,'bonusKept');
    }`);
  rep('shifts={...shifts};',`for(const c of next.cars){c.activeRule=null;c.resetBoost=c.resetDraft=false;}
  shifts={...shifts};`);
  return transform(s);
 });
}
