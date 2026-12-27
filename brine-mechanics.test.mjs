import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks,actionCost} from './prototype-data.js';
import {brineParts,brineRigs} from './printed-parts.mjs';

// Begin one move short of the first eastbound Rough hex. Cases use the
// actual race transition, including the simultaneous bonus movements.
const salt=tracks.brine.rough;
const first=salt.filter(h=>h.r<0).sort((a,b)=>a.q-b.q)[0];
const approach={q:first.q-1,r:first.r,facing:0};
const entries=r=>r.audit.filter(e=>e.type==='rough');
const pos=c=>[c.q,c.r];
function race({gear=3,count=1,name,ids,course='brine',start=approach,signature}={}){
 const b=ids?{name:'Custom',ids:ids.split(' ')}:name?{name,...library.presets[name]}:null;
 if(signature)b.signature=signature;
 const r=E.createRace(count,1,course,b?'garage':'basic','burst',false,Array(count).fill(b));
 for(const car of r.cars){
  Object.assign(car,start,{gear});
  car.plan=Array(E.stackLength(car)).fill('F');
 }
 return E.submitPlans(r);
}

test('Every Rough hex is reachable, outside a gate, and charges on entry according to gear',()=>{
 const {checkpoints,finish}=tracks.brine;
 assert.ok(salt.length);
 for(const hex of salt){
  assert.ok(E.road(hex.q,hex.r,'brine'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(p.q-hex.q,p.r-hex.r)>1));
  const facing=E.DIRECTIONS.findIndex(([dq,dr])=>E.road(hex.q-dq,hex.r-dr,'brine'));
  assert.ok(facing>=0);
  const [dq,dr]=E.DIRECTIONS[facing];
  const start={q:hex.q-dq,r:hex.r-dr,facing};
  for(const gear of [1,2,3,4,5]){
   const r=race({gear,start}),c=r.cars[0],cost=gear<=2?0:2;
   assert.equal(E.terrainCost(c,hex),cost);
   assert.equal(E.terrainCost({...c,course:'aerie'},hex),0);
   const n=E.resolveTick(r).race;
   assert.deepEqual(pos(n.cars[0]),pos(hex));
   assert.equal(n.cars[0].heat,cost);
   assert.deepEqual(entries(n).map(e=>[e.heat,e.extraIndex,e.step]),[[cost,0,1]]);
  }
 }
});

test('Grip from driver, frame or tires reduces Rough once, and both comparison switches work',()=>{
 for(const ids of ['D24 F04 E00 T00 A00 U00','D03 F15 E00 T00 A00 U00','D03 F04 E00 T07 A00 U00','D24 F15 E00 T07 A00 U00']){
  const r=race({ids}),c=r.cars[0];
  assert.ok(c.mods.grip);
  for(const [grip,off,cost] of [[true,false,1],[false,false,2],[true,true,0]]){
   c.mods.grip=grip;c.roughOff=off;
   assert.equal(E.terrainCost(c,first),cost);
   const n=E.resolveTick(r).race;
   assert.equal(n.cars[0].heat,cost);
   assert.equal(entries(n)[0].heat,cost);
  }
 }
});

test('Brake, waiting, walls and blocked swaps never charge for the current or intended hex',()=>{
 const start={...first,facing:0};
 for(const mode of ['brake','empty','wall','stalled','swap']){
  const r=race({count:2,start}),[c,o]=r.cars;
  Object.assign(o,{q:first.q+1,r:first.r,action:'brake'});
  if(mode==='brake')c.action='brake';
  if(mode==='empty')c.plan=[];
  if(mode==='wall'){
   c.facing=E.DIRECTIONS.findIndex(([dq,dr])=>!E.road(c.q+dq,c.r+dr,'brine'));
   assert.ok(c.facing>=0);
  }
  if(mode==='stalled')c.stalled=true;
  if(mode==='swap')Object.assign(o,{action:'pass',facing:3});
  assert.equal(E.terrainCost(c,c),0);
  const n=E.resolveTick(r).race;
  assert.deepEqual(pos(n.cars[0]),pos(first),mode);
  assert.deepEqual(entries(n),[],mode);
  if(mode==='swap')assert.ok(n.cars.every(car=>car.stalled));
 }
});

test('Swerve pays for the actual destination. Boost, Burst and Draft pay per bonus hex',()=>{
 const turn=race();
 turn.cars[0].action='left';
 assert.deepEqual(entries(E.resolveTick(turn).race),[]);
 const into=race();
 Object.assign(into.cars[0],{facing:5,action:'right'});
 assert.equal(E.resolveTick(into).race.cars[0].heat,4);
 for(const action of ['boost','burst','draft']){
  const r=race({count:action==='draft'?2:1,ids:'D01 F04 E00 T00 A00 U00'}),[c,leader]=r.cars;
  if(leader)leader.q+=3;
  c.action=action;
  const n=E.resolveTick(r).race;
  const paid=entries(n).filter(e=>e.car===c.id);
  assert.deepEqual(paid.map(e=>e.extraIndex),action==='boost'?[0,1]:[0,1,2]);
  assert.ok(paid.every(e=>e.heat===2));
  assert.equal(paid[0].heatBefore,action==='draft'?0:2);
  assert.equal(paid.at(-1).overflow,action==='burst');
 }
});

test('Contact happens first. Stopped survivors pay, wrecks and stationary occupants do not',()=>{
 for(const hull of [2,3]){
  const r=race({count:2}),[c,o]=r.cars;
  c.hull=hull;
  Object.assign(o,first,{facing:3,stalled:true});
  const n=E.resolveTick(r).race,[entry]=entries(n);
  assert.equal(entries(n).length,1);
  assert.equal(entry.car,c.id);
  assert.equal(entry.wreckedOnArrival,hull===2);
  assert.ok(n.audit.findIndex(e=>e.type==='headOn')<n.audit.indexOf(entry));
  assert.ok(n.cars[0].stalled);
  assert.equal(n.cars[0].heat,hull===2?0:2);
  assert.equal(n.cars[1].heat,0);
 }
});

test('Rough overflow can wreck mid-Burst. Redline and Last Stand apply their usual protection',()=>{
 for(const signature of [null,'Redline','Last Stand']){
  const r=race({name:'Riptide',signature}),c=r.cars[0];
  Object.assign(c,{heat:c.heatCap-actionCost(c,'burst'),hull:1,action:'burst',activate:!!signature});
  const n=E.resolveTick(r).race,v=n.cars[0];
  assert.equal(entries(n).length,signature==='Redline'?3:signature==='Last Stand'?2:1);
  assert.equal(entries(n)[0].overflow,signature!=='Redline');
  assert.equal(v.wrecked,signature!=='Redline');
  assert.equal(v.forcedDownshift,signature!=='Redline');
  assert.equal(v.q,c.q+entries(n).length);
 }
});

test('Rough precedes end-of-step cooling. Repeated costs force one downshift',()=>{
 const r=race({name:'Dredger'}),c=r.cars[0];
 Object.assign(c,{heat:c.heatCap,action:'vent'});
 const n=E.resolveTick(r).race,v=n.cars[0];
 assert.ok(entries(n)[0].overflow);
 assert.deepEqual([v.heat,v.hull,v.forcedDownshift],[c.heatCap-2,c.maxHull-1,true]);
 const r2=race({gear:4});
 r2.cars[0].heat=6;
 const n2=E.resolveTick(E.resolveTick(r2).race).race;
 assert.equal(entries(n2).filter(e=>e.overflow).length,2);
 const v2=E.nextRound({...n2,phase:'cleanup'},{1:1}).cars[0];
 assert.deepEqual([v2.gear,v2.heat,v2.hull],[3,6,4]);
});

test('Four independent ten-point builds use all twelve cards with the printed discounts and limits',()=>{
 const all=new Set();
 for(const [name,stats] of Object.entries({
  Sandrail:[6,6,2,3,2,1],Dredger:[8,5,2,3,3,2],Riptide:[6,5,2,2,2,2],Ghostlight:[5,7,3,2,3,1]
 })){
  const c=race({name}).cars[0];
  assert.deepEqual([c.maxHull,c.heatCap,E.turnCap({...c,gear:2}),E.turnCap(c),actionCost(c,'boost'),actionCost(c,'left')],stats,name);
  assert.equal(c.buildIds.reduce((sum,id)=>sum+library.parts[id].points,0),10);
  for(const id of c.buildIds)all.add(id);
  assert.ok(brineRigs[name]&&library.signatures[c.card]);
 }
 assert.equal(all.size,24);
 assert.equal(brineParts.length,12);
 for(const [id] of brineParts)assert.ok(all.has(id),id);
});

test('Brine cooling, reload, Rub protection and Free Up work on prior courses and stack by slot',()=>{
 const start={q:7,r:-1,facing:1,checkpoint:1,started:true};
 for(const [ids,cool,reload] of [
  ['D25 F07 E05 T00 A00 U09',3,0],['D27 F07 E05 T00 A00 U09',3,0],
  ['D26 F07 E00 T00 A11 U04',0,2],['D26 F07 E00 T00 A00 U04',0,1]
 ]){
  const r=race({ids,course:'ring',start});
  Object.assign(r.cars[0],{heat:4,ammo:0});
  const n=E.resolveTick(r).race.cars[0];
  assert.deepEqual([n.checkpoint,n.heat,n.ammo],[2,4-cool,reload]);
 }
 const combos=race({ids:'D04 F07 E07 T05 A00 U10',course:'ring',start});
 Object.assign(combos.cars[0],{draftShift:true,heat:6});
 assert.equal(E.nextRound({...combos,phase:'cleanup'},{1:1}).cars[0].heat,0);
 for(const name of ['Riptide','Sandrail'])for(const gear of [3,4]){
  const r=race({count:2,name,gear,course:'ring',start}),[pilot,other]=r.cars;
  Object.assign(other,E.destination(pilot,'F'),{stalled:true,facing:2});
  assert.equal(E.resolveTick(r).race.cars[0].facing,gear===3?1:2);
 }
 for(const [shift,expected] of [[-1,0],[-2,2]]){
  const r=race({name:'Dredger',gear:4});
  r.cars[0].heat=3;
  assert.equal(E.nextRound({...r,phase:'cleanup'},{1:shift}).cars[0].heat,expected);
 }
});
