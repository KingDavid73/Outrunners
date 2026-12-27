import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {lagunaField,marrowField,aurumField,nexusField,aerieField} from '../../garage-stats.js';
import {run} from '../paired.mjs';
import {summarize} from './summary.mjs';

await run(import.meta.url,{
 circuit:'laguna',local:lagunaField,seed:20270112,
 visitors:{marrow:marrowField,aurum:aurumField},
 extras:{nexus:nexusField,aerie:aerieField},
 modes:['live','off','standard'],
 include(mode,group){return mode!=='standard'||group==='local'||/\d$/.test(group);},
 setup(r,mode){
  for(const c of r.cars){
   c.wavesOff=mode==='off';
   if(mode==='standard')c.mods.carve=false;
  }
 },
 car(c){return {carve:!!c.mods.carve,walls:0,boosts:0,brakes:0,swerves:0,bonus:0,cut:false,outer:false};},
 tick({r,n,all,frames,stats,events,mode,log,track}){
  const waves=events.filter(e=>e.type==='surf'),off=mode==='off';
  const wave=p=>track.waves.some(t=>E.same(t,p));
  let checked=0;
  for(const c of r.cars){
   const s=stats[c.id-1],next=all.find(t=>t.id===c.id);
   const step=r.tick+1,wall=n.log.some(l=>l.round===r.round&&l.tick===step&&l.message===c.name+' hits the track edge. Remaining moves canceled.');
   s.walls+=Number(wall);
   if(['boost','burst'].includes(c.action))s.boosts++;
   if(c.action==='brake')s.brakes++;
   if(['left','right'].includes(c.action))s.swerves++;
   let prior=c,landing,bonuses=0,main;
   for(const [k,f] of frames.entries()){
    const pos=f.cars.find(t=>t.id===c.id);
    if(!pos){
     assert.ok(next.finishStamp&&next.finishStamp.extraIndex===k);
     if(k){landing=E.destination(prior,'F');bonuses++;}
     break;
    }
    if(pos.q===0&&pos.r===3)s.cut=true;
    if(pos.q===0&&pos.r>=5&&pos.r<=7)s.outer=true;
    if(!k)main=pos;
    else if(!E.same(prior,pos)){landing=pos;bonuses++;}
    prior=pos;
   }
   s.bonus+=bonuses;
   const command=E.canMove(c,r.tick)?c.plan[r.tick]:null;
   const pass=c.action==='pass';
   const eligible=!!command&&(command==='F'||s.carve);
   const active=!off&&pass&&wave(c)&&eligible;
   if(pass&&!active)assert.equal(0,bonuses,'Unexpected Pass bonus');
   if(!wave(c))continue;
   const e=waves.find(x=>x.car===c.id);
   assert.ok(e&&E.same(e,c),'Missing Wave check');
   assert.deepEqual([e.round,e.step,e.facing,e.command,e.action,e.carve,e.off],[r.round,step,c.facing,command,c.action,s.carve,off]);
   assert.equal(e.active,active,'Surf eligibility mismatch');
   checked++;
   if(!active){
    assert.ok(!e.completed);
    log.push({...e,wall});
    continue;
   }
   assert.ok(bonuses<=1,'Chained Surf');
   assert.equal(e.completed,bonuses===1,'Incorrect Surf result');
   // Full Send may keep a bonus even after an edge swap sends
   // the main move back to its starting hex.
   const blocked=!main||main.stalled||main.wrecked;
   const target=main&&E.destination(main,'F');
   const bonusWall=wall&&!blocked;
   if(bonusWall){
    assert.ok(!E.road(target.q,target.r,r.circuit),'Wall on open water');
    assert.ok(!bonuses&&next.stalled&&E.same(next,main));
   }
   if(bonuses){
    assert.ok(!blocked&&E.same(landing,target),'Surf must follow landing heading');
    assert.ok(E.road(target.q,target.r,r.circuit));
   }
   const hit=main&&frames[0].cars.some(o=>o.id!==c.id&&E.same(main,o));
   const firstGate=frames[0].crossings.some(t=>t.carId===c.id);
   const bonusGate=bonuses===1&&frames[1].crossings.some(t=>t.carId===c.id)&&!firstGate;
   const danger=target&&!blocked&&!E.road(target.q,target.r,r.circuit);
   log.push({...e,wall,bonusWall,blocked,hit:!!hit,danger:!!danger,bonusGate,
    gear:c.gear,finish:!!next.finishStamp&&e.completed,landedWave:e.completed&&wave(landing)});
  }
  assert.equal(checked,waves.length,'Extra Wave trigger');
 }
},summarize);

