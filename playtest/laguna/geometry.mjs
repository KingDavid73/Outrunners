import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import * as E from '../../prototype-engine.js';
import * as B from '../../bots.js';
import {grids,tracks,library} from '../../prototype-data.js';
import {routeAdvance,zone} from '../../track-catalog.mjs';
import {lagunaRigs} from '../../printed-parts.mjs';

// Walk the reverse movement graph from every legal finish. A driver may
// reorient only after actually hitting a wall. No powers or free moves.
export function geometry(track=tracks.laguna){
 const {road,checkpoints,finish,waves}=track,goals=[...checkpoints,finish];
 const span=a=>Math.max(...a)-Math.min(...a);
 const width=(span(road.map(p=>p.q+p.r/2))+1)*25;
 const height=(span(road.map(p=>p.r))+4/3)*25*Math.sqrt(3)/2;
 assert.ok(width<=542&&height<=376,'Board exceeds six sheets');
 assert.equal(new Set(road.map(E.key)).size,road.length);
 assert.equal(new Set(waves.map(E.key)).size,waves.length);
 assert.equal(checkpoints.length,4);
 const slots=grids.laguna[7];
 assert.equal(new Set(slots.map(E.key)).size,8);
 for(const p of slots){
  assert.ok(E.road(p.q,p.r,'laguna')&&p.facing===0);
  assert.ok(goals.every(g=>!E.same(p,g)));
 }
 for(const p of waves){
  assert.ok(E.road(p.q,p.r,'laguna'));
  const exits=E.DIRECTIONS.filter(([dq,dr])=>[1,2].every(i=>E.road(p.q+i*dq,p.r+i*dr,'laguna')));
  assert.ok(exits.length>=2,'No alternate line on Wave '+E.key(p));
  assert.ok(goals.every(g=>!zone(p,g))&&slots.every(s=>!E.same(s,p)));
 }
 for(const g of goals)assert.ok(road.some(p=>E.same(p,g)));
 const id=c=>[c.q,c.r,c.facing,c.routeState].join(',');
 for(const mode of [null,false,true]){
  const back=new Map(),reachable=new Set();
  for(const p of road){
   assert.ok(goals.filter(g=>zone(p,g)).length<=1);
   const open=E.legalFacings(p,'laguna');
   assert.ok(open.some(i=>open.some(j=>[2,3,4].includes(E.wrap(i-j)))),'No through route at '+E.key(p));
   for(let facing=0;facing<6;facing++)for(let routeState=0;routeState<goals.length;routeState++){
    const car={...p,facing,routeState,lap:0,course:'laguna',wavesOff:mode===null,mods:{carve:!!mode}};
    function link(t){
     if(!back.has(id(t)))back.set(id(t),[]);
     back.get(id(t)).push(id(car));
    }
    let wall=false;
    for(const cmd of E.COMMANDS){
     const dest=E.destination(car,cmd);
     if(!E.road(dest.q,dest.r,'laguna')){wall=true;continue;}
     let end=routeAdvance(car,dest,track);
     if(!end.lap&&E.surfAt(car,cmd,'pass',waves)){
      const t=E.destination(end,'F');
      if(E.road(t.q,t.r,'laguna'))end=routeAdvance(end,t,track);
      else{
       for(const face of E.legalFacings(end,'laguna'))link({...end,facing:face});
       continue;
      }
     }
     if(end.lap)reachable.add(id(car));
     else link(end);
    }
    if(wall)for(const face of E.legalFacings(car,'laguna'))link({...car,facing:face});
   }
  }
  for(const x of reachable)for(const y of back.get(x)??[])reachable.add(y);
  assert.equal(reachable.size,road.length*6*goals.length,'A gate or heading can strand a car');
  console.log(mode===null?'Waves off':mode?'Carve':'Surf',reachable.size,'reachable states');
 }
 // Base moves only, ignoring other cars and gear caps. From every seat
 // a driver can finish without stepping on any Wave.
 function minimum(start,wide){
  const queue=[{...start,moves:0}],seen=new Set();
  for(const c of queue){
   if(c.lap)return c.moves;
   if(seen.has(id(c)))continue;
   seen.add(id(c));
   for(const cmd of E.COMMANDS){
    const t=E.destination(c,cmd);
    if(!E.road(t.q,t.r,'laguna')||wide&&E.onWave(c,t))continue;
    queue.push({...routeAdvance(c,t,track),moves:c.moves+1});
   }
  }
  return Infinity;
 }
 const lengths=slots.map(start=>[minimum(start,false),minimum(start,true)]);
 assert.ok(lengths.every(([short,long])=>short<long&&Number.isFinite(long)));
 console.log('Shortest / unmarked by seat:',lengths.map(x=>x.join('/')).join(', '));
 console.log(road.length,'road hexes,',waves.length,'Waves,',width,'×',height.toFixed(1),'mm');
}

export function smoke(){
 // The showcase Wave feeds another Wave. It must not chain a bonus.
 for(const [name,cmd,q,r] of [['Splash','F',2,-4],['Splash','R',0,-2],['Prism','R',0,-3]]){
  let practice=E.createRace(1,1,'laguna','garage','burst',false,[{name,...library.presets[name]}]);
  Object.assign(practice.cars[0],{q:0,r:-4,facing:0,gear:3,plan:[cmd,'F','F','F','F']});
  practice=E.submitPlans(practice);
  const {race:n,frames}=E.resolveTick(practice);
  assert.deepEqual([n.cars[0].q,n.cars[0].r],[q,r]);
  assert.equal(frames.length,name==='Splash'?2:1);
 }
 // Perfect Line can take a later Wave by turning before the first
 // Forward. Check that the search and the live movement agree.
 let route=E.createRace(1,1,'laguna','garage','burst',false,[{name:'Prism',...library.presets.Prism}]);
 Object.assign(route.cars[0],{q:0,r:-4,facing:5,plan:[...'FRF']});
 route=E.submitPlans(route);
 assert.ok(E.canReorder(route.cars[0],route));
 B.reorderBot(route.cars[0],route);
 assert.equal(route.cars[0].plan.join(''),'RFF');
 while(route.phase==='actions')route=E.resolveTick(route).race;
 assert.deepEqual(route.audit.filter(e=>e.type==='surf'&&e.completed).map(e=>e.step),[3]);
 assert.deepEqual([route.cars[0].q,route.cars[0].r],[4,-4]);
 const local=Object.keys(lagunaRigs);
 assert.equal(local.length,4);
 const builds=local.concat('Kestrel','Dredger','Broadside','Honeybee').map(name=>({name,...library.presets[name]}));
 for(let count=1;count<=8;count++){
  const start=E.createRace(count,1,'laguna','garage','burst',false,builds.slice(0,count));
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
  const rides=r.audit.filter(e=>e.type==='surf'&&e.completed);
  console.log(count,'starters,',r.round,'cycles,',rides.length,'completed rides');
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){geometry();smoke();}
