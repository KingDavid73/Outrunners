import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectBuild,fields} from './garage-stats.js';
import {library} from './prototype-data.js';
import {faces} from './table-assets.js';
test('Every preset has a usable dashboard and matches printed rules',()=>{
 for(const [name,b] of Object.entries(library.presets)){
  const s=inspectBuild({...b,name});
  assert.deepEqual(s.warnings,[],name);
  assert.ok(Math.max(...s.moves)<=8&&Math.max(...s.turns)<=3);
  for(const id of b.ids)assert.equal(faces[id][3],library.parts[id].text.trim(),id);
 }
 for(const names of fields)assert.equal(new Set(names.flatMap(n=>library.presets[n].ids)).size,24);
});
test('Budget and missing inputs are reported before racing',()=>{
 const b=structuredClone(library.presets.Breaker);
 assert.equal(inspectBuild(b).heat,4);
 b.ids[5]='U00';b.ids[4]='A11';
 assert.match(inspectBuild(b).warnings.join(' '),/weapon/);
 b.ids[5]='U04';b.ids[2]='E04';
 assert.equal(inspectBuild(b).points,11);
 assert.match(inspectBuild(b).warnings.join(' '),/Free up/);
});
