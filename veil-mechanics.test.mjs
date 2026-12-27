import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks} from './prototype-data.js';
import {veilParts,veilRigs} from './printed-parts.mjs';
import {veilField,inspectBuild} from './garage-stats.js';

const events=(r,type)=>r.audit.filter(e=>e.type===type);
const pos=({q,r,facing})=>[q,r,facing];
function race(name='Vigil',count=2,{course='veil',gear=3,signature}={}){
 const b=name.includes(' ')?{name:'Custom',ids:name.split(' ')}:{name,...library.presets[name]};
 if(signature)b.signature=signature;
 const r=E.createRace(count,1,course,'garage','burst',false,Array(count).fill(b));
 for(const [i,c] of r.cars.entries()){
  const [q,d,facing]=[[-1,-3,0],[0,-4,1],[1,-3,3]][i];
  Object.assign(c,{q,r:d,facing,gear,heat:gear===1?0:2});
  c.plan=Array(E.stackLength(c)).fill('F');
 }
 return E.submitPlans(r);
}

test('Each Mist tile is road. Lantern checks a fresh entry, even without any other car',()=>{
 const {mist,finish,checkpoints}=tracks.veil;
 assert.ok(mist.length);
 for(const tile of mist){
  assert.ok(E.road(tile.q,tile.r,'veil'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(p.q-tile.q,p.r-tile.r)>1));
  const r=race('Vigil',1),a=r.cars[0];
  const facing=E.DIRECTIONS.findIndex(([dq,dr])=>E.road(tile.q-dq,tile.r-dr,'veil'));
  const [dq,dr]=E.DIRECTIONS[facing];
  Object.assign(a,{q:tile.q-dq,r:tile.r-dr,facing});
  assert.ok(E.onMist(a,tile));
  const n=E.resolveTick(r).race;
  assert.deepEqual(events(n,'lantern').map(e=>[e.q,e.r,e.heatBefore,e.cooled]),[[tile.q,tile.r,2,1]]);
  assert.equal(events(n,'mist').length,0);
  assert.equal(n.cars[0].heat,1);
 }
});

test('A two-car Rub in Mist causes no damage or heading change. Sharing still blocks both upshifts',()=>{
 for(const off of [false,true]){
  const r=race();
  r.veilOff=off;
  const n=E.resolveTick(r).race;
  assert.deepEqual(events(n,'mist').map(e=>[e.ids,e.active,e.off]),[[[1,2],!off,off]]);
  assert.equal(events(n,'rub').length,Number(off));
  assert.deepEqual(n.cars.map(pos),[[0,-3,Number(off)],[0,-3,Number(!off)]]);
  assert.ok(n.cars.every(c=>!c.stalled&&c.hull===c.maxHull-Number(off)&&c.heat===(off?2:1)));
  const u=E.nextRound({...n,phase:'cleanup'},{1:1,2:1});
  assert.ok(u.cars.every(c=>c.gear===3));
 }
});

test('Outside Mist or away from Veil a normal Rub turns cars and cancels bonus movement',()=>{
 for(const course of ['veil','aurum']){
  const r=race('Vigil',2,{course}),[a,b]=r.cars;
  Object.assign(a,{q:1,action:'boost'});
  b.q=2;
  const n=E.resolveTick(r).race;
  assert.deepEqual(n.cars.map(pos),[[2,-3,1],[2,-3,0]]);
  assert.equal(events(n,'rub').length,1);
  assert.equal(events(n,'mist').length,0);
  assert.equal(events(n,'lantern').length,0);
 }
});

test('Both cars keep their bonuses, even with no Lantern. Wrecking Ball and Freight Train have no Rub to modify',()=>{
 const r=race('Knell',2,{gear:4});
 for(const c of r.cars)Object.assign(c,{action:'boost',activate:true,heat:0});
 const {frames,race:n}=E.resolveTick(r);
 assert.deepEqual(frames[0].cars.map(pos),[[0,-3,0],[0,-3,1]]);
 assert.deepEqual(n.cars.map(pos),[[1,-3,0],[0,-2,1]]);
 assert.ok(n.cars.every(c=>c.hull===c.maxHull&&c.heat===3&&c.boostUsed&&c.spentCard));
 for(const kind of ['rub','smash','freight','rubDamage','pair'])assert.equal(events(n,kind).length,0);
});

test('Stopped survivors still cool on head-ons and pileups. Wrecks do not. Swaps remain blocked',()=>{
 for(const mode of ['headOn','pileup','swap']){
  const r=race('Vigil',mode==='pileup'?3:2),[a,b]=r.cars;
  a.hull=2;
  if(mode!=='pileup')Object.assign(b,{q:mode==='swap'?0:1,r:-3,facing:3});
  const n=E.resolveTick(r).race;
  assert.ok(n.cars.every(c=>c.stalled));
  assert.ok(n.cars[0].wrecked);
  assert.equal(events(n,'mist').length,0);
  assert.equal(events(n,mode==='pileup'?'pileup':'headOn').length,1);
  if(mode==='swap'){
   assert.deepEqual(n.cars.map(pos),r.cars.map(pos));
   assert.equal(events(n,'lantern').length,0);
  }else{
   assert.deepEqual(events(n,'lantern').map(e=>e.cooled),r.cars.map((_,i)=>Number(i>0)));
   assert.equal(n.cars[0].heat,2);
  }
 }
});

test('Lantern cools once per entered Mist tile, including bonus hexes. Multiple copies never stack',()=>{
 for(const name of ['Vigil','Glimmer','D64 F54 E00 T00 A00 U20','Requiem']){
  const lantern=name!=='Requiem',r=race(name,1);
  Object.assign(r.cars[0],{q:3,action:'boost',heat:1});
  const {race:n,frames}=E.resolveTick(r);
  assert.deepEqual(events(n,'lantern').map(e=>[e.q,e.extraIndex,e.lantern,e.cooled]),
   [[4,0,lantern,Number(lantern)],[5,1,lantern,Number(lantern)]]);
  assert.equal(frames[0].cars[0].heat-n.cars[0].heat,Number(lantern));
 }
 const r=race('Vigil',1);
 Object.assign(r.cars[0],{q:3,action:'boost',heat:6});
 const n=E.resolveTick(r).race,c=n.cars[0];
 assert.deepEqual([c.heat,c.hull,c.forcedDownshift],[4,6,true]);
});

test('A waiting car in Mist can avoid a Rub but never receives cooling for holding position',()=>{
 for(const mode of ['brake','empty','stalled']){
  const r=race(),b=r.cars[1];
  b.r=-3;
  if(mode==='brake')b.action='brake';
  if(mode==='empty')b.plan=[];
  if(mode==='stalled')b.stalled=true;
  const n=E.resolveTick(r).race;
  assert.deepEqual(events(n,'lantern').map(e=>e.car),[1]);
  assert.equal(n.cars[1].heat,mode==='brake'?3:2);
  assert.ok(n.cars.every(c=>c.hull===c.maxHull));
 }
});

test('A bonus can enter Mist with a stationary rival and then continue on the next bonus',()=>{
 const r=race(),[a,b]=r.cars;
 Object.assign(a,{q:-2,action:'burst'});
 Object.assign(b,{r:-3,plan:[]});
 const {frames,race:n}=E.resolveTick(r);
 assert.deepEqual(frames.map(f=>f.cars[0].q),[-1,0,1]);
 assert.deepEqual(events(n,'mist').map(e=>e.extraIndex),[1]);
 assert.deepEqual(events(n,'lantern').map(e=>[e.extraIndex,e.cooled]),[[1,1]]);
 assert.equal(events(n,'rub').length,0);
});

test('Gear 1 uses ordinary low-speed contact, while a mixed-speed pair can pass through the Mist',()=>{
 for(const sameGear of [true,false]){
  const r=race('Vigil',2,{gear:1});
  if(!sameGear)Object.assign(r.cars[1],{gear:3,plan:Array(5).fill('F'),heat:1});
  const n=E.resolveTick(r).race;
  assert.equal(events(n,'lowSpeedContact').length,Number(sameGear));
  assert.equal(events(n,'mist').length,Number(!sameGear));
  assert.deepEqual(events(n,'lantern').map(e=>e.cooled),[0,Number(!sameGear)]);
  assert.ok(n.cars.every(c=>!c.heat&&c.hull===c.maxHull));
 }
});

test('A harmless landing in Mist never clears a separate blocked swap on the same hex',()=>{
 const r=race('Vigil',3),[a,,c]=r.cars;
 Object.assign(a,{q:0,facing:0});
 Object.assign(c,{q:1,facing:3});
 const n=E.resolveTick(r).race;
 assert.equal(events(n,'headOn').length,1);
 assert.deepEqual(events(n,'mist').map(e=>e.ids),[[1,2]]);
 assert.deepEqual(n.cars.map(v=>[v.q,v.hull,v.stalled]),[[0,5,true],[0,7,false],[1,5,true]]);
 assert.deepEqual(events(n,'lantern').map(e=>e.car),[2]);
});

test('A shared Mist hex is still a legal shot destination. Damage and ammo are unchanged',()=>{
 const r=race('D64 F54 E00 T00 A00 U04',3),[a,,c]=r.cars;
 Object.assign(c,{q:-2,r:-3,facing:0,action:'fire',pulseTarget:1});
 const n=E.resolveTick(r).race;
 assert.equal(events(n,'mist').length,1);
 assert.equal(events(n,'landed').length,1);
 assert.deepEqual(n.cars.map(v=>v.hull),[a.hull-2,a.hull,a.hull]);
 assert.equal(n.cars[2].ammo,1);
});

test('Mist consumes no contact defenses and does not ask Ash to spend Focus',()=>{
 const r=race('D13 F54 E00 T00 A02 U06');
 r.cars.forEach(c=>c.focus=2);
 const n=E.resolveTick(r,()=>assert.fail('No contact prompt in Mist')).race;
 assert.ok(n.cars.every(c=>c.focus===2&&!c.bumperUsed));
});

test('Four ten-point rigs use all twelve cards. Vell reloads, Dirge cools and Wick travels without creating Mist',()=>{
 const all=new Set();
 assert.deepEqual(veilField,Object.keys(veilRigs));
 for(const [name,stats] of Object.entries({
  Vigil:[7,6,2,2,6,7,3,3,true],Knell:[8,5,3,1,7,7,2,2,false],Glimmer:[5,7,3,1,6,8,2,2,true],Requiem:[6,6,2,2,6,7,2,2,false]
 })){
  const b={name,...library.presets[name]},s=inspectBuild(b);
  assert.equal(s.points,10);
  assert.deepEqual(s.warnings,[]);
  assert.deepEqual([s.hull,s.heat,s.boost,s.swerve,s.moves[3],s.moves[4],s.turns[1],s.turns[2],s.lantern],stats,name);
  for(const id of b.ids)all.add(id);
 }
 assert.equal(all.size,24);
 assert.equal(veilParts.length,12);
 for(const [id] of veilParts)assert.ok(all.has(id),id);
 for(const name of ['Requiem','Glimmer']){
  const r=race(name,1,{course:'ring'});
  Object.assign(r.cars[0],{q:7,r:-1,facing:1,checkpoint:1,started:true,heat:5,ammo:0});
  const n=E.resolveTick(r).race;
  assert.deepEqual([n.cars[0].ammo,n.cars[0].heat],name==='Requiem'?[1,3]:[0,4]);
  assert.equal(events(n,'lantern').length,0);
 }
});
