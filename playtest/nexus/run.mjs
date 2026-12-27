import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {nexusField,wyrmField,vesperField,cinderField,aerieField} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

await run(import.meta.url,{
 circuit:'nexus',local:nexusField,seed:20270103,
 visitors:{wyrm:wyrmField,cinder:cinderField},
 extras:{aerie:aerieField,vesper:vesperField},
 modes:['live','off','standard'],
 include(mode,group){return mode!=='standard'||group==='local'||/\d$/.test(group);},
 setup(r,mode){
  for(const c of r.cars){
   c.portalsOff=mode==='off';
   if(mode==='standard')c.mods.sync=false;
  }
 },
 car(c){return {sync:!!c.mods.sync,moves:0,walls:0,inVisits:0};},
 tick({r,n,frames,stats,events,mode,log,track}){
  const off=mode==='off',entries=events.filter(e=>e.type==='portal');
  const at=p=>track.portals.findIndex(t=>E.same(p,t));
  let checked=0;
  for(const c of r.cars){
   const s=stats[c.id-1];
   assert.equal(c.portalsOff,off);
   if(n.log.some(l=>l.round===r.round&&l.tick===r.tick+1&&l.message===c.name+' hits the track edge. Remaining moves canceled.'))s.walls++;
   const draft=events.find(e=>e.type==='draftCommitted'&&e.car===c.id);
   const command=({left:'L',right:'R'})[c.action]??c.plan[r.tick];
   let prior=c;
   for(const [sub,frame] of frames.entries()){
    const pos=frame.cars.find(x=>x.id===c.id);
    if(!pos){assert.ok(n.finishedCars.some(x=>x.id===c.id));break;}
    if(!off)assert.equal(at(pos),-1,'IN occupied');
    if(E.same(pos,prior))continue;
    s.moves++;
    const cmd=sub?(draft?.gap===1?draft.side:'F'):command;
    const projected=E.destination(prior,cmd);
    if(sub)projected.facing=prior.facing;
    const index=at(projected);
    if(index>=0)s.inVisits++;
    if(index<0||off){
     assert.ok(E.same(pos,projected),'Unexpected route change');
    }else{
     const expected=track.portals[index].exit;
     assert.ok(E.same(pos,expected),'Car missed its OUT');
     const e=entries.find(x=>x.car===c.id&&x.extraIndex===sub);
     assert.ok(e&&E.same(e,pos),'Missing portal audit');
     assert.deepEqual([e.round,e.step,e.portal,e.inQ,e.inR],[r.round,r.tick+1,index+1,projected.q,projected.r]);
     assert.equal(e.facing,projected.facing,'Projected exit heading');
     assert.equal(e.endFacing,pos.facing,'Contact heading');
     const shared=frame.cars.some(x=>x.id!==c.id&&E.same(x,pos));
     if(!shared)assert.equal(e.endFacing,e.facing,'Heading changed on a clear exit');
     assert.equal(e.sync,s.sync);
     assert.equal(e.wreckedOnArrival,!!pos.wrecked);
     assert.equal(e.cooled,Number(!pos.wrecked&&s.sync&&e.heatBefore>0));
     assert.ok(e.heatBefore>=e.cooled&&e.heatBefore<=c.heatCap);
     // A required checkpoint may cool again on the same landing.
     assert.ok(pos.heat<=e.heatBefore-e.cooled,'Missing cooling');
     log.push({...e,shared,gear:c.gear,turn:!sub&&cmd!=='F',swerve:!sub&&['left','right'].includes(c.action),
      action:c.action,forced:!!pos.forcedDownshift});
     checked++;
    }
    prior=pos;
   }
  }
  assert.equal(checked,entries.length,'Unexpected transit');
 }
},summarize);

