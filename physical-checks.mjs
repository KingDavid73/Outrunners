import assert from 'node:assert/strict';
import {physicalEngine} from './physical-engine.mjs';
import {equip,finalizeEquipment} from './starter-engine.mjs';
const E=await physicalEngine('physical');
function scene(count=1){
 const r=E.createRace(count,1,'ring');r.audit=[];r.phase='actions';
 for(const [i,c] of r.cars.entries()){
  finalizeEquipment(equip(c,[]));
  Object.assign(c,{q:i,r:-7,facing:0,gear:3,plan:['F','F','F']});
 }
 return r;
}
const step=r=>E.resolveTick(r,{reactive:true}).race;
let r=scene();
r.cars[0].action='right';r=step(r);
for(const side of ['left','right'])assert.ok(!E.actionAllowed(r.cars[0],1,side));
r.cars[0].action='left';r=step(r);assert.equal(r.cars[0].facing,1);
r.cars[0].action='brake';r=step(r);assert.equal(r.cars[0].r,-5);
r=E.nextRound(r);r.cars[0].plan=['F'];assert.ok(E.actionAllowed(r.cars[0],0,'left'));
r=scene(3);r.cars[1].facing=3;r.cars[2].q=-1;r=step(r);
assert.deepEqual(r.cars.map(c=>[c.q,c.hull,c.stalled]),[[0,4,true],[1,4,true],[0,5,false]]);
r=scene();r.phase='cleanup';r.cars[0].heat=5;r=E.nextRound(r,{1:-2});assert.equal(r.cars[0].gear,3);assert.equal(r.cars[0].hull,6);
r=scene(3);r.cars[1].q=2;r.cars[2].q=2;r.cars[0].action='draft';r.cars[1].action='boost';r=step(r);assert.ok(r.cars[0].draftShift);
console.log('Shared Swerve limit, reset, Brake, blocked swap, Double Down and shared Draft checks passed.');
