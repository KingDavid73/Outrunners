import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {tracks,library,actionCost} from './prototype-data.js';
import {cinderParts,cinderRigs} from './printed-parts.mjs';

const seeker='D01 F04 E00 T00 A00 U04',plain='D01 F04 E00 T00 A00 U00';
const events=(r,type)=>r.audit.filter(e=>e.type===type);
function race(ids,course='cinder'){
 const field=ids.map(line=>line.includes(' ')?{name:'Custom',ids:line.split(' ')}:{name:line,...library.presets[line]});
 const r=E.createRace(field.length,1,course,'garage','burst',false,field);
 for(const [i,c] of r.cars.entries())Object.assign(c,{q:-6+2*i,r:-1,facing:0,gear:3,plan:Array(5).fill('F')});
 return E.submitPlans(r);
}
function lock(r,action='fire'){
 Object.assign(r.cars[0],{action,pulseTarget:2});
 assert.ok(E.responseAllowed(r.cars[0],r,action));
 return r;
}

test('One Exposed bonus per volley, before Guard and armor, including zero damage and the comparison control',()=>{
 for(const [off,guard,shield,expected] of [[false,1,true,1],[false,0,false,5],[true,1,true,0]]){
  const r=lock(race([seeker,shield?'D10 F04 E00 T00 A03 U00':plain]));
  r.cinderOff=off;
  Object.assign(r.cars[1],{focus:guard,guard:!!guard});
  r.cars.push({...E.clone(r.cars[0]),id:3});
  const n=E.resolveTick(r).race,[event]=events(n,'exposed');
  assert.equal(events(n,'exposed').length,1);
  assert.deepEqual([event.hits,event.base,event.bonus,event.prevented,event.damage,event.hullLost],[2,4,off?0:1,guard+(shield?3:0),expected,expected]);
  assert.equal(n.cars[1].hull,6-expected);
 }
});

test('Only a hit on the final hex counts. Shots into and out of the strip, misses, jams and dodges',()=>{
 for(const [q,action,target,loss,exposed] of [
  [-5,'pass',plain,3,true],[-2,'pass',plain,2,false],[-4,'boost',plain,0,false],
  [-4,'brake','D01 F04 E00 T00 A08 U00',0,false],[-4,'right','D08 F04 E00 T00 A00 U00',0,false]
 ]){
  const r=race([seeker,target]);
  r.cars[0].q=q-2;
  Object.assign(r.cars[1],{q,action});
  const n=E.resolveTick(lock(r)).race;
  assert.equal(n.cars[0].ammo,1);
  assert.equal(n.cars[1].hull,6-loss);
  assert.equal(events(n,'exposed').length,Number(exposed));
 }
});

test('A Boost can leave a crosshair before a valid Seeker hit. Passing through the hex costs nothing',()=>{
 const r=race([seeker,plain]);
 r.cars[0].q=-4;
 Object.assign(r.cars[1],{q:-3,action:'boost'});
 const {race:n,frames}=E.resolveTick(lock(r));
 assert.deepEqual(frames.map(f=>E.onExposed(f.cars[1])),[true,false]);
 assert.equal(events(n,'landed').length,1);
 assert.equal(events(n,'exposed').length,0);
 assert.equal(n.cars[1].hull,4);
});

test('Cannon and Pulse both use Exposed. A target wrecked by contact is no longer a Pulse hit',()=>{
 for(const [u,hull,expected] of [['U05',6,4],['U03',6,3],['U03',1,0]]){
  const r=race([seeker.replace('U04',u),plain]),[gun,target]=r.cars;
  target.hull=hull;
  target.action='brake';
  if(u==='U03')gun.q++;
  const n=E.resolveTick(lock(r,u==='U03'?'chargePulse':'fire')).race;
  assert.equal(events(n,'exposed')[0]?.damage??0,expected);
  assert.equal(events(n,'pulseMiss').length,Number(hull===1));
 }
});

test('A one-hull Last Stand save grants no damaging-shot reward. Losing hull still qualifies',()=>{
 for(const hull of [1,2]){
  const r=lock(race(['D01 F04 E00 T00 A04 U04',plain]));
  Object.assign(r.cars[1],{activate:true,card:'Last Stand',exception:'Tank',hull});
  const n=E.resolveTick(r).race;
  assert.equal(n.cars[1].hull,1);
  assert.equal(events(n,'exposed')[0].hullLost,hull-1);
  assert.equal(events(n,'prize').length,hull-1);
 }
});

test('Every Depot reloads a charged weapon on entry only. No charges appear on unarmed cars',()=>{
 for(const hex of tracks.cinder.depots){
  const facing=E.DIRECTIONS.findIndex(([dq,dr])=>E.road(hex.q-dq,hex.r-dr,'cinder'));
  const [dq,dr]=E.DIRECTIONS[facing];
  for(const [u,ammo,off,expect] of [['U03',0,false,1],['U04',1,false,2],['U05',2,false,2],['U04',1,true,1],['U00',undefined,false,undefined]]){
   const r=race([seeker.replace('U04',u)]),c=r.cars[0];
   r.cinderOff=off;
   Object.assign(c,{q:hex.q-dq,r:hex.r-dr,facing,ammo});
   assert.ok(E.onDepot(c,hex)&&!E.onExposed(c,hex));
   const n=E.resolveTick(r).race;
   assert.equal(n.cars[0].ammo,expect);
   assert.equal(events(n,'depot')[0].reloaded,(expect??0)-(ammo??0));
   n.cars[0].action='brake';
   assert.equal(events(E.resolveTick(n).race,'depot').length,1);
  }
 }
});

test('Bonus moves and ammo spent before travel count. Blocked swaps, wrecks and stationary cars cannot reload',()=>{
 for(const mode of ['boost','fire','swap','stopped','wreck']){
  const r=race([seeker,plain]),[a,b]=r.cars;
  Object.assign(a,{q:-2,r:-2,ammo:1});
  Object.assign(b,{q:-1,r:-2,facing:3,stalled:true});
  if(mode==='boost'){a.q--;a.action='boost';b.q=2;}
  if(mode==='fire'){b.q=0;b.facing=0;b.stalled=false;lock(r);}
  if(mode==='swap')b.stalled=false;
  if(mode==='wreck')a.hull=2;
  const n=E.resolveTick(r).race,[e]=events(n,'depot');
  if(mode==='swap'){assert.equal(e,undefined);continue;}
  assert.deepEqual([e.extraIndex,e.wreckedOnArrival,e.reloaded,e.ammoBefore],[Number(mode==='boost'),mode==='wreck',Number(mode!=='wreck'),Number(mode!=='fire')],mode);
  if(['wreck','stopped'].includes(mode))assert.ok(n.audit.indexOf(e)>n.audit.findIndex(e=>e.type==='headOn'));
 }
});

test('Four independent 10-point rigs use all twelve parts and match the printed dashboard limits',()=>{
 const all=new Set();
 for(const [name,stats] of Object.entries({
  Broadside:[6,6,2,2,3,2],Scrapper:[8,5,2,2,3,1],Deadeye:[6,7,3,2,2,2],Wrecker:[7,6,2,3,2,2]
 })){
  const c=race([name]).cars[0];
  assert.deepEqual([c.maxHull,c.heatCap,E.turnCap({...c,gear:2}),E.turnCap(c),actionCost(c,'boost'),actionCost(c,'left')],stats,name);
  assert.equal(c.buildIds.reduce((sum,id)=>sum+library.parts[id].points,0),10);
  for(const id of c.buildIds)all.add(id);
  assert.ok(cinderRigs[name]&&library.signatures[c.card]);
 }
 assert.equal(all.size,24);
 assert.equal(cinderParts.length,12);
 for(const [id] of cinderParts)assert.ok(all.has(id),id);
});

test('Plated blocks only the bonus and never stacks. Armor still applies once',()=>{
 for(const target of ['Broadside','Deadeye','Wrecker','D30 F18 E00 T00 A14 U00','D30 F18 E00 T00 A06 U00']){
  const r=lock(race([seeker,target]));
  const [entry]=events(E.resolveTick(r).race,'exposed');
  assert.deepEqual([entry.plated,entry.bonus,entry.base,entry.hullLost],[true,0,2,target.includes('A06')?0:2],target);
 }
});

test('Aim, severe damage prevention and cooling stack across slots on legacy tracks',()=>{
 const r=race(['D28 F04 E08 T03 A00 U04',plain],'ring');
 Object.assign(r.cars[0],{q:0,r:-7});
 Object.assign(r.cars[1],{q:4,r:-7});
 assert.equal(E.targets(r.cars[0],r,'fire').length,1);
 assert.equal(E.resolveTick(lock(r)).race.cars[1].hull,4);
 const pair=race(['D29 F04 E00 T00 A07 U00',plain]);
 pair.cars[1].facing=3;
 const result=E.resolveTick(pair).race;
 assert.deepEqual(result.cars.map(c=>[c.hull,c.stalled]),[[6,true],[4,true]]);
 for(const [name,removed] of [['Broadside',3],['Scrapper',1],['D28 F04 E08 T03 A00 U11',4]]){
  const lap=race([name],'ring');
  Object.assign(lap.cars[0],{q:7,r:-1,facing:1,started:true,checkpoint:1,heat:4});
  assert.equal(E.resolveTick(lap).race.cars[0].heat,4-removed);
 }
 for(const name of ['Wrecker','Broadside','D31 F04 E00 T08 A00 U00']){
  const shift=race([name]);
  Object.assign(shift.cars[0],{draftShift:true,heat:4});
  assert.equal(E.nextRound({...shift,phase:'cleanup'},{1:1}).cars[0].heat,name.includes('T08')?2:3);
 }
});

test('Slag Tires protect once on a wall without clearing the stop or heat',()=>{
 const r=race(['Broadside']);
 const c=r.cars[0];
 Object.assign(c,{q:-4,r:-2,facing:5});
 assert.ok(!E.road(c.q+1,c.r-1,'cinder'));
 const n=E.resolveTick(r).race;
 assert.deepEqual([n.cars[0].heat,n.cars[0].stalled,n.cars[0].hull],[1,true,6]);
 assert.ok(n.log.some(e=>e.message.includes('Slag Tires')));
 c.wallSaved=true;
 assert.equal(E.resolveTick(r).race.cars[0].hull,5);
});
