import assert from 'node:assert/strict';
import {same} from '../../prototype-engine.js';
import {bloomField,cinderField,brineField,aerieField,fields} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

await run(import.meta.url,{
 circuit:'bloom',local:bloomField,seed:20261231,
 visitors:{cinder:cinderField,brine:brineField},
 extras:{aerie:aerieField,overpass:fields[0]},
 setup(r,mode){r.bloomOff=mode==='off';},
 car(c){
  return {graft:!!c.mods.graft,skipped:0,stationary:0,boost:0,swerve:0,atCap:0,forced:0,north:false,bridge:false,bend:false};
 },
 tick({r,n,all,frames,stats,events,mode,log,track}){
  const off=mode==='off';
  assert.equal(n.bloomOff,off);
  const terrain=events.filter(e=>e.type==='nectar');
  const flower=p=>track.flowers.some(t=>same(t,p));
  let checked=0;
  for(const c of r.cars){
   const s=stats[c.id-1];
   const next=all.find(t=>t.id===c.id);
   if(c.heat===c.heatCap)s.atCap++;
   if(!c.forcedDownshift&&next.forcedDownshift)s.forced++;
   if(!c.stalled&&!c.wrecked){
    if(['boost','burst'].includes(c.action))s.boost++;
    if(['left','right'].includes(c.action))s.swerve++;
   }
   let end=c,arrival=-1;
   for(const [index,frame] of frames.entries()){
    const pos=frame.cars.find(x=>x.id===c.id);
    if(!pos){assert.ok(next.finishStamp);end=next;break;}
    if(!same(pos,end)){
     if(arrival>=0&&flower(end))s.skipped++;
     if(pos.q===4&&pos.r===-5)s.north=true;
     if(pos.q===-3&&pos.r===6)s.bridge=true;
     if(pos.q===-3&&pos.r>=2&&pos.r<=4)s.bend=true;
     arrival=index;
    }
    end=pos;
   }
   if(!flower(end))continue;
   if(arrival<0){s.stationary++;continue;}
   const e=terrain.find(x=>x.car===c.id);
   assert.ok(e&&same(e,end),'Missing final flower arrival');
   assert.equal(e.off,off);
   assert.equal(e.round,r.round);
   assert.equal(e.step,r.tick+1);
   assert.equal(e.graft,s.graft);
   assert.equal(e.wreckedOnArrival,!!end.wrecked);
   assert.equal(e.heatBefore,end.heat);
   assert.equal(e.hullBefore,end.hull);
   const pay=!off&&!end.wrecked;
   assert.equal(e.cooled,pay?Math.min(2,end.heat):0);
   assert.equal(e.repaired,Number(pay&&s.graft&&end.hull<end.maxHull));
   const hit=events.filter(x=>['landed','pulseHit'].includes(x.type)).some(x=>r.cars.find(y=>y.id===x.car).pulseTarget===c.id);
   const later=events.findIndex(x=>['landed','pulseHit','missed','pulseMiss','vent','coolant'].includes(x.type));
   if(later>=0)assert.ok(events.indexOf(e)<later,'Nectar must precede Vent and shots');
   log.push({...e,arrival,hit,stalled:!!end.stalled,forced:!!end.forcedDownshift,hullAfter:next.hull});
   checked++;
  }
  assert.equal(checked,terrain.length,'Extra Nectar on flythrough, duplicate or stationary car');
 }
},summarize);

