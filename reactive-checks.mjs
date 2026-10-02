import assert from 'node:assert/strict';
import {reactiveEngine} from './reactive-engine.mjs';
import {equip,finalizeEquipment} from './starter-engine.mjs';
import {chooseResponse} from './reactive-policy.mjs';
export async function reactiveChecks(){
 const E=await reactiveEngine(),passed=[];
 function scene(ids=[]){const r=E.createRace(1,1,'ring');r.audit=[];r.phase='actions';finalizeEquipment(equip(r.cars[0],ids));Object.assign(r.cars[0],{q:0,r:-6,facing:0,gear:3,plan:['F','F','F'],action:'pass'});return r;}
 const step=r=>{r.phase='actions';return E.resolveTick(r,{reactive:true}).race;};
 let r=scene();r.cars[0].action='brake';r=step(r);assert.equal(r.cars[0].q,0);assert.equal(r.tick,1);assert.ok(!r.cars[0].brakeNext);r.cars[0].action='pass';r=step(r);assert.equal(r.cars[0].q,1);passed.push('Brake consumes only the current card; next card moves in the same stack');
 r=scene();r.cars[0].plan[0]='R';r.cars[0].action='brake';r=step(r);assert.equal(r.cars[0].facing,0);passed.push('Brake cancels both rotation and translation of a revealed turn');
 r=scene();r.cars[0].action='right';r=step(r);assert.equal(r.cars[0].facing,1);assert.equal(r.cars[0].q,0);assert.equal(r.cars[0].r,-5);passed.push('Swerve replaces Forward with a turn and one hex of movement');
 r=scene();r.cars[0].plan[0]='L';r.cars[0].action='right';r=step(r);assert.equal(r.cars[0].facing,1);passed.push('Swerve replaces the revealed turn instead of adding a second rotation');
 r=scene();r.cars[0].gear=5;r.cars[0].action='right';r=step(r);assert.equal(r.cars[0].facing,0);assert.equal(r.cars[0].q,1);passed.push('Top-gear Swerve restriction survives reactive timing');
 r=scene();r.cars[0].action='boost';r=step(r);assert.equal(r.cars[0].q,2);r.cars[0].action='boost';r=step(r);assert.equal(r.cars[0].q,3);assert.equal(r.cars[0].gear,3);passed.push('Boost remains once per stack and responses never shift gear midway');
 r=scene(['E00','D01']);r.cars[0].action='burst';r=step(r);assert.equal(r.cars[0].q,3);assert.equal(r.cars[0].heat,1);assert.ok(r.cars[0].specialSpent);passed.push('Burst adds two hexes after the revealed movement and inherits the discount');
 r=scene(['U01']);r.cars[0].heat=4;r.cars[0].action='vent';r=step(r);assert.equal(r.cars[0].q,1);assert.equal(r.cars[0].heat,2);passed.push('Vent applies in the response window without canceling normal movement');
 r=scene(['E00']);r.cars[0].heat=4;r.cars[0].tuning='coolant';r.cars[0].action='coolant';r=step(r);assert.equal(r.cars[0].q,1);assert.equal(r.cars[0].heat,1);passed.push('Coolant works before cleanup in a reactive cycle');
 r=scene();r.circuit='rally';Object.assign(r.cars[0],{course:'rally',q:10,r:-1,facing:0,routeState:4,started:true,lap:0,gear:1});assert.notEqual(chooseResponse(E,r.cars[0],r,()=>0).action,'brake');passed.push('Response scoring treats a point-to-point finish as terminal success');
 r=scene();const other=structuredClone(r.cars[0]);Object.assign(other,{id:2,q:3});r.cars.push(other);r.cars[0].action='draft';r=step(r);assert.ok(r.cars[0].draftUsed);assert.ok(r.cars[0].q>1);passed.push('Draft locks initial eligibility and still moves when its leader moves');
 r=scene(['U03']);r.cars[0].mods.chargedWeapon=true;r.cars[0].mods.pulse=true;r.cars[0].ammo=2;const target=structuredClone(r.cars[0]);Object.assign(target,{id:2,q:1,action:'pass'});r.cars.push(target);r.cars[0].action='chargePulse';r.cars[0].pulseTarget=2;r=step(r);assert.equal(r.cars[0].ammo,1);assert.equal(r.cars[1].hull,6);assert.ok(r.audit.some(e=>e.type==='pulseMiss'));passed.push('Shot chosen against revealed movement may miss; charge is still spent');
 return passed;
}
if(process.argv[1]?.endsWith('reactive-checks.mjs'))console.log(await reactiveChecks());
