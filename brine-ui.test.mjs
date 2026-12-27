import test from 'node:test';
import assert from 'node:assert/strict';
import {brineField,inspectBuild} from './garage-stats.js';
import {brineParts} from './printed-parts.mjs';
import {library,tracks} from './prototype-data.js';
import {boards,faces} from './table-assets.js';
import * as E from './prototype-engine.js';
import * as T from './tabletop.js';
import {northBasin,saltPreview} from './brine-practice.js';

test('The three north basin lines agree with the printed heat example',()=>{
 for(const [route,r,heat,hull,forced] of [['cut',-3,6,5,true],['grip',-3,5,6,false],['pave',-5,2,6,false]]){
  let race=northBasin(route);
  const c=race.cars[0];
  assert.ok(E.planReady(race));
  assert.equal(T.moves(c,race).includes('Overflow on Pass'),forced);
  assert.deepEqual(saltPreview(c,race),route==='pave'?null:{entries:3,heat:route==='cut'?6:3});
  race=E.submitPlans(race);
  for(let i=0;i<5;i++)race=E.resolveTick(race).race;
  const end=race.cars[0];
  assert.equal(race.phase,'cleanup');
  assert.deepEqual([end.q,end.r,end.heat,end.hull,end.forcedDownshift],[6,r,heat,hull,forced]);
 }
});

test('Response previews count only the new terrain entries and keep the stack private',()=>{
 const race=E.submitPlans(northBasin()),c=race.cars[0];
 assert.equal(saltPreview(c,race,'brake'),null);
 assert.equal(saltPreview(c,race,'left'),null);
 for(const [action,entries] of [['pass',1],['boost',2],['burst',3]]){
  assert.deepEqual(saltPreview(c,race,action),{entries,heat:entries*2});
 }
 assert.equal(c.action,'pass');
 assert.equal(c.heat,2);
 c.gear=2;
 assert.deepEqual(saltPreview(c,race,'pass'),{entries:1,heat:0});
});

test('Hairpin cools before entering Rough and avoids a false overflow warning',()=>{
 const race=E.submitPlans(northBasin());
 const c=race.cars[0];
 Object.assign(c,{heat:6,facing:1,action:'left',activate:true,signature:'Handling',card:'Hairpin'});
 const preview=T.responses(c,race,[['left','Swerve left']]);
 assert.match(preview,/Rough \+2 heat/);
 assert.doesNotMatch(preview,/Overflow risk|⚠/);
 const end=E.resolveTick(race).race.cars[0];
 assert.deepEqual([end.q,end.r,end.hull,end.heat,end.forcedDownshift],[2,-3,6,6,false]);
});

test('The Saltworks board and four rigs match the playable field and printable card faces',()=>{
 const ids=brineField.flatMap(k=>library.presets[k].ids);
 assert.equal(new Set(ids).size,24);
 assert.equal(brineParts.length,12);
 for(const [id,name,points,text] of brineParts){
  assert.ok(ids.includes(id));
  assert.equal(library.parts[id].points,points);
  assert.deepEqual(faces[id].slice(2,4),[name,text]);
 }
 const rigs=brineField.map(k=>library.presets[k]);
 assert.equal(new Set(rigs.map(b=>b.signature)).size,4);
 assert.deepEqual(rigs.map(b=>inspectBuild(b).grip),[true,true,false,true]);
 for(const b of rigs){
  const info=inspectBuild(b);
  assert.equal(info.points,10);
  assert.deepEqual(info.warnings,[]);
 }
 const duplicate={...rigs[0],ids:rigs[0].ids.map(id=>id==='T01'?'T07':id)};
 assert.ok(inspectBuild(duplicate).warnings.some(s=>s.includes('Grip')));
 assert.ok(Math.abs(T.boardGeometry('brine').size*Math.sqrt(3)*boards.brine[0]/880-25)<1e-8);
 assert.equal(tracks.brine.rough.length,7);
});

