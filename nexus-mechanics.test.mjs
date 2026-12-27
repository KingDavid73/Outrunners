import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks} from './prototype-data.js';
import {nexusParts,nexusRigs} from './printed-parts.mjs';
import {nexusField,inspectBuild} from './garage-stats.js';
import {foldExitAt} from './nexus.mjs';

const track=tracks.nexus;
const transit=r=>r.audit.filter(e=>e.type==='portal');
const pos=c=>[c.q,c.r,c.facing];
function race({name='Flare',count=1,gear=3,course='nexus',signature}={}){
 const b=name.includes(' ')?{name:'Custom',ids:name.split(' ')}:{name,...library.presets[name]};
 if(signature)b.signature=signature;
 const r=E.createRace(count,1,course,'garage','burst',false,Array(count).fill(b));
 for(const [i,c] of r.cars.entries()){
  Object.assign(c,{q:-2+i,r:-4,facing:0,gear});
  c.plan=Array(E.stackLength(c)).fill('F');
 }
 return E.submitPlans(r);
}
test('All 54 approaches to the three portals agree in route search, preview, and real movement',()=>{
 assert.equal(track.portals.length,3);
 assert.deepEqual(track.portals.map(p=>p.exit),track.outlets);
 assert.equal(new Set([...track.portals,...track.outlets].map(E.key)).size,6);
 const r=race(),c=r.cars[0];
 for(const [i,p] of track.portals.entries()){
  assert.ok(E.road(p.q,p.r,'nexus')&&E.road(p.exit.q,p.exit.r,'nexus'));
  for(const [heading,[dq,dr]] of E.DIRECTIONS.entries())for(const cmd of E.COMMANDS){
   Object.assign(c,{q:p.q-dq,r:p.r-dr,facing:E.wrap(heading+(cmd==='R'?-1:cmd==='L'?1:0)),heat:3});
   c.plan[0]=cmd;
   assert.ok(E.road(c.q,c.r,'nexus'));
   const projected={...p.exit,facing:heading},raw=E.destination(c,cmd);
   assert.deepEqual(foldExitAt(c,raw,track.portals),projected);
   assert.deepEqual(E.driveDestination(c,cmd),projected);
   assert.deepEqual(E.intent(c,0),projected);
   const {frames,race:n}=E.resolveTick(r);
   assert.deepEqual(frames.map(f=>pos(f.cars[0])),[pos(projected)]);
   assert.deepEqual(transit(n).map(e=>[e.portal,e.extraIndex,e.facing,e.cooled]),[[i+1,0,heading,1]]);
   assert.ok(!track.portals.some(h=>E.same(h,n.cars[0])));
  }
 }
});

test('Ordinary OUT entries, braking, a disabled control, and other courses never transit',()=>{
 for(const mode of ['out','brake','control','elsewhere']){
  const r=race({course:mode==='elsewhere'?'ring':'nexus'}),c=r.cars[0];
  c.heat=3;
  if(mode==='out')c.q=4;
  if(mode==='brake')c.action='brake';
  if(mode==='control')c.portalsOff=true;
  if(mode==='elsewhere')assert.equal(E.foldExit(c,{q:-1,r:-4}),null);
  const n=E.resolveTick(r).race;
  assert.equal(transit(n).length,0);
  if(mode==='out')assert.deepEqual(pos(n.cars[0]),[5,-4,0]);
  if(mode==='control')assert.deepEqual(pos(n.cars[0]),[-1,-4,0]);
  if(mode==='brake')assert.deepEqual(pos(n.cars[0]),[-2,-4,0]);
 }
 const [first]=track.portals;
 const second={...first.exit,exit:{q:-1,r:-4}};
 assert.deepEqual(foldExitAt({q:-2,r:-4,facing:0},first,[first,second]),{q:5,r:-4,facing:0});
});

test('Swerve chooses the entrance before movement and gear 5 still crosses straight',()=>{
 for(const [gear,command,action,end] of [
  [3,'F','left',[-1,-5,5]],[3,'F','right',[-2,-3,1]],[5,'F','right',[5,-4,0]],[1,'F','pass',[5,-4,0]]
 ]){
  const r=race({gear}),c=r.cars[0];
  c.plan[0]=command;c.action=action;
  assert.deepEqual(pos(E.intent(c,0,true)),end);
  assert.deepEqual(pos(E.resolveTick(r).race.cars[0]),end);
 }
 const r=race(),c=r.cars[0];
 Object.assign(c,{facing:1,action:'left'});
 const n=E.resolveTick(r).race;
 assert.deepEqual(pos(n.cars[0]),[5,-4,0]);
 assert.equal(n.cars[0].heat,1);
});

test('Boost and Burst can enter on any substep. Remaining travel continues from the exit, earning only actual gates',()=>{
 for(const [start,action,path,index] of [
  [-2,'boost',[5,6],0],[-3,'boost',[-2,5],1],[-4,'burst',[-3,-2,5],2],[-2,'burst',[5,6,7],0]
 ]){
  const r=race();
  Object.assign(r.cars[0],{q:start,action});
  const {frames,race:n}=E.resolveTick(r);
  assert.deepEqual(frames.map(f=>f.cars[0].q),path);
  assert.deepEqual(transit(n).map(e=>e.extraIndex),[index]);
  assert.equal(n.cars[0].routeState,Number(path.at(-1)===7));
  assert.equal(n.cars[0].heat,path.at(-1)===7?1:2);
 }
});

test('Only the exit resolves contact. Survivors gain Sync after a Rub or stop and wrecks do not',()=>{
 for(const [q,facing,hull,kind,endFacing] of [[6,3,3,'headOn',0],[6,3,2,'headOn',0],[5,1,3,'rub',1]]){
  const r=race({count:2}),[a,b]=r.cars;
  Object.assign(a,{heat:4,hull});
  Object.assign(b,{q,facing,stalled:q===5});
  assert.ok(E.predictedConflicts(r).length);
  const n=E.resolveTick(r).race,[event]=transit(n);
  assert.ok(n.audit.indexOf(event)>n.audit.findIndex(e=>e.type===kind));
  assert.ok(n.audit.some(e=>e.type===kind));
  assert.deepEqual([event.facing,event.endFacing,event.wreckedOnArrival,event.cooled],[0,endFacing,hull===2,hull===2?0:1]);
  assert.deepEqual(n.cars.map(c=>c.q),[5,5]);
 }
 const r=race({count:2}),[a,b]=r.cars;
 Object.assign(b,{q:4,stalled:true});
 const n=E.resolveTick(r).race;
 assert.deepEqual(n.cars.map(c=>c.q),[5,4]);
 assert.equal(n.cars[0].hull,a.maxHull);
});

test('Two cars in one entrance plus a normal arrival make one pileup on OUT, while an ordinary swap stays blocked',()=>{
 const r=race({count:3}),[a,b,c]=r.cars;
 Object.assign(b,{q:-1,r:-5,facing:1});
 Object.assign(c,{q:4,r:-4,facing:0});
 const n=E.resolveTick(r).race;
 assert.equal(n.audit.filter(e=>e.type==='pileup').length,1);
 assert.equal(transit(n).length,2);
 assert.ok(n.cars.every(car=>car.stalled&&car.q===5&&car.r===-4&&car.hull===car.maxHull-2));
 const pair=race({count:2});
 Object.assign(pair.cars[0],{q:4});
 Object.assign(pair.cars[1],{q:5,facing:3});
 const swap=E.resolveTick(pair).race;
 assert.ok(swap.cars.every(car=>car.stalled));
 assert.deepEqual(swap.cars.map(car=>car.q),[4,5]);
 assert.equal(transit(swap).length,0);
});

test('Side Draft checks occupancy at the exit, keeps facing and matches the projected destination',()=>{
 const r=race({count:3}),[a,b,c]=r.cars;
 Object.assign(a,{q:-2,r:-5,action:'draft',draftSide:'R',heat:3});
 Object.assign(b,{q:-1,r:-5});
 Object.assign(c,{q:5,r:-4,stalled:true});
 assert.equal(E.draftSelection(a,r),null);
 c.q=7;
 assert.equal(E.draftSelection(a,r).gap,1);
 assert.deepEqual(pos(E.draftDestination(a,r)),[5,-4,0]);
 const n=E.resolveTick(r).race;
 assert.deepEqual(pos(n.cars[0]),[5,-4,0]);
 assert.deepEqual(transit(n).map(e=>[e.extraIndex,e.facing,e.cooled]),[[1,0,1]]);
});

test('Forward Drafts travel through portals. Weapon range and Draft distance never follow a portal',()=>{
 const r=race({count:2}),[a,b]=r.cars;
 Object.assign(a,{q:-3,action:'draft'});
 Object.assign(b,{q:0});
 assert.equal(E.draftSelection(a,r).gap,3);
 assert.deepEqual(pos(E.draftDestination(a,r)),[6,-4,0]);
 const n=E.resolveTick(r).race;
 assert.deepEqual(pos(n.cars[0]),[6,-4,0]);
 assert.equal(transit(n)[0].extraIndex,1);
 Object.assign(a,{q:-2});
 Object.assign(b,{q:5});
 assert.equal(E.draftSelection(a,r),null);
 assert.deepEqual(E.targets(a,r,'fire'),[]);
});

test('A forward Draft stops short when its leader already took the portal. A side Draft projects its base through the portal',()=>{
 const r=race({count:2}),[a,b]=r.cars;
 Object.assign(a,{q:-4,action:'draft'});
 Object.assign(b,{q:-2});
 const n=E.resolveTick(r).race;
 assert.deepEqual(n.cars.map(c=>c.q),[-2,5]);
 assert.deepEqual(transit(n).map(e=>e.car),[2]);
 // A car turning into the entrance may still have a leader on its old ray.
 Object.assign(a,{q:-2,facing:1,draftSide:'R'});
 a.plan[0]='L';
 Object.assign(b,{q:-2,r:-3,facing:1,action:'brake'});
 assert.equal(E.draftSelection(a,r).gap,1);
 assert.deepEqual(pos(E.draftDestination(a,r)),[5,-3,0]);
 assert.deepEqual(pos(E.resolveTick(r).race.cars[0]),[5,-3,0]);
});

test('Sync never stacks or erases overflow, and never cools below zero',()=>{
 for(const [name,heat,action,cooled] of [
  ['D44 F36 E00 T00 A00 U15',2,'pass',1],['Orrery',3,'pass',0],['Cicada',0,'pass',0],['Flare',6,'boost',1]
 ]){
  const r=race({name});
  Object.assign(r.cars[0],{heat,action});
  const n=E.resolveTick(r).race,v=n.cars[0];
  assert.equal(transit(n)[0].cooled,cooled);
  assert.equal(v.heat,heat-cooled);
  assert.equal(v.forcedDownshift,action==='boost');
 }
});

test('All four ten-point rigs fit the garage. Frame heat plus bonuses and Crash Cage apply before the cap',()=>{
 const all=new Set();
 assert.deepEqual(nexusField,Object.keys(nexusRigs));
 for(const [name,stats] of Object.entries({
  Flare:[7,6,2,2,3,2,8,true],Cicada:[7,6,2,3,3,1,7,true],Ripple:[6,7,2,2,3,0,7,true],Orrery:[6,6,3,2,2,2,7,false]
 })){
  const b={name,...library.presets[name]},s=inspectBuild(b);
  assert.equal(s.points,10);
  assert.deepEqual(s.warnings,[]);
  assert.deepEqual([s.hull,s.heat,s.turns[1],s.turns[2],s.boost,s.swerve,s.moves[4],s.sync],stats,name);
  for(const id of b.ids)all.add(id);
 }
 assert.equal(all.size,24);
 assert.equal(nexusParts.length,12);
 for(const [id] of nexusParts)assert.ok(all.has(id),id);
 const mixed=race({name:'D01 F36 E00 T06 A10 U00',course:'ring'}).cars[0];
 assert.deepEqual([mixed.heatCap,mixed.maxHull],[7,7]);
});
