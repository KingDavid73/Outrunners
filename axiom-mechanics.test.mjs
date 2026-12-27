import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks} from './prototype-data.js';
import {axiomParts,axiomRigs} from './printed-parts.mjs';
import {axiomField,inspectBuild} from './garage-stats.js';

const holds=r=>r.audit.filter(e=>e.type==='holdCool');
function cleanup(name='Index',count=1,course='axiom'){
 const b=name.includes(' ')?{name:'Custom',ids:name.split(' ')}:{name,...library.presets[name]};
 const r=E.createRace(count,1,course,'garage','burst',course==='road',Array(count).fill(b));
 for(const c of r.cars)Object.assign(c,{q:0,r:-4,facing:0,gear:3,heat:5});
 r.phase='cleanup';
 return r;
}

test('All Pads are road. Choosing Hold at cleanup cools 2, with or without a fresh entry',()=>{
 const {pads,finish,checkpoints}=tracks.axiom;
 assert.ok(pads.length);
 for(const tile of pads){
  assert.ok(E.road(tile.q,tile.r,'axiom'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(p.q-tile.q,p.r-tile.r)>1));
  const r=cleanup('Piston'),a=r.cars[0];
  Object.assign(a,tile);
  assert.ok(E.onPad(a));
  assert.equal(E.holdCooling(a,r),2);
  const n=E.nextRound(r);
  assert.deepEqual(holds(n).map(e=>[e.round,e.q,e.r,e.pad,e.requested,e.eligible,e.cooled]),[[1,tile.q,tile.r,true,0,true,2]]);
  assert.deepEqual([n.cars[0].gear,n.cars[0].heat,a.heat],[3,3,5]);
 }
});

test('Regulator works on or off a Pad. The driver and Governor together still add only 1',()=>{
 for(const name of ['Index','Halo','D72 F62 E00 T00 A00 U22','Bitshift']){
  const equipped=name!=='Bitshift';
  for(const pad of [false,true])for(const off of [false,true])for(const heat of [0,1,2,5]){
   const r=cleanup(name),a=r.cars[0];
   r.axiomOff=off;
   Object.assign(a,{r:pad?-4:-5,heat});
   const benefit=Number(equipped)+(pad&&!off?2:0);
   assert.equal(E.holdCooling(a,r),benefit);
   const n=E.nextRound(r,{1:0});
   assert.deepEqual([n.cars[0].heat,n.cars[0].gear],[Math.max(0,heat-benefit),3]);
   const entries=holds(n).map(e=>[e.pad,e.regulator,e.off,e.eligible,e.cooled]);
   assert.deepEqual(entries,pad||equipped?[[pad,equipped,off,true,Math.min(heat,benefit)]]:[]);
  }
 }
});

test('Passing a Pad grants nothing. After a bonus leaves one, only the final position counts at cleanup',()=>{
 for(const boost of [false,true]){
  const r=cleanup('Piston'),a=r.cars[0];
  Object.assign(r,{phase:'actions',tick:4});
  Object.assign(a,{q:-1,plan:Array(5).fill('F'),heat:2,action:boost?'boost':'pass'});
  const n=E.resolveTick(r).race;
  assert.equal(holds(n).length,0);
  assert.deepEqual([n.phase,n.cars[0].q,n.cars[0].heat],['cleanup',Number(boost),boost?5:2]);
  const u=E.nextRound(n,{1:0});
  assert.equal(u.cars[0].heat,boost?5:0);
 }
});

test('Sharing and a surviving stop permit Hold. A blocked Up is never converted to paid Hold cooling',()=>{
 const r=cleanup('Halo',2);
 r.cars[0].stalled=true;
 r.cars[1].draftShift=true;
 const n=E.nextRound(r,{1:0,2:1});
 assert.deepEqual(holds(n).map(e=>[e.car,e.eligible,e.cooled]),[[1,true,3],[2,false,0]]);
 assert.deepEqual(n.cars.map(c=>[c.gear,c.heat,c.draftShift]),[[3,2,false],[3,5,false]]);
 assert.ok(n.audit.some(e=>e.type==='sharedHexUpshiftBlocked'&&e.car===2));
});

test('No Hold credit on a wreck, forced shift, failed Double Down or attempted Up in fifth',()=>{
 for(const [diff,requested,gear,heat] of [
  [{wrecked:true,hull:0},0,1,0],[{forcedDownshift:true},0,2,5],[{gear:5},1,5,5],
  [{gear:2,heat:1},-2,2,1],[{},-2,3,5],[{gear:1,heat:0},-1,1,0]
 ]){
  const r=cleanup();
  Object.assign(r.cars[0],diff);
  const n=E.nextRound(r,{1:requested});
  assert.deepEqual(holds(n).map(e=>[e.requested,e.eligible,e.cooled]),[[requested,false,0]]);
  assert.deepEqual([n.cars[0].gear,n.cars[0].heat],[gear,heat]);
 }
});

test('Normal Up, Down and Double Down retain their heat and gear changes, including Flywheels',()=>{
 for(const [name,shift,gear,heat] of [
  ['Index',1,5,4],['Index',-1,3,1],['Index',-2,2,3],['Halo',1,5,3],['Halo',-1,3,0],['Halo',-2,2,2]
 ]){
  const r=cleanup(name);
  Object.assign(r.cars[0],{gear:4,heat:3});
  const n=E.nextRound(r,{1:shift});
  assert.deepEqual([n.cars[0].gear,n.cars[0].heat],[gear,heat]);
  assert.equal(holds(n)[0].cooled,0);
 }
});

test('Hold expires unused Free Up. Spending Free Up instead grants only its own cooling, keeping Focus and prize',()=>{
 for(const shift of [0,1]){
  const r=cleanup('D11 F62 E00 T05 A00 U22'),a=r.cars[0];
  Object.assign(a,{draftShift:true,focus:2,prize:true});
  const n=E.nextRound(r,{1:shift}),v=n.cars[0];
  assert.deepEqual([v.heat,v.gear,v.focus,v.prize,v.draftShift],[shift?3:2,3+shift,2,true,false]);
  assert.equal(n.audit.some(e=>e.type==='freeDraftShiftUsed'),!!shift);
 }
});

test('Regulator works on other worlds. It never interrupts a forced shift, even after Redline',()=>{
 for(const course of ['sprint','city','riviera','laguna','mire','veil']){
  const r=cleanup('Halo',1,course),a=r.cars[0];
  assert.ok(E.road(a.q,a.r,course),course);
  a.activeRule='Speed';
  assert.equal(E.nextRound(r).cars[0].heat,4,course);
  a.forcedDownshift=true;
  assert.equal(E.holdCooling(a,r),0);
  assert.equal(E.nextRound(r).cars[0].heat,5,course);
 }
});

test('A pit commitment permits the current shift. The actual service cycle gives no Hold reward',()=>{
 const r=cleanup('Halo',1,'road'),a=r.cars[0];
 Object.assign(a,{r:-10,pitIntent:true,hull:1});
 const entered=E.nextRound(r);
 assert.deepEqual([entered.cars[0].heat,entered.cars[0].serviceThisCycle],[4,true]);
 const service=E.submitPlans(entered);
 assert.equal(service.phase,'cleanup');
 assert.equal(E.holdCooling(service.cars[0],service),0);
 const n=E.nextRound(service);
 assert.deepEqual(holds(n).map(e=>[e.round,e.eligible,e.cooled]),[[1,true,1],[2,false,0]]);
 assert.deepEqual([n.cars[0].heat,n.cars[0].hull,n.cars[0].serviceThisCycle],[4,4,false]);
});

test('Four ten-point rigs use all twelve cards and Prime reloads only at a required checkpoint',()=>{
 const all=new Set();
 assert.deepEqual(axiomField,Object.keys(axiomRigs));
 for(const [name,stats] of Object.entries({
  Index:[7,5,2,1,6,7,3,3,true],Piston:[8,6,3,2,7,7,2,2,false],Halo:[5,7,2,1,6,7,2,2,true],Bitshift:[6,6,3,2,6,8,2,2,false]
 })){
  const b={name,...library.presets[name]},s=inspectBuild(b);
  assert.equal(s.points,10);
  assert.deepEqual(s.warnings,[]);
  assert.deepEqual([s.hull,s.heat,s.boost,s.swerve,s.moves[3],s.moves[4],s.turns[1],s.turns[2],s.regulator],stats,name);
  for(const id of b.ids)all.add(id);
 }
 assert.equal(all.size,24);
 assert.equal(axiomParts.length,12);
 for(const [id] of axiomParts)assert.ok(all.has(id),id);
 const r=cleanup('Bitshift',1,'ring');
 r.phase='actions';
 Object.assign(r.cars[0],{q:7,r:-1,facing:1,checkpoint:1,started:true,ammo:0,plan:Array(5).fill('F')});
 const n=E.resolveTick(r).race;
 assert.deepEqual([n.cars[0].ammo,n.cars[0].heat,n.cars[0].mods.scope],[1,4,1]);
});
