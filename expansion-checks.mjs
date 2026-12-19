import assert from 'node:assert/strict';
import {expandedEngine,install} from './expansion-engine.mjs';
import {equip,finalizeEquipment} from './starter-engine.mjs';
for(const alt of [false,true]){
 const E=await expandedEngine(alt);
 function scene(part='A04',def='A01'){
  const r=E.createRace(2,1,'ring');r.phase='actions';r.audit=[];
  r.cars.forEach((c,i)=>{
   const ids=i?[def]:[part,'U04'];
   finalizeEquipment(equip(c,ids));install(c,ids);
   Object.assign(c,{q:i,r:-7,gear:3,facing:0,plan:['F','F','F'],action:i?'pass':'fire',pulseTarget:2});
  });return r;
 }
 const step=r=>E.resolveTick(r,{reactive:true}).race;
 let r=scene();r.cars[1].hull=2;r.cars[0].boostUsed=true;r=step(r);
 assert.ok(r.cars[0].prize&&!r.cars[0].boostUsed);
 r.cars[0].action='boost';r=step(r);assert.equal(r.cars[0].heat,1);assert.equal(r.cars[0].prize,false);
 r=scene('A05');r.cars[0].hull=3;assert.equal(step(r).cars[0].hull,alt?4:3);
 r=scene('T03');r.cars[1].q=3;assert.equal(step(r).cars[1].hull,5);
 r=scene('A04','D10');Object.assign(r.cars[1],{focus:1,guard:true});r=step(r);assert.equal(r.cars[1].focus,0);assert.equal(r.cars[1].hull,5);
 r=scene('A04','D10');Object.assign(r.cars[1],{focus:2,spend:true,action:'boost'});r=step(r);assert.equal(r.cars[1].focus,0);assert.equal(r.cars[1].heat,0);
 r=scene('A04','A07');r.cars[0].action='pass';r.cars[1].facing=3;r=step(r);assert.equal(r.cars[1].hull,5);assert.ok(r.cars[1].stalled);
 r=scene('A04','A08');r.cars[1].q=2;r.cars[1].action='brake';r=step(r);assert.equal(r.cars[1].hull,6);
 r.cars[0].action='fire';r=step(r);assert.equal(r.cars[1].hull,alt?6:4);
 r=scene('A04','A06');r=step(r);assert.equal(r.cars[1].hull,6);assert.ok(r.cars[1].shieldSpent);
}
console.log('Both expansion rule sets passed.');
