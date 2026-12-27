import assert from 'node:assert/strict';
import {physicalEngine} from './physical-engine.mjs';

// The first occupied road hex on each of three forward rays blocks that ray.
export function targets(E,c,cars,course){
 const out=[];
 for(const cmd of ['L','F','R']){
  let p=E.destination(c,cmd);
  for(let n=1;n<=2+Number(c.mods?.scope??0);n++,p=E.destination(p,'F')){
   if(!E.road(p.q,p.r,course))break;
   const group=cars.filter(o=>o.id!==c.id&&!o.finishStamp&&E.same(o,p));
   if(group.length){out.push(...group.filter(o=>!o.wrecked));break;}
  }
 }
 return out;
}
export function kit(c,style,weapon,defense){
 const hunter=style==='Hunter';
 const ids=[hunter?'D07':defense==='evade'?'D08':'D01','F04','E02','T00',!hunter&&defense==='shield'?'A03':'A01',hunter?weapon:'U03'];
 return ids;
}
export function combatEngine(transform=s=>s){
 return physicalEngine('physical','boost',s=>{
  function rep(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
  s+='\nconst targets='+targets.toString()+';\nconst arc=(c,cars,course)=>targets({destination,road,same},c,cars,course);';
  rep('    car.burstActive=false;',`
    car.evading=car.mods.evade&&['left','right'].includes(car.action)&&actionAllowed(car,next.tick,car.action);
    car.burstActive=false;
    if(car.action==='fire'){
      const t=arc(car,selectionRace.cars,next.circuit).find(o=>o.id===car.pulseTarget);
      if(car.weapon&&car.ammo>0&&t&&!car.stalled&&!car.wrecked&&!car.serviceThisCycle){
        car.ammo--;
        heat(next,car,car.weapon==='U04'?1:2);
        pending.push({kind:'fire',shooter:car.id,target:t.id});
        next.audit.push({type:'fired',car:car.id,target:t.id});
      }
      car.action='pass';
    }`);
  rep("    if(p.kind==='pulse')",`    if(p.kind==='fire'){
      const t=arc(c,next.cars,next.circuit).find(o=>o.id===p.target);
      const hit=t&&!t.evading&&(c.weapon==='U04'||same(destination(c,'F'),t));
      if(hit)hits.push({target:t,amount:c.weapon==='U04'?2:3,shooter:c});
      next.audit.push({type:hit?'landed':t?.evading?'dodged':'missed',car:c.id});
    }else if(p.kind==='pulse')`);
  rep('const hit=target&&same(target,p.hex)','const hit=target&&!target.evading&&same(target,p.hex)');
  rep('hits.push({target,amount:p.amount})','hits.push({target,amount:p.amount,shooter:c})');
  rep('  for(const hit of hits)damage(next,hit.target,hit.amount);',`
  for(const {shooter} of hits)if(shooter.mods.siphon&&shooter.heat){
    shooter.heat--;next.audit.push({type:'siphon',car:shooter.id});
  }
  for(const t of next.cars){
    let amount=hits.filter(h=>h.target===t).reduce((v,h)=>v+h.amount,0);
    if(!amount)continue;
    if(t.mods.shield&&!t.shieldSpent){
      t.shieldSpent=true;amount=Math.max(0,amount-2);
      next.audit.push({type:'shield',car:t.id});
    }
    const hunterHit=hits.some(h=>h.target===t&&h.shooter.profile==='Hunter');
    if(t.profile!=='Hunter'&&hunterHit)next.audit.push({type:'racerDamage',amount:Math.min(t.hull,amount),car:t.id});
    damage(next,t,amount);
    if(t.wrecked)next.audit.push({type:hunterHit?'hunterKO':'pulseKO',car:t.id});
  }`);
  rep('        progress(next, car, before[i]);',`
        const crossings=next.crossings.length;
        progress(next, car, before[i]);
        if(car.reload&&car.ammo<2&&next.crossings.slice(crossings).some(e=>e.kind==='checkpoint')){
          car.ammo++;next.audit.push({type:'reload',car:car.id});
        }`);
  return transform(s);
 });
}
export function hunt(E,c,r,choice,focusFire=false){
 if(c.profile!=='Hunter'||c.stalled||c.wrecked||!c.ammo)return choice;
 const p=E.intent(c,r.tick,false);
 if(!E.road(p.q,p.r,r.circuit))return choice;
 const projected=r.cars.map(o=>({...o,...E.intent(o,r.tick,false)}));
 const after=targets(E,{...c,...p},projected,r.circuit);
 const focus=targets(E,c,r.cars,r.circuit).filter(t=>after.some(o=>o.id===t.id&&(c.weapon!=='U05'||E.same(E.destination(p,'F'),o)))).sort((a,b)=>a.hull-b.hull)[0];
 if(focus&&c.weapon){
   if(!focusFire||focus.hull<=4||focus.id===c.mark||r.round>=4||c.ammo===2&&r.round>=2)
     return {action:'fire',target:focus.id};
 }
 if(c.weapon&&r.tick===0&&c.heat<c.heatCap&&E.canMove(c,r.tick)&&!targets(E,c,r.cars,r.circuit).length&&targets(E,c,projected,r.circuit).length)return {action:'brake'};
 return choice;
}
