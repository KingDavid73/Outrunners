import assert from 'node:assert/strict';
import {focusEngine,install} from './focus-engine.mjs';
import {equip,finalizeEquipment} from './starter-engine.mjs';
const E=await focusEngine();
function scene(driver,action,gap=2){
 const r=E.createRace(2,1,'ring');r.phase='actions';r.audit=[];
 r.cars.forEach((c,i)=>{
  const ids=i?['off']:[driver,'U04'];
  finalizeEquipment(equip(c,ids));install(c,ids);
  Object.assign(c,{q:i*gap,r:-7,gear:3,facing:0,plan:['F','F','F','F','F'],action:i?'pass':action,pulseTarget:2});
 });
 return r;
}
const step=r=>E.resolveTick(r,{reactive:true}).race;
let r=step(scene('D11','draft'));
assert.equal(r.cars[0].focus,1);
Object.assign(r.cars[0],{action:'boost',spend:true});
r=step(r);assert.equal(r.cars[0].focus,0);assert.ok(r.audit.some(e=>e.type==='tow'));
r=step(scene('D12','boost',4));assert.equal(r.cars[0].focus,1);
Object.assign(r.cars[0],{action:'right',spend:true});
r=step(r);assert.equal(r.cars[0].focus,0);assert.equal(r.cars[0].heat,3);assert.ok(r.cars[0].swerveUsed);
r=scene('D13','pass',1);r.cars[1].facing=3;r.cars[0].focus=1;
r=step(r);assert.ok(r.cars[0].stalled);assert.equal(r.cars[0].hull,5);assert.equal(r.cars[0].focus,1);
r=scene('D14','fire');r.cars[0].focus=1;r.cars[1].action='boost';
r=step(r);assert.equal(r.cars[0].ammo,2);assert.equal(r.cars[0].focus,0);assert.equal(r.cars[1].hull,6);
r=scene('D10','boost',4);Object.assign(r.cars[0],{focus:2,spend:true});
r=step(r);assert.equal(r.cars[0].focus,0);assert.equal(r.cars[0].heat,0);
console.log('Five Focus driver checks passed.');
