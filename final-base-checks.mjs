import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {build} from './locked-draft-engine.mjs';
const E=await build({lowGearSafe:true,draft:true,freeShift:true,fullRace:true,redesignedDraft:true,blockSharingShift:true,rollingWindows:true,maxStraight:true,gearOneReset:true,downCooling:2,cornerHeat:false,doubleDownshift:true});
function scene(gear,heat){const r=E.createRace(2,1,'ring');r.audit=[];r.phase='cleanup';r.cars[0].q=0;r.cars[0].r=-6;r.cars[0].gear=gear;r.cars[0].heat=heat;return r;}
const checks=[];
let r=scene(5,3),out=E.nextRound(r,{1:-2});assert.equal(out.cars[0].gear,3);assert.equal(out.cars[0].heat,3);assert.equal(out.cars[0].hull,6);checks.push('Exerted second downshift: two heat upfront, two cooling once');
r=scene(3,4);out=E.nextRound(r,{1:-2});assert.equal(out.cars[0].gear,1);assert.equal(out.cars[0].heat,0);checks.push('Double downshift into gear 1 resets heat');
r=scene(5,5);out=E.nextRound(r,{1:-2});assert.equal(out.cars[0].gear,4);assert.equal(out.cars[0].hull,5);assert.equal(out.cars[0].heat,6);checks.push('Exertion can overheat before cooling; forced shift overrides choice');
r=scene(2,0);assert.throws(()=>E.nextRound(r,{1:-2}),/requires gear 3/);checks.push('Cannot double downshift below gear 3');
r=scene(5,0);r.phase='actions';r.tick=0;r.actionWindowOnly=true;r.cars.forEach(c=>{c.plan=['F'];c.action='pass';});r.cars[0].action='right';out=E.resolveTick(r,{actionsOnly:true}).race;assert.equal(out.cars[0].facing,r.cars[0].facing);checks.push('Cannot Swerve at maximum before a later cleanup downshift');
r=E.createRace(2,1,'ring');r.audit=[];r.phase='actions';r.actionWindowOnly=true;r.cars.forEach(c=>{c.plan=['F'];c.r=-6;c.facing=0;c.gear=3;});Object.assign(r.cars[0],{q:0,action:'boost',hull:1,heat:6});Object.assign(r.cars[1],{q:-2,action:'draft'});out=E.resolveTick(r,{actionsOnly:true}).race;assert.ok(out.cars[0].wrecked);assert.ok(out.cars[1].draftUsed);assert.equal(out.cars[1].q,-1);checks.push('Draft locks selection before another action wrecks its target');
r=E.createRace(2,1,'ring');r.audit=[];r.phase='actions';r.cars.forEach(c=>{c.plan=['F'];c.action='pass';});Object.assign(r.cars[0],{gear:4,heat:6,hull:1,action:'right'});out=E.resolveTick(r,{actionsOnly:true}).race;assert.ok(out.cars[0].wrecked);assert.equal(out.cars[0].facing,r.cars[0].facing);checks.push('Action heat precedes Swerve effect when exertion wrecks the car');
await fs.writeFile('simulation-results/final-base/checks.json',JSON.stringify(checks,null,2));console.log(`${checks.length} final-base checks passed.`);
