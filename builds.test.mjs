import assert from 'node:assert/strict';
import test from 'node:test';
import * as E from './prototype-engine.js';
import {library,kit,actionCost} from './prototype-data.js';
import {crosswindParts,crosswindRigs} from './printed-parts.mjs';
import {cardData} from './interactive-build.mjs';

const names=Object.keys(crosswindRigs);
const rig=name=>({name,...library.presets[name]});
const custom=ids=>({name:'Custom',ids:ids.split(' ')});
function scene(...builds){
 const r=E.createRace(builds.length,1,'ring','garage','burst',false,builds);
 r.phase='actions';
 r.cars.forEach((c,i)=>Object.assign(c,{q:i,r:-7,facing:0,gear:3,plan:Array(5).fill('F'),action:'pass'}));
 return r;
}

test('Both new four-car fields need one copy of each part and Signature at most',()=>{
 assert.deepEqual(cardData(kit),library);
 for(const first of [0,4]){
  const cars=names.slice(first,first+4).map(rig);
  const ids=new Set(cars.flatMap(c=>c.ids));
  assert.equal(ids.size,24);
  assert.equal(new Set(cars.map(c=>c.signature)).size,4);
  for(const c of cars){
   assert.ok(library.signatures[c.signature]);
   assert.equal(c.ids.reduce((n,id)=>n+library.parts[id].points,0),10);
  }
  if(first===0)for(const [id] of crosswindParts)assert.ok(ids.has(id),id);
 }
});

test('Frame, tires and engine discounts stack without negative heat costs',()=>{
 const [cutlass,blade,flash]=scene(rig('Cutlass'),rig('Switchblade'),custom('D01 F07 E04 T00 A00 U00')).cars;
 assert.equal(actionCost(cutlass,'left'),0);
 assert.equal(E.turnCap({...blade,gear:2}),3);
 assert.equal(E.turnCap({...blade,gear:5}),0);
 assert.equal(actionCost(blade,'right'),1);
 assert.equal(blade.maxHull,6);
 assert.equal(flash.maxHull,5);
 for(const a of ['boost','burst'])assert.equal(actionCost(flash,a),1);
 const r=scene(custom('D01 F07 E04 T00 A00 U00'));
 r.cars[0].action='burst';
 assert.equal(E.resolveTick(r).race.cars[0].heat,1);
});

test('Crash Cage respects the ten-space dashboard and recovers to the modified maximum',()=>{
 const r=scene(rig('Breaker'),custom('D01 F06 E00 T00 A10 U00'));
 r.phase='cleanup';
 for(const c of r.cars)Object.assign(c,{wrecked:true,hull:0});
 const [breaker,fort]=E.nextRound(r).cars;
 assert.deepEqual([breaker.hull,breaker.heatCap,fort.hull,fort.heatCap],[10,4,10,5]);
});

test('Free Up cools from tires and Sol only when the shift actually happens',()=>{
 for(const [name,cooling] of [['Crosswind',2],['Undertow',3]]){
  const r=scene(rig(name));
  r.phase='cleanup';
  Object.assign(r.cars[0],{heat:4,draftShift:true});
  assert.equal(E.nextRound(r,{1:1}).cars[0].heat,4-cooling);
  assert.equal(E.nextRound(r,{1:0}).cars[0].heat,4);
 }
});

test('Checkpoint effects stack, respect ammo capacity and trigger once per earned gate',()=>{
 for(const [driver,heat,ammo] of [['D05',1,1],['D09',3,2]]){
  const r=scene(custom(driver+' F07 E05 T00 A11 U04'));
  Object.assign(r.cars[0],{q:6,r:-1,facing:1,checkpoint:1,started:true,heat:4,ammo:0});
  const n=E.resolveTick(r).race,c=n.cars[0];
  assert.deepEqual([c.checkpoint,c.heat,c.ammo],[2,heat,ammo]);
  const d=E.resolveTick(n).race.cars[0];
  assert.deepEqual([d.heat,d.ammo],[heat,ammo]);
 }
});

test('Zed still gains Focus when the shot is replenished in the same step',()=>{
 const r=scene(custom('D14 F07 E00 T00 A11 U04'),rig('Crosswind'));
 Object.assign(r.cars[0],{q:6,r:-1,facing:1,checkpoint:1,started:true,action:'fire',pulseTarget:2});
 Object.assign(r.cars[1],{q:6,r:0,facing:1});
 const c=E.resolveTick(r).race.cars[0];
 assert.deepEqual([c.focus,c.ammo],[1,2]);
});

test('Jammer protects the braking car against a Cannon for just that step',()=>{
 const r=scene(rig('Cutlass'),rig('Switchblade'));
 r.cars[1].q=2;
 Object.assign(r.cars[0],{action:'fire',pulseTarget:2});
 r.cars[1].action='brake';
 const next=E.resolveTick(r).race;
 assert.equal(next.cars[1].hull,6);
 Object.assign(next.cars[0],{action:'fire',pulseTarget:2});
 assert.equal(E.resolveTick(next).race.cars[1].hull,3);
});

test('Mammoth trades a hull for its Rub benefit. Ablative blocks one larger volley than Reactive',()=>{
 const [mammoth,bulwark]=scene(rig('Express'),rig('Shiftbreaker')).cars;
 assert.deepEqual([mammoth.hull,bulwark.hull],[6,7]);
 for(const [body,loss] of [['A03',0],['A06',1]]){
  const r=scene(rig('Cutlass'),custom('D02 F04 E00 T00 '+body+' U00'));
  Object.assign(r.cars[0],{action:'fire',pulseTarget:2});
  const n=E.resolveTick(r).race;
  assert.equal(n.cars[1].hull,6-loss);
  assert.ok(n.cars[1].shieldSpent);
  Object.assign(n.cars[0],{action:'fire',pulseTarget:2});
  assert.equal(E.resolveTick(n).race.cars[1].hull,3-loss);
 }
});
