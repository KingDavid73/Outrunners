/**
 * Aerie playtest. Do visitors actually Launch, does Bank get used, and can
 * racers finish on the same asphalt with the ramps switched off?
 * One race uses each seed, seat rotation, profile rotation, field and mode.
 * Matchups are deterministic. This file makes no edits to the live source.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {availableParallelism} from 'node:os';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import * as E from '../../prototype-engine.js';
import * as B from '../../bots.js';
import {library,tracks} from '../../prototype-data.js';

const fields={
  local:['Kestrel','Thunderhead','Harrier','Nightjar'],
  visitor:['Crosswind','Breaker','Switchblade','Bandolier'],
  mixed1:['Kestrel','Switchblade','Thunderhead','Bandolier'],
  mixed2:['Crosswind','Nightjar','Breaker','Harrier'],
  mixed3:['Kestrel','Breaker','Nightjar','Crosswind'],
  mixed4:['Thunderhead','Switchblade','Harrier','Bandolier'],
  mixed5:['Kestrel','Crosswind','Thunderhead','Breaker'],
  mixed6:['Bandolier','Nightjar','Switchblade','Harrier'],
  mixed7:['Kestrel','Bandolier','Nightjar','Switchblade'],
  mixed8:['Thunderhead','Crosswind','Harrier','Breaker']
};
const profiles=B.profiles;
const seeds=[20261228,415779];
const source=()=>Object.fromEntries(['browser-core.js','browser-policy.js','prototype-engine.js','prototype-data.js','bots.js'].map(path=>[path,createHash('sha256').update(readFileSync(new URL('../../'+path,import.meta.url))).digest('hex').slice(0,16)]));
const rotate=(a,n)=>a.slice(n).concat(a.slice(0,n));
const preset=name=>{
  assert.ok(library.presets[name],name+' missing. Rebuild prototype data first.');
  return {name,...library.presets[name],tuning:'burst'};
};
const fingerprint=source();
function simulate(spec){
  const {mode,group,i,j,seed}=spec;
  const circuit=['figure8','rally'].includes(mode)?mode:'aerie';
  const names=rotate(fields[group],i);
  const seats=rotate(profiles,j);
  const r0=E.createRace(4,1,circuit,'garage','burst',false,names.map(preset));
  if(spec.cSlot) [r0.cars[2].q,r0.cars[2].r]=spec.cSlot;
  const ramps=tracks[circuit].ramps??[];
  const live=!!ramps.length&&mode!=='ground';
  if(mode==='ground')for(const c of r0.cars)c.rampsOff=true;
  if(mode==='straight')for(const c of r0.cars)c.mods.bank=false;
  let race=B.assignDrivers(r0,seats,seed);
  assert.equal(race.circuit,circuit);
  assert.deepEqual(race.cars.map(c=>c.buildName),names);
  const stats=names.map(name=>({name,offers:0,bankOptions:0,jumps:0,banks:0,shared:0,walls:0,wrecks:0}));
  const log=[],counts={steps:0,bonus:0,shots:0,prompts:0,crossings:0,contacts:0,slow:0};
  while(race.phase!=='finished'&&race.round<=40){
    race=E.submitPlans(race);
    while(race.phase==='actions'){
      for(const c of race.cars)if(E.canReorder(c,race))B.reorderBot(c,race);
      B.respondBots(race);
      counts.steps++;
      const {race:n,frames}=E.resolveTick(race,(...args)=>{counts.prompts++;return B.botReaction(...args);});
      counts.bonus+=frames.length-1;
      counts.crossings+=n.crossings.length;
      const all=n.cars.concat(n.finishedCars);
      assert.equal(new Set(all.map(c=>c.id)).size,4);
      const events=n.audit.slice(race.audit.length);
      for(const c of race.cars){
        const a=stats[c.id-1],next=all.find(t=>t.id===c.id);
        if(!c.stalled&&!c.wrecked&&!c.serviceThisCycle){
          assert.ok(E.responseAllowed(c,race,c.action),'Illegal response '+c.action);
          if(c.action==='fire'||c.action==='chargePulse'){
            counts.shots++;
            assert.ok(E.targets(c,race,c.action).some(t=>t.id===c.pulseTarget),'Illegal lock');
          }
          if(c.action==='draft')assert.ok(E.draftSelection(E.effective(c),race),'Illegal Draft');
        }
        if(!c.stalled&&next.stalled&&!next.severeCrash&&!next.finishStamp)a.walls++;
        if(!c.wrecked&&next.wrecked)a.wrecks++;
        assert.ok(next.hull>=0&&next.hull<=next.maxHull&&next.heat>=0&&next.heat<=next.heatCap,'Meter outside range');
        for(const key of ['ammo','focus'])if(next[key]!=null)assert.ok(next[key]>=0&&next[key]<=2,key+' outside range');
        if(!next.finishStamp)assert.ok(E.road(next.q,next.r,circuit),'Left the board');
        const ramp=ramps.findIndex(p=>E.same(c,p)&&p.facing===c.facing);
        const eligible=live&&ramp!==-1&&E.canMove(c,race.tick)&&c.plan[race.tick]==='F';
        const bankable=eligible&&!!c.mods.bank&&E.responseAllowed(c,race,'left');
        if(eligible)a.offers++;
        if(bankable)a.bankOptions++;
        const jump=events.find(e=>e.type==='rampLaunch'&&e.car===c.id);
        const landing=frames[0].cars.find(t=>t.id===c.id);
        if(!jump){
          if(landing)assert.ok(E.hexDistance(c.q-landing.q,c.r-landing.r)<=1,'Unrecorded jump');
          continue;
        }
        assert.ok(eligible,'Launch without takeoff');
        if(jump.bank){
          assert.ok(bankable&&jump.bank===c.action,'Invalid Bank');
          a.banks++;
        }else assert.equal(c.action,'pass');
        const [dq,dr]=E.DIRECTIONS[c.facing];
        if(landing)assert.ok(landing.q===c.q+3*dq&&landing.r===c.r+3*dr,'Landing mismatch');
        const shared=landing&&frames[0].cars.some(t=>t.id!==c.id&&E.same(t,landing));
        if(landing&&!shared&&!landing.wrecked){
          const rotation=jump.bank==='left'?-1:jump.bank==='right'?1:0;
          assert.equal(landing.facing,(c.facing+rotation+6)%6,'Landing facing');
        }
        if(!jump.bank)assert.equal(jump.heat,Number(c.gear!==1&&!c.mods.freeLaunch),'Launch heat');
        if(c.gear===1)assert.equal(jump.heat,0,'First-gear heat');
        if(shared)a.shared++;
        a.jumps++;
        log.push([race.round,race.tick+1,c.id,ramp+1,jump.bank||'',c.gear,jump.heat,Number(!!shared)]);
      }
      race=n;
    }
    if(race.phase==='cleanup')race=B.shiftBots(race);
  }
  assert.equal(race.phase,'finished','40-cycle cutoff');
  counts.cycles=race.round;
  for(const e of race.audit){
    if(['rub','headOn','pileup'].includes(e.type))counts.contacts++;
    if(e.type==='lowSpeedContact')counts.slow++;
  }
  const podium=race.finishedCars.map(c=>c.finishStamp?.round||null);
  assert.ok(podium[2]&&podium.length===4,'Missing podium');
  for(const [s,a] of stats.entries()){
    const index=race.finishedCars.findIndex(c=>c.id===s+1);
    const {finishStamp:f}=race.finishedCars[index];
    a.finish=f?[f.round,f.step,f.extraIndex]:null;
    a.win=race.winners.includes(s+1)?1/race.winners.length:0;
  }
  assert.ok(Math.abs(stats.reduce((t,s)=>t+s.win,0)-1)<1e-6);
  return {...spec,counts,stats,gap:podium[2]-podium[0],log};
}
const specs=[];
for(const mode of ['live','ground','straight','figure8','rally'])for(const group of Object.keys(fields)){
  if(mode==='straight'&&group==='visitor')continue;
  if(['figure8','rally'].includes(mode)&&!group.startsWith('mixed'))continue;
  for(const seed of seeds)for(let i=0;i<4;i++)for(let j=0;j<4;j++)specs.push({mode,group,seed,i,j});
}
if(isMainThread){
  const label=process.argv[2]||'results';
  assert.match(label,/^[a-zA-Z0-9_-]+$/);
  const tests=specs.filter(s=>{
    if(label==='probe')return s.mode==='live'&&s.seed===seeds[0];
    if(label==='away')return ['figure8','rally'].includes(s.mode);
    if(label==='smoke')return s.mode==='figure8'&&s.group==='mixed1'&&s.seed===seeds[0];
    return true;
  });
  if(!['smoke','away'].includes(label))assert.ok(tracks.aerie?.ramps.length,'Rebuild the prototype first');
  const threads=Math.max(1,Math.min(6,availableParallelism()-1));
  const workers=Array.from({length:threads},(_,k)=>new Promise((resolve,reject)=>{
    const w=new Worker(new URL(import.meta.url),{workerData:tests.filter((_,j)=>j%threads===k)});
    w.once('error',reject);
    w.once('message',data=>{try{assert.deepEqual(data.fingerprint,fingerprint);resolve(data.rows);}catch(e){reject(e);}});
  }));
  const rows=(await Promise.all(workers)).flat().sort((a,b)=>a.mode.localeCompare(b.mode)||a.group.localeCompare(b.group)||a.seed-b.seed||a.i-b.i||a.j-b.j);
  assert.deepEqual(source(),fingerprint,'Live engine changed while racing, rerun the suite');
  const failed=rows.filter(r=>r.error);
  const rigs=Object.values(fields).slice(0,2).flat().map(preset);
  const file=new URL(label+'.json',import.meta.url);
  writeFileSync(file,JSON.stringify({node:process.version,fingerprint,rigs,profiles,fields,seeds,ramps:tracks.aerie?.ramps,rows}));
  console.log(rows.length,'races',failed.length,'flagged',failed.slice(0,2));
  if(failed.length)process.exitCode=1;
}else{
  const rows=workerData.map(spec=>{try{return simulate(spec);}catch(err){return {...spec,error:err.stack};}});
  parentPort.postMessage({fingerprint,rows});
}
