import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {build} from './locked-draft-engine.mjs';
import {plan,action,profiles,rng,distance,advance,gatesDone} from './simulate.mjs';
import {grid} from './simulation-geometry.mjs';
const folder='simulation-results/loop-speed';await fs.mkdir(folder,{recursive:true});
const loops=['stack','rolling-path','rolling-straight','spread-budget','rolling-gear'];
const thermals=[{name:'current'},{name:'reset-only',gearOneReset:true},{name:'cool2-only',downCooling:2},{name:'reset-cool2',gearOneReset:true,downCooling:2},{name:'corner-slow',gearOneReset:true,downCooling:2,cornerSlowdown:'next',cornerHeat:false},{name:'corner-immediate',gearOneReset:true,downCooling:2,cornerSlowdown:'immediate',cornerHeat:false}];
const defaults={lowGearSafe:true,draft:true,freeShift:true,fullRace:true,redesignedDraft:true,blockSharingShift:true,rollingWindows:true};
const results=[],invalid=[],events={};
const extend=process.argv.includes('--extend-fullgear');
if(extend){results.push(...JSON.parse(await fs.readFile(`${folder}/races.json`)).filter(r=>r.loop!=='rolling-gear'));Object.assign(events,JSON.parse(await fs.readFile(`${folder}/results.json`)).events);}
const pace=(c,circuit)=>gatesDone(c)*(circuit==='sprint'?5.25:10.5)-distance(c,circuit);
function coordinate(race,random){const groups=new Map();for(const c of race.cars){const k=E.key(c);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(c);}for(const group of groups.values())if(group.length>1){const used=new Set(),offset=Math.floor(random()*group.length),order=group.slice(offset).concat(group.slice(0,offset));for(const c of order){if(!c.plan.length)continue;const choices=E.COMMANDS.map(cmd=>({cmd,t:E.destination(c,cmd)})).filter(x=>E.road(x.t.q,x.t.r,race.circuit));choices.sort((a,b)=>(used.has(E.key(a.t))?100:0)+distance({...c,...a.t},race.circuit)-(used.has(E.key(b.t))?100:0)-distance({...c,...b.t},race.circuit));if(choices.length){c.plan[0]=choices[0].cmd;used.add(E.key(choices[0].t));}}}}
let E;
function choosePath(car,race,budget,rigid,random){
  if(!budget||car.stalled||car.wrecked)return [];
  if(!rigid)return plan({...car,gear:budget},race,random,profiles.balanced);
  let best=-Infinity,chosen=[];
  for(const first of E.COMMANDS){let c={...car},score=0;const commands=[first,...Array(budget-1).fill('F')];for(const cmd of commands){const t=E.destination(c,cmd);if(!E.road(t.q,t.r,race.circuit)){score-=30;break;}c=advance(c,t);}score+=pace(c,race.circuit)+random()*.3;if(score>best){best=score;chosen=commands;}}
  return chosen;
}
function postAction(car,race,random){
  let best=-Infinity,choice='pass',side='L';
  for(const a of E.ACTIONS){if(!E.actionAllowed(car,0,a))continue;let score=0;
    if(a==='boost'){if(car.heat>4)continue;const t=E.destination(car,'F');score=E.road(t.q,t.r,race.circuit)?pace(advance(car,t),race.circuit)-pace(car,race.circuit):-30;if(race.cars.some(c=>c.id!==car.id&&E.same(c,t)))score-=3;}
    if(a==='draft'){const options=['L','R'].map(s=>({s,t:E.draftDestination({...car,draftSide:s},race)})).filter(x=>x.t);if(!options.length)continue;options.sort((a,b)=>pace(advance(car,b.t),race.circuit)-pace(advance(car,a.t),race.circuit));side=options[0].s;score=pace(advance(car,options[0].t),race.circuit)-pace(car,race.circuit);const selection=E.draftSelection({...car,draftSide:side},race);if(selection.gap===2&&car.gear<5&&car.heat<4)score+=.5;}
    if(a==='left'||a==='right'){const turned={...car,facing:E.wrap(car.facing+(a==='left'?-1:1))};score=distance(car,race.circuit)-distance(turned,race.circuit);}
    if(a==='brake')score=-2; // Brake forfeits the next movement; no deliberate wall traps are sought.
    score-=E.RULES.costs[a]*.8;if(car.heat+E.RULES.costs[a]>6&&car.gear>1)score-=4;
    score+=random()*.2;if(score>best){best=score;choice=a;car._selectedDraftSide=side;}
  }
  return {action:choice,side:car._selectedDraftSide??'L'};
}
async function run(loop,thermal,circuit,count,seed){
  const random=rng(seed),raceStart=grid(circuit,count,'stagger');let race=E.createRace(count,1,circuit);race.audit=[];race.cars.forEach((c,i)=>Object.assign(c,raceStart[i]));
  const finishes=[],wrecks=Object.fromEntries(race.cars.map(c=>[c.id,0]));let windows=0,microSteps=0,samples=0,gearSum=0,heatSum=0,gear5=0,wallHits=0,overheats=0,cornerDrops=0,boosts=0,shifts=0,cools=0;
  const gearHistogram=Array(6).fill(0),trace=[];
  function resolve(options,stamp){
    const before=new Map(race.cars.map(c=>[c.id,c.wrecked])),start=race.audit.length;
    const out=E.resolveTick(race,options);race=out.race;microSteps++;
    for(const frame of out.frames)for(const c of frame.cars){if(!c.finishStamp&&(!E.road(c.q,c.r,circuit)||c.gear<1||c.gear>5||c.heat<0||c.heat>6||c.hull<0))invalid.push({loop,thermal:thermal.name,seed,car:c});}
    for(const e of race.audit.slice(start)){events[e.type]=(events[e.type]||0)+1;if(e.type==='overheat')overheats++;if(e.type==='cornerDownshift')cornerDrops++;}
    wallHits+=race.log.filter(x=>x.message?.includes('track edge')).length;race.log=[];
    for(const c of race.cars){if(c.wrecked&&!before.get(c.id))wrecks[c.id]++;if(c.finishStamp)finishes.push({id:c.id,...c.finishStamp,window:stamp,stage:options.actionsOnly?1:0,substep:c.finishStamp.extraIndex,wrecks:wrecks[c.id]});}
    race.cars=race.cars.filter(c=>!c.finishStamp);
  }
  while(race.cars.length&&race.round<=70){
    for(const c of race.cars){samples++;gearSum+=c.gear;heatSum+=c.heat;gearHistogram[c.gear]++;if(c.gear===5)gear5++;}
    if(loop==='stack'){
      race.phase='planning';for(const c of race.cars)c.plan=plan(c,race,random,profiles.balanced);coordinate(race,random);race=E.submitPlans(race);
      while(race.cars.length&&E.hasMoves(race)){
        race.phase='actions';for(const c of race.cars){const sides=['L','R'].map(s=>({s,t:E.draftDestination({...c,draftSide:s},race)})).filter(x=>x.t);sides.sort((a,b)=>distance({...c,...a.t},circuit)-distance({...c,...b.t},circuit));c.draftSide=sides[0]?.s??'L';}
        const actions=race.cars.map(c=>action(c,race,E,random,profiles.balanced));race.cars.forEach((c,i)=>c.action=actions[i]);boosts+=actions.filter(a=>a==='boost').length;windows++;resolve({},windows);
      }
    }else{
      const cycleGear=new Map(race.cars.map(c=>[c.id,c.gear]));
      for(let pulse=0;pulse<3&&race.cars.length;pulse++){
        race.actionWindowOnly=false;race.tick=0;race.phase='actions';
        for(const c of race.cars){const g=cycleGear.get(c.id),budget=loop==='spread-budget'?Math.floor((pulse+1)*g/3)-Math.floor(pulse*g/3):loop==='rolling-gear'?c.gear:Math.ceil(c.gear/2);c.plan=choosePath(c,race,c.brakeNext?0:budget,['rolling-straight','rolling-gear'].includes(loop),random);c.brakeNext=false;c.action='pass';}
        if(!['rolling-straight','rolling-gear'].includes(loop))coordinate(race,random);
        // All micro-moves are internal collision checks, with no decision windows between them.
        while(race.cars.length&&E.hasMoves(race)){race.phase='actions';resolve({movementOnly:true},windows+1);}
        if(!race.cars.length)break;
        race.tick=0;race.phase='actions';race.actionWindowOnly=true;race.cars.forEach(c=>{c.plan=['F'];c.action='pass';});
        const actions=race.cars.map(c=>postAction(c,race,random));race.cars.forEach((c,i)=>{c.action=actions[i].action;c.draftSide=actions[i].side;});boosts+=actions.filter(a=>a.action==='boost').length;windows++;resolve({actionsOnly:true},windows);
      }
    }
    if(!race.cars.length)break;
    race.phase='cleanup';const choices={},facings={};
    for(const c of race.cars){const sharing=race.cars.some(o=>o.id!==c.id&&E.same(c,o));const choice=sharing&&c.gear===1?0:c.heat>=4&&c.gear>1?-1:c.heat<=2&&c.gear<5?1:0;choices[c.id]=choice;if(choice>0)shifts++;if(choice<0)cools++;facings[c.id]=E.legalFacings(c,circuit).sort((a,b)=>distance({...c,facing:a},circuit)-distance({...c,facing:b},circuit))[0];}
    trace.push({round:race.round,cars:race.cars.map(c=>({id:c.id,q:c.q,r:c.r,facing:c.facing,gear:c.gear,heat:c.heat}))});if(trace.length>12)trace.shift();race=E.nextRound(race,choices,facings);race.log=[];race.actionWindowOnly=false;
  }
  finishes.sort((a,b)=>a.round-b.round||a.window-b.window||a.stage-b.stage||a.step-b.step||a.substep-b.substep);
  results.push({loop,thermal:thermal.name,circuit,count,seed,complete:!race.cars.length,finishes,winnerRound:finishes[0]?.round,winnerWindows:finishes[0]?.window,podiumGap:finishes.length>=3?finishes[2].round-finishes[0].round:null,podiumWindowGap:finishes.length>=3?finishes[2].window-finishes[0].window:null,windows,microSteps,samples,gearSum,heatSum,gear5,gearHistogram,wallHits,overheats,cornerDrops,boosts,shifts,cools,dnf:race.cars,trace:race.cars.length?trace:undefined});
}
for(const thermal of thermals){E=await build({...defaults,...thermal});for(const loop of extend?['rolling-gear']:loops){for(const circuit of ['sprint','ring'])for(const count of [4,8])for(let i=0;i<12;i++)await run(loop,thermal,circuit,count,105000+count*100+i);console.log(`${thermal.name} / ${loop} done`);}}
assert.equal(invalid.length,0);
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,summaries=[];
for(const thermal of thermals)for(const loop of loops)for(const circuit of ['sprint','ring'])for(const count of [4,8]){const all=results.filter(r=>r.loop===loop&&r.thermal===thermal.name&&r.circuit===circuit&&r.count===count),done=all.filter(r=>r.complete),samples=all.reduce((s,r)=>s+r.samples,0);summaries.push({loop,thermal:thermal.name,circuit,count,completed:done.length,total:all.length,winnerRounds:mean(done.map(r=>r.winnerRound)),winnerWindows:mean(done.map(r=>r.winnerWindows)),podiumRounds:mean(done.map(r=>r.podiumGap)),podiumWindows:mean(done.map(r=>r.podiumWindowGap)),within2:done.filter(r=>r.podiumGap<=2).length,meanGear:all.reduce((s,r)=>s+r.gearSum,0)/samples,meanHeat:all.reduce((s,r)=>s+r.heatSum,0)/samples,gear5Pct:100*all.reduce((s,r)=>s+r.gear5,0)/samples,overheats:all.reduce((s,r)=>s+r.overheats,0),cornerDrops:all.reduce((s,r)=>s+r.cornerDrops,0),wallHits:all.reduce((s,r)=>s+r.wallHits,0),wreckedCars:done.reduce((s,r)=>s+r.finishes.filter(c=>c.wrecks).length,0)});}
await fs.writeFile(`${folder}/results.json`,JSON.stringify({total:results.length,summaries,events,invalid},null,2));await fs.writeFile(`${folder}/races.json`,JSON.stringify(results,null,2));
let md='# Movement-loop and thermal experiments\n\n1440 races, twelve paired seeds for each of five loops × six thermal settings × two circuits × 4/8 players. Both circuits use one lap. All start in gear 3. Bots can now choose gear 5; older suites voluntarily stopped at gear 4, so use this suite’s stack reference rather than old timings.\n\n| Loop | Heat rules | Track | Cars | Finished | Winner cycles | Winner decision windows | Podium cycle gap | Podium window gap | Mean gear | Mean heat | Gear-5 samples % | Overheats |\n|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n';
const f=x=>x===null?'n/a':x.toFixed(2);for(const s of summaries)md+=`| ${s.loop} | ${s.thermal} | ${s.circuit} | ${s.count} | ${s.completed}/${s.total} | ${f(s.winnerRounds)} | ${f(s.winnerWindows)} | ${f(s.podiumRounds)} | ${f(s.podiumWindows)} | ${f(s.meanGear)} | ${f(s.meanHeat)} | ${f(s.gear5Pct)} | ${s.overheats} |\n`;
md+='\n## Exact experimental definitions\n\n- Stack: existing secret whole-round plans, one reveal/action window before each movement card.\n- Rolling-path: three movement/action pairs per cycle. Each movement secretly chooses a short route of ceil(gear/2) hexes (gears 1–5 give 1/1/2/2/3). Resolve all routes, then choose actions. No intervening action windows inside that route.\n- Rolling-straight: same distances, but choose only Left/Forward/Right once; remaining hexes go straight. Corners at speed require room. No token skipping: every intermediate hex resolves contacts and walls.\n- Spread-budget: three movement/action pairs, gear hexes distributed deterministically across them (gear 1: 0/0/1; gear 3: 1/1/1; gear 5: 1/2/2). Preserves base gear-distance ratio but necessarily leaves slow cars stationary on some pulses.\n- Post-movement actions: Boost and Draft move immediately; Swerve rotates the car for its next movement; Brake cancels its next movement. These differ from pre-movement crash prevention in Stack, and cannot undo a resolved collision. Draft range and target are checked/locked from the actual post-movement board.\n- Current heat: existing turn heat at gears 4–5, +1 upshift, −1 voluntary downshift. Reset-cool2: gear 1 has zero heat, −2 voluntary downshift; turn heat retained. Corner-slow: reset-cool2 plus every actual directional movement after the first per cycle drops one gear immediately, affecting later commitments/next-cycle plan size; existing high-gear turn heat removed to avoid double punishment. It does not truncate an already committed short route/stack.\n- Gear-1 reset means no retained action heat at gear 1, and reaching gear 1 clears heat. This is an explicit interpretation of “regardless.” Forced downshifts retain existing no-cooling behavior unless they reach gear 1.\n- Clean no-collision programming still chooses paths accurately. Rolling-straight is the stronger steering restriction; rolling-path alone changes reaction cadence, not the ability to plan safe corners.\n- Cycles are not equal time units across loops: rolling-path/straight often cover more ground per cycle than Stack. Decision windows and podium window gaps are reported alongside cycles. Gear/heat sampled at cycle start, including trailing cars until finish.\n- Greedy bots are adapted for post-movement actions but are not expert drivers. No statistical significance claim from twelve seeds. Action-only Swerve pays heat but is not counted as a directional movement card for corner downshifts; test that interpretation separately if adopting it.\n- All prior simulation collision/Draft rules retained, including harmless all-gear-1 contact, blocked upshifts while sharing and connected-contact grouping. No browser changes.\n\nReproduce with node loop-speed-suite.mjs. Raw traces for cutoff races are saved.\n';
md+='\n## Additional variants and timing cautions\n\n- Rolling-gear: one steering choice then straight movement equal to gear (1/2/3/4/5 hexes), with the same three movement/action pairs per cycle. Each gear now has a distinct movement distance. This directly tests the full-speed-through-corners concern.\n- Reset-only and cool2-only isolate gear-1 heat clearing and stronger voluntary downshift cooling. Corner-immediate uses corner-slow rules but caps remaining current movement by the reduced gear, potentially canceling committed cards.\n- The 1/1/2/2/3 speed-band modes make gears 2 and 4 transitional gears with no immediate distance increase. That is a design limitation, not proof those gear values are balanced.\n- “Winner decision windows” counts the movement/action pair index at finish, including the movement choice of a final pair even if its subsequent action window never occurs. It is not a stopwatch estimate or a count of individual players’ card submissions.\n- Several rigid-path cohorts finish in exact ties because identical bots on a symmetric track follow similar lines. Do not treat zero podium spread as a guaranteed engaging race.\n';
await fs.writeFile(`${folder}/REPORT.md`,md);console.log(JSON.stringify({total:results.length,completed:results.filter(r=>r.complete).length,invalid:invalid.length},null,2));
