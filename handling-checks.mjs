import {physicalEngine} from './physical-engine.mjs';
import {equip,finalizeEquipment} from './starter-engine.mjs';
import assert from 'node:assert/strict';
for(const trial of ['base','boost','brake','repair']){
 const E=await physicalEngine('physical',trial);
 for(const [action,expected] of [['burst',trial==='boost'?2:1],['boost',trial==='boost'?3:2],['brake',trial==='brake'?0:1]]){
  const r=E.createRace(1,1,'ring');r.audit=[];r.phase='actions';
  const c=finalizeEquipment(equip(r.cars[0],action==='burst'?['D01','E00']:[]));
  Object.assign(c,{gear:3,plan:['F'],q:0,r:-6,action});
  const n=E.resolveTick(r,{reactive:true}).race.cars[0];
  assert.equal(n.heat,expected);
  assert.equal(n.q,action==='brake'?0:action==='burst'?3:2);
  for(const maxHull of [6,7]){
   r.phase='cleanup';Object.assign(c,{maxHull,wrecked:true,hull:0});
   const recovered=E.nextRound(r).cars[0];
   assert.equal(recovered.hull,trial==='repair'?Math.ceil(maxHull/2):maxHull);
   assert.equal(recovered.gear,1);
  }
 }
}
console.log('Trial checks passed');
