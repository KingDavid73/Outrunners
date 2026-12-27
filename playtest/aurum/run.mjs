import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {aurumField,rivieraField,wyrmField,cinderField,brineField} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

function adjacent(a,b){
 const q=b.q-a.q,r=b.r-a.r;
 return Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))===1;
}
const reward=(log,c,r)=>log.findLast(e=>e.car===c.id&&e.round===r.round&&e.earnedFreeUp);
const onGold=(pos,track)=>track.cheers.some(x=>E.same(x,pos));

await run(import.meta.url,{
 circuit:'aurum',local:aurumField,seed:20270108,
 visitors:{riviera:rivieraField,cinder:cinderField},
 extras:{wyrm:wyrmField,brine:brineField},
 modes:['live','off','standard'],
 include(mode,group){return mode!=='standard'||group==='local'||/\d$/.test(group);},
 setup(r,mode){
  r.aurumOff=mode==='off';
  if(mode==='standard')for(const c of r.cars)c.mods.fanFavorite=false;
 },
 car(c){
  return {fanFavorite:!!c.mods.fanFavorite,efficient:!!c.mods.efficient,draftEarned:0,freeSpent:0,ups:0,passed:0};
 },
 tick({r,n,all,frames,stats,events,mode,log,track}){
  const off=mode==='off',entries=events.filter(e=>e.type==='roar'),landing=frames.at(-1).cars;
  assert.equal(n.aurumOff,off);
  let checked=0;
  for(const c of r.cars){
   const s=stats[c.id-1],next=all.find(t=>t.id===c.id),pos=landing.find(t=>t.id===c.id);
   const drafted=events.some(e=>e.type==='draftShiftEarned'&&e.car===c.id);
   const earlier=reward(log,c,r);
   if(drafted){
    s.draftEarned++;
    if(earlier)earlier.draftedLater=true;
   }
   if(!pos){assert.ok(next.finishStamp);continue;}
   const hadFreeUp=!!pos.draftShift||drafted;
   let previous=c,extraIndex=-1;
   for(const [i,frame] of frames.entries()){
    const p=frame.cars.find(t=>t.id===c.id);
    if(!E.same(previous,p)){
     extraIndex=i;
     if(onGold(p,track)&&!E.same(p,pos))s.passed++;
    }
    previous=p;
   }
   if(extraIndex===-1||!onGold(pos,track)){
    assert.equal(!!next.draftShift,hadFreeUp,'Free Up away from Roar');
    continue;
   }
   const e=entries.find(x=>x.car===c.id);
   assert.ok(e&&E.same(pos,e),'Missing Roar check');
   const pending=events.findIndex(x=>['landed','pulseHit','missed','pulseMiss','vent','coolant'].includes(x.type));
   if(pending>=0)assert.ok(events.indexOf(e)<pending,'Roar must precede Vent and shots');
   const neighbors=landing.filter(t=>!t.wrecked&&adjacent(t,pos)).map(t=>t.id);
   const active=!off&&!pos.wrecked&&neighbors.length>0;
   const earned=active&&!hadFreeUp;
   const cooled=active?Math.min(pos.heat,1+Number(s.fanFavorite)):0;
   assert.deepEqual([e.off,e.round,e.step,e.wreckedOnArrival,e.fanFavorite],[off,r.round,r.tick+1,!!pos.wrecked,s.fanFavorite]);
   assert.deepEqual(e.neighbors.toSorted(),neighbors.toSorted(),'Wrong adjacent cars');
   assert.deepEqual([e.active,e.heatBefore,e.cooled,e.hadFreeUp,e.earnedFreeUp],[active,pos.heat,cooled,hadFreeUp,earned]);
   assert.equal(!!next.draftShift,hadFreeUp||earned,'Reward missing or false grant');
   if(earned)assert.ok(!earlier,'Duplicate Free Up');
   const shared=landing.some(t=>t.id!==pos.id&&E.same(t,pos));
   log.push({...e,extraIndex,gear:c.gear,drafted,shared,action:c.action,
    wreckedAfter:!!next.wrecked&&!pos.wrecked});
   checked++;
  }
  assert.equal(checked,entries.length,'Extra Roar, including pass-through or bonus');
 },
 cleanup({r,n,stats,log}){
  const events=n.audit.slice(r.audit.length);
  for(const c of r.cars){
   const after=n.cars.find(t=>t.id===c.id),s=stats[c.id-1];
   const earned=reward(log,c,r),shared=r.cars.some(t=>t.id!==c.id&&E.same(t,c));
   const used=events.filter(e=>e.type==='freeDraftShiftUsed'&&e.car===c.id);
   const up=after.gear>c.gear;
   if(up)s.ups++;
   assert.equal(used.length,Number(up&&!!c.draftShift),'Wrong Free Up spending');
   assert.ok(!after.draftShift,'Free Up carried to next stack');
   if(used.length){
    assert.ok(!shared&&!c.forcedDownshift&&!c.wrecked);
    assert.equal(after.gear,c.gear+1);
    assert.equal(after.heat,Math.max(0,c.heat-(c.mods.sol?c.mods.draftCooling??1:0)),'Free Up heat');
    s.freeSpent++;
   }
   if(earned){
    assert.ok(c.draftShift);
    earned.cleanup=c.wrecked?'wreck':c.forcedDownshift?'forced':shared?'shared':
     c.gear===(c.mods.fort?4:5)?'top':up?'used':'declined';
    if(used.length)earned.shiftCooling=c.heat-after.heat;
   }
  }
 }
},summarize);

