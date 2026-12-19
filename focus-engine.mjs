import assert from 'node:assert/strict';
import {expandedEngine,install as baseInstall,decide as baseDecide,rigs} from './expansion-engine.mjs';
export const drivers={
 Juno:['D10','Ace','Earn a required checkpoint.','1 · Guard. Prevent 1 weapon damage. Or spend 2 to Boost for 0 heat.'],
 Kit:['D11','Slipstream','Commit a legal Draft.','1 · Boost for 0 heat.'],
 Vera:['D12','Redline','Use an ordinary Boost.','1 · Swerve for 0 heat.'],
 Ash:['D13','Survivor','Lose hull and survive the step. Once per step.','1 · On contact, Prevent 1.'],
 Zed:['D14','Gunner','Fire a weapon, hit or miss.','2 · After firing, reload 1 charge if you survive.']
};
export const builds=Object.fromEntries(['Speed','Handling','Hunter','Shield'].map(k=>[k,rigs[k].slice(4)]));
export function install(c,ids){
 baseInstall(c,ids);
 c.pilot=ids[0];
}
export function decide(E,c,r,choose,style,random){
 const kit=c.pilot==='D11'&&c.focus>0&&c.gear>1;
 const vera=c.pilot==='D12'&&c.focus>0&&c.gear>1;
 const view={...c,mods:{...c.mods}};
 if(kit)view.mods.boostDiscount=3;
 if(vera)view.mods.swerveDiscount=2;
 const o=baseDecide(E,view,r,choose,style,random);
 return {...o,spend:o.spend||kit||vera,guard:o.guard&&!(o.action==="boost"&&o.spend)};
}
export function focusEngine(revised=true,transform=s=>s){
 return expandedEngine(false,s=>{
  function rep(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
  rep('const selectionRace = clone(next);',`
  function gain(c){
    if(c.focus>=2)return;
    c.focus++;next.audit.push({type:'focus',car:c.id});
  }
  const selectionRace = clone(next);`);
  rep('car.freeBoost=false;',`
    car.guardReady=car.guard&&car.focus>0&&(car.mods.ace||car.pilot==='D13');
    car.freeBoost=false;
    if(car.pilot==='D12'&&valid&&['left','right'].includes(car.action)&&car.focus&&car.spend){
      car.focus--;car.freeBoost=true;next.audit.push({type:'pivot',car:car.id});
    }`);
  rep('if(car.prize){',`if(car.pilot==='D11'&&car.focus&&car.spend){
      car.focus--;car.freeBoost=true;next.audit.push({type:'tow',car:car.id});
    }else if(car.prize){`);
  rep('t.mods.ace&&t.focus&&t.guard','t.guardReady&&t.focus');
  rep('car.draftUsed=true;', "car.draftUsed=true;if(car.pilot==='D11')gain(car);");
  rep("boosts.add(car.id);", "if(car.pilot==='D12'&&!car.burstActive)gain(car);boosts.add(car.id);");
  rep('  next.tick += 1;',`
  for(const {shooter} of hits)if(shooter.pilot==='D14'){
    gain(shooter);
    if(!shooter.wrecked&&shooter.focus===2&&shooter.ammo<2){
      shooter.focus=0;shooter.ammo++;next.audit.push({type:'magazine',car:shooter.id});
    }
  }
  for(const c of next.cars)if(c.pilot==='D13'&&!c.wrecked&&c.hull<selectionRace.cars.find(o=>o.id===c.id).hull)gain(c);
  next.tick += 1;`);

  if(revised){
    rep("&&(car.mods.ace||car.pilot==='D13')","&&car.mods.ace");
    rep("if(c.mods.reinforced",`if(c.pilot==='D13'&&c.focus&&amount){
      c.focus--;amount--;next.audit.push({type:'brace',car:c.id});
    }
    if(c.mods.reinforced`);
    rep("for(const {shooter} of hits)if(shooter.pilot==='D14'){",
      "for(const shooter of next.cars)if(shooter.pilot==='D14'&&shooter.ammo<selectionRace.cars.find(o=>o.id===shooter.id).ammo){");
  }
  return transform(s);
 });
}
