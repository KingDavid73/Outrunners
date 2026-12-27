import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {tracks,library,actionCost} from './prototype-data.js';
import {bloomParts,bloomRigs} from './printed-parts.mjs';

const plain='D01 F04 E00 T00 A00 U00';
const nectar=r=>r.audit.filter(e=>e.type==='nectar');
function race(ids=['Treehopper'],course='bloom'){
 const field=ids.map(line=>line.includes(' ')?{name:'Custom',ids:line.split(' ')}:{name:line,...library.presets[line]});
 const r=E.createRace(field.length,1,course,'garage','burst',false,field);
 for(const [i,c] of r.cars.entries())Object.assign(c,{q:-3+i,r:-5,facing:0,gear:3,plan:Array(5).fill('F')});
 return E.submitPlans(r);
}

test('Each flower works off the actual road, away from gates and only on Bloom',()=>{
 const {flowers,checkpoints,finish}=tracks.bloom;
 assert.ok(flowers.length);
 for(const tile of flowers){
  assert.ok(E.road(tile.q,tile.r,'bloom'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(tile.q-p.q,tile.r-p.r)>1));
  const r=race(),c=r.cars[0];
  const facing=E.DIRECTIONS.findIndex(([dq,dr])=>E.road(tile.q-dq,tile.r-dr,'bloom'));
  const [dq,dr]=E.DIRECTIONS[facing];
  Object.assign(c,{q:tile.q-dq,r:tile.r-dr,facing,heat:3,hull:3});
  assert.ok(E.onFlower(c,tile));
  assert.ok(!E.onFlower({...c,course:'cinder'},tile));
  for(const off of [false,true]){
   r.bloomOff=off;
   const n=E.resolveTick(r).race,[event]=nectar(n);
   assert.equal(nectar(n).length,1);
   assert.deepEqual([event.q,event.r,event.heatBefore,event.hullBefore,event.off],[tile.q,tile.r,3,3,off]);
   assert.deepEqual([n.cars[0].heat,n.cars[0].hull],off?[3,3]:[1,4]);
  }
 }
});

test('Nectar needs no missing heat. Graft from any slot repairs at most once and respects maximum hull',()=>{
 for(const rig of ['Treehopper','Honeybee','Toadstool','D32 F22 E00 T00 A00 U12',plain]){
  const r=race([rig]),c=r.cars[0];
  for(const damage of [0,2]){
   c.hull=c.maxHull-damage;
   const n=E.resolveTick(r).race;
   const expected=Number(damage>0&&rig!==plain);
   assert.deepEqual([nectar(n)[0].cooled,nectar(n)[0].repaired,n.cars[0].hull],[0,expected,c.hull+expected]);
  }
 }
});

test('Only the final flower counts after Boost, Burst or Draft bonus movement',()=>{
 for(const [action,q,entered] of [['boost',-3,false],['burst',-3,false],['boost',-4,true],['burst',-5,true],['draft',-4,true]]){
  const r=race(action==='draft'?['Treehopper',plain]:['Treehopper']);
  Object.assign(r.cars[0],{action,q,hull:3,heat:2});
  const {frames,race:n}=E.resolveTick(r);
  assert.equal(nectar(n).length,Number(entered),action);
  assert.equal(n.cars[0].hull,entered?4:3);
  assert.ok(frames.some(f=>E.onFlower(f.cars[0])));
  if(entered)assert.equal(n.cars[0].heat,frames.at(-1).cars[0].heat-2);
 }
});

test('Waiting, braking and blocked swaps do not earn Nectar. An earlier landing with a blocked bonus does',()=>{
 for(const mode of ['brake','wait','wall','swap']){
  const r=race(['Treehopper',plain]),[c,o]=r.cars;
  Object.assign(c,{q:-2,heat:3,hull:3});
  Object.assign(o,{q:-1});
  if(mode==='brake')c.action='brake';
  if(mode==='wait')c.plan=[];
  if(mode==='wall')c.q=4;
  if(mode==='swap')o.facing=3;
  const n=E.resolveTick(r).race;
  assert.equal(nectar(n).length,0,mode);
 }
 const wall=race();
 Object.assign(wall.cars[0],{q:3,action:'boost',hull:3});
 const n=E.resolveTick(wall).race;
 assert.deepEqual([n.cars[0].q,n.cars[0].stalled,n.cars[0].hull,n.cars[0].heat],[4,true,3,2]);
 assert.equal(nectar(n).length,1);
});

test('Surviving contact grants Nectar even if stopped, but wrecks and stationary occupants receive nothing',()=>{
 for(const hull of [2,3]){
  const r=race(['Treehopper','Treehopper']),[entrant,occupant]=r.cars;
  Object.assign(entrant,{hull,heat:4});
  Object.assign(occupant,{stalled:true,facing:3,heat:4});
  const n=E.resolveTick(r).race,[entry]=nectar(n);
  assert.equal(nectar(n).length,1);
  assert.equal(entry.car,entrant.id);
  assert.equal(entry.wreckedOnArrival,hull===2);
  assert.deepEqual([n.cars[0].hull,n.cars[0].heat,n.cars[0].stalled],hull===2?[0,4,true]:[2,2,true]);
  assert.equal(n.cars[1].heat,4);
 }
});

test('Nectar precedes Vent and incoming shots. Cooling never cancels a forced downshift',()=>{
 const vent=race(['Honeybee']);
 Object.assign(vent.cars[0],{action:'vent',heat:3});
 const n=E.resolveTick(vent).race;
 assert.deepEqual([nectar(n)[0].cooled,n.audit.find(e=>e.type==='vent').removed,n.cars[0].heat],[2,1,0]);
 const shots=race(['Treehopper','Treehopper']);
 Object.assign(shots.cars[0],{q:-5,action:'fire',pulseTarget:2});
 Object.assign(shots.cars[1],{q:-3,hull:2});
 const hit=E.resolveTick(shots).race;
 assert.deepEqual([hit.cars[1].hull,hit.cars[1].wrecked],[1,false]);
 const over=race();
 Object.assign(over.cars[0],{action:'boost',q:-4,heat:6});
 const c=E.resolveTick(over).race.cars[0];
 assert.deepEqual([c.heat,c.hull,c.forcedDownshift],[4,c.maxHull,true]);
});

test('Ash gains Focus for surviving a Rub even when Graft restores the lost hull',()=>{
 const r=race(['D13 F22 E00 T00 A00 U00',plain]);
 r.cars[1].stalled=true;
 const n=E.resolveTick(r).race;
 assert.deepEqual([nectar(n)[0].repaired,n.cars[0].hull,n.cars[0].focus],[1,5,1]);
});

test('All four independent ten-point Bloom rigs match their printed stats and use every local part',()=>{
 const all=new Set();
 for(const [name,stats] of Object.entries({
  Treehopper:[7,6,3,2,3,1],Honeybee:[5,7,2,2,2,1],Glasswing:[7,6,2,2,3,1],Toadstool:[7,5,2,3,3,2]
 })){
  const c=race([name]).cars[0];
  assert.deepEqual([c.maxHull,c.heatCap,E.turnCap({...c,gear:2}),E.turnCap(c),actionCost(c,'boost'),actionCost(c,'left')],stats,name);
  assert.equal(c.buildIds.reduce((sum,id)=>sum+library.parts[id].points,0),10);
  for(const id of c.buildIds)all.add(id);
  assert.ok(bloomRigs[name]&&library.signatures[c.card]);
 }
 assert.equal(all.size,24);
 assert.equal(bloomParts.length,12);
 for(const [id] of bloomParts)assert.ok(all.has(id),id);
});

test('Mina stops at a wall. Gear and checkpoint effects stack on legacy tracks',()=>{
 const wall=race(['Honeybee']);
 Object.assign(wall.cars[0],{q:4});
 const c=E.resolveTick(wall).race.cars[0];
 assert.deepEqual([c.wallSaved,c.hull,c.heat,c.stalled],[true,5,1,true]);
 for(const [name,removed] of [['Glasswing',2],['Toadstool',2],['D35 F04 E08 T00 A15 U11',6]]){
  const lap=race([name],'ring');
  Object.assign(lap.cars[0],{q:7,r:-1,facing:1,started:true,checkpoint:1,heat:6});
  assert.equal(E.resolveTick(lap).race.cars[0].heat,6-removed);
 }
 for(const [name,free,removed] of [['Treehopper',true,4],['Glasswing',false,0],['Glasswing',true,1],['D32 F04 E09 T09 A00 U00',true,5]]){
  const shift=race([name],'ring');
  Object.assign(shift.cars[0],{draftShift:free,heat:6});
  assert.equal(E.nextRound({...shift,phase:'cleanup'},{1:1}).cars[0].heat,6-removed,name);
 }
});

test('Older hull upgrades still apply after a newer frame replaces the base stats',()=>{
 for(const frame of Object.keys(library.parts).filter(id=>id.startsWith('F'))){
  const hull=body=>race(['D02 '+frame+' E00 T00 '+body+' U00']).cars[0].maxHull;
  const base=hull('A00');
  for(const id of ['A01','A12','A13','A14','A15'])assert.equal(hull(id),base+1,frame+' '+id);
  assert.equal(hull('A10'),Math.min(10,base+2));
 }
});
