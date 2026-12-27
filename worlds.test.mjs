import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {library,tracks} from './prototype-data.js';
import {boards,faces} from './table-assets.js';
import * as E from './prototype-engine.js';
import * as T from './tabletop.js';
import {compare,trials} from './world-practice.js';
import {surfacePreview,planets,terrainChoice,pathPreview} from './worlds.js';
import * as catalog from './printed-parts.mjs';
import * as garage from './garage-stats.js';
import {exchangeGrid} from './exchange.js';

test('Garage reproduces all four legal loadouts in every saved exchange',()=>{
 const {rows}=JSON.parse(readFileSync('playtest/compatibility/exchange.json','utf8'));
 assert.equal(rows.length,36);
 for(const {group,circuit,mode,rigs} of rows){
  const grid=exchangeGrid(group,mode);
  assert.deepEqual(grid.map(b=>b.ids),rigs.map(b=>b.ids));
  const race=E.createRace(4,1,circuit,'garage','burst',false,grid);
  assert.deepEqual(race.cars.map(c=>[c.buildIds,c.card,c.tuning]),rigs.map(b=>[b.ids,b.signature,b.tuning]));
  for(const b of grid)assert.equal(garage.inspectBuild(b).points,10);
 }
 assert.deepEqual(exchangeGrid('toString','stock'),[]);
 assert.deepEqual(exchangeGrid('axiom','unknown'),[]);
});

test('Axiom practice pays only at cleanup and combines Pad with Regulator',()=>{
 assert.deepEqual(compare('axiom').map(({cars:[c]})=>[c.gear,c.heat]),[[3,4],[3,2],[3,3],[3,1]]);
 const r=E.resolveTick(trials.axiom.setup(3)).race;
 assert.equal(r.cars[0].heat,4);
 assert.equal(r.phase,'cleanup');
 assert.match(T.shiftInfo(r.cars[0],r,0),/heat 1/);
 assert.match(T.shiftReview(r,E.nextRound(r,{1:0})),/Hold cooled 3/);
 assert.match(surfacePreview(r.cars[0],r,false),/Hold to Cool 3/);
});
test('Mire practice charges Burst for the three different travel distances',()=>{
 assert.deepEqual(compare('mire').map(({cars:[c]})=>[c.q,c.heat,!!c.specialSpent]),[[0,3,true],[0,3,true],[2,2,true]]);
 assert.deepEqual([0,1,2].map(i=>{const r=trials.mire.setup(i);return pathPreview(r.cars[0],r).length}),[1,2,3]);
});
test('Veil practice compares a Rub, a harmless meeting and a preserved Boost',()=>{
 assert.deepEqual(compare('veil').map(({cars:[c,b]})=>[c.q,c.maxHull-c.hull,c.facing,b.facing,c.heat]),[[2,1,1,0,2],[0,0,0,1,1],[1,0,0,1,3]]);
});
test('Laguna practice shows both Surf hexes, a normal turn, Carve and Brake',()=>{
 assert.deepEqual(compare('laguna').map(({cars:[c]})=>[c.q,c.r,c.facing]),[[2,-4,0],[0,-3,1],[0,-2,1],[0,-4,0]]);
 for(const i of [0,2]){
  const r=trials.laguna.setup(i),c=r.cars[0];
  assert.ok(terrainChoice(r));
  assert.match(T.responseName(c,r.tick),/Surf/);
  assert.equal(pathPreview(c,r).length,2);
  r.phase='planning';
  c.plan=c.plan.slice(0,1);
  assert.equal(pathPreview(c,r).length,2);
 }
});
test('Marrow compares taking a Maw, avoiding it and repairing at a gate',()=>{
 assert.deepEqual(compare('marrow').map(({cars:[c]})=>[c.hull,c.heat]),[[3,0],[4,4],[4,0]]);
});
test('Aurum practice awards Roar after all cars move and checks the final gap',()=>{
 assert.deepEqual(compare('aurum').map(({cars:[c]})=>[c.heat,!!c.draftShift]),[[2,true],[1,true],[3,false]]);
});
test('Wyrm Swerve refreshes on arrival, Brake and Spellbound are distinct',()=>{
 assert.deepEqual(compare('wyrm').map(t=>[!!t.cars[0].swerveUsed,!!t.cars[0].boostUsed]),[[false,true],[false,false],[false,true]]);
 assert.match(compare('wyrm')[2].result,/No Rune/);
});
test('Nexus practice distinguishes portal, portal plus bonus and bypass',()=>{
 assert.deepEqual(compare('nexus').map(({cars:[c]})=>[c.q,c.r,c.heat]),[[5,-4,1],[6,-4,4],[-1,-5,4]]);
 const r=trials.nexus.setup(1);
 assert.ok(terrainChoice(r));
 assert.match(surfacePreview(r.cars[0],r,false),/IN 1 → OUT 1/);
});
test('Riviera practice demonstrates delayed Forced Down without a heat payment',()=>{
 assert.deepEqual(compare('riviera').map(({cars:[c]})=>[c.gear,c.heat,c.forcedDownshift]),[[4,2,true],[4,2,false],[5,2,true]]);
 for(const i of [0,1,2]){
   const r=trials.riviera.setup(i);
   assert.equal(terrainChoice(r),true);
   assert.match(surfacePreview(r.cars[0],r,false),i===1?/safe/:/Forced Down/);
 }
});
for(const id of Object.keys(planets)){
 test(id+' kit matches the table, roster, board dimensions and all twelve cards',()=>{
  const data=JSON.parse(readFileSync('planets/'+id+'.json','utf8'));
  const field=garage[id+'Field'];
  const ids=field.flatMap(k=>library.presets[k].ids);
  assert.equal(new Set(ids).size,24);
  assert.equal(new Set(field.map(k=>library.presets[k].signature)).size,4);
  for(const k of field)assert.equal(garage.inspectBuild(library.presets[k]).points,10);
  assert.deepEqual(data.codes,catalog[id+'Parts'].map(c=>c[0]));
  for(const [code,name,points,text] of catalog[id+'Parts']){
   assert.ok(ids.includes(code));
   assert.equal(library.parts[code].points,points);
   assert.deepEqual(faces[code].slice(2,4),[name,text]);
  }
  assert.equal(data.codes.length,12);
  if(data.tokens){
   const path='art/pieces/'+id+'-tokens.png';
   assert.ok(existsSync(path));
   const visitor=trials[id].setup(0);
   visitor.circuit='sprint';
   assert.ok(T.boardMarkup(visitor).includes(path));
  }
  assert.deepEqual(data.themes,planets[id].themes);
  assert.equal(data.guide,planets[id].guide);
  for(const [key] of data.themes)assert.ok(tracks[id][key].every(p=>E.road(p.q,p.r,id)));
  assert.ok(Math.abs(T.boardGeometry(id).size*Math.sqrt(3)*boards[id][0]/880-25)<1e-8);
  for(const path of [id.toUpperCase()+'.html','output/pdf/'+data.planet+'.pdf','print-tracks/'+id+'.pdf','print-tracks/'+id+'-board.pdf'])assert.ok(existsSync(path),path);
 });
 test(id+' practice choices preview movement accurately and keep opposing stacks private',()=>{
  const t=trials[id];
  for(const [i] of t.choices.entries()){
   const r=t.setup(i),before=E.clone(r);
   for(const c of r.cars){
    const p=pathPreview(c,r).at(-1)??c,n=E.resolveTick(r).race.cars.find(o=>o.id===c.id);
    // Movement forecasts end before contact. The clear-road demonstration intentionally swaps headings.
    assert.deepEqual([p.q,p.r],[n.q,n.r]);
    if(id==='veil'&&i===0)assert.equal(n.facing,1-p.facing);
    else assert.equal(p.facing,n.facing);
    const bot={...c,profile:'Planner'};
    assert.equal(surfacePreview(bot,r,false),surfacePreview({...bot,plan:['L','L','F','F','F']},r,false));
   }
   assert.deepEqual(r,before);
  }
 });
}
test('Cinder practice shows dodge, Plated and ammo consumption',()=>{
 assert.deepEqual(compare('cinder').map(t=>[t.cars[1].maxHull-t.cars[1].hull,t.cars[0].ammo]),[[3,1],[2,1],[0,1]]);
});
test('Bloom practice distinguishes entering a flower from ending movement there',()=>{
 assert.deepEqual(compare('bloom').map(t=>[t.cars[0].heat,t.cars[0].hull]),[[2,6],[3,7],[5,6]]);
 for(const [i,text] of [[1,/Cool 2/],[2,/no Nectar/]]){
  const race=trials.bloom.setup(i);
  assert.match(surfacePreview(race.cars[0],race,false),text);
 }
});
test('Vesper practice keeps the ice landing and rotates in the chosen direction',()=>{
 assert.deepEqual(compare('vesper').map(({cars:[c]})=>[c.q,c.r,c.facing]),[[1,-6,1],[0,-5,1],[1,-6,5]]);
 const r=trials.vesper.setup(0);
 assert.ok(terrainChoice(r));
 const c=r.cars[0];c.plan=[];r.phase='planning';
 assert.match(T.moves(c,r),/Slide/);
 c.plan=['R','F'];
 assert.deepEqual(pathPreview(c,r).map(p=>[p.q,p.r]),[[1,-6],[1,-5]]);
});

