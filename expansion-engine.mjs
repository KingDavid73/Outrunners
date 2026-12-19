import assert from 'node:assert/strict';
import {combatEngine,targets,hunt} from './combat-engine.mjs';
export const rigs={
 Speed:'D01 F01 E02 T00 A01 U03',
 Handling:'D05 F02 E01 T02 A01 U01',
 Hunter:'D09 F04 E02 T00 A01 U04',
 Predator:'D09 F04 E02 T00 A04 U04',
 Salvage:'D09 F04 E02 T00 A05 U04',
 Sniper:'D09 F04 E02 T03 A00 U04',
 Shield:'D01 F04 E02 T00 A06 U03',
 Chassis:'D01 F04 E02 T00 A07 U03',
 Decoy:'D01 F04 E02 T01 A08 U01',
 Ace:'D10 F04 E02 T00 A01 U03'
};
export function install(c,ids){
 for(const [id,m] of Object.entries({A04:'predator',A05:'salvage',T03:'scope',A06:'reactive',A07:'reinforced',A08:'decoy',D10:'ace'}))c.mods[m]=ids.includes(id);
 c.mods.shield=c.mods.reactive;c.focus=0;c.reload=ids.includes('D09');
 if(ids.includes('U04')){c.weapon='U04';c.ammo=2;}
}
export function expandedEngine(alternate=false,transform=s=>s){
 return combatEngine(s=>{
  function rep(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
  rep('    car.evading=',`
    const valid=actionAllowed(car,next.tick,car.action);
    car.jamming=car.mods.decoy&&car.action==='brake'&&valid;
    if(car.jamming)next.audit.push({type:'jamBrake',car:car.id});
    car.freeBoost=false;
    if(car.action==='boost'&&valid){
      if(car.prize){car.prize=false;car.freeBoost=true;next.audit.push({type:'prizeUsed',car:car.id});}
      else if(car.mods.ace&&car.focus>=2&&car.spend&&car.gear>1){
        car.focus-=2;car.freeBoost=true;next.audit.push({type:'surge',car:car.id});
      }
    }
    car.spend=false;
    car.evading=`);
  rep('heat(next,car,Math.max(0,RULES.costs[action]', 'if(!car.freeBoost)heat(next,car,Math.max(0,RULES.costs[action]');
  rep('const hit=t&&!t.evading',`if(t?.jamming&&c.weapon==='U04'){next.audit.push({type:'jammed',car:t.id});continue;}
      const hit=t&&!t.evading`);
  rep('if(t.mods.shield&&!t.shieldSpent)',`if(t.mods.ace&&t.focus&&t.guard){
      t.focus--;amount--;next.audit.push({type:'guard',car:t.id});
    }
    if(t.mods.shield&&!t.shieldSpent)`);
  rep('let amount=severe.has(i)?2:1;',`let amount=severe.has(i)?2:1;
    if(c.mods.reinforced&&severe.has(i)){amount--;next.audit.push({type:'reinforced',car:c.id});}`);
  rep('if(car.reload&&car.ammo<2',`if(next.crossings.slice(crossings).some(e=>e.kind==='checkpoint')){
          if(car.mods.reactive&&car.shieldSpent){car.shieldSpent=false;next.audit.push({type:'refresh',car:car.id});}
          if(car.mods.ace&&car.focus<2){car.focus++;next.audit.push({type:'focus',car:car.id});}
        }
        if(car.reload&&car.ammo<2`);
  rep('  next.tick += 1;',`
  for(const {target,shooter} of hits){
    if(!target.wrecked||shooter.wrecked)continue;
    if(shooter.mods.salvage&&shooter.hull<shooter.maxHull){
      shooter.hull++;next.audit.push({type:'salvage',car:shooter.id});
    }
    if(shooter.mods.predator&&!shooter.prize){
      shooter.prize=true;shooter.boostUsed=false;next.audit.push({type:'prize',car:shooter.id});
    }
  }
  next.tick += 1;`);
  rep('car.swerveUsed=false;', 'if(car.wrecked)car.prize=false;car.swerveUsed=false;');
  if(alternate){
    rep('car.jamming=car.mods.decoy','car.jamming=car.jamming||car.mods.decoy');
    rep('if(car.jamming)next.audit','if(car.jamming&&car.action==="brake")next.audit');
    rep('const hunterHit=hits.some', 'if(amount>0)t.penetrated=true;const hunterHit=hits.some');
    rep('if(!target.wrecked||shooter.wrecked)continue;',`
      if(!target.penetrated||shooter.wrecked||shooter.rewarded)continue;
      shooter.rewarded=true;`);
    rep('    car.evading=', '    car.penetrated=false;car.evading=');
    rep('car.swerveUsed=false;', 'car.jamming=false;car.rewarded=false;car.swerveUsed=false;');
  }
  return transform(s);
 });
}
export function decide(E,c,r,choose,style,random){
 const threat=r.cars.some(o=>o.weapon&&o.ammo&&!o.wrecked&&!o.stalled&&targets(E,o,r.cars,r.circuit).some(t=>t.id===c.id));
 const spend=c.mods.ace&&c.focus===2&&c.gear>1&&(!threat||c.hull>3);
 const discounted=spend||c.prize?{...c,mods:{...c.mods,boostDiscount:3}}:c;
 const bias={...style.bias};
 if(threat&&c.mods.decoy)bias.brake=(bias.brake??0)+(c.hull<=3?2.6:.65);
 const normal=choose(E,discounted,r,random,{...style,bias});
 const shot=c.weapon? hunt(E,{...c,profile:'Hunter'},r,normal):normal;
 return {...shot,spend,guard:threat||c.hull<=3};
}
