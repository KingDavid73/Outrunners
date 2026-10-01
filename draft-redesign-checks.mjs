import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {build} from './locked-draft-engine.mjs';
const E=await build({lowGearSafe:true,draft:true,freeShift:true,redesignedDraft:true,blockSharingShift:true});
const passed=[];
function scene(cars){const r=E.createRace(cars.length,1,'ring');r.phase='actions';r.audit=[];r.cars=r.cars.map((c,i)=>({...c,q:0,r:-6,facing:0,gear:1,plan:['F'],...cars[i]}));return r;}
for(const gap of [3,2,1]){
  const r=scene([{q:-gap,action:'draft',draftSide:'L'},{}]);assert.equal(E.draftSelection(r.cars[0],r).gap,gap);
  const out=E.resolveTick(r).race,c=out.cars[0];assert.equal(c.facing,0);assert.equal(c.hull,6);
  if(gap===1)assert.deepEqual([c.q,c.r],[1,-7]);else assert.equal(c.q,0);
  assert.equal(!!c.draftShift,gap===2);passed.push(`Draft at ${gap}-hex gap`);
}
let r=scene([{q:-2,action:'draft'},{action:'boost'}]);let out=E.resolveTick(r).race;assert.equal(out.cars[0].q,0);assert.equal(out.cars[1].q,2);assert.ok(!out.cars[0].draftShift);passed.push('Moving target retains movement grant without shift');
r=scene([{q:-3,action:'draft'},{action:'brake'}]);out=E.resolveTick(r).race;assert.equal(out.cars[0].q,-1);assert.equal(out.cars[0].hull,6);passed.push('Forward Draft stops behind stationary target');
r=scene([{q:-4,action:'draft'},{}]);out=E.resolveTick(r).race;assert.equal(out.cars[0].q,-3);assert.ok(!out.cars[0].draftUsed);passed.push('Out-of-range Draft rejected');
r=scene([{q:-1,action:'draft',draftSide:'L'},{},{q:1,r:-7}]);assert.equal(E.draftSelection(r.cars[0],r),null);out=E.resolveTick(r).race;assert.ok(!out.cars[0].draftUsed);passed.push('Occupied chosen side rejected at selection');
r=scene([{q:-3,action:'draft'},{},{q:-2,facing:3}]);assert.equal(E.draftSelection(r.cars[0],r),null);passed.push('Intervening opposing car blocks Draft');
r=scene([{gear:2,plan:['F','F'],draftShift:true},{gear:2,plan:['F','F']}]);r.phase='cleanup';out=E.nextRound(r,{1:1,2:-1});assert.equal(out.cars[0].gear,2);assert.equal(out.cars[0].heat,0);assert.equal(out.cars[1].gear,1);passed.push('Sharing blocks free upshift; downshift still allowed');
r=scene([{action:'boost'},{}]);out=E.resolveTick(r).race;assert.equal(out.cars[0].q,2);assert.equal(out.cars[1].q,1);passed.push('Boost remains available while sharing');
await fs.writeFile('simulation-results/draft-redesign/checks.json',JSON.stringify(passed,null,2));console.log(`${passed.length} targeted rule checks passed.`);
const options={lowGearSafe:true,draft:true,freeShift:true,redesignedDraft:true,blockSharingShift:true};
const rangeThree=await build({...options,draftReward:'range3'}),locked=await build({...options,draftReward:'locked'});
r=scene([{q:-3,action:'draft'},{}]);out=rangeThree.resolveTick(r).race;assert.ok(out.cars[0].draftShift);
r=scene([{q:-2,action:'draft'},{action:'boost'}]);out=locked.resolveTick(r).race;assert.ok(out.cars[0].draftShift);
console.log('Two balance-suite Draft reward variant checks passed.');
