import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks} from './prototype-data.js';
import {rivieraParts,rivieraRigs} from './printed-parts.mjs';
import {rivieraField,inspectBuild} from './garage-stats.js';

const bends=r=>r.audit.filter(e=>e.type==='hairpin');
function race({name='Hornet',count=1,gear=4,course='riviera',signature}={}){
 const b=name.includes(' ')?{name:'Custom',ids:name.split(' ')}:{name,...library.presets[name]};
 if(signature)b.signature=signature;
 const r=E.createRace(count,1,course,'garage','burst',false,Array(count).fill(b));
 for(const [i,c] of r.cars.entries()){
  Object.assign(c,{q:-1+i,r:-5,facing:0,gear});
  c.plan=Array(E.stackLength(c)).fill('F');
 }
 return E.submitPlans(r);
}

test('Every Hairpin is road. Only actual high-gear entry marks Forced Down and costs no hull or heat',()=>{
 const {checkpoints,finish,hairpins}=tracks.riviera;
 assert.ok(hairpins.length);
 for(const h of hairpins){
  assert.ok(E.road(h.q,h.r,'riviera'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(p.q-h.q,p.r-h.r)>1));
  const facing=E.DIRECTIONS.findIndex(([dq,dr])=>E.road(h.q-dq,h.r-dr,'riviera'));
  const [dq,dr]=E.DIRECTIONS[facing];
  for(const gear of [1,2,3,4,5]){
   const r=race({gear}),c=r.cars[0];
   Object.assign(c,{q:h.q-dq,r:h.r-dr,facing,heat:gear===1?0:2});
   const n=E.resolveTick(r).race,v=n.cars[0];
   assert.deepEqual(bends(n).map(e=>[e.q,e.r,e.gear,e.forced]),[[h.q,h.r,gear,gear>=4]]);
   assert.deepEqual([v.gear,v.heat,v.hull,v.forcedDownshift,v.stalled],[gear,c.heat,c.maxHull,gear>=4,false]);
  }
 }
});

test('Heel-toe through driver or frame protects gear 4 only. Duplicate copies never extend it to 5',()=>{
 for(const name of ['Scuderia','Corsair','D48 F39 E00 T00 A00 U00','Hornet']){
  const heelToe=name!=='Hornet';
  for(const gear of [4,5])for(const off of [false,true]){
   const r=race({name,gear});
   r.rivieraOff=off;
   const n=E.resolveTick(r).race;
   assert.deepEqual(bends(n).map(e=>[e.heelToe,e.off,e.forced]),[[heelToe,off,!off&&(gear===5||!heelToe)]]);
  }
 }
});

test('An early mark never truncates the full fifth-gear stack. Forced Down replaces voluntary shifts and gives no cooling',()=>{
 let r=race({gear:5});
 Object.assign(r.cars[0],{heat:3,draftShift:true});
 for(let i=0;i<8;i++){
  r=E.resolveTick(r).race;
  assert.deepEqual([r.cars[0].gear,r.cars[0].q,r.cars[0].forcedDownshift],[5,i,true]);
 }
 assert.equal(r.phase,'cleanup');
 for(const requested of [-2,-1,0,1]){
  const v=E.nextRound(r,{1:requested}).cars[0];
  assert.deepEqual([v.gear,v.heat,v.forcedDownshift,v.draftShift],[4,3,false,false]);
 }
});

test('Brake and Swerve avoid entry. A blocked swap, stationary occupant or wall never retriggers the current tile',()=>{
 for(const mode of ['brake','left','right','swap','wait','wall']){
  const r=race({count:2}),[a,b]=r.cars;
  b.q=-4;
  if(mode==='swap')Object.assign(b,{q:0,facing:3});
  else if(mode==='wait')Object.assign(a,{q:0,plan:[]});
  else if(mode==='wall')Object.assign(a,{q:7,r:-4,facing:1});
  else a.action=mode;
  const n=E.resolveTick(r).race;
  assert.equal(bends(n).length,0,mode);
  assert.ok(n.cars.every(c=>!c.forcedDownshift));
 }
});

test('A bonus landing from Boost, Burst or Draft earns the warning and preserves any remaining movement',()=>{
 for(const [action,q,index,end] of [['boost',-2,1,0],['burst',-2,1,1],['burst',-3,2,0],['draft',-2,1,0]]){
  const r=race({count:action==='draft'?2:1}),[c,lead]=r.cars;
  if(lead)Object.assign(lead,{q:0});
  Object.assign(c,{action,q});
  const {frames,race:n}=E.resolveTick(r);
  assert.equal(n.cars[0].q,end);
  assert.deepEqual(bends(n).filter(e=>e.car===1).map(e=>[e.extraIndex,e.forced]),[[index,true]]);
  assert.equal(frames[index].cars[0].forcedDownshift,true);
 }
});

test('Two successive Hairpins and a later overheat mean one downshift. Actual overheating still damages the car',()=>{
 const r=race(),c=r.cars[0];
 Object.assign(c,{q:9,r:-2,facing:3,heat:6});
 const n=E.resolveTick(E.resolveTick(r).race).race;
 assert.deepEqual(bends(n).map(e=>[e.alreadyForced,e.forced]),[[false,true],[true,false]]);
 n.cars[0].action='boost';
 const hot=E.resolveTick(n).race,v=hot.cars[0];
 assert.equal(hot.audit.filter(e=>e.type==='overheat').length,1);
 assert.equal(v.hull,v.maxHull-1);
 const shifted=E.nextRound({...hot,phase:'cleanup'},{1:-2}).cars[0];
 assert.deepEqual([shifted.gear,shifted.heat],[3,v.heatCap]);
});

test('An existing overheat warning survives a hairpin. Redline shields heat only and Coolant never erases the mark',()=>{
 for(const action of ['boost','coolant']){
  const r=race(),c=r.cars[0];
  c.heat=c.heatCap;
  c.action=action;
  if(action==='coolant')c.tuning='coolant';
  const n=E.resolveTick(r).race;
  assert.deepEqual(bends(n).map(e=>[e.alreadyForced,e.forced]),[[action==='boost',action!=='boost']]);
  assert.deepEqual([n.cars[0].forcedDownshift,n.cars[0].heat],[true,action==='boost'?7:4]);
 }
 const r=race();
 Object.assign(r.cars[0],{action:'boost',activate:true,heat:7});
 const n=E.resolveTick(r).race;
 assert.ok(n.audit.some(e=>e.type==='redSaved'));
 assert.ok(bends(n)[0].forced);
 assert.equal(n.cars[0].hull,n.cars[0].maxHull);
});

test('Stopped survivors receive a warning after contact. Wrecks recover in gear 1 even with a prior warning',()=>{
 for(const [hull,prior] of [[3,false],[2,false],[2,true]]){
  const r=race({count:2}),[a,b]=r.cars;
  Object.assign(a,{hull,forcedDownshift:prior});
  Object.assign(b,{stalled:true,facing:3});
  const n=E.resolveTick(r).race,[entry]=bends(n);
  assert.equal(bends(n).length,1);
  assert.deepEqual([entry.alreadyForced,entry.wreckedOnArrival,entry.forced],[prior,hull===2,hull===3]);
  assert.equal(n.cars[0].stalled,true);
  const recovered=E.nextRound(n,{1:1}).cars[0];
  assert.deepEqual([recovered.gear,recovered.forcedDownshift],[hull===2?1:3,false]);
 }
});

test('Four distinct ten-point rigs use all twelve cards. Cooling, upgrades and discounts still work away from Riviera',()=>{
 const all=new Set();
 assert.deepEqual(rivieraField,Object.keys(rivieraRigs));
 for(const [name,stats] of Object.entries({
  Scuderia:[6,6,2,3,2,2,7,true],Corsair:[7,7,2,3,3,1,7,true],Hornet:[6,7,3,2,3,2,8,false],Monarch:[8,5,2,2,2,1,7,false]
 })){
  const b={name,...library.presets[name]},s=inspectBuild(b);
  assert.equal(s.points,10);
  assert.deepEqual(s.warnings,[]);
  assert.deepEqual([s.hull,s.heat,s.turns[1],s.turns[2],s.boost,s.swerve,s.moves[4],s.heelToe],stats,name);
  for(const id of b.ids)all.add(id);
 }
 assert.equal(all.size,24);
 assert.equal(rivieraParts.length,12);
 for(const [id] of rivieraParts)assert.ok(all.has(id),id);
 const r=race({name:'Monarch',course:'ring'});
 Object.assign(r.cars[0],{q:7,r:-1,facing:1,checkpoint:1,started:true,heat:5});
 const n=E.resolveTick(r).race;
 assert.equal(bends(n).length,0);
 assert.equal(n.cars[0].heat,2);
 n.cars[0].draftShift=true;
 const shifted=E.nextRound({...n,phase:'cleanup'},{1:1}).cars[0];
 assert.equal(shifted.heat,1);
 const hot=race({name:'D41 F41 E13 T00 A00 U00',course:'ring'}).cars[0];
 assert.equal(hot.mods.boostDiscount,3);
});
