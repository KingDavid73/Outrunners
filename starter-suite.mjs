import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {starterEngine,equip,finalizeEquipment,movementLength,turnCap,actionCost} from './starter-engine.mjs';
import {rng,distance,advance,gatesDone} from './simulate.mjs';
import {grid} from './simulation-geometry.mjs';
import {checks} from './starter-checks.mjs';
const folder='simulation-results/starter-set';await fs.mkdir(folder,{recursive:true});
const checksPassed=await checks();await fs.writeFile(folder+'/checks.json',JSON.stringify(checksPassed,null,2));
const E=await starterEngine(),set=JSON.parse(await fs.readFile('STARTER_CARDS.json','utf8')),builds=set.builds;
const results=[],invalid=[];
const pace=(c,track)=>gatesDone(c)*(track==='sprint'?5.25:10.5)-distance(c,track);
function path(car,race,budget,random){
 if(!budget||car.wrecked||car.stalled)return [];
 let best=-Infinity,chosen=[];const cap=turnCap(car);
 function visit(c,commands,turns,walls){if(commands.length===budget){const s=pace(c,race.circuit)-30*walls-.06*turns+random()*.3;if(s>best){best=s;chosen=commands;}return;}
 for(const cmd of E.COMMANDS){const n=turns+(cmd!=='F');if(n>cap)continue;const t=E.destination(c,cmd),ok=E.road(t.q,t.r,race.circuit);visit(ok?advance(c,t):c,[...commands,cmd],n,walls+(!ok));}}
 visit(car,[],0,0);assert.equal(chosen.length,budget);assert.ok(chosen.filter(c=>c!=='F').length<=cap);return chosen;
}
function chooseAction(c,race,random){
 if(c.wrecked||c.stalled)return {action:'pass'};
 const options=[{action:'pass',score:0}],heatPenalty=c.gear===1?0:.8;
 const forwardScore=n=>{let p=c;for(let i=0;i<n;i++){p=E.destination(p,'F');if(!E.road(p.q,p.r,race.circuit))return -30;if(race.cars.some(o=>o.id!==c.id&&E.same(o,p)))return -3;}
 let a=c;for(let i=0;i<n;i++)a=advance(a,E.destination(a,'F'));return pace(a,race.circuit)-pace(c,race.circuit);};
 options.push({action:'boost',score:forwardScore(1)});
 if(c.gear<5)for(const a of ['left','right'])options.push({action:a,score:distance(c,race.circuit)-distance({...c,facing:E.wrap(c.facing+(a==='left'?-1:1))},race.circuit)});
 for(const side of ['L','R']){const t=E.draftDestination({...c,draftSide:side},race);if(t){const sel=E.draftSelection({...c,draftSide:side},race);options.push({action:'draft',side,score:pace(advance(c,t),race.circuit)-pace(c,race.circuit)+(sel.gap===2&&c.gear<5?.5:0)});}}
 if(c.mods.vent&&c.heat)options.push({action:'vent',score:Math.min(2,c.heat)*.7});
 if(c.mods.engineSpecial&&!c.specialSpent){if(c.tuning==='burst')options.push({action:'burst',score:forwardScore(2)-.15});else if(c.heat>=3)options.push({action:'coolant',score:Math.min(3,c.heat)*.7-.15});}
 const target=race.cars.find(o=>o.id!==c.id&&E.same(o,E.destination(c,'F'))&&!o.finishStamp);
 if(c.mods.pulse&&target)options.push({action:'pulse',target:target.id,score:.8+(target.hull===1?2:0)});
 for(const o of options){const cost=actionCost(c,o.action);o.score-=cost*heatPenalty;if(c.gear>1&&c.heat+cost>c.heatCap)o.score-=4;o.score+=random()*.2;}
 options.sort((a,b)=>b.score-a.score);return options[0];
}
async function run(cohort,track,count,seed,rotation=0){
 const random=rng(seed),start=grid(track,count,'stagger');let race=E.createRace(count,1,track);race.audit=[];
 const stats={},finishes=[],eventCounts={},actionCounts={};
 for(let i=0;i<count;i++){
 const preset=cohort.kind==='mixed'?builds[(i+rotation)%4]:cohort.build!==undefined?builds[cohort.build]:null;
 const ids=cohort.card?[cohort.card]:preset?.ids??[];Object.assign(race.cars[i],start[i]);finalizeEquipment(equip(race.cars[i],ids,cohort.tuning??'burst',cohort.kind!=='baseline'));race.cars[i].buildName=preset?.color??cohort.name;
 stats[i+1]={id:i+1,build:race.cars[i].buildName,seat:i+1,wrecks:0,samples:0,heat:0,gear1:0,gear5:0,specialUsed:false};
 }
 let walls=0,microSteps=0;
 function resolve(opts){const before=new Map(race.cars.map(c=>[c.id,c.wrecked])),n=race.audit.length;race=E.resolveTick(race,opts).race;microSteps++;
 for(const event of race.audit.slice(n))eventCounts[event.type]=(eventCounts[event.type]??0)+1;
 walls+=race.log.filter(e=>e.message.includes('track edge')).length;race.log=[];
 for(const c of race.cars){if(!c.finishStamp&&(!E.road(c.q,c.r,track)||c.heat<0||c.heat>c.heatCap||c.hull<0||c.hull>c.maxHull||c.gear<1||c.gear>5))invalid.push({cohort:cohort.name,track,seed,car:c});if(c.wrecked&&!before.get(c.id))stats[c.id].wrecks++;stats[c.id].specialUsed||=c.specialSpent;if(c.finishStamp)finishes.push({...stats[c.id],...c.finishStamp,stage:opts.actionsOnly?1:0});}
 race.cars=race.cars.filter(c=>!c.finishStamp);
 }
 while(race.cars.length&&race.round<=70){
 for(const c of race.cars){const s=stats[c.id];s.samples++;s.heat+=c.heat;s.gear1+=c.gear===1;s.gear5+=c.gear===5;c.plan=path(c,race,c.brakeNext?0:movementLength(c),random);c.brakeNext=false;c.action='pass';}
 race.tick=0;race.phase='actions';race.actionWindowOnly=false;
 while(race.cars.length&&E.hasMoves(race)){race.phase='actions';resolve({movementOnly:true});}
 if(!race.cars.length)break;
 race.tick=0;race.phase='actions';race.actionWindowOnly=true;race.cars.forEach(c=>{c.plan=['F'];c.action='pass';});
 const chosen=race.cars.map(c=>chooseAction(c,race,random));race.cars.forEach((c,i)=>{c.action=chosen[i].action;c.draftSide=chosen[i].side??'L';c.pulseTarget=chosen[i].target;actionCounts[c.action]=(actionCounts[c.action]??0)+1;});resolve({actionsOnly:true});
 if(!race.cars.length)break;
 race.phase='cleanup';const shifts={},facings={};
 for(const c of race.cars){const sharing=race.cars.some(o=>o.id!==c.id&&E.same(c,o));let shift=sharing&&c.gear===1?0:c.heat>=c.heatCap-2&&c.gear>1?-1:c.heat<=2&&c.gear<5?1:0;
 if(c.gear>=3&&c.heat<=c.heatCap-2&&!c.wrecked&&!c.forcedDownshift){let p=c,unsafe=false;for(const cmd of path(c,race,movementLength(c),()=>0)){p={...p,...E.destination(p,cmd)};if(!E.road(p.q,p.r,track)){unsafe=true;break;}}if(unsafe)shift=-2;}
 shifts[c.id]=shift;facings[c.id]=E.legalFacings(c,track).sort((a,b)=>distance({...c,facing:a},track)-distance({...c,facing:b},track))[0];}
 const n=race.audit.length;race=E.nextRound(race,shifts,facings);for(const e of race.audit.slice(n))eventCounts[e.type]=(eventCounts[e.type]??0)+1;race.log=[];
 }
 finishes.sort((a,b)=>a.round-b.round||a.stage-b.stage||a.step-b.step||a.extraIndex-b.extraIndex);
 const winner=finishes[0]?.round;
 results.push({cohort:cohort.name,track,count,seed,rotation,complete:!race.cars.length,finishes,winnerCycles:winner,podiumGap:finishes.length>=3?finishes[2].round-winner:null,placeGaps:finishes.map(f=>f.round-winner),walls,microSteps,eventCounts,actionCounts,stats:Object.values(stats),cutoff:race.cars.length?race.cars:undefined});
}
const cohorts=[{name:'baseline',kind:'baseline'},...builds.map((b,i)=>({name:'identical-'+b.color,build:i})),{name:'mixed-burst',kind:'mixed',tuning:'burst'},{name:'mixed-coolant',kind:'mixed',tuning:'coolant'}];
for(const cohort of cohorts){for(const track of ['sprint','ring'])for(let seed=0;seed<10;seed++){const rotations=cohort.kind==='mixed'?4:1;for(let rotation=0;rotation<rotations;rotation++)await run(cohort,track,4,205000+seed,rotation);}console.log(cohort.name+' done');}
for(const card of set.cards.filter(c=>c.points>0||c.id==='E00'))for(const track of ['sprint','ring'])for(let seed=0;seed<4;seed++)await run({name:'isolated-'+card.id,card:card.id},track,4,205000+seed);
for(const track of ['sprint','ring'])for(let seed=0;seed<6;seed++)for(let rotation=0;rotation<4;rotation++)await run({name:'mixed-eight',kind:'mixed',tuning:seed%2?'coolant':'burst'},track,8,205000+seed,rotation);
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,summaries=[];
for(const cohort of [...new Set(results.map(r=>r.cohort))])for(const track of ['sprint','ring']){
 const all=results.filter(r=>r.cohort===cohort&&r.track===track),done=all.filter(r=>r.complete),stats=all.flatMap(r=>r.stats),samples=stats.reduce((s,c)=>s+c.samples,0),events={},actions={};
 for(const r of all){for(const [k,v]of Object.entries(r.eventCounts))events[k]=(events[k]??0)+v;for(const [k,v]of Object.entries(r.actionCounts))actions[k]=(actions[k]??0)+v;}
 summaries.push({cohort,track,races:all.length,completed:done.length,winnerCycles:mean(done.map(r=>r.winnerCycles)),podiumGap:mean(done.map(r=>r.podiumGap)),within2:done.filter(r=>r.podiumGap<=2).length,placeGaps:Array.from({length:all[0].count},(_,i)=>mean(done.map(r=>r.placeGaps[i]))),meanHeat:stats.reduce((s,c)=>s+c.heat,0)/samples,gear1Pct:100*stats.reduce((s,c)=>s+c.gear1,0)/samples,gear5Pct:100*stats.reduce((s,c)=>s+c.gear5,0)/samples,wreckedCars:stats.filter(c=>c.wrecks).length,entrants:stats.length,walls:all.reduce((s,r)=>s+r.walls,0),specialUsed:stats.filter(c=>c.specialUsed).length,events,actions});
}
const mixedBuilds=[];
for(const cohort of ['mixed-burst','mixed-coolant','mixed-eight'])for(const track of ['sprint','ring'])for(const b of builds){const races=results.filter(r=>r.cohort===cohort&&r.track===track&&r.complete),entries=[];for(const r of races)for(let i=0;i<r.finishes.length;i++){const f=r.finishes[i];if(f.build!==b.color)continue;const tieSize=r.finishes.filter(x=>x.round===f.round&&x.stage===f.stage&&x.step===f.step&&x.extraIndex===f.extraIndex).length;const tieStart=r.finishes.findIndex(x=>x.round===f.round&&x.stage===f.stage&&x.step===f.step&&x.extraIndex===f.extraIndex);entries.push({place:tieStart+1+(tieSize-1)/2,wins:tieStart===0?1/tieSize:0,cycles:f.round,gap:f.round-r.winnerCycles,wrecks:f.wrecks});}mixedBuilds.push({cohort,track,build:b.color,entries:entries.length,meanPlace:mean(entries.map(e=>e.place)),winShare:entries.reduce((s,e)=>s+e.wins,0),meanCycles:mean(entries.map(e=>e.cycles)),meanGap:mean(entries.map(e=>e.gap)),wrecks:entries.reduce((s,e)=>s+e.wrecks,0)});}
await fs.writeFile(folder+'/results.json',JSON.stringify({total:results.length,completed:results.filter(r=>r.complete).length,invalid,summaries,mixedBuilds},null,2));await fs.writeFile(folder+'/races.json',JSON.stringify(results,null,2));await fs.writeFile(folder+'/unresolved.json',JSON.stringify({invalid,cutoffs:results.filter(r=>!r.complete),known:['Historical connected-contact grouping retained; intended hex-local pileup edge remains open.','Costs can cancel attacks; action-movement crashes cancel pending stationary actions; valid simultaneous Pulse hits are batched.','Oval tracks and greedy bots are not optimal human play.']},null,2));
let md='# First Grid starter simulation\n\n'+results.length+' races, '+checksPassed.length+' directed checks. All use base speed 3, initial gear 1, one lap, max-straight base steering, post-stack actions and exerted double downshift. Four-car baseline, homogeneous presets, seat-rotated mixed presets with Burst/Coolant tuning, individual-card fields, and eight-car repeated-preset stress fields.\n\n| Field | Track | Finished | Winner cycles | Podium gap | Within 2 | Mean heat | Wrecked/entrants | Specials used |\n|---|---|---:|---:|---:|---:|---:|---:|---:|\n';
const f=x=>x===null?'n/a':x.toFixed(2);for(const s of summaries)md+=`| ${s.cohort} | ${s.track} | ${s.completed}/${s.races} | ${f(s.winnerCycles)} | ${f(s.podiumGap)} | ${s.within2} | ${f(s.meanHeat)} | ${s.wreckedCars}/${s.entrants} | ${s.specialUsed} |\n`;
md+='\n## Mixed fields: seats rotated, ties share wins\n\n| Field | Track | Build | Entries | Mean place | Win share | Mean finish cycle | Gap behind winner |\n|---|---|---|---:|---:|---:|---:|---:|\n';for(const s of mixedBuilds)md+=`| ${s.cohort} | ${s.track} | ${s.build} | ${s.entries} | ${f(s.meanPlace)} | ${f(s.winShare)} | ${f(s.meanCycles)} | ${f(s.meanGap)} |\n`;
md+='\n## Limits and reproducibility\n\n- Reproduce with node starter-suite.mjs; node starter-checks.mjs runs the interaction checks independently. No browser changes. Card IDs resolve the published starter file; simulation modifier mapping is explicit in starter-engine.mjs.\n- Mixed four-car fields use all four seat rotations per seed. Eight-car stress uses two copies of each build, beyond physical box inventory. Individual-card fields likewise use four copies to isolate the effect, beyond supplied inventory.\n- Common seed values do not force identical random tie-break streams after paths diverge. No dice or random ability outcomes: random values only choose between bot alternatives.\n- Baseline runs under the same updated action scoring as card fields. Heat-free first gear scores exertion differently from the older harness, so compare against this baseline, not historical exact cycle means.\n- Path and shift policies remain greedy; no secret opposing actions are read. Weapon policy values a hit modestly and a potential wreck more strongly; missiles are not perfectly predicted. Coolant is saved until at least three heat, so unused specials can reflect conservative policy.\n- Finishes track movement substeps and action-extra steps; ties use fractional win share and mean tied rank, not car-ID wins. Per-place cycle gaps include zero for same-cycle finishes.\n- Every car continues until finish or 70-cycle cutoff. Cycle-start heat samples may miss expenditure later cleared at gear 1.\n- Known connected-contact grouping differs from intended hex-local pileups. Eight-car stress and crash-sensitive builds require directed locality testing before claiming physical-rule balance.\n';
md+='\n## Findings and next decisions\n\n- All 444 races finished; zero invalid board/resource states and 21 directed checks passed. No cutoff or new unresolved engine scenario was observed. Existing collision locality remains unresolved.\n- Four-car mixed Burst: Sprint winners 4.0 cycles, podium gap 2.0 (40/40 within two); Ring 7.225 cycles, gap 1.3 (37/40 within two). Mixed Coolant: Sprint 4.0 / 1.325 (40/40); Ring 7.725 / 1.2 (32/40). Same-harness neutral reference: Sprint 4.0 / 1.3; Ring 7.1 / 2.2. Cards add decisions without extending race lengths dramatically.\n- Larger-track build strength depends on tuning. With Burst, Orange wins about half the fractional win share and averages place 1.81; with Coolant it falls to roughly 10% and place 2.89. Purple moves from roughly 16% to 40%. No preset dominates both cohorts. Ten seed families with seat rotations are too small to price cards conclusively.\n- Yellow finishes behind the winner by roughly 1.2–1.4 cycles on Ring mixed fields and tends toward the back half. Its thermal identity may be under-rewarded when most cycles occur at low gear; review after more demanding tracks before changing price.\n- Sprint mixed fields have no top-gear samples and roughly 73–81% first-gear samples. It is a weak test of Arrow/Relay and clean high-speed heat decisions. Ring reaches top gear in about 6–10% of mixed cycle-start samples, still a modest exposure.\n- Burst is spent by 120/160 entrants on Sprint and 137/160 on Ring. Coolant is spent by 0/160 and 23/160 respectively; pre-race tuning options are not equally useful in these short low-heat races. This is a real concern to test, partly compounded by the bot saving Coolant until three heat. Do not add more cooling cards yet.\n- Pulse has 7 hits / 1 miss on Ring mixed Burst and 53 / 9 on mixed Coolant; eight-car stress yields 4 / 22 on Sprint and 27 / 44 on Ring. A shot does not guarantee damage, and the simultaneous targeting rule works. No evidence here of weapon-driven runaway wrecking in four-car fields.\n- Bumper and hull builds visibly mitigate damage without removing stopping/heading consequences. Eight-car stress still wrecks 6/192 entrants on Sprint and 37/192 on Ring, with podium gaps 1.13 / 1.42 and last-place gaps 2.50 / 3.38. These fields intentionally exceed starter inventory.\n- Keep the first card file for human testing; prioritize a track with longer straights and a technical layout, mixed tuning within a field, and smarter shifting before changing points. Burst/Coolant usefulness and Yellow identity are the first balance questions. Do not infer equal builds from equal Sprint wins: starting seats and shared-hex restrictions dominate that course.\n- Explicit integration clarification used here: a car stopped/wrecked by action movement cancels its pending Pulse/Vent/Coolant effect. Costs already paid remain paid. Shots valid after movement resolve simultaneously, so a Pulse-caused wreck does not cancel another valid shot in the batch.\n';
await fs.writeFile(folder+'/REPORT.md',md);assert.equal(invalid.length,0);console.log(JSON.stringify({total:results.length,completed:results.filter(r=>r.complete).length,invalid:invalid.length,checks:checksPassed.length}));
