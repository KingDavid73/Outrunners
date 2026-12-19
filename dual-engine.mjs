import assert from 'node:assert/strict';
import {focusEngine,install as baseInstall,drivers as roster,builds as original,decide as baseDecide} from './focus-engine.mjs';
export const drivers=Object.fromEntries(Object.entries(roster).map(([name,row],i)=>[name,[...row.slice(0,3),...[
 ['Guard. Prevent 1 weapon damage.','Boost for 0 heat.'],
 ['Boost for 0 heat.','Boost for 0 heat. Drive two extra hexes instead of one.'],
 ['Swerve for 0 heat.','Swerve for 0 heat and Cool 2.'],
 ['On contact, Prevent 1.','At step end, Repair 2 if you survive.'],
 ['Cool 2 after firing.','Reload 1 charge after firing.']
][i]]]));
export const builds={Speed:original.Speed,Handling:original.Handling,Hunter:original.Hunter,
 Mammoth:'F05 E02 T01 A01 U01',Bulwark:'F03 E02 T01 A01 U01'};
export function install(c,ids,mode){
 baseInstall(c,ids);c.policy=mode;
 if(ids.includes('F05')){c.mods.mammoth=true;c.maxHull=c.hull=7+Number(ids.includes('A01'));}
}
export function decide(E,c,r,choose,style,random){
 const urgent=c.heat+3>c.heatCap||c.hull<=2;
 const cheap=c.policy==='early'||(c.policy!=='save'&&urgent);
 const canUse=c.mods.ace?c.policy!=='early':cheap||c.focus===2||(c.pilot==='D12'&&c.heat>=3&&c.policy!=='save');
 const o=baseDecide(E,canUse?c:{...c,focus:0},r,choose,style,random);
 // Only evaluate the longer Boost along the revealed heading.
 const p=E.intent(c,r.tick),one=E.destination(p,'F'),two=E.destination(one,'F');
 const clear=E.road(one.q,one.r,r.circuit)&&E.road(two.q,two.r,r.circuit)&&!r.cars.some(t=>t.id!==c.id&&E.same(two,E.intent(t,r.tick)));
 const spendBig=c.focus===2&&c.policy!=='early';
 const guard=c.mods.ace&&c.focus>0&&!(spendBig&&o.action==='boost')&&
  (c.policy==='early'||(c.policy!=='save'&&c.hull<=4));
 const boost=o.action==='boost',swerve=['left','right'].includes(o.action);
 let spend=false;
 if(c.mods.ace)spend=boost&&spendBig&&c.gear>1;
 if(c.pilot==='D11'&&boost)spend=spendBig&&clear?2:((cheap||c.focus===2&&c.policy!=='save')&&c.gear>1?1:0);
 if(c.pilot==='D12'&&swerve&&c.gear>1)spend=spendBig&&c.heat>=2?2:(cheap||c.focus===2&&c.policy!=='save'||c.heat>=3&&c.policy!=='save'?1:0);
 return {...o,guard,spend};
}
export function dualEngine(transform=s=>s){
 return focusEngine(true,s=>{
  function rep(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
  rep('function gain(c){',`
  function event(c,type){next.audit.push({type,car:c.id});}
  function choice(c,use){
    if(c.focus===1)event(c,use?'immediate':'held');
  }
  function gain(c){`);
  rep('car.freeBoost=false;',`
    car.longBoost=false;
    if(valid&&car.gear>1&&((car.pilot==='D11'&&car.action==='boost')||
       (car.pilot==='D12'&&['left','right'].includes(car.action))))choice(car,car.spend);
    car.freeBoost=false;`);
  rep('car.focus--;car.freeBoost=true;next.audit.push({type:\'pivot\',car:car.id});',`
    if(car.spend===2&&car.focus===2){car.heat=Math.max(0,car.heat-2);car.focus=0;event(car,'drift');}
    else{car.focus--;event(car,'pivot');}car.freeBoost=true;`);
  rep("car.focus--;car.freeBoost=true;next.audit.push({type:'tow',car:car.id});",`
    if(car.spend===2&&car.focus===2){car.longBoost=true;car.focus=0;event(car,'launch');}
    else{car.focus--;event(car,'tow');}car.freeBoost=true;`);
  rep('car.burstActive=false;', 'car.burstActive=car.longBoost;');
  rep('if(t.guardReady&&t.focus){',`
    const start=selectionRace.cars.find(o=>o.id===t.id);
    if(t.mods.ace&&start.focus===1)choice(start,t.guardReady);
    if(t.guardReady&&t.focus){`);
  rep('if(c.pilot===\'D13\'&&c.focus&&amount){',`
    const brace=c.policy==='early'||(c.policy!=='save'&&(c.hull<=amount+1||amount===1&&c.hull>=c.maxHull-1));
    if(c.pilot==='D13'&&amount&&!c.braced)choice(c,brace);
    if(c.pilot==='D13'&&c.focus&&amount&&brace&&!c.braced){
      c.braced=true;`);
  rep('car.longBoost=false;', 'car.braced=false;car.longBoost=false;');
  rep("if(!shooter.wrecked&&shooter.focus===2&&shooter.ammo<2){",`
    if(shooter.wrecked)continue;
    const cool=shooter.heat>0&&(shooter.policy==='early'||(shooter.policy!=='save'&&shooter.heat>=3&&shooter.ammo>0));
    if(shooter.heat>0)choice(shooter,cool);
    if(cool){shooter.focus--;shooter.heat=Math.max(0,shooter.heat-2);event(shooter,'purge');}
    else if(shooter.focus===2&&shooter.ammo<2&&shooter.policy!=='early'){`);
  rep('  next.tick += 1;',`
  for(const c of next.cars)if(c.pilot==='D13'&&!c.braced&&!c.wrecked&&c.focus===2&&c.policy!=='early'&&c.hull<=c.maxHull-2){
    c.focus=0;c.hull+=2;event(c,'patch');
  }
  next.tick += 1;`);
  rep("record('rub');",`record('rub');
    for(const k of group)if(before[k].mods.mammoth&&!next.cars[k].stalled){
      event(before[k],'rubbed');
      if(f!==g)event(before[k],'kept');
      if(boosts.has(before[k].id)&&!boostStep)event(before[k],'pushed');
      collided.delete(before[k].id);
    }`);
  rep('if(!next.cars[k].stalled&&!(before[k].mods?.dax','if(!before[k].mods.mammoth&&!next.cars[k].stalled&&!(before[k].mods?.dax');
  return transform(s);
 });
}
