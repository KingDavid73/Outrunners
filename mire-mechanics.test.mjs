import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks} from './prototype-data.js';
import {mireParts,mireRigs} from './printed-parts.mjs';
import {mireField,inspectBuild} from './garage-stats.js';

const bogs=r=>r.audit.filter(e=>e.type==='bog'&&e.car===1);
function race(name='Moonshine',count=1,{course='mire',gear=3,signature}={}){
 const b=name.includes(' ')?{name:'Custom',ids:name.split(' ')}:{name,...library.presets[name]};
 if(signature)b.signature=signature;
 const r=E.createRace(count,1,course,'garage','burst',false,Array(count).fill(b));
 for(const [i,c] of r.cars.entries()){
  Object.assign(c,{q:-1+i,r:-4,facing:0,gear});
  c.plan=Array(E.stackLength(c)).fill('F');
 }
 return E.submitPlans(r);
}

test('Every Bog tile cancels Boost on entry. The cost remains paid and the movement stack continues',()=>{
 const {bog,finish,checkpoints}=tracks.mire;
 assert.ok(bog.length);
 for(const tile of bog){
  assert.ok(E.road(tile.q,tile.r,'mire'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(p.q-tile.q,p.r-tile.r)>1));
  const r=race(),a=r.cars[0];
  const facing=E.DIRECTIONS.findIndex(([dq,dr])=>E.road(tile.q-dq,tile.r-dr,'mire'));
  const [dq,dr]=E.DIRECTIONS[facing];
  Object.assign(a,{q:tile.q-dq,r:tile.r-dr,facing,action:'boost'});
  assert.ok(E.onBog(a,tile));
  const n=E.resolveTick(r).race,c=n.cars[0];
  assert.deepEqual(bogs(n).map(e=>[e.q,e.r,e.remaining,e.blocked]),[[tile.q,tile.r,1,true]]);
  assert.ok(E.same(c,tile)&&c.boostUsed&&!c.stalled);
  assert.deepEqual([n.phase,n.tick,c.heat,c.plan],['actions',1,3,a.plan]);
 }
});

test('Paddle works through driver, tires or both. The control disables Bog for everyone',()=>{
 for(const name of ['Grits','Mudbug','D68 F58 E00 T18 A00 U00','Moonshine']){
  const paddle=name!=='Moonshine';
  for(const off of [false,true]){
   const r=race(name);
   r.mireOff=off;
   r.cars[0].action='boost';
   const n=E.resolveTick(r).race;
   assert.deepEqual(bogs(n).map(e=>[e.paddle,e.off,e.blocked]),[[paddle,off,!paddle&&!off]]);
   assert.equal(n.cars[0].q,Number(paddle||off));
  }
 }
});

test('Bog during either bonus ends only remaining movement. Burst, Afterburner and Kit still spend their resources',()=>{
 for(const kind of ['burst','Afterburner','Kit']){
  for(const [q,index] of [[-1,0],[-2,1],[-3,2]]){
   const r=race(kind==='Kit'?'D11 F59 E00 T00 A00 U00':'Moonshine',1,{signature:kind==='Afterburner'?kind:''}),a=r.cars[0];
   Object.assign(a,{q,action:kind==='burst'?'burst':'boost',activate:kind==='Afterburner',focus:kind==='Kit'?2:0,spend:kind==='Kit'?2:0});
   const n=E.resolveTick(r).race,c=n.cars[0];
   assert.deepEqual(bogs(n).map(e=>[e.extraIndex,e.remaining,e.blocked]),[[index,2-index,index<2]]);
   assert.deepEqual([c.q,c.heat,c.focus,c.boostUsed],[0,kind==='Kit'?0:3,0,true]);
   if(kind==='burst')assert.ok(c.specialSpent);
   if(kind==='Afterburner')assert.ok(c.spentCard);
   const after=E.resolveTick(n).race;
   assert.equal(after.cars[0].q,1);
  }
 }
});

test('No retained penalty. A later Boost from Bog works, including when the stack has run out',()=>{
 for(const empty of [false,true]){
  const r=race('Moonshine',2),[a,b]=r.cars;
  b.q=-5;
  a.q=0;
  if(empty)a.plan=[];
  a.action='boost';
  const n=E.resolveTick(r).race;
  assert.equal(n.cars[0].q,empty?1:2);
  assert.deepEqual(bogs(n).map(e=>[e.extraIndex,e.blocked]),empty?[]:[[1,false]]);
 }
});

test('A stationary Bog occupant, Brake and a blocked swap receive no entry event',()=>{
 for(const mode of ['wait','brake','swap']){
  const r=race('Moonshine',2),[a,b]=r.cars;
  if(mode==='swap')b.facing=3;
  else{
   b.q=-5;
   a.q=0;
   if(mode==='wait')a.plan=[];
   else a.action='brake';
  }
  const n=E.resolveTick(r).race;
  assert.equal(bogs(n).length,0);
 }
});

test('A regular move through consecutive Bog hexes costs no distance, heat or hull, at any speed',()=>{
 for(const gear of [1,2,3,4,5]){
  let r=race('Moonshine',1,{gear});
  r.cars[0].q=1;
  for(let i=0;i<2;i++)r=E.resolveTick(r).race;
  assert.deepEqual(bogs(r).map(e=>[e.q,e.blocked]),[[2,false],[3,false]]);
  assert.deepEqual([r.cars[0].q,r.cars[0].heat,r.cars[0].hull],[3,0,8]);
 }
});

test('Full Send bypasses contact only. Paddle bypasses Bog only. Together they keep a bonus after a Rub in Bog',()=>{
 for(const paddle of [false,true])for(const activate of [false,true]){
  const r=race(paddle?'Grits':'Moonshine',2,{signature:'Full Send'}),[a,b]=r.cars;
  Object.assign(a,{activate,action:'boost'});
  b.plan=[];
  const n=E.resolveTick(r).race,c=n.cars[0];
  assert.ok(n.audit.some(e=>e.type==='rub'));
  assert.equal(c.hull,a.hull-1);
  assert.equal(c.q,Number(paddle&&activate));
  assert.deepEqual(bogs(n).map(e=>[e.remaining,e.blocked]),[[Number(activate),activate&&!paddle]]);
 }
});

test('Draft remains legal. A gap of two earns Free Up when the selected leader brakes, even if Bog cancels the extra hex',()=>{
 for(const brake of [false,true]){
  const r=race('Moonshine',2),[a,b]=r.cars;
  a.action='draft';
  Object.assign(b,{q:1,action:brake?'brake':'pass'});
  assert.ok(E.responseAllowed(a,r,'draft'));
  assert.equal(E.draftDestination(a,r).q,0);
  const n=E.resolveTick(r).race,c=n.cars[0];
  assert.deepEqual([c.q,c.draftUsed,!!c.draftShift],[0,true,brake]);
  assert.equal(bogs(n)[0].blocked,true);
 }
});

test('Bog can cancel a side Draft or the second bonus of a long Draft. The action is still spent',()=>{
 for(const [q,gap] of [[-1,1],[-2,3]]){
  const r=race('Moonshine',2),[a,b]=r.cars;
  Object.assign(a,{q,action:'draft',draftSide:'L'});
  b.q=q+gap;
  assert.equal(E.draftSelection(a,r).gap,gap);
  assert.equal(E.draftDestination(a,r).q,0);
  const n=E.resolveTick(r).race,c=n.cars[0];
  assert.deepEqual([c.q,c.r,c.draftUsed,!!c.draftShift],[0,-4,true,false]);
  assert.deepEqual(bogs(n).map(e=>[e.extraIndex,e.remaining,e.blocked]),[[gap===1?0:1,1,true]]);
 }
});

test('An overheat, forced shift and limited-use costs stand even after Bog cancels the paid movement',()=>{
 const r=race();
 Object.assign(r.cars[0],{heat:6,action:'burst'});
 const n=E.resolveTick(r).race,c=n.cars[0];
 assert.deepEqual([c.hull,c.heat,c.forcedDownshift,c.q,c.boostUsed,c.specialSpent],[7,6,true,0,true,true]);
 assert.equal(E.nextRound({...n,phase:'cleanup'},{1:1}).cars[0].gear,2);
});

test('Four ten-point rigs cover all twelve cards. Other courses keep normal bonuses, cooling and shifts',()=>{
 const all=new Set();
 assert.deepEqual(mireField,Object.keys(mireRigs));
 for(const [name,stats] of Object.entries({
  Grits:[7,6,2,1,6,7,3,2,true],Moonshine:[8,6,3,2,7,7,2,2,false],Mudbug:[5,7,2,2,6,8,2,3,true],Firefly:[6,6,2,1,6,7,2,2,false]
 })){
  const b={name,...library.presets[name]},s=inspectBuild(b);
  assert.equal(s.points,10);
  assert.deepEqual(s.warnings,[]);
  assert.deepEqual([s.hull,s.heat,s.boost,s.swerve,s.moves[3],s.moves[4],s.turns[1],s.turns[2],s.paddle],stats,name);
  for(const id of b.ids)all.add(id);
 }
 assert.equal(all.size,24);
 assert.equal(mireParts.length,12);
 for(const [id] of mireParts)assert.ok(all.has(id),id);
 const r=race('Mudbug',1,{course:'ring'});
 Object.assign(r.cars[0],{q:7,r:-1,facing:1,checkpoint:1,started:true,heat:3,action:'boost'});
 const n=E.resolveTick(r).race;
 assert.deepEqual([n.cars[0].r,n.cars[0].heat,bogs(n).length],[1,3,0]);
 assert.equal(E.nextRound({...n,phase:'cleanup'},{1:1}).cars[0].heat,3);
});
