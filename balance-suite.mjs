import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {build} from './locked-draft-engine.mjs';
import {plan,action,profiles,rng,distance} from './simulate.mjs';
import {grid} from './simulation-geometry.mjs';
const baselineOptions={lowGearSafe:true,draft:true,freeShift:true,fullRace:true,redesignedDraft:true,blockSharingShift:true};
const arms=[{name:'baseline'},{name:'sprint-one-lap',laps:1,sprintOnly:true},{name:'original-grid',grid:'original'},{name:'rear-row-gap-two',rearGap:2,eightOnly:true},{name:'reward-range-three',draftReward:'range3'},{name:'reward-locked',draftReward:'locked'},{name:'rotate-seat-ids',rotate:true}];
let E,arm;
const folder='simulation-results/balance-suite';await fs.mkdir(folder,{recursive:true});
const races=[],events={},examples={},failures=[];
function record(type,example){events[type]=(events[type]||0)+1;examples[type]??=example;}
function coordinate(race,random){
  const groups=new Map();for(const c of race.cars){const k=E.key(c);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(c);}
  for(const group of groups.values())if(group.length>1){
    // Public agreement about exits; no inspection of opponents' secret actions.
    const used=new Set(),order=[...group];const offset=Math.floor(random()*order.length);order.push(...order.splice(0,offset));
    for(const c of order){const options=E.COMMANDS.map(cmd=>({cmd,t:E.destination(c,cmd)})).filter(x=>E.road(x.t.q,x.t.r,race.circuit));
      options.sort((a,b)=>(used.has(E.key(a.t))?100:0)+distance({...c,...a.t},race.circuit)-(used.has(E.key(b.t))?100:0)-distance({...c,...b.t},race.circuit));
      if(options.length){c.plan[0]=options[0].cmd;used.add(E.key(options[0].t));}
    }
    record('exitAgreements',{round:race.round,cars:order.map(c=>({id:c.id,command:c.plan[0]}))});
  }
}
async function run(circuit,count,seed){
  const random=rng(seed),starts=grid(circuit,count,arm.grid??'stagger');let race=E.createRace(count,arm.laps??(circuit==='sprint'?2:1),circuit);race.audit=[];
  if(arm.rearGap)for(let i=4;i<starts.length;i++){starts[i].q-=arm.rearGap-1;assert.ok(E.road(starts[i].q,starts[i].r,circuit));}
  const offset=arm.rotate?seed%count:0;const seatById={};const wrecks={};
  race.cars.forEach((c,i)=>{seatById[c.id]=(i+offset)%count+1;wrecks[c.id]=0;Object.assign(c,starts[(i+offset)%count]);c.id=i+1;});
  const finished=[],trace=[];let turns=0;
  while(race.cars.length&&race.round<=100){
    if(race.phase==='planning'){for(const c of race.cars)c.plan=plan(c,race,random,profiles.balanced);coordinate(race,random);race=E.submitPlans(race);}
    else if(race.phase==='actions'){
      for(const c of race.cars){const sides=['L','R'].map(side=>({side,t:E.draftDestination({...c,draftSide:side},race)})).filter(x=>x.t);sides.sort((a,b)=>distance({...c,...a.t},race.circuit)-distance({...c,...b.t},race.circuit));c.draftSide=sides[0]?.side??'L';}
      const choices=race.cars.map(c=>action(c,race,E,random,profiles.balanced));race.cars.forEach((c,i)=>c.action=choices[i]);const before=E.clone(race.cars),auditStart=race.audit.length;
      const resolved=E.resolveTick(race);race=resolved.race;turns++;
      for(const c of race.cars)if(c.wrecked&&!before.find(b=>b.id===c.id).wrecked)wrecks[c.id]++;
      for(const e of race.audit.slice(auditStart)){record(e.type,{circuit,count,seed,...e});if(e.type==='draftCommitted')record(`draftGap${e.gap}`,{circuit,count,seed,...e});}
      for(const frame of resolved.frames){for(const c of frame.cars){if(!c.finishStamp&&(!E.road(c.q,c.r,circuit)||!Number.isInteger(c.facing)||c.facing<0||c.facing>5||c.hull<0||c.hull>6||c.gear<1||c.gear>5))failures.push({seed,round:race.round,car:c});}}
      for(const c of race.cars)if(c.finishStamp){finished.push({id:c.id,seat:seatById[c.id],wrecks:wrecks[c.id],...c.finishStamp});if(c.wrecked)record('wreckedAtFinish',{seed,car:c});}
      if(before.some(c=>c.plan.length<=race.tick-1&&['draft','boost'].includes(c.action)))record('extraMoveAfterStackEnds',{seed,round:race.round});
      trace.push({round:race.round,step:race.tick,cars:race.cars.map(c=>({id:c.id,q:c.q,r:c.r,gear:c.gear,facing:c.facing,stalled:c.stalled,wrecked:c.wrecked}))});if(trace.length>15)trace.shift();
      race.cars=race.cars.filter(c=>!c.finishStamp);if(race.cars.length)race.phase=E.hasMoves(race)?'actions':'cleanup';race.log=[];
    }else{
      const shifts={},facings={};for(const c of race.cars){const sharing=race.cars.some(o=>o.id!==c.id&&E.same(c,o));shifts[c.id]=sharing&&c.gear===1?0:c.heat>=4&&c.gear>1?-1:c.heat<=2&&c.gear<4?1:0;facings[c.id]=E.legalFacings(c,circuit).sort((a,b)=>distance({...c,facing:a},circuit)-distance({...c,facing:b},circuit))[0];}
      race=E.nextRound(race,shifts,facings);race.log=[];
    }
  }
  finished.sort((a,b)=>a.round-b.round||a.step-b.step||a.extraIndex-b.extraIndex);
  for(let i=1;i<finished.length;i++)if(finished[i].round===finished[i-1].round&&finished[i].step===finished[i-1].step&&finished[i].extraIndex===finished[i-1].extraIndex)record('tiedFinish',{circuit,count,seed,finish:finished[i]});
  const row={arm:arm.name,circuit,count,seed,complete:!race.cars.length,winnerRound:finished[0]?.round??null,podiumGap:finished.length>=3?finished[2].round-finished[0].round:null,finished,dnf:race.cars,trace:race.cars.length?trace:undefined};races.push(row);
}
for(const setting of arms){arm=setting;E=await build({...baselineOptions,draftReward:arm.draftReward??'follow'});for(const circuit of ['sprint','ring'])for(const count of [2,4,8]){
  if(arm.sprintOnly&&circuit!=='sprint'||arm.eightOnly&&count!==8)continue;
  for(let i=0;i<20;i++)await run(circuit,count,104000+count*100+i);
}console.log(`${arm.name} finished`);}
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const summaries=[];
for(const arm of arms)for(const circuit of ['sprint','ring'])for(const count of [2,4,8]){
 const batch=races.filter(r=>r.arm===arm.name&&r.circuit===circuit&&r.count===count);if(!batch.length)continue;const done=batch.filter(r=>r.complete),winShares=Array(count).fill(0),idWins=Array(count).fill(0);
 for(const r of done){const w=r.finished[0],tied=r.finished.filter(c=>c.round===w.round&&c.step===w.step&&c.extraIndex===w.extraIndex);for(const c of tied){winShares[c.seat-1]+=1/tied.length;idWins[c.id-1]+=1/tied.length;}}
 const clean=done.flatMap(r=>r.finished.filter(c=>!c.wrecks).map(c=>c.round-r.finished[0].round));
 summaries.push({arm:arm.name,circuit,count,races:batch.length,completed:done.length,winnerMean:mean(done.map(r=>r.winnerRound)),podiumMean:count>2?mean(done.map(r=>r.podiumGap)):null,podiumWithin2:count>2?done.filter(r=>r.podiumGap<=2).length:null,cleanMeanGap:mean(clean),wreckedCars:done.reduce((s,r)=>s+r.finished.filter(c=>c.wrecks).length,0),wrecks:done.reduce((s,r)=>s+r.finished.reduce((s,c)=>s+c.wrecks,0),0),winShares,idWins});
}
assert.equal(failures.length,0);
await fs.writeFile(`${folder}/results.json`,JSON.stringify({totalRaces:races.length,summaries,events,failures},null,2));await fs.writeFile(`${folder}/races.json`,JSON.stringify(races,null,2));
let md='# Small-variable balance suite\n\n20 paired seeds per cohort, 2/4/8 players, Sprint two laps and Ring one lap unless varied. Every arm changes only its named variable. Seven arms, '+races.length+' races total. Coordinated exits, simultaneous actions, current Draft and gear-1 contact rules retained. No new game randomness. Seeded bot tie-breaking is unchanged.\n\n| Variant | Circuit | Cars | Completed | Winner rounds | Podium gap | Podium within 2 | Clean-car gap to winner | Cars that wrecked |\n|---|---|---:|---:|---:|---:|---:|---:|---:|\n';
const f=x=>x===null?'n/a':x.toFixed(2);for(const s of summaries)md+=`| ${s.arm} | ${s.circuit} | ${s.count} | ${s.completed}/${s.races} | ${f(s.winnerMean)} | ${f(s.podiumMean)} | ${s.podiumWithin2??'n/a'} | ${f(s.cleanMeanGap)} | ${s.wreckedCars} |\n`;
md+='\n## Starting-slot audit\n\nFractional win credit splits exact finish ties. Slots 1–4 are the first row, 5–8 the rear row; lane 1 is outermost of the tested four. Seat-ID rotation is deterministic and changes only which car ID occupies each start. Slot credit follows physical position, not car ID.\n\n';
for(const s of summaries.filter(s=>['baseline','original-grid','rear-row-gap-two','rotate-seat-ids'].includes(s.arm)))md+=`- ${s.arm}, ${s.circuit}, ${s.count} cars: slot win credits [${s.winShares.map(x=>x.toFixed(1)).join(', ')}].\n`;
md+='\n## Variant definitions and limits\n\n- sprint-one-lap: only lap count changes, same stagger positions.\n- original-grid: uncalibrated original prototype starts instead of the shortest-distance stagger.\n- rear-row-gap-two: rear row moves one additional hex backward; applied only to eight-car cohorts.\n- reward-range-three: Draft free shift also available from an initial three-hex gap, still conditional on being directly behind the original target afterward.\n- reward-locked: initial two-hex Draft earns a shift without the post-movement adjacency check, provided the drafting car is not stalled or wrecked. Cleanup sharing prohibition and forced downshift/recovery still apply.\n- rotate-seat-ids: deterministic rotation of IDs through identical baseline physical slots. Diagnostic, not a new racing rule.\n- Clean-car gap includes winners and excludes cars that ever wrecked. Podium gap includes wrecks and is measured first-to-third, not consecutive places. Full-field continuation is measured, with a 100-round cutoff. Ties remain unresolved.\n- Free shift valuation uses the same simple bot scoring and cleanup policy throughout. It may underuse rewards and does not model expert setup for later overtakes. No significance claim from 20 seeds.\n- Connected-contact pileup definition remains unchanged across all arms. Hex-local collision definition is a separate open follow-up. No browser engine changes.\n\nReproduce with node balance-suite.mjs. Raw timestamps, seat assignments and per-car wreck counts are saved in races.json.\n';
await fs.writeFile(`${folder}/REPORT.md`,md);console.log(JSON.stringify({total:races.length,summaries,failures:failures.length},null,2));
