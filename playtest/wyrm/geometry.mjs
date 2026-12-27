import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import * as E from '../../prototype-engine.js';
import * as B from '../../bots.js';
import {grids,tracks,library} from '../../prototype-data.js';
import {routeAdvance,zone} from '../../track-catalog.mjs';
import {wyrmRigs} from '../../printed-parts.mjs';

// Walk the reverse movement graph from every legal finish. A driver may
// reorient only after actually hitting a wall. No powers or free moves.
export function geometry(track=tracks.wyrm){
 const {road,checkpoints,finish,runes}=track,goals=[...checkpoints,finish];
 const span=a=>Math.max(...a)-Math.min(...a);
 const width=(span(road.map(p=>p.q+p.r/2))+1)*25;
 const height=(span(road.map(p=>p.r))+4/3)*25*Math.sqrt(3)/2;
 assert.ok(width<=542&&height<=376,'Board exceeds six sheets');
 assert.equal(new Set(road.map(E.key)).size,road.length);
 assert.equal(new Set(runes.map(E.key)).size,runes.length);
 assert.equal(checkpoints.length,4);
 const slots=grids.wyrm[7];
 assert.equal(new Set(slots.map(E.key)).size,8);
 for(const p of slots){
  assert.ok(E.road(p.q,p.r,'wyrm')&&p.facing===0);
  assert.ok(goals.every(g=>!E.same(p,g)));
 }
 for(const p of runes){
  assert.ok(E.road(p.q,p.r,'wyrm'));
  assert.ok(goals.every(g=>!zone(p,g))&&slots.every(s=>!E.same(s,p)));
 }
 for(const g of goals)assert.ok(road.some(p=>E.same(p,g)));
 const id=c=>[c.q,c.r,c.facing,c.routeState].join(',');
 const back=new Map(),reachable=new Set();
 for(const p of road){
  assert.ok(goals.filter(g=>zone(p,g)).length<=1);
  for(let facing=0;facing<6;facing++)for(let routeState=0;routeState<goals.length;routeState++){
   const car={...p,facing,routeState,lap:0};
   function link(t){
    if(!back.has(id(t)))back.set(id(t),[]);
    back.get(id(t)).push(id(car));
   }
   let wall=false;
   for(const cmd of E.COMMANDS){
    const dest=E.destination(car,cmd);
    if(!E.road(dest.q,dest.r,'wyrm')){wall=true;continue;}
    const end=routeAdvance(car,dest,track);
    if(end.lap)reachable.add(id(car));
    else link(end);
   }
   if(wall)for(const face of E.legalFacings(car,'wyrm'))link({...car,facing:face});
  }
 }
 for(const x of reachable)for(const y of back.get(x)??[])reachable.add(y);
 assert.equal(reachable.size,road.length*6*goals.length,'A gate or heading can strand a car');
 console.log(road.length,'road hexes,',runes.length,'Runes,',reachable.size,'reachable states,',width,'×',height.toFixed(1),'mm');
}

export function smoke(){
 // The practice fork must let a fresh car turn twice, paying both costs.
 let practice=E.createRace(1,1,'wyrm');
 Object.assign(practice.cars[0],{q:-3,r:-4,facing:0,gear:2,plan:['F','F','F','F']});
 practice=E.submitPlans(practice);
 assert.ok(E.onRune(practice.cars[0],E.intent(practice.cars[0],0,false)));
 for(const [action,q,r,heading,spent,heat] of [['right',-3,-3,1,false,2],['left',-2,-3,0,true,4]]){
  const car=practice.cars[0];
  car.action=action;
  assert.ok(E.responseAllowed(car,practice,action));
  practice=E.resolveTick(practice).race;
  const end=practice.cars[0];
  assert.deepEqual([end.q,end.r,end.facing,end.swerveUsed,end.heat],[q,r,heading,spent,heat]);
 }
 const local=Object.keys(wyrmRigs);
 assert.equal(local.length,4);
 const builds=local.concat('Kestrel','Dredger','Broadside','Honeybee').map(name=>({name,...library.presets[name]}));
 for(let count=1;count<=8;count++){
  const start=E.createRace(count,1,'wyrm','garage','burst',false,builds.slice(0,count));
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
  const runes=r.audit.filter(e=>e.type==='rune');
  console.log(count,'starters,',r.round,'cycles,',runes.filter(e=>e.swerveReady).length,'Swerve refreshes,',runes.filter(e=>e.boostReady).length,'Boost refreshes');
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){geometry();smoke();}
