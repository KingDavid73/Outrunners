import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import * as B from './bots.js';
import {library} from './prototype-data.js';

const seed=20270107;
const rig=name=>({name,...library.presets[name],tuning:'burst'});

function approach(q,facing){
 const race=E.createRace(1,2,'road','garage','burst',true,[rig('Scrapper')]);
 race.seed=seed;
 Object.assign(race.cars[0],{profile:'Reckless',q,r:-10,facing,started:true,checkpoint:0,plan:['F','F','F']});
 const reveal=E.submitPlans(race);
 B.respondBots(reveal);
 return reveal;
}

test('Both blind ends of the pit lane use ordinary wall recovery',()=>{
 for(const [q,facing] of [[-4,4],[4,5]]){
  const reveal=approach(q,facing),before=reveal.cars[0];
  assert.equal(before.action,'pass');
  assert.equal(before.facing,facing);
  const hit=E.resolveTick(reveal,B.botReaction).race,stopped=hit.cars[0];
  assert.equal(hit.phase,'cleanup');
  assert.deepEqual([stopped.q,stopped.r,stopped.hull,stopped.stalled],[q,-10,before.hull-1,true]);
  const recovered=B.shiftBots(hit).cars[0];
  assert.ok(E.legalFacings(stopped,'road').includes(recovered.facing));
  assert.equal(recovered.stalled,false);
 }
});

test('A legal Swerve still clears an obstructed Forward in the pit lane',()=>{
 for(const [q,facing,swerve] of [[-3,4,'left'],[-4,5,'right']]){
  const reveal=approach(q,facing),before=reveal.cars[0];
  assert.equal(before.action,swerve);
  const after=E.resolveTick(reveal,B.botReaction).race.cars[0];
  assert.ok(!E.same(before,after));
  assert.equal(after.hull,before.hull);
 }
});

test('The two-lap Cinder field leaves service and completes Foundry Road',()=>{
 const field=['Scrapper','Deadeye','Wrecker','Broadside'].map(rig);
 let r=B.assignDrivers(E.createRace(4,2,'road','garage','burst',true,field),B.profiles,seed);
 while(r.phase!=='finished'&&r.round<=45){
  r=E.submitPlans(r);
  while(r.phase==='actions'){
   for(const c of r.cars)if(E.canReorder(c,r))B.reorderBot(c,r);
   B.respondBots(r);
   r=E.resolveTick(r,B.botReaction).race;
  }
  if(r.phase==='cleanup')r=B.shiftBots(r);
 }
 for(const id of [1,2]){
  assert.ok(r.audit.some(e=>e.type==='pitService'&&e.car===id));
 }
 assert.equal(r.phase,'finished','Bots stayed in the pit lane');
 assert.ok(r.finishedCars.filter(c=>c.finishStamp&&c.lap===2).length>=3);
});
