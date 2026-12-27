import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {tracks,library,actionCost} from './prototype-data.js';
import {vesperParts,vesperRigs} from './printed-parts.mjs';
import {iceExitAt} from './vesper.mjs';

const slides=r=>r.audit.filter(e=>e.type==='slide');
const pos=c=>[c.q,c.r,c.facing];
function race(ids=['Sunburst'],gear=3,course='vesper'){
 const field=ids.map(line=>line.includes(' ')?{name:'Custom',ids:line.split(' ')}:{name:line,...library.presets[line]});
 const r=E.createRace(field.length,1,course,'garage','burst',false,field);
 for(const [i,c] of r.cars.entries()){
  Object.assign(c,{q:i,r:-6,facing:0,gear});
  c.plan=Array(E.stackLength(c)).fill('F');
 }
 return E.submitPlans(r);
}

test('Every ice hex agrees in route search, preview and live movement, including wall attempts',()=>{
 const {ice,checkpoints,finish}=tracks.vesper;
 assert.ok(ice.length);
 const r=race(),c=r.cars[0];
 for(const h of ice){
  assert.ok(E.road(h.q,h.r,'vesper'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(h.q-p.q,h.r-p.r)>1));
  for(const command of ['L','R'])for(let facing=0;facing<6;facing++){
   Object.assign(c,h,{facing});
   c.plan[0]=command;
   const next={...E.destination(c,'F'),facing:E.destination(c,command).facing};
   assert.deepEqual(E.driveDestination(c,command),next);
   assert.deepEqual(E.iceExit(c,command),iceExitAt(c,command,ice));
   assert.deepEqual(E.intent(c,0),next);
   const wall=!E.road(next.q,next.r,'vesper');
   const n=E.resolveTick(r).race;
   assert.deepEqual(pos(n.cars[0]),pos(wall?c:next));
   assert.equal(n.cars[0].stalled,wall);
   const [e]=slides(n);
   assert.deepEqual([e.slid,e.wall,e.blocked,e.endFacing],[true,wall,wall,n.cars[0].facing]);
  }
 }
});

test('Studs and control switch keep ordinary steering. Entering ice from dry road never slides',()=>{
 for(const name of ['Sunburst','Frostbite','Whiteout','Stargazer','D36 F27 E00 T10 A00 U00']){
  const r=race([name]),c=r.cars[0];
  c.plan[0]='R';
  const studs=!['Sunburst','Whiteout'].includes(name);
  for(const off of [true,false]){
   c.iceOff=off;
   const n=E.resolveTick(r).race;
   assert.deepEqual(pos(n.cars[0]),studs||off?[0,-5,1]:[1,-6,1]);
   assert.deepEqual(slides(n).map(e=>[e.studs,e.slid,e.off]),[[studs,!studs&&!off,off]]);
  }
 }
 const r=race(),c=r.cars[0];
 Object.assign(c,{r:-7,facing:0});
 c.plan[0]='R';
 const n=E.resolveTick(r).race;
 assert.deepEqual(pos(n.cars[0]),[0,-6,1]);
 assert.equal(slides(n).length,0);
});

test('Swerve replaces the turn before sliding. Forward and Brake stay ordinary, first gear still slides',()=>{
 for(const [gear,command,action,end,cost,turns] of [
  [1,'L','pass',[1,-6,5],0,1],[2,'L','right',[1,-6,1],2,1],[4,'F','left',[1,-6,5],2,1],
  [3,'R','brake',[0,-6,0],1,0],[3,'F','pass',[1,-6,0],0,0],[5,'F','right',[1,-6,0],0,0]
 ]){
  const r=race(['Sunburst'],gear),c=r.cars[0];
  c.plan[0]=command;
  c.action=action;
  assert.deepEqual(pos(E.intent(c,0,true)),end);
  const n=E.resolveTick(r).race;
  assert.deepEqual(pos(n.cars[0]),end);
  assert.deepEqual([n.cars[0].heat,slides(n).length],[cost,turns]);
 }
});

test('An ice swap blocked at speed never lands or turns. In first gear both drivers cross and turn',()=>{
 for(const gear of [1,3]){
  const r=race(['Sunburst','Sunburst'],gear),[a,b]=r.cars;
  b.facing=3;
  a.plan[0]='R';b.plan[0]='L';
  assert.ok(E.predictedConflicts(r).some(e=>e.text.includes('crossing paths')));
  const n=E.resolveTick(r).race;
  assert.deepEqual(n.cars.map(pos),gear===1?[[1,-6,1],[0,-6,2]]:[[0,-6,0],[1,-6,3]]);
  assert.ok(slides(n).every(e=>e.blocked===(gear===3)&&!e.wall));
  assert.ok(n.cars.every(c=>c.hull===c.maxHull-(gear===1?0:2)));
 }
});

test('Contact uses the new heading. A Rub exchanges that heading, including with a stopped car',()=>{
 for(const [heading,kind,final] of [[4,'headOn',1],[3,'rub',3]]){
  const r=race(['Sunburst','Sunburst']),[a,b]=r.cars;
  a.plan[0]='R';
  Object.assign(b,{stalled:true,facing:heading});
  const n=E.resolveTick(r).race,[entry]=slides(n);
  assert.ok(n.audit.some(e=>e.type===kind));
  assert.deepEqual([entry.facing,entry.endFacing,n.cars[0].facing],[1,final,final]);
  assert.equal(n.cars[0].stalled,kind==='headOn');
 }
});

test('Boost follows the turned heading. A side Draft uses the slide base and regular side step on ice',()=>{
 const r=race();
 r.cars[0].plan[0]='R';
 r.cars[0].action='boost';
 const boost=E.resolveTick(r);
 assert.deepEqual(boost.frames.map(f=>pos(f.cars[0])),[[1,-6,1],[1,-5,1]]);
 assert.equal(slides(boost.race).length,1);
 const draft=race(['Sunburst','Sunburst']),c=draft.cars[0];
 c.plan[0]='R';c.action='draft';c.draftSide='R';
 assert.equal(E.draftSelection(c,draft).gap,1);
 assert.deepEqual(pos(E.draftDestination(c,draft)),[0,-5,1]);
 const n=E.resolveTick(draft).race;
 assert.deepEqual(pos(n.cars[0]),[0,-5,1]);
 assert.equal(slides(n).length,1);
});

test('An arc shot still locks along the ordinary diagonal from ice',()=>{
 const r=race(['Whiteout','Sunburst']),[gun,target]=r.cars;
 Object.assign(target,{q:0,r:-5,stalled:true});
 assert.equal(E.targets(gun,r,'fire')[0].id,target.id);
 assert.deepEqual(E.destination(gun,'R'),{q:0,r:-5,facing:1});
});

test('Four distinct ten-point builds use all twelve cards, with two Studs and one Seeker',()=>{
 const all=new Set();
 for(const [name,stats] of Object.entries({
  Sunburst:[7,7,2,2,3,2,8],Frostbite:[7,6,2,2,2,1,7],Whiteout:[5,7,2,3,2,2,7],Stargazer:[7,5,3,2,3,1,7]
 })){
  const c=race([name]).cars[0];
  assert.deepEqual([c.maxHull,c.heatCap,E.turnCap({...c,gear:2}),E.turnCap(c),actionCost(c,'boost'),actionCost(c,'left'),E.stackLength({...c,gear:5})],stats,name);
  assert.equal(c.buildIds.reduce((sum,id)=>sum+library.parts[id].points,0),10);
  for(const id of c.buildIds)all.add(id);
  assert.ok(vesperRigs[name]&&library.signatures[c.card]);
 }
 assert.equal(all.size,24);
 assert.equal(vesperParts.length,12);
 for(const [id] of vesperParts)assert.ok(all.has(id),id);
});

test('Heat bonuses stack up to seven. Tire heading protection does not confer Studs',()=>{
 for(const [frame,cap] of [['F29',7],['F26',7],['F28',7]]){
  const c=race(['D01 '+frame+' E00 T10 A00 U13']).cars[0];
  assert.equal(c.heatCap,cap);
  assert.ok(c.mods.dax&&!c.mods.studs);
 }
 const bare=race(['D01 F29 E00 T00 A00 U13']).cars[0];
 assert.equal(bare.heatCap,6);
 assert.equal(race(['D01 F29 E00 T10 A10 U13']).cars[0].heatCap,6);
});

test('Vesper checkpoint, draft and shift effects work on legacy tracks',()=>{
 for(const [name,removed] of [['Sunburst',2],['Stargazer',3]]){
  const r=race([name],3,'ring');
  Object.assign(r.cars[0],{q:7,r:-1,facing:1,started:true,checkpoint:1,heat:4});
  assert.equal(E.resolveTick(r).race.cars[0].heat,4-removed);
 }
 for(const [name,shift,free,heat] of [
  ['Sunburst',1,false,4],['Sunburst',1,true,1],['Stargazer',1,true,2],['Frostbite',1,true,3],
  ['Stargazer',-1,false,1],['Stargazer',-2,false,4]
 ]){
  const r=race([name],4,'ring');
  Object.assign(r.cars[0],{draftShift:free,heat:4});
  const next=E.nextRound({...r,phase:'cleanup'},{1:shift}).cars[0];
  assert.equal(next.heat,heat,name);
 }
});
