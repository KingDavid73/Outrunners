import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import * as B from './bots.js';
import {library} from './prototype-data.js';

// Same reveal for all players. The road along r = -7 leaves room for
// at least two successive bonus steps and a finish crossing at q = 4.
function duel(first, second='D01 F04 E00 T00 A00 U00'){
 const field=[first,second].map(ids=>({name:'Custom',ids:ids.split(' ')}));
 const r=E.createRace(2,1,'ring','garage','burst',false,field);
 r.cars.forEach((c,i)=>Object.assign(c,{q:i*2,r:-7,facing:0,gear:3,plan:Array(5).fill('F')}));
 return E.submitPlans(r);
}

test('Stacking Unstoppable with passive prevention never heals, and severe contact still stops',()=>{
 for(const body of ['A02','A07']){
  const r=duel('D13 F04 E00 T00 '+body+' U06');
  r.cars[0].focus=2;
  r.cars[1].facing=3;
  const n=E.resolveTick(r,()=> 'unstoppable').race;
  const c=n.cars[0];
  assert.deepEqual([c.hull,c.focus,c.stalled],[c.maxHull,0,true]);
  assert.equal(n.cars[1].hull,n.cars[1].maxHull-2);
 }
});

test('Contact resolves before earning Focus on a checkpoint landing',()=>{
 const r=duel('D10 F04 E00 T00 A00 U06');
 Object.assign(r.cars[0],{q:7,r:-1,facing:1,checkpoint:1,started:true,focus:1});
 Object.assign(r.cars[1],{q:7,r:1,facing:4});
 const n=E.resolveTick(r,()=>assert.fail('Unstoppable needs two Focus before the landing')).race;
 assert.deepEqual([n.cars[0].focus,n.cars[0].checkpoint,n.cars[0].hull],[2,2,4]);
});

test('A collision that wrecks a car on the line still counts its finish',()=>{
 const r=duel('D10 F04 E00 T00 A00 U06');
 Object.assign(r.cars[0],{q:3,checkpoint:0,started:true,hull:1});
 Object.assign(r.cars[1],{q:5,facing:3});
 const n=E.resolveTick(r).race;
 assert.deepEqual(n.winners,[1]);
 assert.ok(n.finishedCars[0].wrecked);
 assert.ok(n.finishedCars[1].assignedLast);
});

test('Volley prevention applies once to combined shots, after Guard',()=>{
 const r=duel('D07 F04 E00 T00 A00 U04','D10 F04 E00 T00 A03 U00');
 Object.assign(r.cars[0],{action:'fire',pulseTarget:2});
 Object.assign(r.cars[1],{focus:1,guard:true});
 r.cars.push({...E.clone(r.cars[0]),id:3});
 const n=E.resolveTick(r).race;
 const target=n.cars[1];
 assert.equal(target.hull,target.maxHull);
 assert.equal(target.focus,0);
 assert.ok(target.shieldSpent);
 assert.deepEqual(n.audit.filter(e=>['landed','shield','guard'].includes(e.type)).map(e=>e.type),
   ['landed','landed','guard','shield']);
});

test('A Pulse target that dodges after a valid reveal spends the shooter’s ammo and heat',()=>{
 const r=duel('D01 F04 E00 T00 A00 U03');
 Object.assign(r.cars[0],{action:'chargePulse',pulseTarget:2});
 Object.assign(r.cars[1],{q:1,action:'left'});
 const n=E.resolveTick(r).race;
 assert.deepEqual([n.cars[0].ammo,n.cars[0].heat,n.cars[1].hull],[1,1,6]);
 assert.ok(n.audit.some(e=>e.type==='pulseMiss'));
});

test('Illegal Burst and Pulse become Pass before any resource is spent',()=>{
 const r=duel('D01 F04 E00 T00 A00 U03');
 Object.assign(r.cars[1],{q:1,hull:0,wrecked:true});
 for(const action of ['chargePulse','burst']){
  Object.assign(r.cars[0],{action,pulseTarget:2,boostUsed:true});
  assert.equal(E.responseAllowed(r.cars[0],r,action),false);
  const c=E.resolveTick(r).race.cars[0];
  assert.deepEqual([c.specialSpent,c.ammo,c.heat],[false,2,0]);
 }
});

test('Pit is committed once and servicing cars block the Draft lane',()=>{
 const r=E.createRace(2,2,'road','starter','burst',true);
 r.cars.forEach((c,i)=>Object.assign(c,{q:i-2,r:-10,facing:0,plan:['F','F','F']}));
 const step=E.submitPlans(r);
 step.cars[1].action='pit';
 const n=E.resolveTick(step).race;
 assert.ok(n.cars[1].pitIntent);
 assert.equal(E.responseAllowed(n.cars[1],n,'pit'),false);
 n.cars[1].serviceThisCycle=true;
 assert.equal(E.draftSelection(n.cars[0],n),null);
});

test('Unavailable Double Down in gear 2 is a Hold',()=>{
 const r=duel('D01 F04 E00 T00 A00 U03');
 r.phase='cleanup';
 Object.assign(r.cars[0],{gear:2,heat:1});
 const c=E.nextRound(r,{1:-2}).cars[0];
 assert.deepEqual([c.gear,c.heat],[2,1]);
});

test('A private Reserve is hidden from rival bots and Pulse never locks a wreck',()=>{
 const r=duel('D01 F04 E00 T00 A00 U03');
 Object.assign(r.cars[0],{profile:'Opportunist',tuning:'coolant',ammo:2});
 Object.assign(r.cars[1],{q:1,hull:0,wrecked:true});
 r.seed=719723;
 assert.equal(B.publicView(r).cars[0].tuning,null);
 B.respondBots(r);
 assert.notEqual(r.cars[0].action,'chargePulse');
 assert.equal(r.cars[0].tuning,'coolant');
});

test('The four-starter Ring regression finishes after a Pulse lock would have targeted a wreck',()=>{
 const field=['Needle','Shiftbreaker','Longlight','Afterburn'].map(name=>({...library.presets[name],name,tuning:'burst'}));
 const profiles=['Opportunist','Reckless','Conservative','Planner'];
 let r=B.assignDrivers(E.createRace(4,1,'ring','garage','burst',false,field),profiles,719723);
 while(r.phase!=='finished'&&r.round<=45){
  r=E.submitPlans(r);
  while(r.phase==='actions'){
   B.respondBots(r);
   r=E.resolveTick(r,B.botReaction).race;
  }
  if(r.phase==='cleanup')r=B.shiftBots(r);
 }
 assert.equal(r.finishedCars.length,4);
});
