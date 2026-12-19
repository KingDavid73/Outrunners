import assert from 'node:assert/strict';
import {equip,finalizeEquipment} from './starter-engine.mjs';
import {signatureEngine,garage,install,prepare} from './exception-engine.mjs';
const E=await signatureEngine();
function scene(name,action,gap=4){
 const r=E.createRace(2,1,'ring');r.phase='actions';r.audit=[];
 r.cars.forEach((c,i)=>{
  const ids=garage[i?'Handling':name].split(' ');
  finalizeEquipment(equip(c,ids));install(c,ids,i?'off':'new');
  Object.assign(c,{course:'ring',q:i*gap,r:-7,gear:3,facing:0,plan:['F','F','F','F','F'],action:i?'pass':action,activate:!i});
 });
 return r;
}
const step=r=>E.resolveTick(r,{reactive:true}).race;
let r=scene('Speed','boost');r.cars[0].heat=5;r=step(r);
assert.deepEqual([r.cars[0].heat,r.cars[0].hull,r.cars[0].forcedDownshift],[6,7,false]);
r.phase='cleanup';r=E.nextRound(r,{});assert.ok(!r.cars[0].activeRule&&r.cars[0].spentCard);
r=scene('Hunter','boost');Object.assign(r.cars[0],{boostUsed:true,draftUsed:true,specialSpent:true});
r=step(r);assert.deepEqual([r.cars[0].q,r.cars[0].draftUsed,r.cars[0].specialSpent],[2,false,true]);
Object.assign(r.cars[0],{activate:true,action:'boost'});r=step(r);assert.equal(r.cars[0].q,3);
r=scene('Tank','pass',1);r.cars[0].hull=1;r.cars[1].facing=3;r=step(r);
assert.equal(r.cars[0].hull,1);assert.ok(r.cars[0].stalled);E.testDamage(r,r.cars[0],1);assert.ok(r.cars[0].wrecked);
r=scene('Express','pass',1);r.cars[1].facing=3;r=step(r);
assert.ok(!r.cars[0].stalled&&r.cars[1].stalled);assert.equal(r.cars[0].q,0);assert.equal(r.cars[0].hull,6);
r=scene('Handling','pass');r.tick=1;r.cars[0].plan=['F','L','F','F','F'];
const before=[...r.cars[0].plan];prepare(E,r);
assert.ok(r.cars[0].spentCard);assert.equal(r.cars[0].plan[0],before[0]);assert.notDeepEqual(r.cars[0].plan,before);assert.deepEqual([...r.cars[0].plan].sort(),before.sort());
console.log('Five powers, timing, card conservation and reuse checks passed.');

