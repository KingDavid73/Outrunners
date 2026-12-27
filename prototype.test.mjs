import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
function scene(){const r=E.createRace(1,1,'ring');Object.assign(r.cars[0],{q:0,r:-6,facing:0,gear:3,plan:['F','F','F','F','F']});return E.submitPlans(r);}
test('Every track has legal unique eight-car starts and starter equipment',()=>{
 for(const id of Object.keys(E.CIRCUITS)){const r=E.createRace(8,1,id,'starter');assert.equal(new Set(r.cars.map(E.key)).size,8);assert.ok(r.cars.every(c=>E.road(c.q,c.r,id)&&c.gear===1));assert.equal(r.cars[0].ammo,2);assert.equal(r.cars[2].maxHull,7);assert.equal(r.cars[3].heatCap,7);}
});
test('Committed stack enforces speed and turn cap',()=>{let r=E.createRace(1);r.cars[0].plan=['L','R','F'];assert.equal(E.planReady(r),false);r.cars[0].plan=['F','R','F'];assert.ok(E.planReady(r));r.cars[0].gear=5;r.cars[0].plan=Array(7).fill('F');assert.ok(E.planReady(r));r.cars[0].plan[0]='L';assert.equal(E.planReady(r),false);});
test('Brake consumes one revealed card, next move resumes; no mid-stack shift',()=>{let r=scene();r.cars[0].action='brake';r=E.resolveTick(r).race;assert.equal(r.cars[0].q,0);assert.equal(r.tick,1);assert.throws(()=>E.nextRound(r));r=E.resolveTick(r).race;assert.equal(r.cars[0].q,1);assert.equal(r.cars[0].gear,3);});
test('Swerve replaces direction and moves once; Boost remains once per cycle',()=>{let r=scene();r.cars[0].action='right';r=E.resolveTick(r).race;assert.deepEqual([r.cars[0].q,r.cars[0].r,r.cars[0].facing],[0,-5,1]);r=scene();r.cars[0].action='boost';r=E.resolveTick(r).race;assert.equal(r.cars[0].q,2);assert.equal(E.responseAllowed(r.cars[0],r,'boost'),false);});
test('Single-route finish removes car and ends race',()=>{let r=E.createRace(1,1,'rally');Object.assign(r.cars[0],{q:10,r:-1,facing:0,routeState:4,started:true,lap:0,plan:['F','F','F']});r=E.submitPlans(r);r=E.resolveTick(r).race;assert.equal(r.phase,'finished');assert.equal(r.cars.length,0);assert.equal(r.finishedCars.length,1);assert.deepEqual(r.winners,[1]);});
test('Pit commitment makes the next cycle stationary and repairs at its end',()=>{let r=E.createRace(1,3,'road','starter','burst',true);Object.assign(r.cars[0],{q:0,r:-10,plan:['F','F','F'],hull:3});r=E.submitPlans(r);r.cars[0].action='pit';while(r.phase==='actions')r=E.resolveTick(r).race;r=E.nextRound(r);assert.ok(r.cars[0].serviceThisCycle);assert.equal(E.stackLength(r.cars[0]),0);assert.equal(E.responseAllowed(r.cars[0],r,'boost'),false);r=E.submitPlans(r);assert.equal(r.phase,'cleanup');r=E.nextRound(r);assert.equal(r.cars[0].hull,6);});
import {library,actionCost} from './prototype-data.js';
const rig=(name,signature)=>({name,...library.presets[name],...(signature?{signature}:{})});
function duel(name,signature){
 const r=E.createRace(2,1,'ring','garage','burst',false,[rig(name,signature),rig('Handling')]);
 r.phase='actions';
 r.cars.forEach((c,i)=>Object.assign(c,{q:i*2,r:-7,gear:3,facing:0,plan:Array(5).fill('F'),action:'pass'}));
 return r;
}
test('All garage presets have legal starts on all circuits',()=>{
 for(const track of Object.keys(E.CIRCUITS))for(const name of Object.keys(library.presets)){
  const r=E.createRace(1,1,track,'garage','burst',false,[rig(name)]);
  const c=r.cars[0];assert.equal(c.buildIds.length,6);assert.equal(E.stackLength(c),3);
  assert.equal(c.buildIds.reduce((n,id)=>n+library.parts[id].points,0),10);
 }
});
test('Manual Seeker and Heavy Round resolve with a selectable Focus reaction',()=>{
 const r=duel('Hunter'),c=r.cars[0];
 Object.assign(c,{action:'fire',pulseTarget:2,activate:true,focus:1});
 assert.equal(E.targets(c,r,'fire')[0].id,2);
 const shot=E.resolveTick(r,(_,options)=>options.includes('magazine')?'magazine':'').race;
 assert.equal(shot.cars[0].ammo,2);assert.equal(shot.cars[0].focus,0);assert.ok(shot.cars[0].spentCard);
 assert.equal(shot.cars[1].hull,3);assert.equal(E.resolveTick(r).race.cars[0].focus,2);
});
test('Manual Unstoppable prevents contact without overriding severe stops',()=>{
 const r=duel('Tank');r.cars[0].focus=2;r.cars[1].facing=3;
 const c=E.resolveTick(r,()=> 'unstoppable').race.cars[0];
 assert.equal(c.focus,0);assert.equal(c.hull,9);assert.ok(c.stalled);
});
test('Redline, Overdrive and Perfect Line are player choices',()=>{
 let r=duel('Speed','Redline');r.cars[1].q=5;
 Object.assign(r.cars[0],{activate:true,heat:5,action:'boost'});
 assert.equal(actionCost(r.cars[0],'boost'),3);
 let c=E.resolveTick(r).race.cars[0];assert.equal(c.hull,7);assert.equal(c.heat,6);
 r=duel('Hunter','Overdrive');Object.assign(r.cars[0],{activate:true,boostUsed:true,draftUsed:true,action:'boost'});
 assert.ok(E.responseAllowed(r.cars[0],r,'boost'));assert.equal(E.resolveTick(r).race.cars[0].draftUsed,false);
 r=duel('Handling','Perfect Line');c=r.cars[0];c.plan=['F','F','L'];r.tick=1;
 assert.throws(()=>E.changeLine(c,r,['L','L']));E.changeLine(c,r,['L','F']);assert.equal(c.plan.join(''),'FLF');assert.ok(c.spentCard);
});
test('Once-per-cycle Swerve, heat cap and diesel movement',()=>{
 const r=duel('Express');r.cars[0].gear=4;assert.equal(E.stackLength(r.cars[0]),7);
 r.cars[0].action='right';const n=E.resolveTick(r).race;
 assert.equal(E.responseAllowed(n.cars[0],n,'left'),false);
 n.phase='cleanup';n.cars[0].heat=6;assert.equal(E.nextRound(n,{1:-2}).cars[0].gear,4);
});

import * as B from './bots.js';
test('Bots commit first and cannot read hidden moves, targets or responses',()=>{
 const r=B.assignDrivers(E.createRace(4,1,'ring','starter'),B.defaults,123);
 assert.deepEqual(r.cars.map(c=>c.plan.length),[0,3,3,3]);
 r.cars[0].plan=['F','L','F'];
 const a=E.submitPlans(r),b=E.clone(a);
 Object.assign(b.cars[0],{plan:['F','F','R'],action:'brake',pulseTarget:2,activate:true,guard:true,spend:1,draftSide:'R'});
 assert.deepEqual(B.publicView(a),B.publicView(b));
 assert.ok(B.publicView(a).cars.every(c=>c.plan.length===1));
 B.respondBots(a);B.respondBots(b);
 assert.deepEqual(a.cars.slice(1),b.cars.slice(1));
 assert.equal(b.cars[0].action,'brake');
});
test('All human control preserves manual stacks and responses',()=>{
 let r=B.assignDrivers(E.createRace(),[]);
 assert.ok(r.cars.every(c=>!c.plan.length));
 for(const c of r.cars)c.plan=['F','F','R'];
 r=E.submitPlans(r);
 r.cars[1].action='boost';
 const original=E.clone(r);
 B.respondBots(r);
 assert.deepEqual(r,original);
});
test('All four profiles race all courses with the original and expanded presets',()=>{
 const builds=Object.entries(library.presets).map(([name,b])=>({...b,name,tuning:'burst'}));
 for(const [i,id] of Object.keys(E.CIRCUITS).entries()){
  const offset=i%3*8;
  const field=builds.slice(offset,offset+8);
  let r=B.assignDrivers(E.createRace(8,id==='sprint'?2:1,id,'garage','burst',true,field),[...B.profiles,...B.profiles],42);
  while(r.phase!=='finished'&&r.round<=45){
   r=E.submitPlans(r);
   while(r.phase==='actions'){
    for(const c of r.cars)if(E.canReorder(c,r))B.reorderBot(c,r);
    B.respondBots(r);
    const previous=r;
    assert.doesNotMatch(T.revealed(r),/undefined|NaN/);
    r=E.resolveTick(r,B.botReaction).race;
    assert.doesNotMatch(T.review(previous,r),/undefined|NaN/);
   }
   if(r.phase==='cleanup')r=B.shiftBots(r);
  }
  assert.equal(r.finishedCars.length,8,id);
 }
});
import * as T from './tabletop.js';
import {faces,boards} from './table-assets.js';
import {existsSync} from 'node:fs';
test('Tabletop print assets cover every card and board and align with road hexes',()=>{
 assert.equal(Object.keys(faces).length,104+12*Object.keys(boards).filter(k=>!['sprint','ring','road','city','rally','figure8','aerie','brine'].includes(k)).length);
 for(const name of [...Object.keys(faces),...Object.keys(boards)])assert.ok(existsSync('art/table/'+name+'.png'),name);
 for(const id of Object.keys(E.CIRCUITS)){
  const g=T.boardGeometry(id);
  for(let q=-14;q<=14;q++)for(let r=-10;r<=10;r++)if(E.road(q,r,id)){
   const p=E.position({q,r}),x=g.x+p.x*g.size,y=g.y+p.y*g.size;
   assert.ok(x>=.86*g.size&&y>=g.size&&x<=880-.86*g.size&&y<=g.height-g.size,id);
  }
 }
});
test('Face-down AI choices stay hidden, printed responses reveal together and exhausted Boost blocks Burst',()=>{
 let r=E.createRace(2,1,'sprint','starter');
 const c=r.cars[0];c.profile='Planner';c.plan=['F','R','F'];r.cars[1].plan=['F','F','F'];
 assert.doesNotMatch(T.stack(c,r),/hand/);
 assert.doesNotMatch(T.dash(c,r),/Burst/);
 r=E.submitPlans(r);r.cars[0].action='boost';
 assert.match(T.stack(r.cars[0],r),/hand0/);
 assert.doesNotMatch(T.stack(r.cars[0],r),/hand2/);
 assert.match(T.revealed(r),/Boost/);
 const n=E.resolveTick(r).race;
 assert.match(T.dash(n.cars[0],n),/Boost spent/);
 assert.match(T.dash({...n.cars[0],profile:''},n),/Burst blocked/);
 assert.match(T.review(r,n),/Forward.*Boost/);
});
test('Tabletop route markers distinguish start, gate four, unordered visits and finish',()=>{
 let r=E.createRace(1,1,'figure8'),c=r.cars[0];
 assert.equal(T.progress({...c,routeState:3},r),'Gate 4');
 assert.equal(T.progress({...c,routeState:4},r),'Finish');
 r=E.createRace(1,1,'city');
 assert.match(T.progress({...r.cars[0],routeState:5},r),/✓1 2 ✓3/);
 assert.match(T.progress({...r.cars[0],routeState:7},r),/→ F/);
 r=E.createRace(4,1,'ring');assert.deepEqual(r.cars.map(c=>T.progress(c,r)),['Gate 1','Gate 1','Gate 1','Start']);
});
test('Shift preview and live prices reflect build and gear without mutating the race',()=>{
 const r=E.createRace(4,1,'road','starter');r.phase='cleanup';
 const before=E.clone(r),c=r.cars[0];
 assert.equal(T.cost(c,'boost'),0);
 assert.equal(T.cost({...c,gear:2},'boost'),2);
 assert.match(T.shiftInfo(c,r,1),/gear 2 · heat 0 · hull 7 · 4 moves/);
 assert.deepEqual(r,before);
});
