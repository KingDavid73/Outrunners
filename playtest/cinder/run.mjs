import assert from 'node:assert/strict';
import {same} from '../../prototype-engine.js';
import {cinderField,brineField,aerieField,fields} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

await run(import.meta.url,{
 circuit:'cinder',local:cinderField,seed:20261230,
 visitors:{brine:brineField,overpass:fields[0]},
 extras:{aerie:aerieField,armed:['Hunter','Predator','Salvage','Sniper']},
 setup(r,mode){r.cinderOff=mode==='off';},
 car(c){return {plated:!!c.mods.plated,capacity:c.ammo??0,exposure:0,cut:false,lane:false};},
 tick({r,n,all,frames,stats,events,mode,log,track}){
  const off=mode==='off';
  assert.equal(n.cinderOff,off);
  const terrain=events.filter(e=>['exposed','depot'].includes(e.type));
  for(const e of terrain){
   assert.equal(e.off,off);
   assert.equal(e.round,r.round);
   assert.equal(e.step,r.tick+1);
  }
  const on=(list,pos)=>list.some(t=>same(t,pos));
  const hits=events.filter(e=>['landed','pulseHit'].includes(e.type));
  let checked=0;
  for(const c of r.cars){
   const next=all.find(t=>t.id===c.id),s=stats[c.id-1];
   let prev=c;
   for(const [sub,frame] of frames.entries()){
    const pos=frame.cars.find(x=>x.id===c.id);
    if(!pos){assert.ok(next.finishStamp);break;}
    if(!same(pos,prev)){
     if(pos.q>=1&&pos.q<=4&&pos.q+pos.r===5&&on(track.exposed,pos))s.cut=true;
     if(pos.q>=3&&pos.q<=6&&pos.q+pos.r===7)s.lane=true;
     if(on(track.depots,pos)){
      const e=terrain.find(x=>x.type==='depot'&&x.car===c.id&&x.extraIndex===sub);
      assert.ok(e&&same(e,pos),'Missing depot entry');
      assert.equal(e.capacity,s.capacity);
      assert.equal(e.wreckedOnArrival,!!pos.wrecked);
      assert.ok(e.ammoBefore>=0&&e.ammoBefore<=s.capacity);
      assert.equal(e.reloaded,Number(!off&&!pos.wrecked&&e.ammoBefore<s.capacity));
      // Checkpoint effects on the same arrival may add more charges.
      assert.ok((pos.ammo??0)>=e.ammoBefore+e.reloaded);
      checked++;
     }
    }
    prev=pos;
   }
   if(!on(track.exposed,next))continue;
   if(!prev.wrecked)s.exposure++;
   const volley=hits.filter(e=>r.cars.find(shooter=>shooter.id===e.car).pulseTarget===c.id);
   if(!volley.length)continue;
   const e=terrain.find(x=>x.type==='exposed'&&x.car===c.id);
   assert.ok(e&&same(e,next),'Missing Exposed volley');
   assert.equal(e.hits,volley.length);
   assert.equal(e.plated,s.plated);
   assert.equal(e.bonus,Number(!off&&!s.plated));
   assert.ok(e.base>=e.hits&&e.prevented>=0);
   assert.equal(e.damage,e.base+e.bonus-e.prevented);
   assert.ok(e.hullLost>=0&&e.hullLost<=e.damage&&e.hullLost<=prev.hull);
   checked++;
  }
  assert.equal(checked,terrain.length,'Duplicate or unexpected terrain event');
  log.push(...terrain);
 }
},summarize);

