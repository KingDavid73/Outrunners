import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {build} from './locked-draft-engine.mjs';
import {plan,action,profiles,rng,distance,advance,gatesDone} from './simulate.mjs';
import {grid} from './simulation-geometry.mjs';
const folder='simulation-results/final-base';await fs.mkdir(folder,{recursive:true});
const loops=['one-turn','max-straight','tapered'];
const quotas={'one-turn':[0,1,1,1,1,1],'max-straight':[0,1,2,2,2,0],tapered:[0,1,2,2,1,0]};
const thermals=[{name:'shift-one',gearOneReset:true,downCooling:2,cornerHeat:false},{name:'exert-double',gearOneReset:true,downCooling:2,cornerHeat:false,doubleDownshift:true}];
const defaults={lowGearSafe:true,draft:true,freeShift:true,fullRace:true,redesignedDraft:true,blockSharingShift:true,rollingWindows:true};
const results=[],invalid=[],events={};
const pace=(c,circuit)=>gatesDone(c)*(circuit==='sprint'?5.25:10.5)-distance(c,circuit);
function coordinate(race,random){const groups=new Map();for(const c of race.cars){const k=E.key(c);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(c);}for(const group of groups.values())if(group.length>1){const used=new Set(),offset=Math.floor(random()*group.length),order=group.slice(offset).concat(group.slice(0,offset));for(const c of order){if(!c.plan.length)continue;const choices=E.COMMANDS.map(cmd=>({cmd,t:E.destination(c,cmd)})).filter(x=>E.road(x.t.q,x.t.r,race.circuit));choices.sort((a,b)=>(used.has(E.key(a.t))?100:0)+distance({...c,...a.t},race.circuit)-(used.has(E.key(b.t))?100:0)-distance({...c,...b.t},race.circuit));if(choices.length){c.plan[0]=choices[0].cmd;used.add(E.key(choices[0].t));}}}}
let E,activeLoop,activeThermal;
function choosePath(car,race,budget,rigid,random){
  if(!budget||car.stalled||car.wrecked)return [];
  const cap=quotas[activeLoop][car.gear];let best=-Infinity,chosen=[];
  function visit(c,commands,turns,blocked){
    if(commands.length===budget){const score=pace(c,race.circuit)-blocked*30-turns*.06+random()*.3;if(score>best){best=score;chosen=commands;}return;}
    for(const cmd of E.COMMANDS){const count=turns+(cmd!=='F');if(count>cap)continue;const t=E.destination(c,cmd),legal=E.road(t.q,t.r,race.circuit);visit(legal?advance(c,t):c,[...commands,cmd],count,blocked+(legal?0:1));}
  }
  visit(car,[],0,0);return chosen;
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
  const finishes=[],wrecks=Object.fromEntries(race.cars.map(c=>[c.id,0]));let windows=0,microSteps=0,samples=0,gearSum=0,heatSum=0,gear5=0,wallHits=0,overheats=0,cornerDrops=0,boosts=0,shifts=0,cools=0,swerves=0,maxMoves=0,maxWallHits=0,doubleShifts=0;
  const gearHistogram=Array(6).fill(0),trace=[];
  function resolve(options,stamp){
    const before=new Map(race.cars.map(c=>[c.id,c.wrecked])),start=race.audit.length;
    const out=E.resolveTick(race,options);race=out.race;microSteps++;
    for(const frame of out.frames)for(const c of frame.cars){if(!c.finishStamp&&(!E.road(c.q,c.r,circuit)||c.gear<1||c.gear>5||c.heat<0||c.heat>6||c.hull<0))invalid.push({loop,thermal:thermal.name,seed,car:c});}
    for(const e of race.audit.slice(start)){events[e.type]=(events[e.type]||0)+1;if(e.type==='overheat')overheats++;if(e.type==='cornerDownshift')cornerDrops++;}
    const hits=race.log.filter(x=>x.message?.includes('track edge')).length;wallHits+=hits;if(race.cars.some(c=>c.gear===5))maxWallHits+=hits;race.log=[];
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
      for(let pulse=0;pulse<1&&race.cars.length;pulse++){
        race.actionWindowOnly=false;race.tick=0;race.phase='actions';
        for(const c of race.cars){const budget=c.gear;if(c.gear===5)maxMoves++;c.plan=choosePath(c,race,c.brakeNext?0:budget,false,random);c.brakeNext=false;c.action='pass';assert.ok(c.plan.filter(x=>x!=='F').length<=quotas[loop][c.gear]);}
        // Restriction is checked on commitments, not on collision-induced headings.
        // All micro-moves are internal collision checks, with no decision windows between them.
        while(race.cars.length&&E.hasMoves(race)){race.phase='actions';resolve({movementOnly:true},windows+1);}
        if(!race.cars.length)break;
        race.tick=0;race.phase='actions';race.actionWindowOnly=true;race.cars.forEach(c=>{c.plan=['F'];c.action='pass';});
        const actions=race.cars.map(c=>postAction(c,race,random));race.cars.forEach((c,i)=>{c.action=actions[i].action;c.draftSide=actions[i].side;});boosts+=actions.filter(a=>a.action==='boost').length;swerves+=actions.filter(a=>['left','right'].includes(a.action)).length;windows++;resolve({actionsOnly:true},windows);
      }
    }
    if(!race.cars.length)break;
    race.phase='cleanup';const choices={},facings={};
    for(const c of race.cars){const sharing=race.cars.some(o=>o.id!==c.id&&E.same(c,o));let choice=sharing&&c.gear===1?0:c.heat>=4&&c.gear>1?-1:c.heat<=2&&c.gear<5?1:0;if(activeThermal.doubleDownshift&&c.gear>=3&&c.heat<=4&&!c.wrecked&&!c.forcedDownshift){
      const target=choosePath({...c,gear:c.gear},race,c.gear,false,()=>0);let p={...c},unsafe=false;
      for(const cmd of target){p={...p,...E.destination(p,cmd)};if(!E.road(p.q,p.r,circuit)){unsafe=true;break;}}
      if(unsafe){choice=-2;doubleShifts++;}
    }choices[c.id]=choice;if(choice>0)shifts++;if(choice<0)cools++;facings[c.id]=E.legalFacings(c,circuit).sort((a,b)=>distance({...c,facing:a},circuit)-distance({...c,facing:b},circuit))[0];}
    trace.push({round:race.round,cars:race.cars.map(c=>({id:c.id,q:c.q,r:c.r,facing:c.facing,gear:c.gear,heat:c.heat}))});if(trace.length>12)trace.shift();race=E.nextRound(race,choices,facings);race.log=[];race.actionWindowOnly=false;
  }
  finishes.sort((a,b)=>a.round-b.round||a.window-b.window||a.stage-b.stage||a.step-b.step||a.substep-b.substep);
  results.push({loop,thermal:thermal.name,circuit,count,seed,complete:!race.cars.length,finishes,winnerRound:finishes[0]?.round,winnerWindows:finishes[0]?.window,podiumGap:finishes.length>=3?finishes[2].round-finishes[0].round:null,podiumWindowGap:finishes.length>=3?finishes[2].window-finishes[0].window:null,windows,microSteps,samples,gearSum,heatSum,gear5,gearHistogram,wallHits,overheats,cornerDrops,boosts,shifts,cools,swerves,maxMoves,maxWallHits,doubleShifts,dnf:race.cars,trace:race.cars.length?trace:undefined});
}
for(const thermal of thermals)for(const loop of loops){activeLoop=loop;activeThermal=thermal;E=await build({...defaults,...thermal,maxStraight:['max-straight','tapered'].includes(loop)});for(const circuit of ['sprint','ring'])for(const count of [4,8])for(let i=0;i<20;i++)await run(loop,thermal,circuit,count,105000+count*100+i);console.log(`${thermal.name} / ${loop} done`);}
assert.equal(invalid.length,0);
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,summaries=[];
for(const thermal of thermals)for(const loop of loops)for(const circuit of ['sprint','ring'])for(const count of [4,8]){const all=results.filter(r=>r.loop===loop&&r.thermal===thermal.name&&r.circuit===circuit&&r.count===count),done=all.filter(r=>r.complete),samples=all.reduce((s,r)=>s+r.samples,0);summaries.push({loop,thermal:thermal.name,circuit,count,completed:done.length,total:all.length,winnerRounds:mean(done.map(r=>r.winnerRound)),winnerWindows:mean(done.map(r=>r.winnerWindows)),podiumRounds:mean(done.map(r=>r.podiumGap)),podiumWindows:mean(done.map(r=>r.podiumWindowGap)),within2:done.filter(r=>r.podiumGap<=2).length,meanGear:all.reduce((s,r)=>s+r.gearSum,0)/samples,meanHeat:all.reduce((s,r)=>s+r.heatSum,0)/samples,gear5Pct:100*all.reduce((s,r)=>s+r.gear5,0)/samples,overheats:all.reduce((s,r)=>s+r.overheats,0),cornerDrops:all.reduce((s,r)=>s+r.cornerDrops,0),wallHits:all.reduce((s,r)=>s+r.wallHits,0),doubleShifts:all.reduce((s,r)=>s+r.doubleShifts,0),swerves:all.reduce((s,r)=>s+r.swerves,0),maxMoves:all.reduce((s,r)=>s+r.maxMoves,0),wreckedCars:done.reduce((s,r)=>s+r.finishes.filter(c=>c.wrecks).length,0)});}
await fs.writeFile(`${folder}/results.json`,JSON.stringify({total:results.length,summaries,events,invalid},null,2));await fs.writeFile(`${folder}/races.json`,JSON.stringify(results,null,2));
let md='# Final base-rule comparison\n\n480 races: three steering pools × ordinary/optional-double downshift × two circuits × 4/8 players × twenty paired seeds. Each cycle is exactly one gear-length movement stack, one action window and one shift cleanup. Sprint/Ring one lap, calibrated stagger, initial gear 3/heat 0/hull 6.\n\n| Pool | Shifts | Track | Cars | Finished | Winner stacks | Podium stack gap | Podium within 2 | Mean gear | Max-gear samples % | Walls | Double shifts |\n|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n';
const f=x=>x===null?'n/a':x.toFixed(2);for(const s of summaries)md+=`| ${s.loop} | ${s.thermal} | ${s.circuit} | ${s.count} | ${s.completed}/${s.total} | ${f(s.winnerRounds)} | ${f(s.podiumRounds)} | ${s.within2} | ${f(s.meanGear)} | ${f(s.gear5Pct)} | ${s.wallHits} | ${s.doubleShifts} |\n`;
md+='\n## Definitions\n\n- one-turn: at most one Left/Right card anywhere in every stack, including gear 5. max-straight: corner limits 1/2/2/2/0. tapered: 1/2/2/1/0. All other movement cards are Forward. Gear sets total movement length.\n- Both configurations clear heat at gear 1, cool two on a voluntary downshift, charge one for upshift, two for Boost/Swerve, and no heat for legal programmed corners. Sharing a hex blocks upshift; Boost stays available.\n- Extra downshift costs two heat BEFORE cleanup, then allows shifting down two gears; normal cooling still occurs only once (two heat). It cannot be selected below gear 3. Overheat/wreck recovery overrides voluntary choices. Bots select it when current-gear next-stack routing is unsafe and heat <=4. This is a simple safety policy, not optimized decision-making.\n- Standard one-action phase retained; no generic extra-action chain. The tested exertion permission is narrowly the additional downshift, alongside an ordinary action. This keeps ordering and cost bounded.\n- Shift occurs only after the current stack/actions resolve; no mid-stack rescue. Max-speed steering restrictions apply using the gear at action selection, so a later downshift cannot retroactively permit Swerve.\n- Action Boost/Draft move immediately after normal movement. Swerve rotates for the next stack. Existing Brake skips the next movement stack; its usefulness and a possible lighter braking effect remain a follow-up.\n- Draft/Boost once per cycle now means once per stack-plus-action-plus-cleanup cycle, rather than once across three stacks. Draft: fixed 3/2/1 gap benefits from preceding experiments.\n- Contacts still use the historical candidate connected-incident grouping; pure shared-hex pileup locality has not been implemented/tested. Rulebook must flag this edge instead of claiming it is settled.\n- Bots see public board, choose actions simultaneously, and do not read secret choices. All fields continue until finish/100-cycle cutoff (current harness cap is 70 cycles). Twelve prior fixtures and final directed checks accompany this suite.\n- Starting slots, finish ties and racing-heat carryover are not solved by this suite. No playable engine updates.\n\nReproduce with node final-base-suite.mjs.\n';
await fs.writeFile(`${folder}/REPORT.md`,md);console.log(JSON.stringify({total:results.length,completed:results.filter(r=>r.complete).length,invalid:invalid.length},null,2));
