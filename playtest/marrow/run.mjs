import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {marrowField,aurumField,cinderField,bloomField,rivieraField} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

await run(import.meta.url,{
 circuit:'marrow',local:marrowField,seed:20270110,
 visitors:{aurum:aurumField,cinder:cinderField},
 extras:{bloom:bloomField,riviera:rivieraField},
 away:['road','aurum','cinder'],
 modes:['live','off','standard'],
 include(mode,group){return mode!=='standard'||group==='local'||/\d$/.test(group);},
 setup(r,mode){
  r.marrowOff=mode==='off';
  if(mode==='standard')for(const c of r.cars)c.mods.regrow=false;
 },
 car(c){
  return {regrow:!!c.mods.regrow,falls:[],boosts:0,brakes:0};
 },
 tick({r,n,all,frames,stats,events,mode,log,track}){
  const entries=events.filter(e=>e.type==='maw'),regrowth=events.filter(e=>e.type==='regrow');
  const off=mode==='off';
  assert.equal(n.marrowOff,off);
  let checked=0,checks=0;
  for(const c of r.cars){
   const s=stats[c.id-1],next=all.find(o=>o.id===c.id);
   if(!c.wrecked&&next.wrecked)s.falls.push(r.round);
   if(['boost','burst'].includes(c.action))s.boosts++;
   if(c.action==='brake')s.brakes++;
   let prior=c;
   const gates=n.crossings.filter(e=>e.carId===c.id&&e.kind==='checkpoint');
   for(const [extraIndex,f] of frames.entries()){
    const pos=f.cars.find(o=>o.id===c.id);
    if(!pos){assert.ok(next.finishStamp);break;}
    if(!E.same(pos,prior)&&track.maws?.some(p=>E.same(p,pos))){
     const e=entries.find(x=>x.car===c.id&&x.extraIndex===extraIndex);
     assert.ok(e&&E.same(e,pos),'Missing Maw');
     assert.deepEqual([e.off,e.round,e.step,e.wreckedOnArrival],[off,r.round,r.tick+1,e.hullBefore===0]);
     const active=!off&&e.hullBefore>0;
     const saved=active&&e.hullBefore===1&&e.hullAfter===1;
     if(saved)assert.ok(events.some(x=>x.type==='saved'&&x.car===c.id),'Unexpected damage prevention');
     assert.equal(e.active,active);
     assert.equal(e.cooled,active?e.heatBefore:0);
     assert.equal(e.hullAfter,e.hullBefore-Number(active&&!saved));
     assert.equal(e.wrecked,e.hullAfter===0);
     assert.equal(pos.hull,e.hullAfter,'Maw damage');
     assert.equal(pos.heat,e.heatBefore-e.cooled,'Maw cooling');
     const shared=f.cars.some(o=>o.id!==c.id&&E.same(o,pos));
     log.push({...e,action:c.action,gear:c.gear,shared,saved});
     checked++;
    }
    prior=pos;
   }
   if(!s.regrow)continue;
   const matches=regrowth.filter(e=>e.car===c.id);
   assert.equal(matches.length,gates.length,'Expected one Regrow check per required gate');
   for(const [i,g] of gates.entries()){
    const e=matches[i],pos=frames[e.extraIndex].cars.find(o=>o.id===c.id);
    assert.ok(pos&&E.same(e,pos),'Regrow away from gate');
    assert.deepEqual([e.round,e.step,e.gate],[g.round,g.step,g.gate]);
    const healed=Number(e.hullBefore>=1&&e.hullBefore<=3&&e.hullBefore<pos.maxHull);
    assert.equal(e.repaired,healed);
    assert.equal(pos.hull,e.hullBefore+healed);
    log.push(e);
    checks++;
   }
  }
  assert.equal(checked,entries.length,'Extra Maw');
  assert.equal(checks,regrowth.length,'Extra Regrow');
 }
},summarize);

