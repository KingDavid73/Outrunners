import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {vesperField,cinderField,bloomField,brineField,aerieField} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

await run(import.meta.url,{
 circuit:'vesper',local:vesperField,seed:20270101,
 visitors:{cinder:cinderField,bloom:bloomField},
 extras:{aerie:aerieField,brine:brineField},
 setup(r,mode){for(const c of r.cars)c.iceOff=mode==='off';},
 car(c){
  return {studs:!!c.mods.studs,onIce:0,braked:0,wall:0,changed:0,cancelled:0,edgeRecoveries:0};
 },
 tick({r,n,frames,stats,events,mode,log,track}){
  const off=mode==='off',turns=events.filter(e=>e.type==='slide');
  const onIce=pos=>track.ice.some(t=>E.same(t,pos));
  let checked=0;
  for(const c of r.cars){
   const s=stats[c.id-1];
   const main=frames[0].cars.find(p=>p.id===c.id);
   const wall=n.log.some(l=>l.round===r.round&&l.tick===r.tick+1&&l.message===c.name+' hits the track edge. Remaining moves canceled.');
   if(wall)s.wall++;
   if(!E.canMove(c,r.tick)||!onIce(c))continue;
   s.onIce++;
   if(c.action==='brake'){s.braked++;continue;}
   const swerve=['left','right'].includes(c.action);
   const command=swerve?(c.action==='left'?'L':'R'):c.plan[r.tick];
   if(!['L','R'].includes(command))continue;
   const ordinary=E.destination(c,command),ahead=E.destination(c,'F');
   const slid=!off&&!s.studs;
   const expected=slid?{...ahead,facing:ordinary.facing}:ordinary;
   assert.deepEqual(E.driveDestination(c,command),expected,'Projected turn mismatch');
   const e=turns.find(e=>e.car===c.id);
   // A response can wreck its driver before the move begins.
   if(!e&&main?.wrecked&&E.same(c,main)){s.cancelled++;continue;}
   assert.ok(e,'Missing turn on ice');
   assert.deepEqual([e.off,e.studs,e.slid,e.command,e.round,e.step],[off,s.studs,slid,command,r.round,r.tick+1]);
   assert.deepEqual([e.fromQ,e.fromR,e.fromFacing],[c.q,c.r,c.facing]);
   assert.deepEqual([e.q,e.r,e.facing],[expected.q,expected.r,expected.facing]);
   assert.equal(e.wall,!E.road(e.q,e.r,r.circuit));
   if(e.wall){
    assert.ok(wall&&e.blocked,'Missing wall impact');
    assert.ok(E.legalFacings(c,r.circuit).length);
   }
   const contact=main&&frames[0].cars.some(o=>o.id!==c.id&&E.same(o,main));
   if(main){
    assert.ok(E.same(main,e.blocked?c:expected));
    assert.equal(main.facing,e.endFacing);
    const beforeContact=e.wall||e.blocked&&slid?c.facing:expected.facing;
    if(!contact)assert.equal(main.facing,beforeContact,'Lost heading');
    if(main.facing!==beforeContact)s.changed++;
   }
   log.push({...e,swerve,gear:c.gear,contact:!!contact,ordinaryRoad:E.road(ordinary.q,ordinary.r,r.circuit)});
   checked++;
  }
  assert.equal(checked,turns.length,'Unexpected turn on ice');
 },
 cleanup({r,n,stats,track}){
  for(const c of r.cars){
   if(!c.stalled||c.severeCrash)continue;
   const after=n.cars.find(v=>v.id===c.id);
   assert.ok(E.legalFacings(c,r.circuit).includes(after.facing),'No recovery after edge impact');
   if(track.ice.some(p=>E.same(p,c)))stats[c.id-1].edgeRecoveries++;
  }
 }
},summarize);

