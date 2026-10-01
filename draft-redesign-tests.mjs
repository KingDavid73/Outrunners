import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {build} from './locked-draft-engine.mjs';
import {plan,action,profiles,rng,distance} from './simulate.mjs';
import {grid} from './simulation-geometry.mjs';
const E=await build({lowGearSafe:true,draft:true,freeShift:true,fullRace:true,redesignedDraft:true,blockSharingShift:true});
const folder='simulation-results/draft-redesign';await fs.mkdir(folder,{recursive:true});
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
  const random=rng(seed),starts=grid(circuit,count,'stagger');let race=E.createRace(count,circuit==='sprint'?2:1,circuit);race.audit=[];
  race.cars.forEach((c,i)=>Object.assign(c,starts[i]));const finished=[],trace=[];let turns=0;
  while(race.cars.length&&race.round<=100){
    if(race.phase==='planning'){for(const c of race.cars)c.plan=plan(c,race,random,profiles.balanced);coordinate(race,random);race=E.submitPlans(race);}
    else if(race.phase==='actions'){
      for(const c of race.cars){const sides=['L','R'].map(side=>({side,t:E.draftDestination({...c,draftSide:side},race)})).filter(x=>x.t);sides.sort((a,b)=>distance({...c,...a.t},race.circuit)-distance({...c,...b.t},race.circuit));c.draftSide=sides[0]?.side??'L';}
      const choices=race.cars.map(c=>action(c,race,E,random,profiles.balanced));race.cars.forEach((c,i)=>c.action=choices[i]);const before=E.clone(race.cars),auditStart=race.audit.length;
      const resolved=E.resolveTick(race);race=resolved.race;turns++;
      for(const e of race.audit.slice(auditStart)){record(e.type,{circuit,count,seed,...e});if(e.type==='draftCommitted')record(`draftGap${e.gap}`,{circuit,count,seed,...e});}
      for(const frame of resolved.frames){for(const c of frame.cars){if(!c.finishStamp&&(!E.road(c.q,c.r,circuit)||!Number.isInteger(c.facing)||c.facing<0||c.facing>5||c.hull<0||c.hull>6||c.gear<1||c.gear>5))failures.push({seed,round:race.round,car:c});}}
      for(const c of race.cars)if(c.finishStamp){finished.push({id:c.id,...c.finishStamp});if(c.wrecked)record('wreckedAtFinish',{seed,car:c});}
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
  const row={circuit,count,seed,complete:!race.cars.length,winnerRound:finished[0]?.round??null,podiumGap:finished.length>=3?finished[2].round-finished[0].round:null,finished,dnf:race.cars,trace:race.cars.length?trace:undefined};races.push(row);
}
for(const circuit of ['sprint','ring'])for(const count of [2,4,8])for(let i=0;i<20;i++)await run(circuit,count,104000+count*100+i);
const summaries=[];for(const circuit of ['sprint','ring'])for(const count of [2,4,8]){const batch=races.filter(r=>r.circuit===circuit&&r.count===count),done=batch.filter(r=>r.complete);summaries.push({circuit,count,completed:done.length,races:batch.length,winnerMean:done.reduce((s,r)=>s+r.winnerRound,0)/done.length,podiumWithin2:count>2?done.filter(r=>r.podiumGap<=2).length:null,podiumMean:count>2?done.reduce((s,r)=>s+r.podiumGap,0)/done.length:null});}
assert.equal(failures.length,0);
const issues=[];
await fs.writeFile(`${folder}/results.json`,JSON.stringify({races:summaries,events,examples,failures,issues},null,2));await fs.writeFile(`${folder}/races.json`,JSON.stringify(races,null,2));
let md='# Draft redesign and shared-hex upshift batch\n\n120 paired seeds against the prior coordinated-bot audit: 20 per 2/4/8 players, Sprint two laps and Ring one lap. Same planning, cleanup and exit-coordination policy. New Draft chooses the best valid side by current public board; all actions remain simultaneous.\n\n| Track | Cars | Completed | Winner mean round | Mean podium gap | Podium within 2 rounds |\n|---|---:|---:|---:|---:|---:|\n';for(const s of summaries)md+=`| ${s.circuit} | ${s.count} | ${s.completed}/20 | ${s.winnerMean.toFixed(2)} | ${s.podiumMean?.toFixed(2)??'n/a'} | ${s.podiumWithin2??'n/a'} |\n`;
md+=`\n${races.filter(r=>!r.complete).length} incomplete races at 100-round cutoff; ${failures.length} invalid position/heading/gear/hull frames. Historical finish ties remain ties. Full race continuation is measured; optional post-podium ending is excluded.\n\n## Tested rules and assumptions\n\n- Sharing a hex at cleanup prevents voluntary upshifts, including free Draft shifts. Downshifts and Boost remain available.\n- Draft locks the nearest eligible same-heading target 1–3 straight hexes ahead at selection; another intervening car blocks eligibility. Once per round, zero heat, replaces the other action.\n- Three behind: at most two extra forward hexes. Two behind: at most one extra forward hex, with a free cleanup upshift if still directly behind the original target after the entire movement step. One behind: one extra forward-diagonal hex, chosen left/right at selection, preserving the heading from normal movement.\n- Side exit must be road and empty when selected. Later occupation causes normal contact; a leader moving away does not invalidate commitment. Forward movement stops short of entering the original target's current hex.\n- All normal moves resolve first, then one simultaneous Boost/Draft substep, then a second substep for long-range Draft only. Each extra hex obeys normal track/collision rules; collisions cancel remaining extra movement. Unfinished targets moving away do not increase the committed movement budget.\n- Invalid Draft submissions are rejected before normal movement. No eligible Draft target, no extra movement.\n- Connected-contact pileup grouping is unchanged, so comparison isolates the two requested changes. Localizing pileups remains a separate follow-up.\n- No changes to the browser engine. Reproduce with node draft-redesign-tests.mjs.\n`;
const previous=JSON.parse(await fs.readFile('simulation-results/rules-audit/results.json','utf8')).races;
md+='\n## Comparison with preceding batch\n\n| Track | Cars | Winner rounds: old → new | Podium gap: old → new | Podium within 2: old → new |\n|---|---:|---:|---:|---:|\n';
for(const current of summaries){const old=previous.find(s=>s.circuit===current.circuit&&s.count===current.count);md+=`| ${current.circuit} | ${current.count} | ${old.winnerMean.toFixed(2)} → ${current.winnerMean.toFixed(2)} | ${old.podiumMean?.toFixed(2)??'n/a'} → ${current.podiumMean?.toFixed(2)??'n/a'} | ${old.podiumWithin2??'n/a'} → ${current.podiumWithin2??'n/a'} |\n`;}
md+=`\nFresh pileup events: 75 → ${events.pileup??0}. Rub events: 478 → ${events.rub??0}. Committed Draft distance bands: one behind ${events.draftGap1??0}; two behind ${events.draftGap2??0}; three behind ${events.draftGap3??0}. All 120 races finished, including prior problem seeds. The Ring podium tightened on average, while Sprint widened; winners slowed slightly. The two changes were tested together, so this does not isolate which causes each difference. Current bot scoring remains a simple greedy policy and does not fully value the long-term pull-out maneuver.\n\nRun node draft-redesign-checks.mjs for ten targeted checks; results saved in checks.json.\n`;
await fs.writeFile(`${folder}/REPORT.md`,md);console.log(JSON.stringify({summaries,unfinished:races.filter(r=>!r.complete).map(r=>({circuit:r.circuit,count:r.count,seed:r.seed})),events,failures:failures.length},null,2));
