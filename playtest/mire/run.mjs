import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {botReaction} from '../../bots.js';
import {mireField,veilField,lagunaField,marrowField,cinderField} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

const get=(r,id)=>r.cars.find(c=>c.id===id);
function after(frames,idx,id){
 let previous=get(frames[idx],id),moves=0;
 for(const f of frames.slice(idx+1)){
  const p=get(f,id);
  if(!p)return moves+1;
  if(!E.same(previous,p))moves++;
  previous=p;
 }
 return moves;
}

await run(import.meta.url,{
 circuit:'mire',local:mireField,seed:20270116,
 visitors:{veil:veilField,laguna:lagunaField},
 extras:{marrow:marrowField,cinder:cinderField},
 modes:['live','off','standard'],
 include(mode,group){return mode!=='standard'||group==='local'||/\d$/.test(group);},
 setup(r,mode){
  r.mireOff=mode==='off';
  if(mode==='standard')for(const c of r.cars)c.mods.paddle=false;
 },
 car(c){return {paddle:!!c.mods.paddle,boost:0,burst:0,draft:0,brake:0,opening:0,bonus:0,
  east:false,outer:false,west:false,bypass:false,opportunities:0,draftUps:0};},
 tick({r,n,all,frames,stats,events,mode,log,track}){
  const off=mode==='off',bog=p=>track.bog.some(x=>E.same(x,p));
  const entries=events.filter(e=>e.type==='bog');
  assert.equal(n.mireOff,off);
  let checked=0,shadow;
  for(const c of r.cars){
   const id=c.id,s=stats[id-1],next=all.find(o=>o.id===id);
   if(['boost','burst','draft','brake'].includes(c.action))s[c.action]++;
   if(c.action==='burst'&&r.round===1)s.opening=r.tick+1;
   if(events.some(e=>e.car===id&&e.type==='draftShiftEarned'))s.draftUps++;
   const draft=events.find(e=>e.type==='draftCommitted'&&e.car===id);
   const previous=log.findLast(e=>e.car===id&&e.round===r.round&&e.blocked);
   let old=c,passed=false;
   for(const [k,f] of frames.entries()){
    const pos=get(f,id);
    if(!pos){
     assert.ok(next.finishStamp);
     if(k)s.bonus++;
     if(previous)previous.continued=true;
     break;
    }
    if(!E.same(old,pos)){
     if(previous)previous.continued=true;
     if(k)s.bonus++;
     if(pos.r>=0&&pos.r<=4&&pos.q+pos.r===7&&bog(pos))s.east=true;
     if(pos.r===2&&pos.q+pos.r>=8)s.outer=true;
     if(pos.r>=1&&pos.r<=4&&pos.q+pos.r===-3&&bog(pos))s.west=true;
     if(pos.q===-4&&(pos.r===4||pos.r===5))s.bypass=true;
     if(bog(pos)){
      const e=entries.find(x=>x.car===id&&x.extraIndex===k);
      assert.ok(e&&E.same(e,pos),'Missing Bog entry');
      assert.deepEqual([e.off,e.round,e.step,e.paddle,e.wreckedOnArrival],[off,r.round,r.tick+1,s.paddle,!!pos.wrecked]);
      const active=!off&&!s.paddle&&!pos.wrecked;
      assert.equal(e.active,active);
      const planned=draft?(draft.gap===3?2:1):['boost','burst'].includes(c.action)?(pos.burstActive?2:1):0;
      const potential=Math.max(0,planned-k);
      assert.ok(Number.isInteger(e.remaining)&&e.remaining>=0&&e.remaining<=potential);
      const landingShared=f.cars.some(o=>o.id!==id&&E.same(o,pos));
      if(!landingShared&&!pos.stalled&&!pos.wrecked)assert.equal(e.remaining,potential,'Unexplained loss before Bog');
      assert.equal(e.blocked,active&&e.remaining>0);
      const later=after(frames,k,id);
      assert.ok(later<=e.remaining,'Bonus restored after earlier contact');
      const check={...e,gear:c.gear,action:c.action,planned,landingShared,later};
      // Riding from Bog to Bog with Burst or Draft preserves the same
      // remaining bonus. Count those hexes only from the first entry.
      if(s.paddle&&!off&&later){
       check.kept=passed?0:later;
       passed=true;
      }
      if(!k&&c.gear>=2&&!pos.wrecked&&!pos.stalled&&!landingShared&&E.responseAllowed(c,r,'boost')&&c.action==='pass')s.opportunities++;
      if(e.blocked){
       assert.equal(later,0,'Ignored Bog without Paddle');
       if(draft)assert.ok(pos.draftUsed);
       else{
        assert.ok(pos.boostUsed);
        if(c.action==='burst')assert.ok(pos.specialSpent);
       }
       // Hold the reveal and responses fixed and change only the terrain.
       shadow??=E.resolveTick({...r,mireOff:true},botReaction);
       const twin=shadow.frames[k],t=twin&&get(twin,id);
       if(t&&E.same(pos,t)){
        check.replayed=after(shadow.frames,k,id);
        if(!k)assert.equal(t.heat,pos.heat,'Bog changed action cost');
       }
      }
      log.push(check);
      checked++;
     }
    }
    old=pos;
   }
  }
  assert.equal(checked,entries.length,'Stationary or duplicate Bog');
 }
},summarize);

