import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {rivieraField,nexusField,wyrmField,vesperField,cinderField} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

await run(import.meta.url,{
 circuit:'riviera',local:rivieraField,seed:20270104,
 visitors:{nexus:nexusField,wyrm:wyrmField},
 extras:{vesper:vesperField,cinder:cinderField},
 modes:['live','off','standard'],
 include(mode,group){return mode!=='standard'||group==='local'||/\d$/.test(group);},
 setup(r,mode){
  r.rivieraOff=mode==='off';
  if(mode==='standard')for(const c of r.cars)c.mods.heelToe=false;
 },
 car(c){
  return {heelToe:!!c.mods.heelToe,gears:[0,0,0,0,0],walls:0,brakes:0,down:0,forced:0,cut:false,outer:false};
 },
 tick({r,n,all,frames,stats,events,mode,log,track}){
  const off=mode==='off',entries=events.filter(e=>e.type==='hairpin');
  assert.equal(n.rivieraOff,off);
  let checked=0;
  for(const c of r.cars){
   const s=stats[c.id-1],next=all.find(t=>t.id===c.id);
   if(!r.tick)s.gears[c.gear-1]++;
   if(c.action==='brake'&&!c.stalled&&!c.wrecked)s.brakes++;
   if(n.log.some(l=>l.round===r.round&&l.tick===r.tick+1&&l.message===c.name+' hits the track edge. Remaining moves canceled.'))s.walls++;
   const forced=()=>log.findLast(e=>e.car===c.id&&e.round===r.round&&e.forced);
   let prior=c;
   for(const [sub,frame] of frames.entries()){
    const pos=frame.cars.find(x=>x.id===c.id);
    if(!pos){assert.ok(next.finishStamp);break;}
    assert.equal(pos.gear,c.gear,'Changed gear mid-stack');
    if(prior.forcedDownshift)assert.ok(pos.forcedDownshift,'Lost a forced shift');
    if(!E.same(pos,prior)){
     if(pos.q===-7&&(pos.r===2||pos.r===3))s.cut=true;
     if(pos.q<=-9&&(pos.r===2||pos.r===3))s.outer=true;
     const earlier=forced();
     if(earlier){
      earlier.moves++;
      if(earlier.step<r.tick+1)earlier.later=true;
     }
     if(track.hairpins.some(t=>E.same(t,pos))){
      const e=entries.find(x=>x.car===c.id&&x.extraIndex===sub);
      assert.ok(e&&E.same(e,pos),'Missing hairpin');
      assert.deepEqual([e.round,e.step,e.gear,e.off,e.heelToe,e.wreckedOnArrival],[r.round,r.tick+1,c.gear,off,s.heelToe,!!pos.wrecked]);
      const overheat=events.some(x=>x.type==='overheat'&&x.car===c.id);
      if(!overheat)assert.equal(e.alreadyForced,!!prior.forcedDownshift);
      const applies=!off&&!pos.wrecked&&(c.gear===5||c.gear===4&&!s.heelToe);
      assert.equal(e.forced,applies&&!e.alreadyForced);
      assert.equal(!!pos.forcedDownshift,e.forced||e.alreadyForced);
      if(e.forced)assert.ok(!earlier,'Got a second forced shift');
      const shared=frame.cars.some(o=>o.id!==c.id&&E.same(o,pos));
      if(!shared&&(sub||c.action==='pass')){
       assert.ok(pos.hull>=prior.hull,'Hairpin cost hull');
       assert.ok(pos.heat<=prior.heat,'Hairpin cost heat');
      }
      log.push({...e,shared,moves:0,later:false,action:c.action});
      checked++;
     }
    }
    prior=pos;
   }
   const entry=forced();
   if(entry){
    assert.ok(next.forcedDownshift);
    if(next.wrecked)entry.wrecked=true;
    if(next.finishStamp||next.assignedLast)entry.finished=true;
   }
  }
  assert.equal(checked,entries.length,'Extra hairpin event');
 },
 cleanup({r,n,stats,log}){
  for(const c of r.cars){
   const after=n.cars.find(t=>t.id===c.id),s=stats[c.id-1];
   const entry=log.findLast(e=>e.car===c.id&&e.round===r.round&&e.forced);
   if(!c.wrecked&&c.forcedDownshift){
    s.forced++;
    if(entry){
     assert.equal(after.gear,c.gear-1);
     assert.equal(after.heat,c.heat,'Forced shift gave cooling');
     entry.shifted=true;
    }
   }else if(!c.wrecked&&after.gear<c.gear)s.down++;
   assert.ok(!after.forcedDownshift);
  }
 }
},summarize);

