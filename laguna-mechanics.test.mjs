import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks} from './prototype-data.js';
import {lagunaParts,lagunaRigs} from './printed-parts.mjs';
import {lagunaField,inspectBuild} from './garage-stats.js';
import {surfAt} from './laguna.mjs';

const surfs=r=>r.audit.filter(e=>e.type==='surf'&&e.car===1);
const pos=({q,r,facing})=>[q,r,facing];
function race(name='Splash',count=1,{course='laguna',gear=3,signature}={}){
 const b=name.includes(' ')?{name:'Custom',ids:name.split(' ')}:{name,...library.presets[name]};
 if(signature)b.signature=signature;
 const r=E.createRace(count,1,course,'garage','burst',false,Array(count).fill(b));
 for(const [i,c] of r.cars.entries()){
  Object.assign(c,{q:i,r:-4,facing:0,gear});
  c.plan=Array(E.stackLength(c)).fill('F');
 }
 return E.submitPlans(r);
}

test('Every Wave gives one straight bonus after normal movement with no heat, Boost or stack cost',()=>{
 const {waves,finish,checkpoints}=tracks.laguna;
 assert.ok(waves.length);
 for(const tile of waves){
  assert.ok(E.road(tile.q,tile.r,'laguna'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(p.q-tile.q,p.r-tile.r)>1));
  const r=race('Citrus'),c=r.cars[0];
  const facing=E.DIRECTIONS.findIndex(([dq,dr])=>[1,2].every(n=>E.road(tile.q+n*dq,tile.r+n*dr,'laguna')));
  assert.ok(facing>=0);
  Object.assign(c,tile,{facing,heat:2,boostUsed:true});
  const p=E.intent(c,0),dest=E.bonusDestination({...c,...p});
  assert.ok(E.onWave(c)&&E.canSurf(c,0)&&surfAt(c,'F','pass',waves));
  const {frames,race:n}=E.resolveTick(r);
  assert.deepEqual(frames.map(f=>pos(f.cars[0])),[pos(p),pos(dest)]);
  assert.deepEqual(surfs(n).map(e=>[e.active,e.completed,e.command]),[[true,true,'F']]);
  assert.deepEqual([n.tick,n.cars[0].heat,n.cars[0].boostUsed,n.cars[0].plan],[1,2,true,c.plan]);
 }
});

test('Only the starting Wave counts. Landing on another Wave can earn Surf on the next reveal',()=>{
 for(const gear of [1,2,3,4,5]){
  const r=race('Citrus',1,{gear});
  r.cars[0].q=-1;
  const a=E.resolveTick(r).race,b=E.resolveTick(a).race,c=E.resolveTick(b).race;
  assert.deepEqual([a,b,c].map(n=>n.cars[0].q),[0,2,4]);
  assert.deepEqual(surfs(c).map(e=>e.step),[2,3]);
  assert.equal(c.cars[0].boostUsed,false);
 }
});

test('Carve turns before the bonus. Driver and Fin Kit grant the same option, including when both are equipped',()=>{
 for(const name of ['Citrus','Splash','Riptail','D60 F52 E00 T00 A00 U19']){
  for(const [command,facing] of [['R',0],['L',2]]){
   const r=race(name),c=r.cars[0],carve=name!=='Citrus';
   c.plan[0]=command;
   c.facing=facing;
   assert.equal(E.canSurf(c,0),carve);
   const n=E.resolveTick(r).race;
   assert.deepEqual(pos(n.cars[0]),[0,carve?-2:-3,1]);
   assert.deepEqual(surfs(n).map(e=>[e.carve,e.active,e.completed]),[[carve,carve,carve]]);
  }
 }
});

test('A stationary, stalled, wrecked or disabled racer never earns Surf. Empty stacks can still Boost normally',()=>{
 for(const diff of [{plan:[]},{stalled:true},{wrecked:true},{wavesOff:true},{plan:[],action:'boost'}]){
  const r=race('Splash',2),[a,b]=r.cars;
  b.q=-4;
  Object.assign(a,diff);
  assert.equal(E.canSurf(a,0),false);
  const n=E.resolveTick(r).race;
  assert.deepEqual(surfs(n).map(e=>[e.command,e.active,e.completed]),[[diff.wavesOff?'F':null,false,false]]);
  assert.equal(n.cars[0].q,Number(!!diff.wavesOff||diff.action==='boost'));
 }
});

test('No Surf with Brake, Swerve, Vent, Coolant, Boost, Burst, Draft or Afterburner',()=>{
 for(const [action,activate,q,r] of [
  ['brake',false,0,-4],['right',false,0,-3],['vent',false,1,-4],['coolant',false,1,-4],
  ['boost',false,2,-4],['burst',false,3,-4],['boost',true,3,-4],['draft',false,2,-4]
 ]){
  const state=race('Splash',action==='draft'?2:1),[a,b]=state.cars;
  if(b)b.q=2;
  Object.assign(a,{action,activate,heat:2});
  if(action==='coolant')a.tuning='coolant';
  const n=E.resolveTick(state).race;
  assert.deepEqual(pos(n.cars[0]).slice(0,2),[q,r],action);
  assert.deepEqual(surfs(n).map(e=>[e.action,e.active]),[[action,false]]);
 }
});

test('An illegal response becomes Pass before Surf. A legal shot that misses never becomes a Pass',()=>{
 const r=race('Splash'),c=r.cars[0];
 Object.assign(c,{boostUsed:true,action:'boost'});
 const n=E.resolveTick(r).race;
 assert.deepEqual(surfs(n).map(e=>[e.action,e.completed]),[['pass',true]]);
 const shot=race('D60 F50 E00 T00 A00 U03',2),[a,b]=shot.cars;
 Object.assign(a,{action:'chargePulse',pulseTarget:2});
 b.action='right';
 const miss=E.resolveTick(shot).race;
 assert.ok(miss.audit.some(e=>e.type==='pulseMiss'));
 assert.deepEqual(surfs(miss).map(e=>[e.action,e.active]),[['chargePulse',false]]);
 assert.equal(miss.cars[0].q,1);
});

test('A second bonus frame for another racer does not grant a second Surf',()=>{
 const r=race('Splash',2),[,b]=r.cars;
 Object.assign(b,{q:-4,r:-5,action:'burst'});
 const {frames}=E.resolveTick(r);
 assert.deepEqual(frames.map(f=>f.cars.map(c=>c.q)),[[1,-3],[2,-2],[2,-1]]);
});

test('A Rub cancels Surf unless Full Send preserves it. Use the new heading after contact',()=>{
 for(const activate of [false,true]){
  const r=race('Splash',2,{signature:'Full Send'}),[a,b]=r.cars;
  a.activate=activate;
  Object.assign(b,{q:1,r:-5,facing:1});
  const n=E.resolveTick(r).race;
  assert.deepEqual(pos(n.cars[0]),[1,activate?-3:-4,1]);
  assert.equal(n.cars[0].hull,a.hull-1);
  assert.equal(surfs(n)[0].completed,activate);
 }
});

test('A blocked swap stays blocked. Full Send can keep the bonus and cause a second contact, unless the first wrecks it',()=>{
 for(const [activate,hull,q] of [[false,6,0],[true,6,1],[true,2,0]]){
  const r=race('Splash',2,{signature:'Full Send'}),[a,b]=r.cars;
  Object.assign(a,{activate,hull});
  b.facing=3;
  const {frames,race:n}=E.resolveTick(r);
  assert.deepEqual(frames[0].cars.map(c=>c.q),[0,1]);
  assert.equal(n.cars[0].q,q);
  assert.equal(n.audit.filter(e=>e.type==='headOn').length,1+q);
  assert.equal(n.cars[0].hull,hull-2-2*q);
  assert.equal(surfs(n)[0].completed,!!q);
 }
});

test('Full Send cannot bypass walls on the first or second hex. Ordinary wall penalties apply once',()=>{
 for(const [facing,q,r] of [[0,-6,-2],[1,-6,-1]]){
  const state=race('Splash',1,{signature:'Full Send'}),c=state.cars[0];
  Object.assign(c,{q:-6,r:-2,facing,activate:true});
  const n=E.resolveTick(state).race,v=n.cars[0];
  assert.deepEqual([v.q,v.r,v.stalled,v.hull,v.heat],[q,r,true,c.hull-1,1]);
  assert.deepEqual(surfs(n).map(e=>[e.active,e.completed]),[[true,false]]);
 }
});

test('Check gates and finish on each hex. A finish in the first hex cancels the bonus',()=>{
 for(const laps of [1,2]){
  const state=race();
  state.laps=laps;
  Object.assign(state.cars[0],{q:-6,r:-2,facing:4,routeState:4,started:true});
  const n=E.resolveTick(state).race;
  if(laps===1)assert.equal(n.finishedCars[0].finishStamp.extraIndex,0);
  else assert.deepEqual([n.cars[0].lap,n.cars[0].q,n.cars[0].r],[1,-6,-4]);
  assert.equal(surfs(n)[0].completed,laps===2);
 }
 const r=race();
 Object.assign(r.cars[0],{q:8,r:-1,facing:2,routeState:1,heat:3});
 const {frames,race:n}=E.resolveTick(r);
 assert.equal(frames[0].crossings.length,0);
 assert.equal(n.crossings[0].kind,'checkpoint');
 assert.equal(n.cars[0].heat,2);
});

test('Four ten-point builds use all twelve cards. Carve stays dormant elsewhere and ordinary benefits still work',()=>{
 const all=new Set();
 assert.deepEqual(lagunaField,Object.keys(lagunaRigs));
 for(const [name,stats] of Object.entries({
  Splash:[6,6,2,2,6,8,2,2,true],Citrus:[7,6,3,2,7,7,2,3,false],Riptail:[5,7,3,1,6,7,3,2,true],Prism:[7,7,2,1,6,7,2,2,false]
 })){
  const b={name,...library.presets[name]},s=inspectBuild(b);
  assert.equal(s.points,10);
  assert.deepEqual(s.warnings,[]);
  assert.deepEqual([s.hull,s.heat,s.boost,s.swerve,s.moves[3],s.moves[4],s.turns[1],s.turns[2],s.carve],stats,name);
  for(const id of b.ids)all.add(id);
 }
 assert.equal(all.size,24);
 assert.equal(lagunaParts.length,12);
 for(const [id] of lagunaParts)assert.ok(all.has(id),id);
 const r=race('Riptail',1,{course:'ring'}),a=r.cars[0];
 Object.assign(a,{q:7,r:-1,facing:1,checkpoint:1,started:true,heat:5,draftShift:true});
 assert.equal(E.canSurf(a,0),false);
 const n=E.resolveTick(r).race;
 assert.equal(surfs(n).length,0);
 assert.equal(n.cars[0].heat,4);
 const u=E.nextRound({...n,phase:'cleanup'},{1:1});
 assert.equal(u.cars[0].heat,2);
});
