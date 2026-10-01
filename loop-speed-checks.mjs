import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {build} from './locked-draft-engine.mjs';
const options={lowGearSafe:true,draft:true,freeShift:true,fullRace:true,redesignedDraft:true,blockSharingShift:true,rollingWindows:true};
const normal=await build(options),reset=await build({...options,gearOneReset:true,downCooling:2}),corners=await build({...options,gearOneReset:true,downCooling:2,cornerSlowdown:'next',cornerHeat:false}),immediate=await build({...options,gearOneReset:true,downCooling:2,cornerSlowdown:'immediate',cornerHeat:false});
function scene(cars){const r=normal.createRace(cars.length,1,'ring');r.phase='actions';r.audit=[];r.cars=r.cars.map((c,i)=>({...c,q:i?5:0,r:-6,facing:0,gear:3,plan:['F'],...cars[i]}));return r;}
const passed=[];
let r=scene([{action:'boost'},{}]),out=normal.resolveTick(r,{movementOnly:true}).race;assert.equal(out.cars[0].q,1);assert.equal(out.cars[0].heat,0);assert.ok(!out.cars[0].boostUsed);passed.push('Movement block has no action effects');
r=scene([{action:'pass'},{}]);out=normal.resolveTick(r,{actionsOnly:true}).race;assert.equal(out.cars[0].q,0);passed.push('Action-only pass does not move');
r=scene([{action:'boost'},{}]);out=normal.resolveTick(r,{actionsOnly:true}).race;assert.equal(out.cars[0].q,1);assert.equal(out.cars[0].heat,2);passed.push('Post-movement Boost adds exactly one hex');
r=scene([{q:-3,action:'draft'},{q:0}]);r.actionWindowOnly=true;out=normal.resolveTick(r,{actionsOnly:true}).race;assert.equal(out.cars[0].q,-1);passed.push('Post-movement long Draft adds exactly two hexes');
r=scene([{q:-1,action:'draft',draftSide:'L'},{q:0}]);r.actionWindowOnly=true;out=normal.resolveTick(r,{actionsOnly:true}).race;assert.deepEqual([out.cars[0].q,out.cars[0].r,out.cars[0].facing],[0,-7,0]);passed.push('Draft pull-out preserves heading without phantom normal move');
r=scene([{action:'right'},{}]);out=normal.resolveTick(r,{actionsOnly:true}).race;assert.equal(out.cars[0].q,0);assert.equal(out.cars[0].facing,1);assert.equal(out.cars[0].heat,2);passed.push('Post-movement Swerve rotates without moving');
r=scene([{action:'brake'},{}]);out=normal.resolveTick(r,{actionsOnly:true}).race;assert.ok(out.cars[0].brakeNext);passed.push('Post-movement Brake marks next movement cancellation');
r=scene([{gear:3,heat:5},{gear:2,heat:6}]);r.phase='cleanup';out=reset.nextRound(r,{1:-1,2:-1});assert.equal(out.cars[0].heat,3);assert.equal(out.cars[1].gear,1);assert.equal(out.cars[1].heat,0);passed.push('Two-point downshift cooling and gear-1 reset');
r=scene([{gear:1,action:'boost'},{}]);out=reset.resolveTick(r,{actionsOnly:true}).race;assert.equal(out.cars[0].heat,0);passed.push('Gear 1 retains no action heat');
for(const [engine,name] of [[corners,'next commitment'],[immediate,'current stack']]){
 r=scene([{gear:4,plan:['R','R','F','F']},{gear:4,plan:['F','F','F','F']}]);out=engine.resolveTick(r,{movementOnly:true}).race;assert.equal(out.cars[0].gear,4);out.phase='actions';out=engine.resolveTick(out,{movementOnly:true}).race;assert.equal(out.cars[0].gear,3);assert.equal(out.cars[0].heat,0);out.phase='actions';out=engine.resolveTick(out,{movementOnly:true}).race;assert.equal(engine.canMove(out.cars[0],out.tick),name==='next commitment');passed.push(`Second directional turn drops gear; slowdown affects ${name}`);
}
r=scene([{gear:1,plan:['F']},{gear:3,plan:['F','F','F']}]);while(normal.hasMoves(r)){r.phase='actions';r=normal.resolveTick(r,{movementOnly:true}).race;}assert.equal(r.cars[0].q,1);assert.equal(r.cars[1].q,8);passed.push('One movement block covers one hex at gear 1 and three at gear 3');
await fs.mkdir('simulation-results/loop-speed',{recursive:true});await fs.writeFile('simulation-results/loop-speed/checks.json',JSON.stringify(passed,null,2));console.log(`${passed.length} loop and thermal checks passed.`);
