import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {axiomField,mireField,veilField,lagunaField,rivieraField} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

const onPad=(track,c)=>!!track.pads?.some(p=>E.same(c,p));

await run(import.meta.url,{
 circuit:'axiom',local:axiomField,seed:20270118,
 visitors:{mire:mireField,veil:veilField},
 extras:{laguna:lagunaField,riviera:rivieraField},
 away:['mire','veil','laguna'],
 modes:['live','off','standard'],
 include(mode,group){return mode!=='standard'||group==='local'||/\d$/.test(group);},
 setup(r,mode){
  r.axiomOff=mode==='off';
  if(mode==='standard')for(const c of r.cars)c.mods.regulator=false;
 },
 car(c){
  return {regulator:!!c.mods.regulator,entries:0,boosts:0,brakes:0,swerves:0,
   up:0,hold:0,down:0,double:0,forced:0,recovery:0,high:0,cleanups:0};
 },
 tick({r,n,frames,stats,events,mode,log,track}){
  assert.equal(n.axiomOff,mode==='off');
  assert.ok(!events.some(e=>e.type==='holdCool'),'Cooling before cleanup');
  for(const c of r.cars){
   const s=stats[c.id-1];
   if(['boost','burst'].includes(c.action))s.boosts++;
   if(c.action==='brake')s.brakes++;
   if(['left','right'].includes(c.action))s.swerves++;
   const prior=log.findLast(e=>e.car===c.id&&e.round===r.round-1&&e.cooled);
   if(prior&&['boost','burst','left','right'].includes(c.action))prior.nextPush=true;
   let previous=c;
   for(const f of frames){
    const pos=f.cars.find(o=>o.id===c.id);
    if(!pos)break;
    if(!E.same(previous,pos)&&onPad(track,pos))s.entries++;
    previous=pos;
   }
  }
 },
 cleanup({r,n,stats,log,track}){
  const events=n.audit.slice(r.audit.length).filter(e=>e.type==='holdCool');
  let checked=0;
  for(const c of r.cars){
   const s=stats[c.id-1],after=n.cars.find(o=>o.id===c.id);
   const shared=r.cars.some(o=>o.id!==c.id&&E.same(o,c));
   const pad=onPad(track,c),automatic=c.wrecked||c.forcedDownshift;
   const delta=after.gear-c.gear;
   const choice=c.wrecked?'recovery':c.forcedDownshift?'forced':
    ({1:'up',0:'hold','-1':'down','-2':'double'})[delta];
   assert.ok(choice);
   s[choice]++;
   if(r.round===1)s.opening=choice;
   s.cleanups++;
   if(!automatic&&after.gear>=4)s.high++;
   if(!pad&&!s.regulator){
    if(choice==='hold')assert.equal(after.heat,c.heat,'Ordinary Hold cooled');
    continue;
   }
   const e=events.find(e=>e.car===c.id);
   assert.ok(e&&E.same(e,c),'Missing Hold event');
   assert.deepEqual([e.round,e.pad,e.off,e.regulator,e.heatBefore],[r.round,pad,r.axiomOff,s.regulator,c.heat]);
   const eligible=!automatic&&!c.serviceThisCycle&&e.requested===0;
   assert.equal(e.eligible,eligible);
   if(!automatic)assert.equal(e.requested,delta,'Unexpected failed shift');
   const padCool=eligible&&pad&&!e.off?Math.min(2,c.heat):0;
   const extra=Number(eligible&&s.regulator&&c.heat>padCool);
   assert.equal(e.cooled,padCool+extra,'Incorrect combined Hold cooling');
   if(eligible){
    assert.equal(after.gear,c.gear);
    assert.equal(after.heat,c.heat-e.cooled,'Hold heat mismatch');
   }
   log.push({...e,choice,gear:c.gear,shared,stalled:c.stalled,padCool,extra});
   checked++;
  }
  assert.equal(checked,events.length,'Spurious or duplicate Hold credit');
 }
},summarize);
