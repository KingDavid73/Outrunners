import assert from 'node:assert/strict';
import {stompyEngine,garage,install as fit,decide as drive} from './stompy-engine.mjs';
export {garage,length} from './stompy-engine.mjs';
export const cards={
 Speed:['Afterburner','On an ordinary Boost, take two bonus hexes instead of one. Pay normal heat.','No Kit discount or Burst on this Boost. Resolve one hex at a time.'],
 Handling:['Hairpin','Swerve for 0 heat. Cool 2 and keep Swerve ready.','Use a legal Swerve. No Focus discount on this move. Fifth gear still forbids it.'],
 Hunter:['Heavy Round','Add 2 damage to one Seeker shot.','Pay normal ammo and heat. Spend the card even if the target escapes.'],
 Express:['Wrecking Ball','On your first Rub this step, deal 2 extra damage.','Stacks with Freight Train. A head-on or pileup does not count. Spent even without contact.'],
 Tank:['Field Repair','On reveal, Repair 3.','Resolve before movement. Cannot restore a wreck or exceed maximum hull.']
};
export function install(c,ids,timing){
 fit(c,ids,'seek');
 c.signature=Object.keys(garage).find(k=>garage[k]===ids.join(' '));
 assert.ok(c.signature);
 c.timing=timing;c.spentCard=false;
}
export function decide(E,c,r,choose,style,random){
 const o=drive(E,c,r,choose,style,random);
 if(c.spentCard||c.stalled||c.wrecked||c.serviceThisCycle||c.timing==='off'||c.timing==='late'&&r.round<5)return o;
 const read=c.timing==='read';
 const p=E.intent({...c,action:o.action},r.tick,true);
 const rivals=r.cars.filter(t=>t.id!==c.id);
 const rub=rivals.some(t=>{
  const q=E.intent(t,r.tick);
  return (c.gear>1||t.gear>1)&&!E.same(t,c)&&E.same(p,q)&&E.wrap(p.facing-q.facing)!==3;
 });
 switch(c.signature){
  case 'Speed':{
   const a=E.destination(p,'F'),b=E.destination(a,'F');
   if(c.timing==='runway'){
    const exit=E.destination(b,'F');
    o.activate=o.action==='boost'&&!o.spend&&[a,b,exit].every(x=>E.road(x.q,x.r,r.circuit)&&!rivals.some(t=>E.same(x,E.intent(t,r.tick))));
    break;
   }
   o.activate=o.action==='boost'&&(!read||(!o.spend&&[a,b].every(x=>E.road(x.q,x.r,r.circuit)&&!rivals.some(t=>E.same(x,E.intent(t,r.tick))))));
   break;
  }
  case 'Handling':o.activate=['left','right'].includes(o.action)&&(!read||c.gear>1&&c.heat>=2);break;
  case 'Hunter':o.activate=o.action==='fire'&&(!read||c.ammo===1||rivals.some(t=>t.id===o.target&&t.hull<=4));break;
  case 'Express':o.activate=rub&&(!read||c.gear>=3||r.round>=4);break;
  case 'Tank':o.activate=c.maxHull-c.hull>=(read?3:1);break;
 }
 return o;
}
export function signatureEngine(transform=s=>s){
 return stompyEngine(s=>{
  function rep(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
  rep('const valid=actionAllowed(car,next.tick,car.action);',`
    const valid=actionAllowed(car,next.tick,car.action);
    car.power=null;
    function use(){
      car.spentCard=true;car.power=car.signature;
      next.audit.push({type:'signature',car:car.id,round:next.round});
    }
    const ready=car.activate&&!car.spentCard&&!car.wrecked&&!car.stalled&&!car.serviceThisCycle;
    car.activate=false;
    if(ready){
      if(car.signature==='Speed'&&valid&&car.action==='boost'){use();car.spend=false;}
      if(car.signature==='Handling'&&valid&&['left','right'].includes(car.action)){
        use();car.spend=false;car.heat=Math.max(0,car.heat-2);
      }
      if(car.signature==='Express')use();
      if(car.signature==='Tank'&&car.hull<car.maxHull){
        use();car.hull=Math.min(car.hull+3,car.maxHull);
        selectionRace.cars.find(o=>o.id===car.id).hull=car.hull;
      }
    }`);
  rep("car.freeBoost=false;","car.freeBoost=car.power==='Handling';");
  rep('car.burstActive=car.longBoost;', "car.burstActive=car.longBoost||car.power==='Speed';");
  rep("if(['left','right'].includes(c.action))c.swerveUsed=true;", "if(['left','right'].includes(c.action))c.swerveUsed=c.power!=='Handling';");
  rep("pending.push({kind:'fire'", "if(ready&&car.signature==='Hunter')use();pending.push({kind:'fire'");
  rep("if(hit)hits.push({target:t,amount:c.weapon==='U04'?2:3,shooter:c});",`
    if(hit){
      if(c.power==='Hunter')event(c,'heavyHit');
      hits.push({target:t,amount:(c.weapon==='U04'?2:3)+(c.power==='Hunter'?2:0),shooter:c});
    }`);
  rep("if(bonus){amount++;event(other,'freight');}",`
    if(other?.power==='Express'){
      amount+=2;event(other,'smash');
      next.cars[rubPartner.get(i)].power=null;
    }
    if(bonus){amount++;event(other,'freight');}`);
  return transform(s);
 });
}
