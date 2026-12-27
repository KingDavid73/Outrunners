import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import * as E from '../../prototype-engine.js';
import * as B from '../../bots.js';
import {grids,tracks,library} from '../../prototype-data.js';
import {routeAdvance,zone} from '../../track-catalog.mjs';
import {axiomRigs} from '../../printed-parts.mjs';

// Walk the reverse movement graph from every legal finish. A driver may
// reorient only after actually hitting a wall. No powers or free moves.
export function geometry(track=tracks.axiom){
 const {road,checkpoints,finish,pads}=track,goals=[...checkpoints,finish];
 const span=a=>Math.max(...a)-Math.min(...a);
 const width=(span(road.map(p=>p.q+p.r/2))+1)*25;
 const height=(span(road.map(p=>p.r))+4/3)*25*Math.sqrt(3)/2;
 assert.ok(width<=542&&height<=376,'Board exceeds six sheets');
 assert.equal(new Set(road.map(E.key)).size,road.length);
 assert.equal(new Set(pads.map(E.key)).size,pads.length);
 assert.equal(checkpoints.length,4);
 const slots=grids.axiom[7];
 assert.equal(new Set(slots.map(E.key)).size,8);
 for(const p of slots){
  assert.ok(E.road(p.q,p.r,'axiom')&&p.facing===0);
  assert.ok(goals.every(g=>!E.same(p,g)));
 }
 for(const p of pads){
  assert.ok(E.road(p.q,p.r,'axiom'));
  assert.ok(goals.every(g=>!zone(p,g))&&slots.every(s=>!E.same(s,p)));
 }
 for(const g of goals)assert.ok(road.some(p=>E.same(p,g)));
 const id=c=>[c.q,c.r,c.facing,c.routeState].join(',');
 const back=new Map(),reachable=new Set();
 for(const p of road){
  assert.ok(goals.filter(g=>zone(p,g)).length<=1);
  const open=E.legalFacings(p,'axiom');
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
    if(!E.road(dest.q,dest.r,'axiom')){wall=true;continue;}
    const end=routeAdvance(car,dest,track);
    if(end.lap)reachable.add(id(car));
    else link(end);
   }
   if(wall)for(const face of E.legalFacings(car,'axiom'))link({...car,facing:face});
  }
 }
 for(const x of reachable)for(const y of back.get(x)??[])reachable.add(y);
 assert.equal(reachable.size,road.length*6*goals.length,'A gate or heading can strand a car');
 // Legal moves only, ignoring other cars and gear caps. From every seat
 // a driver can finish without crossing the Pad.
 function minimum(start,wide){
  const queue=[{...start,moves:0}],seen=new Set();
  for(const c of queue){
   if(c.lap)return c.moves;
   if(seen.has(id(c)))continue;
   seen.add(id(c));
   for(const cmd of E.COMMANDS){
    const t=E.destination(c,cmd);
    if(!E.road(t.q,t.r,'axiom')||wide&&E.onPad(c,t))continue;
    queue.push({...routeAdvance(c,t,track),moves:c.moves+1});
   }
  }
  return Infinity;
 }
 const lengths=slots.map(start=>[minimum(start,false),minimum(start,true)]);
 assert.ok(lengths.every(([short,long])=>short<long&&Number.isFinite(long)));
 console.log('Shortest / unmarked by seat:',lengths.map(x=>x.join('/')).join(', '));
 console.log(road.length,'road hexes,',pads.length,'Pad hexes,',reachable.size,'reachable states,',width,'×',height.toFixed(1),'mm');
}

export function smoke(){
 // On the parallel practice strips, Hold checks the final hex alone.
 for(const r of [-4,-5])for(const name of ['Index','Bitshift']){
  let practice=E.createRace(1,1,'axiom','garage','burst',false,[{name,...library.presets[name]}]);
  Object.assign(practice.cars[0],{q:-5,r,facing:0,heat:4,gear:3,plan:Array(5).fill('F')});
  practice=E.submitPlans(practice);
  while(practice.phase==='actions')practice=E.resolveTick(practice).race;
  const [c]=practice.cars;
  assert.deepEqual([c.q,c.r,c.heat],[0,r,4]);
  assert.equal(E.onPad(c),r===-4);
  const [held]=E.nextRound(practice,{1:0}).cars;
  assert.deepEqual([held.gear,held.heat],[3,4-Number(name==='Index')-(r===-4?2:0)]);
 }
 // One turn onto this Pad lets a Planner keep third gear and cool.
 // Without the terrain benefit the same driver downshifts to cool.
 let approach=E.createRace(1,1,'axiom','garage','burst',false,[{name:'Bitshift',...library.presets.Bitshift}]);
 Object.assign(approach.cars[0],{q:-4,r:-5,facing:0,heat:4,gear:3,profile:'Planner',plan:[...'FFFFR']});
 approach=E.submitPlans(approach);
 while(approach.phase==='actions')approach=E.resolveTick(approach).race;
 const [p]=approach.cars;
 assert.deepEqual([p.q,p.r,p.facing,p.heat],[0,-4,1,4]);
 for(const axiomOff of [true,false]){
  const [driver]=B.shiftBots({...approach,axiomOff}).cars;
  assert.deepEqual([driver.gear,driver.heat],[axiomOff?2:3,2]);
 }
 const local=Object.keys(axiomRigs);
 assert.equal(local.length,4);
 const builds=local.concat('Kestrel','Dredger','Broadside','Honeybee').map(name=>({name,...library.presets[name]}));
 for(let count=1;count<=8;count++){
  const start=E.createRace(count,1,'axiom','garage','burst',false,builds.slice(0,count));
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
  const events=r.audit.filter(e=>e.type==='holdCool'&&e.pad&&e.cooled);
  console.log(count,'starters,',r.round,'cycles,',events.length,'cooling Holds on Pads');
 }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){geometry();smoke();}
