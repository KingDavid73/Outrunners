// Forced wall cases rarely occur in the AI sample. Exercise both turns
// at every ice hex in every facing in the playable one-car engine.
import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {tracks} from '../../prototype-data.js';
const track=tracks.vesper;
for(const studs of [false,true]){
 let total=0,walls=0;
 for(const {q,r} of track.ice)for(let facing=0;facing<6;facing++)for(const command of ['L','R']){
  const race=E.createRace(1,1,'vesper');
  const c=race.cars[0];
  c.mods.studs=studs;
  Object.assign(c,{q,r,facing,plan:[command,'F','F']});
  const target=E.destination(c,studs?command:'F');
  target.facing=E.wrap(facing+(command==='L'?-1:1));
  const result=E.resolveTick(E.submitPlans(race));
  const after=result.race.cars[0];
  const wall=!E.road(target.q,target.r,'vesper');
  const e=result.race.audit.find(x=>x.type==='slide');
  assert.equal(e.slid,!studs);
  assert.equal(e.wall,wall);
  assert.equal(e.blocked,wall);
  assert.ok(E.same(after,wall?c:target));
  assert.equal(after.facing,wall?facing:target.facing);
  total++;
  if(!wall)continue;
  walls++;
  assert.equal(result.race.phase,'cleanup');
  assert.ok(after.stalled);
  const next=E.nextRound(result.race).cars[0];
  assert.ok(!next.stalled&&!next.wrecked);
  const forward=E.destination(next,'F');
  assert.ok(E.road(forward.q,forward.r,'vesper'),'No exit after wall recovery');
 }
 console.log(studs?'Studs':'Ice',total,'first moves,',walls,'wall impacts and successful recoveries');
}

