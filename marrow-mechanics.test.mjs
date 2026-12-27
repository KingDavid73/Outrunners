import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks} from './prototype-data.js';
import {marrowParts,marrowRigs} from './printed-parts.mjs';
import {marrowField,inspectBuild} from './garage-stats.js';

const bites=r=>r.audit.filter(e=>e.type==='maw'&&e.car===1);
const repairs=r=>r.audit.filter(e=>e.type==='regrow'&&e.car===1);
function race(name='Fang',count=1,course='marrow',gear=3){
 const b=name.includes(' ')?{name:'Custom',ids:name.split(' ')}:{name,...library.presets[name]};
 const r=E.createRace(count,1,course,'garage','burst',false,Array(count).fill(b));
 for(const [i,c] of r.cars.entries()){
  Object.assign(c,{q:-1+i,r:-3,facing:0,gear,heat:gear===1?0:2});
  c.plan=Array(E.stackLength(c)).fill('F');
 }
 return E.submitPlans(r);
}

test('Every Maw is road. The toll applies in all gears, even cold, with no armor reduction',()=>{
 const {maws,finish,checkpoints}=tracks.marrow;
 assert.ok(maws.length);
 for(const tile of maws){
  assert.ok(E.road(tile.q,tile.r,'marrow'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(p.q-tile.q,p.r-tile.r)>1));
  const facing=E.DIRECTIONS.findIndex(([dq,dr])=>E.road(tile.q-dq,tile.r-dr,'marrow'));
  const [dq,dr]=E.DIRECTIONS[facing];
  for(const gear of [1,2,3,4,5]){
   const r=race('D56 F47 E00 T00 A02 U07',1,'marrow',gear),c=r.cars[0];
   Object.assign(c,{q:tile.q-dq,r:tile.r-dr,facing});
   assert.ok(E.onMaw(c,tile));
   const n=E.resolveTick(r).race;
   assert.deepEqual(bites(n).map(e=>[e.q,e.r,e.hullBefore,e.hullAfter,e.cooled]),[[tile.q,tile.r,8,7,c.heat]]);
   assert.deepEqual([n.cars[0].hull,n.cars[0].heat,!!n.cars[0].bumperUsed],[7,0,false]);
  }
 }
});

test('Brake, swerves, holding the same hex and blocked swaps avoid the toll. The control logs entry only',()=>{
 for(const mode of ['brake','left','right','wait','swap','off']){
  const r=race('Fang',['swap','wait'].includes(mode)?2:1),[a,b]=r.cars;
  if(mode==='swap')b.facing=3;
  else if(mode==='wait'){Object.assign(a,{q:0,plan:[]});b.q=1;}
  else if(mode==='off')r.marrowOff=true;
  else a.action=mode;
  const n=E.resolveTick(r).race;
  assert.equal(bites(n).length,Number(mode==='off'),mode);
  if(mode==='off')assert.deepEqual([bites(n)[0].active,n.cars[0].hull,n.cars[0].heat],[false,6,2]);
 }
});

test('Enter during Boost, Burst or Draft. Apply the cost at that hex, even when movement continues',()=>{
 for(const [action,q,index,end] of [['boost',-1,0,1],['boost',-2,1,0],['burst',-2,1,1],['burst',-3,2,0],['draft',-2,1,0]]){
  const r=race('Fang',action==='draft'?2:1),[a,b]=r.cars;
  if(b)b.q=0;
  Object.assign(a,{q,action});
  const {race:n,frames}=E.resolveTick(r);
  assert.deepEqual(bites(n).map(e=>[e.extraIndex,e.active]),[[index,true]],action);
  assert.deepEqual([frames[index].cars[0].heat,frames[index].cars[0].hull,n.cars[0].q],[0,5,end]);
 }
});

test('A Maw can wreck an entrant and cancel bonuses. Last Stand preserves 1 hull and the remaining movement',()=>{
 for(const activate of [false,true]){
  const r=race('Lumen');
  Object.assign(r.cars[0],{hull:1,action:'boost',activate});
  const n=E.resolveTick(r).race,c=n.cars[0];
  assert.deepEqual([c.wrecked,c.q,c.hull,c.heat,!!c.shieldSpent],[!activate,Number(activate),Number(activate),0,false]);
  assert.equal(n.audit.some(e=>e.type==='saved'),activate);
  assert.deepEqual(bites(n).map(e=>[e.active,e.wrecked]),[[true,!activate]]);
 }
});

test('Resolve contact first. A stopped survivor pays, a wreck does not, and Last Stand cannot save twice',()=>{
 for(const [hull,activate] of [[4,false],[2,false],[2,true]]){
  const r=race('Lumen',2),[a,b]=r.cars;
  Object.assign(a,{hull,activate});
  Object.assign(b,{stalled:true,facing:3});
  const n=E.resolveTick(r).race,c=n.cars[0];
  assert.ok(c.stalled);
  assert.deepEqual(bites(n).map(e=>[e.hullBefore,e.wreckedOnArrival,e.active]),[[activate?1:hull-2,hull===2&&!activate,hull>2||activate]]);
  assert.deepEqual([c.hull,c.heat,c.wrecked],[hull===4?1:0,hull===2&&!activate?2:0,hull===2]);
 }
});

test('A Maw clears heat but leaves overheat damage and Forced Down intact',()=>{
 const r=race();
 Object.assign(r.cars[0],{action:'boost',heat:6});
 const n=E.resolveTick(r).race,c=n.cars[0];
 assert.deepEqual([c.hull,c.heat,c.forcedDownshift],[4,0,true]);
 assert.equal(E.nextRound({...n,phase:'cleanup'},{1:1}).cars[0].gear,2);
});

test('Regrow from driver or Bud repairs once at 1–3 hull. Turning off the Maw leaves Regrow intact',()=>{
 for(const name of ['Fang','Lumen','D56 F46 E15 T00 A00 U18','Molt']){
  for(const hull of [1,2,3,4]){
   const r=race(name);
   Object.assign(r.cars[0],{q:2,r:-2,hull});
   r.marrowOff=true;
   const n=E.resolveTick(r).race;
   const healed=Number(name!=='Molt'&&hull<4);
   assert.deepEqual(repairs(n).map(e=>[e.gate,e.hullBefore,e.repaired]),name==='Molt'?[]:[[1,hull,healed]]);
   assert.equal(n.cars[0].hull,hull+healed);
   assert.equal(repairs(E.resolveTick(n).race).length,repairs(n).length);
  }
 }
});

test('A gate checks hull after contact. Regrow never revives wrecks or erases a surviving Ash’s Focus gain',()=>{
 for(const hull of [2,5]){
  const r=race('D13 F46 E00 T00 A00 U18',2),[a,b]=r.cars;
  Object.assign(a,{q:2,r:-2,hull});
  Object.assign(b,{q:3,r:-2,facing:3,stalled:true});
  const n=E.resolveTick(r).race;
  assert.deepEqual(repairs(n).map(e=>[e.hullBefore,e.repaired]),[[hull-2,Number(hull>2)]]);
  assert.deepEqual([n.cars[0].hull,n.cars[0].focus,n.cars[0].stalled],hull===2?[0,0,true]:[4,1,true]);
 }
});

test('Required numbered gates work away from Marrow, including legacy lines, unordered checkpoints and rally stages',()=>{
 for(const [course,q,r,facing,prior] of [
  ['ring',7,-1,1,{started:true,checkpoint:1}],['road',8,-6,1,{started:true,checkpoint:1}],
  ['city',4,6,0,{}],['bloom',2,-2,0,{}],['rally',-7,-1,4,{}]
 ]){
  const state=race('Fang',1,course);
  Object.assign(state.cars[0],{q,r,facing,hull:3,...prior});
  assert.ok(E.road(q,r,course),course);
  const n=E.resolveTick(state).race;
  assert.equal(repairs(n).length,1,course);
  assert.deepEqual([n.cars[0].hull,n.cars[0].heat,bites(n).length],[4,1,0],course);
 }
});

test('Ash gains Focus for damage on a bonus landing even if Regrow repaired on the preceding hex',()=>{
 const r=race('D13 F46 E00 T00 A00 U18',2),[a,b]=r.cars;
 Object.assign(a,{q:2,r:-2,hull:3,action:'boost'});
 Object.assign(b,{q:4,r:-2,plan:[]});
 const {frames,race:n}=E.resolveTick(r);
 assert.deepEqual(frames.map(f=>f.cars[0].hull),[4,3]);
 assert.equal(n.cars[0].focus,1);
});

test('No Regrow on an out-of-order gate, a collected city gate, a start or a finish',()=>{
 for(const [course,q,r,facing,prior] of [
  ['marrow',2,-2,0,{routeState:1}],['city',4,6,0,{routeState:2}],
  ['ring',3,-7,0,{checkpoint:0,started:false}],['ring',3,-7,0,{checkpoint:0,started:true}],
  ['marrow',-3,-3,3,{routeState:4,started:true}]
 ]){
  const state=race('Fang',1,course);
  state.laps=2;
  Object.assign(state.cars[0],{q,r,facing,hull:2,...prior});
  const n=E.resolveTick(state).race;
  assert.deepEqual([n.cars[0].hull,repairs(n).length],[2,0],course);
  if(prior.started)assert.equal(n.cars[0].lap,1,course);
 }
});

test('Four ten-point builds use all twelve cards. Miro reloads and extends the Seeker arc, and extra copies stack numerically',()=>{
 const all=new Set();
 assert.deepEqual(marrowField,Object.keys(marrowRigs));
 for(const [name,stats] of Object.entries({
  Fang:[6,6,3,1,6,8,2,2,true],Molt:[8,6,3,2,7,7,2,3,false],Lumen:[5,7,2,1,6,7,3,2,true],Reaper:[7,5,2,2,6,7,2,2,false]
 })){
  const b={name,...library.presets[name]},s=inspectBuild(b);
  assert.equal(s.points,10);
  assert.deepEqual(s.warnings,[]);
  assert.deepEqual([s.hull,s.heat,s.boost,s.swerve,s.moves[3],s.moves[4],s.turns[1],s.turns[2],s.regrow],stats,name);
  for(const id of b.ids)all.add(id);
 }
 assert.equal(all.size,24);
 assert.equal(marrowParts.length,12);
 for(const [id] of marrowParts)assert.ok(all.has(id),id);
 for(const [name,range,reload] of [['Reaper',3,1],['D59 F49 E00 T03 A11 U04',4,2]]){
  const r=race(name,2),[a,b]=r.cars;
  Object.assign(a,{q:2,r:-2});
  Object.assign(b,{q:2+range,r:-2});
  assert.equal(E.targets(a,r,'fire').length,1);
  b.q++;
  assert.equal(E.targets(a,r,'fire').length,0);
  a.ammo=0;
  assert.equal(E.resolveTick(r).race.cars[0].ammo,reload);
 }
});
