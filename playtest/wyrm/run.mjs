import assert from 'node:assert/strict';
import {actionCost} from '../../prototype-data.js';
import * as E from '../../prototype-engine.js';
import {wyrmField,vesperField,cinderField,bloomField,fields} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

const swerve=a=>['left','right'].includes(a),boost=a=>['boost','burst'].includes(a);
await run(import.meta.url,{
 circuit:'wyrm',local:wyrmField,seed:20270102,
 visitors:{vesper:vesperField,cinder:cinderField},
 extras:{bloom:bloomField,overpass:fields[0]},
 modes:['live','off','standard'],
 include(mode,group){return mode!=='standard'||group==='local'||/\d$/.test(group);},
 setup(r,mode){
  r.wyrmOff=mode==='off';
  if(mode==='standard')for(const c of r.cars)c.mods.spellbound=false;
 },
 car(c){return {spellbound:!!c.mods.spellbound,cycles:0,swerve:0,boost:0,cost:0,walls:0};},
 tick({r,n,frames,stats,events,mode,log,track}){
  const off=mode==='off';
  assert.equal(n.wyrmOff,off);
  const runes=events.filter(e=>e.type==='rune');
  let checked=0;
  for(const c of r.cars){
   const s=stats[c.id-1];
   if(!r.tick)s.cycles++;
   if(n.log.some(l=>l.round===r.round&&l.tick===r.tick+1&&l.message===c.name+' hits the track edge. Remaining moves canceled.'))s.walls++;
   const main=frames[0].cars.find(x=>x.id===c.id);
   const acted=!c.stalled&&!c.wrecked;
   const a=acted?c.action:'pass';
   const result=events.find(e=>e.car===c.id&&e.type==='response');
   if(swerve(a)||boost(a))assert.equal(result?.action,boost(a)?'boost':a);
   const power=main?.power??(c.activate&&c.signature);
   const free=main?.freeBoost??(power==='Handling'||events.some(e=>e.car===c.id&&['tow','launch','prizeUsed','surge'].includes(e.type)));
   const cost=c.gear===1||free?0:actionCost(c,a);
   // A refresh matters only on a later reveal, while that cycle is live.
   // Check eligibility before observing new entries on this move.
   for(const key of ['swerve','boost']){
    const used=key==='swerve'?swerve(a):boost(a);
    if(used){s[key]++;s.cost+=cost;}
    const source=log.findLast(e=>e.round===r.round&&e.car===c.id&&e[key+'Ready']&&!e[key+'Use']);
    if(!source)continue;
    assert.ok(source.step<r.tick+1);
    const choices=key==='swerve'?['left','right']:['boost','burst'];
    if(choices.some(action=>E.responseAllowed(c,r,action)))source[key+'Window']=true;
    if(used){
     assert.ok(source[key+'Window']);
     const overheat=events.some(e=>e.car===c.id&&e.type==='overheat');
     source[key+'Use']={step:r.tick+1,action:a,gear:c.gear,cost,overheat,afterStack:!E.canMove(c,r.tick)};
    }
   }
   let prior=c,spentS=swerve(a)?power!=='Handling':!!c.swerveUsed;
   let spentB=boost(a)||!!c.boostUsed&&!(c.activate&&c.exception==='Hunter'&&!c.spentCard);
   let moved=0;
   for(const [sub,frame] of frames.entries()){
    const pos=frame.cars.find(x=>x.id===c.id);
    if(!pos){assert.ok(n.finishedCars.some(x=>x.id===c.id));break;}
    if(!E.same(pos,prior)){
     moved++;
     if(track.runes.some(t=>E.same(t,pos))){
      const e=runes.find(x=>x.car===c.id&&x.extraIndex===sub);
      assert.ok(e&&E.same(e,pos),'Missing Rune arrival');
      assert.deepEqual([e.round,e.step,e.off,e.spellbound,e.wreckedOnArrival],[r.round,r.tick+1,off,s.spellbound,!!pos.wrecked]);
      assert.equal(e.swerveSpent,spentS);
      assert.equal(e.boostSpent,spentB);
      const active=!off&&!pos.wrecked;
      assert.equal(e.swerveReady,active&&spentS);
      assert.equal(e.boostReady,active&&s.spellbound&&spentB);
      if(e.swerveReady)spentS=false;
      if(e.boostReady)spentB=false;
      assert.equal(!!pos.swerveUsed,spentS);
      assert.equal(!!pos.boostUsed,spentB);
      log.push({...e,action:a,gear:c.gear});
      checked++;
     }
    }
    prior=pos;
   }
   if(a!=='draft')assert.ok(moved<=(boost(a)?main?.burstActive?3:2:1),'Rune added movement immediately');
  }
  assert.equal(checked,runes.length,'Duplicate or stationary Rune event');
 },
 cleanup({n}){
  for(const c of n.cars)assert.ok(!c.swerveUsed&&!c.boostUsed,'Unexpected carryover');
 }
},summarize);

