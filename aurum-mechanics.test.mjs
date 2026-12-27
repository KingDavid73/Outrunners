import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks} from './prototype-data.js';
import {aurumParts,aurumRigs} from './printed-parts.mjs';
import {aurumField,inspectBuild} from './garage-stats.js';

const roars=r=>r.audit.filter(e=>e.type==='roar'&&e.car===1);
function race(name='Triumph',count=2,course='aurum'){
 const b=name.includes(' ')?{name:'Custom',ids:name.split(' ')}:{name,...library.presets[name]};
 const r=E.createRace(count,1,course,'garage','burst',false,Array(count).fill(b));
 for(const [i,c] of r.cars.entries()){
  Object.assign(c,{q:-2,r:-4-i,facing:0,gear:3,heat:3});
  c.plan=Array(E.stackLength(c)).fill('F');
 }
 return E.submitPlans(r);
}

test('Each laurel is a road hex outside the gates. A stationary surviving neighbor counts',()=>{
 const {cheers,finish,checkpoints}=tracks.aurum;
 assert.ok(cheers.length);
 for(const tile of cheers){
  assert.ok(E.road(tile.q,tile.r,'aurum'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(p.q-tile.q,p.r-tile.r)>1));
  const ring=E.DIRECTIONS.map(([dq,dr],facing)=>({q:tile.q-dq,r:tile.r-dr,facing}))
    .filter(p=>E.road(p.q,p.r,'aurum'));
  const r=race('Wildfire'),[a,b]=r.cars;
  Object.assign(a,ring[0]);
  Object.assign(b,ring[1],{plan:[]});
  assert.ok(E.onCheers(a,tile));
  const n=E.resolveTick(r).race;
  assert.deepEqual(roars(n).map(e=>[e.q,e.r,e.neighbors,e.cooled,e.earnedFreeUp]),[[tile.q,tile.r,[2],1,true]]);
  assert.deepEqual([n.cars[0].heat,n.cars[0].draftShift],[2,true]);
 }
});

test('Two neighbors award Roar only once. Fan Favorite works through driver or equipment and never stacks',()=>{
 for(const name of ['Triumph','Zephyr','D52 F42 E00 T00 A00 U17','Wildfire']){
  const fan=name!=='Wildfire';
  for(const off of [false,true]){
   const r=race(name,3);
   Object.assign(r.cars[2],{q:-1,r:-4});
   r.aurumOff=off;
   const n=E.resolveTick(r).race,removed=off?0:fan?2:1;
   assert.deepEqual(roars(n).map(e=>[e.neighbors,e.active,e.fanFavorite,e.cooled]),[[[2,3],!off,fan,removed]]);
   assert.deepEqual([n.cars[0].heat,!!n.cars[0].draftShift],[3-removed,!off]);
  }
 }
 const cold=race();
 cold.cars[0].heat=0;
 const n=E.resolveTick(cold).race;
 assert.deepEqual(roars(n).map(e=>[e.cooled,e.earnedFreeUp]),[[0,true]]);
});

test('Solitary, distant, shared, finished and wrecked cars give no qualifying neighbor',()=>{
 for(const mode of ['alone','distant','shared','finished','wreck']){
  const r=race('Triumph',mode==='alone'?1:2),[,b]=r.cars;
  if(mode==='distant')b.action='brake';
  if(mode==='shared')Object.assign(b,{q:-1,r:-4,stalled:true});
  if(mode==='finished')Object.assign(b,{q:-2,r:-3,facing:4,routeState:4,started:true});
  if(mode==='wreck')Object.assign(b,{q:-1,r:-5,wrecked:true,stalled:true,hull:0});
  const n=E.resolveTick(r).race;
  if(mode==='finished')assert.ok(n.finishedCars.some(c=>c.id===2&&c.finishStamp));
  assert.deepEqual(roars(n).map(e=>[e.neighbors,e.active,e.cooled]),[[[],false,0]],mode);
 }
});

test('Check entry after all bonus movement. Waiting, a swap and Boost through a laurel earn nothing',()=>{
 for(const mode of ['brake','wait','swap','through','boost','burst','neighborLeaves']){
  const r=race('D52 F42 E02 T00 A00 U00'),[a,b]=r.cars;
  a.heat=0;
  if(mode==='brake')Object.assign(a,{q:-1,action:'brake'});
  if(mode==='wait')Object.assign(a,{q:-1,plan:[]});
  if(mode==='swap')Object.assign(b,{q:-1,r:-4,facing:3});
  if(mode==='through')a.action='boost';
  if(mode==='boost')Object.assign(a,{q:-3,action:'boost'});
  if(mode==='burst')Object.assign(a,{q:-4,action:'burst'});
  if(mode==='neighborLeaves')Object.assign(b,{q:-1,action:'boost',heat:0});
  const n=E.resolveTick(r).race;
  const valid=['boost','burst'].includes(mode);
  assert.equal(!!n.cars[0].draftShift,valid,mode);
  assert.equal(roars(n).length,valid||mode==='neighborLeaves'?1:0,mode);
 }
});

test('Draft confirms first. Roar still cools, then a single Free Up applies its cooling once',()=>{
 const r=race('Wildfire'),[a,b]=r.cars;
 Object.assign(a,{q:-3,heat:5,action:'draft'});
 Object.assign(b,{q:-1,r:-4});
 const n=E.resolveTick(r).race;
 assert.deepEqual(n.audit.filter(e=>['draftShiftEarned','roar'].includes(e.type)).map(e=>e.type),['draftShiftEarned','roar']);
 assert.deepEqual(roars(n).map(e=>[e.hadFreeUp,e.earnedFreeUp,e.cooled]),[[true,false,1]]);
 const u=E.nextRound({...n,phase:'cleanup'},{1:1});
 assert.equal(u.audit.filter(e=>e.type==='freeDraftShiftUsed').length,1);
 assert.deepEqual([u.cars[0].gear,u.cars[0].heat,u.cars[0].draftShift],[4,2,false]);
});

test('Adjacent entrants earn Roar from each other even in first or fifth gear',()=>{
 for(const gear of [1,5]){
  const r=race();
  for(const [i,c] of r.cars.entries()){
   Object.assign(c,{q:-8+i,r:-2,gear,heat:0});
   c.plan=Array(E.stackLength(c)).fill('F');
  }
  const n=E.resolveTick(r).race;
  assert.deepEqual(n.audit.filter(e=>e.type==='roar').map(e=>[e.car,e.neighbors,e.earnedFreeUp]),[[1,[2],true],[2,[1],true]]);
  const u=E.nextRound({...n,phase:'cleanup'},{1:1,2:1});
  assert.ok(u.cars.every(c=>c.gear===(gear===1?2:5)&&!c.draftShift));
 }
});

test('A wall blocking the bonus leaves a surviving entrant on the laurel. Starting there and hitting the wall earns nothing',()=>{
 for(const bonus of [false,true]){
  const r=race(),[a,b]=r.cars;
  Object.assign(a,{q:4,r:bonus?-4:-3,facing:1,action:bonus?'boost':'pass'});
  Object.assign(b,{q:3,r:-3,plan:[]});
  const n=E.resolveTick(r).race;
  assert.deepEqual([n.cars[0].q,n.cars[0].r,n.cars[0].stalled,!!n.cars[0].draftShift],[4,-3,true,bonus]);
  assert.equal(roars(n).length,Number(bonus));
 }
});

test('Stopped survivors still earn Roar, but sharing blocks Up. A wrecked entrant receives neither benefit',()=>{
 for(const hull of [2,3]){
  const r=race('Triumph',3),[a,,c]=r.cars;
  a.hull=hull;
  Object.assign(c,{q:-1,r:-4,facing:3,stalled:true});
  const n=E.resolveTick(r).race;
  assert.ok(n.cars[0].stalled);
  assert.deepEqual(roars(n).map(e=>[e.neighbors,e.wreckedOnArrival,e.earnedFreeUp,e.cooled]),[[[2],hull===2,hull===3,hull===2?0:2]]);
  const u=E.nextRound({...n,phase:'cleanup'},{1:1});
  assert.deepEqual([u.cars[0].gear,u.cars[0].draftShift],[hull===2?1:3,false]);
  assert.ok(!u.audit.some(e=>e.type==='freeDraftShiftUsed'));
 }
});

test('A pending Forced Down overrides Roar. Its immediate cooling still applies',()=>{
 const r=race();
 r.cars[0].forcedDownshift=true;
 const n=E.resolveTick(r).race;
 assert.ok(n.cars[0].draftShift);
 const u=E.nextRound({...n,phase:'cleanup'},{1:1});
 assert.deepEqual([u.cars[0].gear,u.cars[0].heat,u.cars[0].draftShift],[2,1,false]);
});

test('Roar cools before Vent and Coolant',()=>{
 for(const [name,action] of [['Triumph','vent'],['D52 F42 E02 T00 A00 U00','coolant']]){
  const r=race(name);
  Object.assign(r.cars[0],{action,tuning:'coolant'});
  const n=E.resolveTick(r).race;
  assert.deepEqual(n.audit.filter(e=>['roar',action].includes(e.type)).map(e=>[e.type,e.cooled??e.removed]),[['roar',2],[action,1]]);
  assert.equal(n.cars[0].heat,0);
 }
});

test('Shot damage never retroactively changes the Roar check',()=>{
 const r=race('D52 F42 E00 T00 A00 U04'),[a,b]=r.cars;
 a.hull=1;
 Object.assign(b,{q:-3,r:-4,action:'fire',pulseTarget:1});
 const n=E.resolveTick(r).race;
 assert.deepEqual(n.audit.filter(e=>['roar','landed'].includes(e.type)).map(e=>e.type),['roar','landed']);
 assert.ok(roars(n)[0].active&&n.cars[0].wrecked);
});

test('Full Send and two Rubs can steer Burst back onto the same laurel or flower. Reentry counts once',()=>{
 for(const [course,type,q,r] of [['aurum','roar',-1,-4],['bloom','nectar',-2,-5]]){
  const raceState=race('D52 F42 E02 T00 A00 U00',3,course),[a,b,c]=raceState.cars;
  Object.assign(a,{q,r,action:'burst',exception:'Express',card:'Full Send',activate:true});
  Object.assign(b,{q:q+1,r,facing:2,plan:[]});
  Object.assign(c,{q,r:r+1,facing:4,plan:[]});
  const {race:n,frames}=E.resolveTick(raceState);
  assert.deepEqual(frames.map(f=>[f.cars[0].q,f.cars[0].r]),[[q+1,r],[q,r+1],[q,r]]);
  assert.deepEqual(n.audit.filter(e=>e.car===1&&e.type===type).map(e=>[e.q,e.r,e.cooled]),[[q,r,2]]);
 }
});

test('Four ten-point teams use all twelve cards. Free Up cooling and checkpoint bonuses work off Aurum',()=>{
 const all=new Set();
 assert.deepEqual(aurumField,Object.keys(aurumRigs));
 for(const [name,stats] of Object.entries({
  Triumph:[7,6,2,3,2,1,7,true],Trident:[8,6,2,2,3,2,7,false],Wildfire:[6,7,2,2,2,1,7,false],Zephyr:[5,6,3,2,2,2,8,true]
 })){
  const b={name,...library.presets[name]},s=inspectBuild(b);
  assert.equal(s.points,10);
  assert.deepEqual(s.warnings,[]);
  assert.deepEqual([s.hull,s.heat,s.turns[1],s.turns[2],s.boost,s.swerve,s.moves[4],s.fanFavorite],stats,name);
  for(const id of b.ids)all.add(id);
 }
 assert.equal(all.size,24);
 assert.equal(aurumParts.length,12);
 for(const [id] of aurumParts)assert.ok(all.has(id),id);
 const r=race('Wildfire',1,'ring');
 Object.assign(r.cars[0],{q:7,r:-1,facing:1,checkpoint:1,started:true,heat:6,draftShift:true});
 const n=E.resolveTick(r).race;
 assert.equal(roars(n).length,0);
 assert.equal(n.cars[0].heat,3);
 const u=E.nextRound({...n,phase:'cleanup'},{1:1});
 assert.equal(u.cars[0].heat,1);
});
