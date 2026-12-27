import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks} from './prototype-data.js';
import {aerieParts,aerieRigs} from './printed-parts.mjs';

const ramps=tracks.aerie.ramps;
function ahead(start,n){
 let pos=start;
 for(let i=0;i<n;i++)pos=E.destination(pos,'F');
 return pos;
}
function race({preset,gear=3,count=1,ramp=ramps[0],custom}={}){
 const build=custom?{ids:custom.split(' '),name:'Custom'}:{name:preset,...library.presets[preset]};
 const r=E.createRace(count,1,'aerie',custom||preset?'garage':'basic','burst',false,Array(count).fill(build));
 for(const [i,c] of r.cars.entries()){
  Object.assign(c,ahead(ramp,i),{gear});
  c.plan=Array(E.stackLength(c)).fill('F');
 }
 return E.submitPlans(r);
}
const flights=n=>n.audit.filter(e=>e.type==='rampLaunch');
const pos=({q,r,facing})=>({q,r,facing});

test('Each Aerie ramp requires an aligned Forward and skips two hexes in a single simultaneous move',()=>{
 assert.ok(ramps.length);
 for(const ramp of ramps){
  const r=race({ramp}),c=r.cars[0],end=ahead(c,3);
  assert.ok(E.road(end.q,end.r,'aerie'));
  assert.deepEqual(E.intent(c,0),end);
  for(const diff of [{course:'figure8'},{rampsOff:true},{plan:['L']},{plan:[]},{stalled:true},{wrecked:true},{serviceThisCycle:true},{facing:E.wrap(c.facing+1)}])
   assert.equal(E.launchDestination({...c,...diff},0),null);
  const {race:n,frames}=E.resolveTick(r);
  assert.equal(frames.length,1);
  assert.equal(n.tick,1);
  assert.deepEqual(pos(n.cars[0]),end);
  assert.equal(n.cars[0].heat,1);
  assert.equal(flights(n).length,1);
  assert.deepEqual([flights(n)[0].bank,flights(n)[0].heat],[null,1]);
  assert.equal(n.cars[0].boostUsed,false);
  assert.deepEqual(n.cars[0].plan,c.plan);
 }
});

test('First gear and Lift Fan waive straight Launch heat. A fatal payment wrecks the car on the ramp',()=>{
 for(const options of [{gear:1},{preset:'Thunderhead'},{preset:'Nightjar'}]){
  const n=E.resolveTick(race(options)).race;
  assert.equal(n.cars[0].heat,0);
  assert.equal(flights(n)[0].heat,0);
 }
 for(const hull of [1,2]){
  const r=race(),c=r.cars[0];
  Object.assign(c,{hull,heat:c.heatCap});
  const n=E.resolveTick(r).race;
  assert.equal(n.cars[0].forcedDownshift,true);
  assert.equal(n.cars[0].hull,hull-1);
  assert.equal(flights(n).length,hull-1);
  assert.deepEqual(pos(n.cars[0]),hull===1?pos(c):ahead(c,3));
 }
});

test('Brake, ordinary Swerve, Burst, Boost and cooling follow the ground route',()=>{
 for(const action of ['brake','left','right','burst','boost','vent','coolant']){
  const moveCount=({brake:0,boost:2,burst:3})[action]??1;
  const r=race({preset:'Handling',ramp:moveCount>1?ramps[1]:ramps[0]}),c=r.cars[0];
  Object.assign(c,{action,heat:2,tuning:action==='coolant'?'coolant':'burst'});
  assert.equal(E.responseAllowed(c,r,action),true);
  assert.equal(E.launchDestination(c,0,true),null);
  const first=action==='brake'?pos(c):E.destination(c,({left:'L',right:'R'})[action]??'F');
  assert.deepEqual(E.intent(c,0,true),first);
  const {race:n}=E.resolveTick(r);
  assert.equal(flights(n).length,0,action);
  assert.deepEqual(pos(n.cars[0]),moveCount>1?ahead(c,moveCount):first);
  assert.equal(n.cars[0].heat,({brake:3,left:4,right:4,boost:5,burst:5,vent:0,coolant:0})[action],action);
 }
});

test('Shots and Draft cannot also Launch. A bonus move onto a ramp waits for the next reveal',()=>{
 for(const [preset,action] of [['Kestrel','fire'],['Nightjar','chargePulse'],['Thunderhead','draft']]){
  const r=race({preset,count:2,ramp:ramps[1]}),[c,target]=r.cars;
  if(action==='draft')Object.assign(target,ahead(c,2));
  Object.assign(c,{action,pulseTarget:target.id});
  assert.ok(E.responseAllowed(c,r,action));
  const expected=action==='draft'?pos(E.draftDestination(c,r)):ahead(c,1);
  assert.deepEqual(expected,ahead(c,action==='draft'?2:1));
  const n=E.resolveTick(r).race;
  assert.equal(flights(n).length,0);
  assert.deepEqual(pos(n.cars[0]),expected);
  if(action==='draft')assert.ok(n.cars[0].draftShift);
  else assert.equal(n.cars[0].ammo,c.ammo-1);
 }
 const r=race(),c=r.cars[0];
 Object.assign(c,ahead({...c,facing:E.wrap(c.facing+3)},2),{facing:c.facing,action:'boost'});
 const n=E.resolveTick(r).race;
 assert.deepEqual(pos(n.cars[0]),ramps[0]);
 assert.equal(flights(n).length,0);
 assert.equal(flights(E.resolveTick(n).race).length,1);
});

test('Launch skips occupied hexes and the landing heading decides whether contact is head-on',()=>{
 for(const action of ['pass','left']){
  const r=race({preset:'Kestrel',count:4,ramp:ramps[1]}),[pilot,first,second,last]=r.cars;
  pilot.action=action;
  for(const c of [first,second,last])c.stalled=true;
  last.facing=E.wrap(pilot.facing+2);
  assert.deepEqual(E.predictedConflicts(r).map(x=>x.ids),[[pilot.id,last.id]]);
  const n=E.resolveTick(r).race,damage=action==='pass'?1:2;
  assert.deepEqual(n.cars.map(c=>c.maxHull-c.hull),[damage,0,0,damage]);
  assert.equal(n.cars[0].stalled,action==='left');
  assert.ok(E.same(n.cars[0],last));
  assert.ok(n.audit.some(e=>e.type===(action==='pass'?'rub':'headOn')));
 }
});

test('Bank pays a Swerve instead of Launch, keeps the landing hex and turns before contact',()=>{
 for(const action of ['left','right']){
  const r=race({preset:'Kestrel'}),c=r.cars[0];
  c.action=action;
  const end={...ahead(c,3),facing:E.wrap(c.facing+(action==='left'?-1:1))};
  assert.deepEqual(E.intent(c,0,true),end);
  const n=E.resolveTick(r).race;
  assert.deepEqual(pos(n.cars[0]),end);
  assert.equal(n.cars[0].swerveUsed,true);
  assert.equal(n.cars[0].heat,1);
  assert.equal(flights(n)[0].bank,action);
  for(const change of [{gear:5},{swerveUsed:true}]){
   const blocked={...c,...change};
   assert.equal(E.responseAllowed(blocked,r,action),false);
   assert.equal(E.launchDestination(blocked,0,true),null);
  }
 }
 const r=race({custom:'D21 F12 E06 T00 A00 U00'});
 r.cars[0].action='left';
 assert.equal(E.resolveTick(r).race.cars[0].heat,2);
});

test('Bank inherits Hairpin and Focus. Pass can use Redline without suppressing a Launch',()=>{
 const hairpin=race({preset:'Kestrel'});
 Object.assign(hairpin.cars[0],{action:'right',activate:true,heat:4});
 const h=E.resolveTick(hairpin).race.cars[0];
 assert.deepEqual([h.heat,h.swerveUsed,h.spentCard],[2,false,true]);
 const focus=race({custom:'D12 F12 E00 T00 A00 U00'});
 Object.assign(focus.cars[0],{action:'right',focus:1,spend:1});
 const f=E.resolveTick(focus).race.cars[0];
 assert.deepEqual([f.heat,f.swerveUsed,f.focus],[0,true,0]);
 const red=race({preset:'Bandolier'});
 Object.assign(red.cars[0],{activate:true,heat:7,hull:1});
 const n=E.resolveTick(red).race;
 assert.deepEqual([n.cars[0].heat,n.cars[0].hull,n.cars[0].forcedDownshift,flights(n).length],[7,1,false,1]);
});

test('The four rigs use all local cards and fit the same ten-point budget',()=>{
 const seen=new Set(),signatures=new Set();
 for(const preset of Object.keys(aerieRigs)){
  const c=race({preset}).cars[0];
  assert.equal(c.buildIds.reduce((sum,id)=>sum+library.parts[id].points,0),10);
  assert.ok(library.signatures[c.card]);
  signatures.add(c.card);
  for(const id of c.buildIds)seen.add(id);
 }
 assert.equal(signatures.size,4);
 assert.equal(seen.size,24);
 for(const [id] of aerieParts)assert.ok(seen.has(id),id);
});

test('Aerie equipment still works on a legacy circuit. A matching coordinate alone cannot open a ramp',()=>{
 const rigs=Object.keys(aerieRigs).map(name=>({name,...library.presets[name]}));
 const r=E.createRace(4,1,'ring','garage','burst',false,rigs);
 const [k,t,h,n]=r.cars;
 assert.deepEqual([k.maxHull,k.heatCap,t.maxHull,t.heatCap,h.maxHull,h.heatCap,n.maxHull,n.heatCap],[5,7,8,6,6,5,7,5]);
 assert.equal(E.stackLength({...k,gear:5}),8);
 assert.equal(E.turnCap({...n,gear:2}),3);
 assert.equal(E.turnCap({...n,gear:5}),0);
 Object.assign(k,ramps[0],{gear:3,plan:['F'],action:'left'});
 assert.deepEqual(E.intent(k,0),ahead(k,1));
 assert.deepEqual(E.intent(k,0,true),E.destination(k,'L'));
 Object.assign(t,{q:6,r:-1,facing:1,gear:3,checkpoint:1,started:true,heat:4,plan:['F']});
 const cooled=E.resolveTick({...r,phase:'actions',cars:[t]}).race.cars[0];
 assert.deepEqual([cooled.checkpoint,cooled.heat],[2,2]);
 Object.assign(h,{gear:2,heat:4,draftShift:true});
 Object.assign(n,{gear:2,heat:4});
 const shifted=E.nextRound({...r,phase:'cleanup'},{[h.id]:1,[n.id]:1});
 assert.deepEqual(shifted.cars.slice(2).map(c=>[c.gear,c.heat]),[[3,3],[3,4]]);
});

test('Belfry and Tavi hold a Rub heading through gear 3. Keel Guard reduces head-on damage and still stops',()=>{
 for(const preset of ['Thunderhead','Harrier','Nightjar'])for(const gear of [3,4]){
  const r=race({preset,gear,count:2}),[c,other]=r.cars;
  const headOn=preset==='Nightjar';
  Object.assign(other,ahead(c,3),{facing:E.wrap(c.facing+(headOn?3:1)),stalled:true});
  const result=E.resolveTick(r).race.cars[0];
  assert.equal(result.hull,c.maxHull-1);
  assert.equal(result.stalled,headOn);
  assert.equal(result.facing,headOn||gear===3?c.facing:other.facing);
 }
});
