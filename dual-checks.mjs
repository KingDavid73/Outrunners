import assert from 'node:assert/strict';
import {dualEngine,install} from './dual-engine.mjs';
import {equip,finalizeEquipment} from './starter-engine.mjs';
const E=await dualEngine();
function scene(driver,action,focus,mode='adaptive',gap=4){
 const r=E.createRace(2,1,'ring');r.phase='actions';r.audit=[];
 r.cars.forEach((c,i)=>{
  const ids=i?['off','U04']:[driver,'U04'];
  finalizeEquipment(equip(c,ids));install(c,ids,mode);
  Object.assign(c,{q:i*gap,r:-7,gear:3,facing:0,plan:['F','F','F','F','F'],action:i?'pass':action,pulseTarget:i?1:2,focus:i?0:focus,spend:i?0:focus});
 });
 return r;
}
function run(r,type){
 const n=E.resolveTick(r,{reactive:true}).race;
 assert.ok(n.audit.some(e=>e.type===type),type);
 return n.cars[0];
}
let r=scene('D10','pass',1,'early',-1);
r.cars[1].action='fire';r.cars[0].guard=true;assert.equal(run(r,'guard').hull,5);
assert.equal(run(scene('D10','boost',2),'surge').heat,0);
assert.equal(run(scene('D11','boost',1),'tow').q,2);
assert.equal(run(scene('D11','boost',2),'launch').q,3);
assert.equal(run(scene('D12','right',1),'pivot').heat,0);
r=scene('D12','right',2);r.cars[0].heat=4;assert.equal(run(r,'drift').heat,2);
r=scene('D13','pass',1,'early',1);r.cars[1].facing=3;assert.equal(run(r,'brace').hull,5);
r=scene('D13','pass',1,'save',1);r.cars[1].facing=3;assert.equal(run(r,'patch').hull,6);
assert.equal(run(scene('D14','fire',0,'early',2),'purge').heat,0);
assert.equal(run(scene('D14','fire',1,'save',2),'magazine').ammo,2);
r=scene('F05','boost',0,'early',1);r.cars[1].action='brake';r.cars[1].facing=1;
let m=run(r,'kept');assert.deepEqual([m.facing,m.q,m.hull],[0,2,6]);
r=scene('F05','boost',0,'early',1);r.cars[1].facing=3;
assert.ok(run(r,'headOn').stalled);
console.log('Ten powers and Mammoth contact checks passed.');
