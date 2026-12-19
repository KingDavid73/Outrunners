import assert from 'node:assert/strict';
import {combatEngine} from './combat-engine.mjs';
import {equip,finalizeEquipment} from './starter-engine.mjs';
const E=await combatEngine();
function scene(){
 const r=E.createRace(2,1,'ring');r.phase='actions';r.audit=[];
 r.cars.forEach((c,i)=>{finalizeEquipment(equip(c,[]));Object.assign(c,{q:i,r:-7,gear:3,facing:0,plan:['F'],ammo:2,weapon:'U04',action:i?'pass':'fire',pulseTarget:2});});
 return r;
}
const step=r=>E.resolveTick(r,{reactive:true}).race.cars;
let r=scene();assert.equal(step(r)[1].hull,4);
r=scene();r.cars[0].weapon='U05';assert.equal(step(r)[1].hull,3);
r=scene();r.cars[1].mods.shield=true;let c=step(r);assert.equal(c[1].hull,6);assert.ok(c[1].shieldSpent);
r=scene();r.cars[1].mods.evade=true;r.cars[1].action='right';assert.equal(step(r)[1].hull,6);
r=scene();r.cars[1].q=2;r.cars[1].action='boost';c=step(r);assert.equal(c[0].ammo,1);assert.equal(c[1].hull,6);
r=scene();r.cars[1].q=4;assert.equal(step(r)[0].ammo,2);
r=scene();r.cars.forEach((c,i)=>Object.assign(c,{hull:2,action:'fire',pulseTarget:i?1:2,plan:[],facing:i?3:0}));
const third=structuredClone(r.cars[0]);Object.assign(third,{id:3,plan:['F'],action:'pass',q:4});r.cars.push(third);assert.ok(step(r).slice(0,2).every(c=>c.wrecked));
console.log('Combat fixtures passed');
