import assert from 'node:assert/strict';
import {stompyEngine,garage,install,length} from './stompy-engine.mjs';
import {equip,finalizeEquipment} from './starter-engine.mjs';
const E=await stompyEngine();
const step=r=>E.resolveTick(r,{reactive:true}).race;
function scene(name='Express',mode='seek'){
 const r=E.createRace(2,1,'ring');r.phase='actions';r.audit=[];
 r.cars.forEach((c,i)=>{
  const ids=garage[i?'Speed':name].split(' ');
  finalizeEquipment(equip(c,ids));install(c,ids,mode);
  Object.assign(c,{q:i,r:-7,gear:4,facing:i?1:0,plan:['F','F','F','F'],action:i?'brake':'pass'});
 });
 return r;
}
let r=scene();assert.equal(length(r.cars[0]),7);
let n=step(r);assert.equal(n.cars[1].hull,5);assert.equal(n.cars[0].facing,0);
r.cars[0].gear=3;assert.equal(length(r.cars[0]),5);assert.equal(step(r).cars[1].hull,6);
r=scene();r.cars[1].facing=3;n=step(r);assert.ok(n.cars[0].stalled);assert.equal(n.cars[0].hull,6);
r=scene('Tank');assert.equal(r.cars[0].maxHull,9);r.cars[0].focus=2;
n=step(r);assert.deepEqual([n.cars[0].focus,n.cars[0].hull,n.cars[0].facing],[0,9,0]);
r.phase='cleanup';assert.equal(E.nextRound(r,{1:1}).cars[0].gear,4);
r=scene();Object.assign(r.cars[0],{q:0,r:-9,facing:4});
while(E.road(E.destination(r.cars[0],'F').q,E.destination(r.cars[0],'F').r,'ring')&&r.cars[0].r>-20)Object.assign(r.cars[0],E.destination(r.cars[0],'F'));
assert.ok(E.road(r.cars[0].q,r.cars[0].r,'ring'));
n=step(r);assert.equal(n.cars[0].hull,7);assert.ok(n.cars[0].stalled&&n.cars[0].wallSaved);
r.cars[0].wallSaved=true;assert.equal(step(r).cars[0].hull,6);
console.log('Stompy cards passed.');
