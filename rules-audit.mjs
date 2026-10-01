import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {build} from './locked-draft-engine.mjs';
import {plan,action,profiles,rng,distance} from './simulate.mjs';
import {grid} from './simulation-geometry.mjs';
const E=await build({lowGearSafe:true,draft:true,freeShift:true,fullRace:true});
const folder='simulation-results/rules-audit';await fs.mkdir(folder,{recursive:true});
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
      const choices=race.cars.map(c=>action(c,race,E,random,profiles.balanced));race.cars.forEach((c,i)=>c.action=choices[i]);const before=E.clone(race.cars),auditStart=race.audit.length;
      const resolved=E.resolveTick(race);race=resolved.race;turns++;
      for(const e of race.audit.slice(auditStart))record(e.type,{circuit,count,seed,...e});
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
  finished.sort((a,b)=>a.round-b.round||a.step-b.step||Number(a.boostStep)-Number(b.boostStep));
  for(let i=1;i<finished.length;i++)if(finished[i].round===finished[i-1].round&&finished[i].step===finished[i-1].step&&finished[i].boostStep===finished[i-1].boostStep)record('tiedFinish',{circuit,count,seed,finish:finished[i]});
  const row={circuit,count,seed,complete:!race.cars.length,winnerRound:finished[0]?.round??null,podiumGap:finished.length>=3?finished[2].round-finished[0].round:null,finished,dnf:race.cars,trace:race.cars.length?trace:undefined};races.push(row);
}
for(const circuit of ['sprint','ring'])for(const count of [2,4,8])for(let i=0;i<20;i++)await run(circuit,count,104000+count*100+i);
const summaries=[];for(const circuit of ['sprint','ring'])for(const count of [2,4,8]){const batch=races.filter(r=>r.circuit===circuit&&r.count===count),done=batch.filter(r=>r.complete);summaries.push({circuit,count,completed:done.length,races:batch.length,winnerMean:done.reduce((s,r)=>s+r.winnerRound,0)/done.length,podiumWithin2:count>2?done.filter(r=>r.podiumGap<=2).length:null,podiumMean:count>2?done.reduce((s,r)=>s+r.podiumGap,0)/done.length:null});}
// Deliberate boundary cases complement what random races happened to exercise.
function scene(cars){const r=E.createRace(cars.length,1,'ring');r.phase='actions';r.audit=[];r.cars=r.cars.map((c,i)=>({...c,gear:1,plan:['F'],...cars[i]}));return r;}
let r=scene([{q:0,r:-6,facing:0,gear:2},{q:1,r:-7,facing:1,gear:2}]);r.cars.forEach(c=>c.plan=['F','F']);let out=E.resolveTick(r).race;
assert.ok(out.cars.every(c=>c.hull===5));
const persistent=E.clone(out);persistent.cars.forEach(c=>{c.plan=['F','F'];c.action='brake';});persistent.phase='actions';out=E.resolveTick(persistent).race;
assert.ok(out.cars.every(c=>c.hull===5));record('fixturePersistentSharingNoNewDamage',{});
r=scene([{q:0,r:-6,facing:0,action:'draft'},{q:4,r:-6,facing:0}]);assert.equal(E.draftDestination(r.cars[0],r),null);out=E.resolveTick(r).race;
record('fixtureInvalidDraftAccepted',{followerQ:out.cars[0].q,expectedNormalQ:1});assert.equal(out.cars[0].q,2);
r=scene([{q:0,r:-6,facing:0},{q:1,r:-7,facing:1}]);out=E.resolveTick(r).race;
out.cars.forEach(c=>{c.gear=2;c.plan=['F','F'];c.action='brake';});out.tick=0;out.phase='actions';out=E.resolveTick(out).race;
record('fixtureSharedCarsSpeedUpNoFreshContact',{hulls:out.cars.map(c=>c.hull)});assert.ok(out.cars.every(c=>c.hull===6));
assert.equal(failures.length,0);
const issues=[
 {id:'contact-history',status:'rule decision',detail:'Gear-1 sharing followed by upshifting does not trigger fresh contact until separation/re-entry. Existing contact memory, rather than current speed alone, determines damage. Decide whether speed change itself counts as a new collision.'},
 {id:'contact-groups',status:'rule decision',detail:'A connected chain of simultaneous collisions is treated as one pileup, even across different hexes. The all-gear-1 exemption checks the entire connected group. Need a physical definition of pileup versus separate two-car contacts.'},
 {id:'finish-ties',status:'rule decision',detail:'Same movement substep produces a tied finish. No official tie-break or shared-podium policy exists. ID ordering in older reports is presentation only.'},
 {id:'finish-and-wreck',status:'rule decision',detail:'Progress is recorded before collision damage; a car reaching the finish and wrecking in that substep can still finish. Establish the intended finish/collision order.'},
 {id:'wall-versus-crash-recovery',status:'rule clarification',detail:'Wall stalls permit choosing a new heading at cleanup; severe car collisions preserve heading. Wreck repair restores hull/heat/gear next round. Explicitly document this distinction and repair timing.'},
 {id:'draft-contract',status:'simulation implementation bug',detail:'Controller checks drafting range but engine actionAllowed only checks draft use. A deliberately ineligible draft receives extra movement if submitted directly. Tests normally filter this out. Validation belongs at the selection boundary, followed by locking the target.'},
 {id:'draft-details',status:'rule clarification',detail:'Simulation assumes range 1–2 directly ahead, once per round, zero heat; multiple possible leaders need an explicit target choice. Normal collision cancels extra movement; shift reward is banked until cleanup and can be overridden by forced downshift/wreck repair. These details need rule text.'},
 {id:'remaining-actions',status:'rule clarification',detail:'Cars with shorter stacks can still Boost or Draft while other cars continue revealing; when everyone has exhausted their stack there is no additional action window. Specify this timing.'},
 {id:'post-podium',status:'not implemented in simulations',detail:'The agreed optional end after podium is not modeled: all remaining cars run until finish/cutoff. Progress ordering, tied remaining positions and consent procedure still need exact text.'}
];
await fs.writeFile(`${folder}/results.json`,JSON.stringify({races:summaries,events,examples,failures,issues},null,2));await fs.writeFile(`${folder}/races.json`,JSON.stringify(races,null,2));
let md='# Rules audit — small coordinated-bot batch\n\n120 races: 20 seeds each for 2/4/8 cars on Sprint (two laps) and Ring (one lap). Drafting and harmless all-gear-1 contact enabled. Bots publicly agree on different first-card exits when sharing a hex and hold gear 1 until separation. No new recovery phase, tracker, or physical rule was added. Other actions remain simultaneous. These choices make this a different policy from the preceding balance batch.\n\n| Track | Cars | Completed | Winner mean round | Mean podium gap | Podium within 2 rounds |\n|---|---:|---:|---:|---:|---:|\n';for(const s of summaries)md+=`| ${s.circuit} | ${s.count} | ${s.completed}/20 | ${s.winnerMean.toFixed(2)} | ${s.podiumMean?.toFixed(2)??'n/a'} | ${s.podiumWithin2??'n/a'} |\n`;
md+=`\nNo off-road cars or invalid heading/gear/hull values in observed movement frames. ${races.filter(r=>!r.complete).length} races remain unfinished at the 100-round cutoff; traces saved in races.json. Old problem seeds 104416, 104806 and 104809 are included. ${events.tiedFinish??0} adjacent finish ties observed.\n\n## Open questions\n\n`+issues.map(x=>`- **${x.id} (${x.status}):** ${x.detail}`).join('\n')+'\n\nAll engine behavior above is observed implementation or an explicit simulation assumption, not automatic adoption as a physical rule. Candidate rules remain separate from the browser engine. Reproduce with `node rules-audit.mjs`.\n';
await fs.writeFile(`${folder}/REPORT.md`,md);console.log(JSON.stringify({summaries,unfinished:races.filter(r=>!r.complete).map(r=>({circuit:r.circuit,count:r.count,seed:r.seed})),events,failures:failures.length},null,2));
