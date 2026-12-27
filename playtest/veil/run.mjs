import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {botReaction} from '../../bots.js';
import {veilField,lagunaField,marrowField,cinderField,aurumField} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

const find=(f,id)=>f.cars.find(o=>o.id===id);
const later=(frames,k,id)=>{
 let previous=find(frames[k],id),steps=0;
 for(const f of frames.slice(k+1)){
  const pos=find(f,id);
  if(!pos)return steps+1; // actual finish on a later bonus
  if(!E.same(pos,previous))steps++;
  previous=pos;
 }
 return steps;
};

await run(import.meta.url,{
 circuit:'veil',local:veilField,seed:20270114,
 visitors:{laguna:lagunaField,marrow:marrowField},
 extras:{cinder:cinderField,aurum:aurumField},
 modes:['live','off','standard'],
 include(mode,group){return mode!=='standard'||group==='local'||/\d$/.test(group);},
 setup(r,mode){
  r.veilOff=mode==='off';
  if(mode==='standard')for(const c of r.cars)c.mods.lantern=false;
 },
 car(c){return {lantern:!!c.mods.lantern,ghosts:0,kept:0,boosts:0,drafts:0,brakes:0,swerves:0};},
 tick({r,n,all,frames,stats,events,mode,log,track}){
  const mist=p=>track.mist.some(h=>E.same(h,p)),off=mode==='off';
  assert.equal(n.veilOff,off);
  const checks=events.filter(e=>e.type==='lantern');
  const pairs=events.filter(e=>e.type==='mist');
  let marked=0,shadow;
  for(const e of events){
   if(['rub','pileup','headOn','lowSpeedContact'].includes(e.type))log.push(e);
  }
  for(const c of r.cars){
   const s=stats[c.id-1];
   if(['boost','burst'].includes(c.action))s.boosts++;
   if(c.action==='draft')s.drafts++;
   if(c.action==='brake')s.brakes++;
   if(['left','right'].includes(c.action))s.swerves++;
  }
  for(const [k,frame] of frames.entries()){
   const before=k?frames[k-1]:r,sub=frame.audit.slice(before.audit.length);
   for(const pos of frame.cars){
    const prev=find(before,pos.id);
    if(!mist(pos)||E.same(pos,prev))continue;
    const e=checks.find(x=>x.car===pos.id&&x.extraIndex===k);
    assert.ok(e&&E.same(pos,e),'Missing Mist entry');
    const lantern=stats[pos.id-1].lantern;
    assert.deepEqual([e.off,e.lantern,e.round,e.step,e.wreckedOnArrival],[off,lantern,r.round,r.tick+1,!!pos.wrecked]);
    assert.equal(e.active,!off&&lantern&&!pos.wrecked);
    assert.equal(e.cooled,Number(e.active&&e.heatBefore>0));
    if(!sub.some(x=>x.type==='checkpointCool'&&x.car===pos.id))assert.equal(pos.heat,e.heatBefore-e.cooled);
    log.push(e);
    marked++;
   }
   const here=pairs.filter(e=>e.extraIndex===k);
   // A shared hex already occupied by this pair at the previous frame
   // doesn't create a new collision. First gear and opposite facings
   // retain their own contact rules.
   if(!off)for(const a of frame.cars.filter(mist)){
    const matching=frame.cars.filter(b=>E.same(a,b));
    if(matching.length<2||matching[0].id!==a.id)continue;
    if(matching.some(o=>!E.same(find(before,a.id),find(before,o.id)))){
     const severity=matching.every(o=>o.gear===1)?'slow':matching.length>2?'pileup':Math.abs(a.facing-matching[1].facing)===3?'headOn':null;
     if(severity){
      assert.ok(sub.some(e=>e.type===(severity==='slow'?'lowSpeedContact':severity)));
      log.push({type:'otherMist',severity,round:r.round,step:r.tick+1,extraIndex:k});
     }
    }
    if(matching.length!==2)continue;
    const b=matching[1];
    const sameGroup=E.same(find(before,a.id),find(before,b.id));
    const eligible=!sameGroup&&(a.gear>1||b.gear>1)&&Math.abs(a.facing-b.facing)!==3;
    assert.equal(here.some(e=>E.same(a,e)),eligible,'Unexpected or missing Mist pair');
   }
   for(const e of here){
    assert.deepEqual([e.round,e.step,e.off,e.active],[r.round,r.tick+1,off,!off]);
    const occupants=frame.cars.filter(o=>E.same(o,e));
    assert.equal(occupants.length,2);
    assert.deepEqual(e.ids.toSorted(),occupants.map(o=>o.id).sort());
    assert.ok(mist(e)&&occupants.some(o=>o.gear>1));
    const [a,b]=occupants;
    assert.ok(!E.same(find(before,a.id),find(before,b.id)));
    if(!off)assert.notEqual(Math.abs(a.facing-b.facing),3);
    const pair={...e,people:[],angle:Math.min(Math.abs(a.facing-b.facing),6-Math.abs(a.facing-b.facing))};
    if(!off&&!shadow)shadow=E.resolveTick({...r,veilOff:true},botReaction);
    for(const pos of occupants){
     const id=pos.id,c=find(r,id),old=find(before,id),moved=!E.same(old,pos);
     const action=c.action;
     const entrant={id,action,moved,later:later(frames,k,id)};
     assert.equal(sub.some(x=>x.type==='pair'&&x.car===id),off,'Unexpected Rub trigger');
     if(!off){
      stats[id-1].ghosts++;
      if(moved){
       const heading=k?old.facing:E.intent(c,r.tick,true).facing;
       assert.equal(pos.facing,heading,'Mist changed heading');
      }
      const twin=shadow.frames[k],twinEvents=twin?.audit.slice((k?shadow.frames[k-1]:r).audit.length);
       const rub=twinEvents?.find(x=>x.type==='mist'&&x.extraIndex===k&&E.same(x,e)&&x.ids.every(i=>e.ids.includes(i)));
      if(rub){
       const alt=find(twin,id);
       entrant.redirected=alt.facing!==pos.facing;
       assert.ok(twinEvents.some(x=>x.type==='pair'&&x.car===id),'Missing ordinary Rub');
       entrant.prevented=Math.max(0,pos.hull-alt.hull);
       entrant.ordinaryLater=later(shadow.frames,k,id);
       entrant.kept=Math.max(0,entrant.later-entrant.ordinaryLater);
       stats[id-1].kept+=entrant.kept;
      }
      if(!sub.some(x=>x.type==='headOn')&&!events.some(x=>x.type==='overheat'&&x.car===id)&&
         !frame.log.some(l=>l.round===r.round&&l.tick===r.tick+1&&l.message===c.name+' hits the track edge. Remaining moves canceled.')){
       assert.ok(pos.hull>=old.hull,'Harmless overlap cost hull');
      }
     }
     pair.people.push(entrant);
    }
    log.push(pair);
   }
  }
  assert.equal(marked,checks.length,'Extra Lantern event');
  assert.equal(log.filter(e=>e.type==='mist'&&e.round===r.round&&e.step===r.tick+1).length,pairs.length);
 }
},summarize);

