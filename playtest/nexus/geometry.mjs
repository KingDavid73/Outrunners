import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import * as E from '../../prototype-engine.js';
import * as B from '../../bots.js';
import {grids,tracks,library} from '../../prototype-data.js';
import {routeAdvance,zone,distance,pace} from '../../track-catalog.mjs';
import * as policy from '../../browser-policy.js';
import {nexusRigs} from '../../printed-parts.mjs';

// Walk the reverse movement graph from every legal finish. A driver may
// reorient only after actually hitting a wall. No powers or free moves.
export function geometry(track=tracks.nexus,portalsOff=false){
 const {road,checkpoints,finish,portals,outlets}=track,goals=[...checkpoints,finish];
 const span=a=>Math.max(...a)-Math.min(...a);
 const width=(span(road.map(p=>p.q+p.r/2))+1)*25;
 const height=(span(road.map(p=>p.r))+4/3)*25*Math.sqrt(3)/2;
 assert.ok(width<=542&&height<=376,'Board exceeds six sheets');
 assert.equal(new Set(road.map(E.key)).size,road.length);
 const endpoints=[...portals,...outlets];
 assert.equal(new Set(endpoints.map(E.key)).size,2*portals.length);
 assert.deepEqual(outlets,portals.map(p=>p.exit));
 for(const p of portals){
  assert.ok(E.hexDistance(p.q-p.exit.q,p.r-p.exit.r)>=3);
  for(let facing=0;facing<6;facing++){
   const f=E.destination({...p.exit,facing},'F');
   assert.ok(E.road(f.q,f.r,'nexus'),'Dead end at an outlet');
  }
 }
 assert.equal(checkpoints.length,4);
 const slots=grids.nexus[7];
 assert.equal(new Set(slots.map(E.key)).size,8);
 for(const p of slots){
  assert.ok(E.road(p.q,p.r,'nexus')&&p.facing===0);
  assert.ok(goals.every(g=>!E.same(p,g)));
 }
 for(const p of endpoints){
  assert.ok(E.road(p.q,p.r,'nexus'));
  assert.ok(goals.every(g=>!zone(p,g))&&slots.every(s=>!E.same(s,p)));
 }
 for(const g of goals)assert.ok(road.some(p=>E.same(p,g)));
 const id=c=>[c.q,c.r,c.facing,c.routeState].join(',');
 const back=new Map(),reachable=new Set();
 for(const p of road){
  assert.ok(goals.filter(g=>zone(p,g)).length<=1);
  for(let facing=0;facing<6;facing++)for(let routeState=0;routeState<goals.length;routeState++){
   const car={...p,facing,routeState,lap:0,course:'nexus',portalsOff};
   assert.equal(policy.distance(car),distance(car));
   assert.equal(policy.pace(car),pace(car));
   function link(t){
    if(!back.has(id(t)))back.set(id(t),[]);
    back.get(id(t)).push(id(car));
   }
   let wall=false;
   for(const cmd of E.COMMANDS){
    const raw=E.destination(car,cmd),dest=E.driveDestination(car,cmd);
    const inGate=portals.find(g=>E.same(g,raw));
    assert.ok(E.same(dest,!portalsOff&&inGate?inGate.exit:raw));
    assert.equal(dest.facing,raw.facing);
    if(!E.road(dest.q,dest.r,'nexus')){wall=true;continue;}
    const end=routeAdvance(car,dest,track);
    if(end.lap)reachable.add(id(car));
    else link(end);
   }
   if(wall)for(const face of E.legalFacings(car,'nexus'))link({...car,facing:face});
  }
 }
 for(const x of reachable)for(const y of back.get(x)??[])reachable.add(y);
 assert.equal(reachable.size,road.length*6*goals.length,'A gate or heading can strand a car');
 console.log(road.length,'road hexes,',portalsOff?'portals off':'portals on',reachable.size,'reachable states,',width,'×',height.toFixed(1),'mm');
}

export function smoke(){
 // The practice fork enters on Forward, allows both Swerves to avoid
 // the opening, and carries a Boost one more hex beyond OUT.
 for(const [action,q,r,facing] of [['pass',5,-4,0],['left',-1,-5,5],['right',-2,-3,1],['boost',6,-4,0]]){
  let practice=E.createRace(1,1,'nexus');
  Object.assign(practice.cars[0],{q:-2,r:-4,facing:0,gear:2,plan:['F','F','F','F']});
  practice=E.submitPlans(practice);
  const c=practice.cars[0];
  c.action=action;
  assert.ok(E.responseAllowed(c,practice,action));
  const n=E.resolveTick(practice).race;
  assert.deepEqual([n.cars[0].q,n.cars[0].r,n.cars[0].facing],[q,r,facing]);
  assert.equal(n.audit.filter(e=>e.type==='portal').length,Number(action==='pass'||action==='boost'));
 }
 const local=Object.keys(nexusRigs);
 assert.equal(local.length,4);
 const builds=local.concat('Kestrel','Dredger','Broadside','Honeybee').map(name=>({name,...library.presets[name]}));
 for(let count=1;count<=8;count++){
  const start=E.createRace(count,1,'nexus','garage','burst',false,builds.slice(0,count));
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
  const transits=r.audit.filter(e=>e.type==='portal');
  console.log(count,'starters,',r.round,'cycles,',transits.length,'transits');
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){geometry();geometry(tracks.nexus,true);smoke();}
