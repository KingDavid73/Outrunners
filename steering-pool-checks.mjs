import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {build} from './locked-draft-engine.mjs';
const E=await build({lowGearSafe:true,draft:true,freeShift:true,fullRace:true,redesignedDraft:true,blockSharingShift:true,rollingWindows:true,maxStraight:true,gearOneReset:true,downCooling:2,cornerHeat:false});
function scene(cars){const r=E.createRace(cars.length,1,'ring');r.phase='actions';r.audit=[];r.actionWindowOnly=true;r.cars=r.cars.map((c,i)=>({...c,q:i?5:0,r:-6,facing:0,gear:5,plan:['F'],...cars[i]}));return r;}
const passed=[];
let r=scene([{},{}]);assert.ok(!E.actionAllowed(r.cars[0],0,'left'));assert.ok(!E.actionAllowed(r.cars[0],0,'right'));assert.ok(E.actionAllowed(r.cars[0],0,'boost'));passed.push('Max-speed Swerve blocked; forward Boost allowed');
r.cars[0].action='left';let out=E.resolveTick(r,{actionsOnly:true}).race;assert.equal(out.cars[0].facing,0);assert.equal(out.cars[0].heat,0);passed.push('Illegal submitted max-speed Swerve becomes Pass');
r=scene([{},{}]);r.phase='cleanup';out=E.nextRound(r,{1:-1});out.cars[0].plan=['F'];assert.equal(out.cars[0].gear,4);assert.ok(E.actionAllowed(out.cars[0],0,'left'));passed.push('Downshifting one notch restores Swerve');
r=scene([{q:-1},{q:0}]);assert.equal(E.draftSelection(r.cars[0],r),null);passed.push('Max-speed lateral Draft blocked');
r=scene([{q:-2},{q:0}]);assert.equal(E.draftSelection(r.cars[0],r).gap,2);passed.push('Max-speed forward Draft retained');
r=scene([{gear:4,q:-1,action:'left'},{}]);out=E.resolveTick(r,{actionsOnly:true}).race;assert.equal(out.cars[0].facing,5);assert.equal(out.cars[0].heat,2);passed.push('Below maximum, exerted Swerve costs two heat');
await fs.writeFile('simulation-results/steering-pool/checks.json',JSON.stringify(passed,null,2));console.log(`${passed.length} maximum-speed action checks passed.`);
