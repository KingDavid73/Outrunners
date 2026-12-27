import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import * as E from '../../prototype-engine.js';
import * as B from '../../bots.js';
import {grids,tracks,library} from '../../prototype-data.js';
import {routeAdvance,zone} from '../../track-catalog.mjs';
import {mireRigs} from '../../printed-parts.mjs';

// Walk the reverse movement graph from every legal finish. A driver may
// reorient only after actually hitting a wall. No powers or free moves.
export function geometry(track=tracks.mire){
 const {road,checkpoints,finish,bog}=track,goals=[...checkpoints,finish];
 const span=a=>Math.max(...a)-Math.min(...a);
 const width=(span(road.map(p=>p.q+p.r/2))+1)*25;
 const height=(span(road.map(p=>p.r))+4/3)*25*Math.sqrt(3)/2;
 assert.ok(width<=542&&height<=376,'Board exceeds six sheets');
 assert.equal(new Set(road.map(E.key)).size,road.length);
 assert.equal(new Set(bog.map(E.key)).size,bog.length);
 assert.equal(checkpoints.length,4);
 const slots=grids.mire[7];
 assert.equal(new Set(slots.map(E.key)).size,8);
 for(const p of slots){
  assert.ok(E.road(p.q,p.r,'mire')&&p.facing===0);
  assert.ok(goals.every(g=>!E.same(p,g)));
 }
 for(const p of bog){
  assert.ok(E.road(p.q,p.r,'mire'));
  assert.ok(goals.every(g=>!zone(p,g))&&slots.every(s=>!E.same(s,p)));
 }
 for(const g of goals)assert.ok(road.some(p=>E.same(p,g)));
 const id=c=>[c.q,c.r,c.facing,c.routeState].join(',');
 const back=new Map(),reachable=new Set();
 for(const p of road){
  assert.ok(goals.filter(g=>zone(p,g)).length<=1);
  const open=E.legalFacings(p,'mire');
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
    if(!E.road(dest.q,dest.r,'mire')){wall=true;continue;}
    const end=routeAdvance(car,dest,track);
    if(end.lap)reachable.add(id(car));
    else link(end);
   }
   if(wall)for(const face of E.legalFacings(car,'mire'))link({...car,facing:face});
  }
 }
 for(const x of reachable)for(const y of back.get(x)??[])reachable.add(y);
 assert.equal(reachable.size,road.length*6*goals.length,'A gate or heading can strand a car');
 // Legal moves only, ignoring other cars and gear caps. From every seat
 // a driver can finish without crossing the Bog.
 function minimum(start,wide){
  const queue=[{...start,moves:0}],seen=new Set();
  for(const c of queue){
   if(c.lap)return c.moves;
   if(seen.has(id(c)))continue;
   seen.add(id(c));
   for(const cmd of E.COMMANDS){
    const t=E.destination(c,cmd);
    if(!E.road(t.q,t.r,'mire')||wide&&E.onBog(c,t))continue;
    queue.push({...routeAdvance(c,t,track),moves:c.moves+1});
   }
  }
  return Infinity;
 }
 const lengths=slots.map(start=>[minimum(start,false),minimum(start,true)]);
 assert.ok(lengths.every(([short,long])=>short<long&&Number.isFinite(long)));
 console.log('Shortest / unmarked by seat:',lengths.map(x=>x.join('/')).join(', '));
 console.log(road.length,'road hexes,',bog.length,'Bog hexes,',reachable.size,'reachable states,',width,'×',height.toFixed(1),'mm');
}

export function smoke(){
 // Both practice rows enter the same Bog, once on the revealed move
 // and once on the first bonus. Starting in Bog does not end a stack.
 for(const q of [-1,-2])for(const name of ['Moonshine','Grits']){
  let practice=E.createRace(1,1,'mire','garage','burst',false,[{name,...library.presets[name]}]);
  const c=practice.cars[0];
  Object.assign(c,{q,r:-4,facing:0,gear:3,plan:Array(5).fill('F')});
  practice=E.submitPlans(practice);
  for(const off of [false,true]){
   const decision=structuredClone({...practice,seed:57129,mireOff:off});
   decision.cars[0].profile='Reckless';
   B.respondBots(decision);
   // Save Burst when its extra distance is unavailable. Paddle can
   // still take the full line, just as on the ordinary-road control.
   assert.equal(decision.cars[0].action,off||name==='Grits'?'burst':q===-1?'pass':'boost');
  }
  const driver=practice.cars[0];
  driver.action='burst';
  assert.ok(E.responseAllowed(driver,practice,driver.action));
  const n=E.resolveTick(practice).race;
  const check=n.audit.find(e=>e.type==='bog'),end=n.cars[0];
  assert.deepEqual([check.q,check.r,check.extraIndex,check.blocked],[0,-4,-1-q,name==='Moonshine']);
  assert.equal(end.q,name==='Grits'?q+3:0);
  assert.ok(end.specialSpent&&end.boostUsed&&E.canMove(end,n.tick));
  assert.equal(E.resolveTick(n).race.cars[0].q,end.q+1);
 }
 const local=Object.keys(mireRigs);
 assert.equal(local.length,4);
 const builds=local.concat('Kestrel','Dredger','Broadside','Honeybee').map(name=>({name,...library.presets[name]}));
 for(let count=1;count<=8;count++){
  const start=E.createRace(count,1,'mire','garage','burst',false,builds.slice(0,count));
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
  const events=r.audit.filter(e=>e.type==='bog');
  console.log(count,'starters,',r.round,'cycles,',events.length,'Bog entries,',events.filter(e=>e.blocked).length,'bonuses blocked');
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){geometry();smoke();}
