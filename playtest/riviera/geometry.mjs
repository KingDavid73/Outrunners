import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import * as E from '../../prototype-engine.js';
import * as B from '../../bots.js';
import {grids,tracks,library} from '../../prototype-data.js';
import {routeAdvance,zone} from '../../track-catalog.mjs';
import {rivieraRigs} from '../../printed-parts.mjs';

// Walk the reverse movement graph from every legal finish. A driver may
// reorient only after actually hitting a wall. No powers or free moves.
export function geometry(track=tracks.riviera){
 const {road,checkpoints,finish,hairpins}=track,goals=[...checkpoints,finish];
 const span=a=>Math.max(...a)-Math.min(...a);
 const width=(span(road.map(p=>p.q+p.r/2))+1)*25;
 const height=(span(road.map(p=>p.r))+4/3)*25*Math.sqrt(3)/2;
 assert.ok(width<=542&&height<=376,'Board exceeds six sheets');
 assert.equal(new Set(road.map(E.key)).size,road.length);
 assert.equal(new Set(hairpins.map(E.key)).size,hairpins.length);
 assert.equal(checkpoints.length,4);
 const slots=grids.riviera[7];
 assert.equal(new Set(slots.map(E.key)).size,8);
 for(const p of slots){
  assert.ok(E.road(p.q,p.r,'riviera')&&p.facing===0);
  assert.ok(goals.every(g=>!E.same(p,g)));
 }
 for(const p of hairpins){
  assert.ok(E.road(p.q,p.r,'riviera'));
  assert.ok(goals.every(g=>!zone(p,g))&&slots.every(s=>!E.same(s,p)));
 }
 for(const g of goals)assert.ok(road.some(p=>E.same(p,g)));
 const id=c=>[c.q,c.r,c.facing,c.routeState].join(',');
 const back=new Map(),reachable=new Set();
 for(const p of road){
  assert.ok(goals.filter(g=>zone(p,g)).length<=1);
  const open=E.legalFacings(p,'riviera');
  assert.ok(open.some(i=>open.some(j=>[2,3,4].includes(E.wrap(i-j)))),'No through route at '+E.key(p));
  for(let facing=0;facing<6;facing++)for(let routeState=0;routeState<goals.length;routeState++){
   const car={...p,facing,routeState,lap:0};
   function link(t){
    if(!back.has(id(t)))back.set(id(t),[]);
    back.get(id(t)).push(id(car));
   }
   let wall=false;
   for(const cmd of E.COMMANDS){
    const dest=E.destination(car,cmd);
    if(!E.road(dest.q,dest.r,'riviera')){wall=true;continue;}
    const end=routeAdvance(car,dest,track);
    if(end.lap)reachable.add(id(car));
    else link(end);
   }
   if(wall)for(const face of E.legalFacings(car,'riviera'))link({...car,facing:face});
  }
 }
 for(const x of reachable)for(const y of back.get(x)??[])reachable.add(y);
 assert.equal(reachable.size,road.length*6*goals.length,'A gate or heading can strand a car');
 // Legal moves only, ignoring other cars and gear caps. From every seat
 // a driver can take the wide way around all the marked inside corners.
 function minimum(start,wide){
  const queue=[{...start,moves:0}],seen=new Set();
  for(const c of queue){
   if(c.lap)return c.moves;
   if(seen.has(id(c)))continue;
   seen.add(id(c));
   for(const cmd of E.COMMANDS){
    const t=E.destination(c,cmd);
    if(!E.road(t.q,t.r,'riviera')||wide&&E.onHairpin(c,t))continue;
    queue.push({...routeAdvance(c,t,track),moves:c.moves+1});
   }
  }
  return Infinity;
 }
 const lengths=slots.map(start=>[minimum(start,false),minimum(start,true)]);
 assert.ok(lengths.every(([short,long])=>short<long&&Number.isFinite(long)));
 console.log('Shortest / unmarked by seat:',lengths.map(x=>x.join('/')).join(', '));
 console.log(road.length,'road hexes,',hairpins.length,'Hairpins,',reachable.size,'reachable states,',width,'×',height.toFixed(1),'mm');
}

export function smoke(){
 // The fourth-gate alley is a through lane. Both marked cells belong
 // to one stack here, so the second cannot force another shift.
 let alley=E.createRace(1,1,'riviera');
 Object.assign(alley.cars[0],{q:-6,r:5,facing:3,gear:4,routeState:3,checkpoint:4,plan:[...'FRFFFF']});
 alley=E.submitPlans(alley);
 while(alley.phase==='actions')alley=E.resolveTick(alley).race;
 const [driver]=alley.cars;
 assert.deepEqual([driver.q,driver.r,driver.facing,driver.routeState,driver.gear],[-7,0,4,4,4]);
 assert.deepEqual(alley.audit.filter(e=>e.type==='hairpin').map(e=>e.forced),[true,false]);
 assert.equal(E.nextRound(alley).cars[0].gear,3);
 // The practice fork demonstrates both price and alternatives. At
 // speed it never erases a movement card or applies overflow damage.
 for(const [action,q,r,forced] of [['pass',0,-5,true],['left',0,-6,false],['right',-1,-4,false]]){
  let practice=E.createRace(1,1,'riviera');
  Object.assign(practice.cars[0],{q:-1,r:-5,facing:0,gear:4,plan:Array(6).fill('F')});
  practice=E.submitPlans(practice);
  const c=practice.cars[0];
  c.action=action;
  assert.ok(E.responseAllowed(c,practice,action));
  const n=E.resolveTick(practice).race;
  const end=n.cars[0];
  assert.deepEqual([end.q,end.r,end.gear,end.hull,!!end.forcedDownshift],[q,r,4,c.hull,forced]);
  if(action==='pass'){
   assert.equal(end.heat,c.heat);
   assert.ok(E.canMove(end,n.tick));
  }
 }
 const local=Object.keys(rivieraRigs);
 assert.equal(local.length,4);
 const builds=local.concat('Kestrel','Dredger','Broadside','Honeybee').map(name=>({name,...library.presets[name]}));
 for(let count=1;count<=8;count++){
  const start=E.createRace(count,1,'riviera','garage','burst',false,builds.slice(0,count));
  let r=B.assignDrivers(start,[...B.profiles,...B.profiles],57129);
  while(r.phase!=='finished'&&r.round<=40){
   r=E.submitPlans(r);
   while(r.phase==='actions'){
    for(const c of r.cars)if(E.canReorder(c,r))B.reorderBot(c,r);
    B.respondBots(r);
    r=E.resolveTick(r,B.botReaction).race;
   }
   if(r.phase==='cleanup')r=B.shiftBots(r);
  }
  assert.equal(r.phase,'finished');
  assert.equal(r.finishedCars[0].lap,1);
  assert.equal(r.cars.length+r.finishedCars.length,count);
  const corners=r.audit.filter(e=>e.type==='hairpin');
  console.log(count,'starters,',r.round,'cycles,',corners.length,'entries,',corners.filter(e=>e.forced).length,'Forced Down');
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){geometry();smoke();}
