import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {starterEngine,equip,finalizeEquipment,movementLength,turnCap,actionCost} from './starter-engine.mjs';
export async function checks(){
 const E=await starterEngine(),passed=[];
 const car=ids=>finalizeEquipment(equip(E.createRace(1).cars[0],ids));
 assert.equal(movementLength({...car(['F01']),gear:5}),8);assert.equal(turnCap({...car(['F01']),gear:5}),0);passed.push('Arrow adds a straight at top gear, not a turn');
 assert.equal(turnCap({...car(['F02','T02']),gear:2}),3);assert.equal(turnCap({...car(['F02','T02']),gear:4}),3);assert.equal(turnCap({...car(['F02','T02']),gear:5}),0);passed.push('Handling permissions work only at named gears');
 assert.equal(actionCost(car(['D02','T01']),'right'),0);passed.push('Stacked Swerve discounts clamp at zero');
 function scene(ids1=[],ids2=[]){const r=E.createRace(2,1,'ring');r.audit=[];r.phase='actions';r.actionWindowOnly=true;r.cars.forEach((c,i)=>{finalizeEquipment(equip(c,i?ids2:ids1));Object.assign(c,{q:i,r:-6,gear:3,facing:0,plan:['F'],action:'pass'});});return r;}
 let r=scene(['F03','A01']);r.phase='cleanup';r.cars[0].hull=0;r.cars[0].wrecked=true;r.cars[0].specialSpent=true;let o=E.nextRound(r);assert.equal(o.cars[0].hull,9);assert.equal(o.cars[0].gear,1);assert.ok(o.cars[0].specialSpent);passed.push('Modified maximum hull recovers; special remains spent');
 r=scene(['F04']);E.testHeat(r,r.cars[0],7);assert.equal(r.cars[0].hull,6);E.testHeat(r,r.cars[0],1);assert.equal(r.cars[0].hull,5);assert.equal(r.cars[0].heat,7);passed.push('Relay overheats above seven');
 r=scene(['E01']);r.phase='cleanup';r.cars[0].heat=5;o=E.nextRound(r,{1:-1});assert.equal(o.cars[0].heat,2);passed.push('Cooling Engine adds one to voluntary cooling');
 r=scene(['E02']);r.cars[1].q=3;r.phase='cleanup';o=E.nextRound(r,{1:1});assert.equal(o.cars[0].gear,4);assert.equal(o.cars[0].heat,0);passed.push('Efficient Engine removes ordinary upshift heat');
 r=scene(['D04']);r.cars[1].q=3;r.phase='cleanup';r.cars[0].draftShift=true;r.cars[0].heat=3;o=E.nextRound(r,{1:1});assert.equal(o.cars[0].heat,2);r.cars[1].q=0;o=E.nextRound(r,{1:1});assert.equal(o.cars[0].heat,3);passed.push('Sol cools only after an actually performed Draft upshift');
 r=scene(['E00','D01']);r.cars[1].q=4;r.cars[0].action='burst';o=E.resolveTick(r,{actionsOnly:true}).race;assert.equal(o.cars[0].q,2);assert.equal(o.cars[0].heat,1);assert.ok(o.cars[0].specialSpent);passed.push('Burst checks two consecutive hexes and inherits Boost discount');
 r=scene(['E00']);r.cars[0].action='burst';o=E.resolveTick(r,{actionsOnly:true}).race;assert.equal(o.cars[0].q,1);assert.equal(o.cars[0].hull,5);passed.push('Burst stops its extra movement on intervening contact');
 r=scene(['E00']);r.cars[0].heat=5;r.cars[0].tuning='coolant';r.cars[0].action='coolant';o=E.resolveTick(r,{actionsOnly:true}).race;assert.equal(o.cars[0].heat,2);assert.ok(o.cars[0].specialSpent);o.cars[0].action='coolant';o.phase='actions';o=E.resolveTick(o,{actionsOnly:true}).race;assert.equal(o.cars[0].heat,2);passed.push('Coolant reduces heat once; cannot reuse spent special');
 r=scene(['U02']);r.cars[0].action='pulse';r.cars[0].pulseTarget=2;o=E.resolveTick(r,{actionsOnly:true}).race;assert.equal(o.cars[1].hull,5);assert.equal(o.cars[0].heat,2);passed.push('Pulse hits its locked adjacent target');
 r=scene(['U02']);r.cars[0].action='pulse';r.cars[0].pulseTarget=2;r.cars[1].action='boost';o=E.resolveTick(r,{actionsOnly:true}).race;assert.equal(o.cars[1].hull,6);assert.equal(o.cars[0].heat,2);assert.ok(o.audit.some(e=>e.type==='pulseMiss'));passed.push('Moving target causes Pulse miss; cost remains');
 r=scene(['U02'],['U02']);r.cars[1].facing=3;r.cars.forEach((c,i)=>{c.action='pulse';c.pulseTarget=i?1:2;c.hull=1;});o=E.resolveTick(r,{actionsOnly:true}).race;assert.ok(o.cars.every(c=>c.wrecked));passed.push('Lethal simultaneous Pulse shots both resolve');
 r=scene(['U02']);r.cars[0].heat=6;r.cars[0].hull=1;r.cars[0].action='pulse';r.cars[0].pulseTarget=2;o=E.resolveTick(r,{actionsOnly:true}).race;assert.ok(o.cars[0].wrecked);assert.equal(o.cars[1].hull,6);passed.push('Cost-caused wreck cancels Pulse');
 r=scene(['A02','D03']);r.actionWindowOnly=false;r.cars[0].q=0;r.cars[1].q=1;r.cars[1].r=-7;r.cars[1].facing=1;o=E.resolveTick(r,{movementOnly:true}).race;assert.equal(o.cars[0].hull,6);assert.equal(o.cars[0].facing,0);assert.ok(o.cars[0].bumperUsed);passed.push('Bumper prevents one rubbing damage; Dax keeps incoming heading');
 r=scene(['A02']);r.actionWindowOnly=false;r.cars.forEach(c=>c.gear=1);r.cars[1].q=1;r.cars[1].r=-7;r.cars[1].facing=1;o=E.resolveTick(r,{movementOnly:true}).race;assert.equal(o.cars[0].bumperUsed,false);passed.push('Harmless low-gear contact does not consume Bumper');
 r=scene(['A02']);r.actionWindowOnly=false;r.cars[1].q=1;r.cars[1].r=-7;r.cars[1].facing=1;r.cars[0].bumperUsed=true;o=E.resolveTick(r,{movementOnly:true}).race;assert.equal(o.cars[0].hull,5);o.phase='cleanup';o=E.nextRound(o);assert.equal(o.cars[0].bumperUsed,false);passed.push('Bumper does not protect a second contact and resets next cycle');
 r=scene(['A02']);r.cars[0].q=9;r.cars[0].r=-6;r.cars[0].action='boost';r.cars[1].q=0;o=E.resolveTick(r,{actionsOnly:true}).race;assert.equal(o.cars[0].hull,5);assert.equal(o.cars[0].bumperUsed,false);passed.push('Bumper does not reduce wall damage');
 r=scene(['D02','T01']);r.cars[0].action='right';o=E.resolveTick(r,{actionsOnly:true}).race;assert.equal(o.cars[0].heat,0);assert.equal(o.cars[0].facing,1);passed.push('Stacked discounts apply during actual Swerve resolution');
 r=scene(['E01']);r.phase='cleanup';r.cars[0].gear=5;r.cars[0].heat=4;o=E.nextRound(r,{1:-2});assert.equal(o.cars[0].gear,3);assert.equal(o.cars[0].heat,3);passed.push('Cooling Engine changes only the post-exertion cooling payment');
 return passed;
}
if(process.argv[1]?.endsWith('starter-checks.mjs')){const passed=await checks();await fs.mkdir('simulation-results/starter-set',{recursive:true});await fs.writeFile('simulation-results/starter-set/checks.json',JSON.stringify(passed,null,2));console.log(passed.length+' starter checks passed');}
