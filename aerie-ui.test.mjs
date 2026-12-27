import test from 'node:test';
import assert from 'node:assert/strict';
import {aerieField,inspectBuild} from './garage-stats.js';
import {aerieParts} from './printed-parts.mjs';
import {library,tracks} from './prototype-data.js';
import {boards,faces} from './table-assets.js';
import * as E from './prototype-engine.js';
import * as T from './tabletop.js';
import {thirdRamp} from './aerie-practice.js';

test('The practice hand reaches the northwest approach only when Bank turns it away from the wall',()=>{
 for(const [action,q,r,hull,stop] of [['pass',-6,5,4,true],['right',-5,3,5,false]]){
  let race=thirdRamp();
  assert.equal(T.progress(race.cars[0],race),'Gate 4');
  for(const response of [action,'pass','pass']){
   race.cars[0].action=response;
   race=E.resolveTick(race).race;
  }
  const c=race.cars[0];
  assert.deepEqual([c.q,c.r,c.hull,c.stalled],[q,r,hull,stop]);
  assert.equal(race.phase,'cleanup');
 }
});

function field(){
 return E.createRace(4,1,'aerie','garage','burst',false,aerieField.map(name=>({name,...library.presets[name]})));
}
test('Aerie has four legal, separately printable ten-point builds and a 25 mm map',()=>{
 const ids=aerieField.flatMap(k=>library.presets[k].ids);
 assert.equal(new Set(ids).size,24);
 assert.equal(aerieParts.length,12);
 for(const [id,name,points,text] of aerieParts){
  assert.ok(ids.includes(id));
  assert.equal(library.parts[id].points,points);
  assert.deepEqual(faces[id].slice(2,4),[name,text]);
 }
 for(const name of aerieField)assert.equal(inspectBuild(library.presets[name]).points,10);
 assert.equal(new Set(aerieField.map(k=>library.presets[k].signature)).size,4);
 const g=T.boardGeometry('aerie');
 assert.ok(Math.abs(g.size*Math.sqrt(3)*boards.aerie[0]/880-25)<1e-8);
 assert.equal(tracks.aerie.ramps.length,4);
 assert.ok(field().cars.every(c=>T.progress(c,field())==='Gate 1'));
});
test('Slot A teaches the first Launch on card three and displays the chosen Bank before and after driving',()=>{
 const race=field(),first=race.cars[0];
 first.plan=['F','F'];
 assert.match(T.moves(first,race),/Launch on Pass/);
 for(const car of race.cars)car.plan=['F','F','F'];
 assert.match(T.moves(first,race),/Launch on Pass · card 3/);
 let r=E.submitPlans(race);
 for(let i=0;i<2;i++)r=E.resolveTick(r).race;
 const c=r.cars[0];
 c.action='right';
 assert.match(T.rampWarning(c,r,'boost'),/Wall/);
 assert.equal(T.rampWarning(c,r,'pass'),'');
 assert.equal(T.rampWarning({...c,...tracks.aerie.ramps[1]},r,'boost'),'');
 assert.match(T.responses(c,r,[['pass'],['right']]),/Land 3 hexes ahead at \(4, -6\), facing ↘/);
 assert.match(T.revealed(r),/Bank right ↘ · \+0 heat/);
 const n=E.resolveTick(r).race;
 assert.match(T.review(r,n),/Bank right ↘/);
 assert.deepEqual([n.cars[0].q,n.cars[0].r,n.cars[0].facing],[4,-6,1]);
});
test('Displayed Pass costs include Launch, the free straight exceptions and an empty stack',()=>{
 const r=field();
 for(const c of r.cars){
  Object.assign(c,tracks.aerie.ramps[0],{gear:3,plan:['F']});
  assert.equal(T.cost(c,'pass',0),c.mods.freeLaunch?0:1);
  assert.equal(T.cost(c,'pass',1),0);
  assert.match(T.responseName(c,0),/Launch/);
  assert.equal(T.responseName(c,1),'Pass');
  c.action='left';
  assert.equal(T.responseName(c,0).includes('Bank'),!!c.mods.bank);
  c.gear=5;
  assert.doesNotMatch(T.responseName(c,0),/Bank/);
 }
});
