import assert from 'node:assert/strict';
import {equip,finalizeEquipment} from './starter-engine.mjs';
import {signatureEngine,garage,install} from './signature-engine.mjs';
const E=await signatureEngine();
function scene(name,action,gap=4){
 const r=E.createRace(2,1,'ring');r.phase='actions';r.audit=[];
 r.cars.forEach((c,i)=>{
  const ids=garage[i?'Handling':name].split(' ');
  finalizeEquipment(equip(c,ids));install(c,ids,'first');
  Object.assign(c,{q:i*gap,r:-7,gear:3,facing:0,plan:['F','F','F','F','F'],action:i?'pass':action,pulseTarget:2,activate:!i});
 });
 return r;
}
const step=r=>E.resolveTick(r,{reactive:true}).race;
let r=scene('Speed','boost');r.cars[0].focus=2;r.cars[0].spend=2;
let c=step(r).cars[0];assert.deepEqual([c.q,c.heat,c.focus,c.specialSpent],[3,3,2,false]);
r=scene('Handling','right');r.cars[0].heat=4;r=step(r);
assert.equal(r.cars[0].heat,2);assert.equal(r.cars[0].swerveUsed,false);
Object.assign(r.cars[0],{activate:true,action:'left'});r=step(r);
assert.equal(r.cars[0].swerveUsed,true);assert.equal(r.audit.filter(e=>e.type==='signature').length,1);
r=scene('Hunter','fire',2);assert.equal(step(r).cars[1].hull,3);
r.cars[1].action='boost';r=step(r);assert.equal(r.cars[1].hull,7);assert.ok(r.cars[0].spentCard);
r=scene('Express','pass',1);r.cars[1].action='brake';r.cars[0].gear=4;
assert.equal(step(r).cars[1].hull,3);
r=scene('Tank','pass');r.cars[0].hull=5;r=step(r);assert.equal(r.cars[0].hull,8);
r.cars[0].activate=true;r=step(r);assert.equal(r.cars[0].hull,8);
r.phase='cleanup';r.cars[0].wrecked=true;assert.ok(E.nextRound(r,{}).cars[0].spentCard);
console.log('All five cards, miss, reuse and wreck checks passed.');
