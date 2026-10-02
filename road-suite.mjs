// Adapt the checked starter policy; retain its original reports and browser code.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const focus=process.argv.includes('--stalemate-check');
let source=await fs.readFile(new URL('./starter-suite.mjs',import.meta.url),'utf8');
const prefix=source.slice(0,source.indexOf('const cohorts='));
const summaryStart=source.indexOf('const mean=a=>a.length?');
const summaryEnd=source.indexOf("md+='\\n## Findings and next decisions");
assert.ok(summaryStart>0&&summaryEnd>summaryStart);
source=prefix;
function rep(a,b){assert.ok(source.includes(a),'Road suite hook missing: '+a);source=source.replace(a,b);}
rep("import {starterEngine,equip,finalizeEquipment,movementLength,turnCap,actionCost}","import {equip,finalizeEquipment,movementLength,turnCap,actionCost as starterActionCost}");
rep("import {rng,distance,advance,gatesDone} from './simulate.mjs';",`import {rng,gatesDone} from './simulate.mjs';
import {roadEngine} from './road-engine.mjs';
import {roadAdvance as advance,roadDistance,pitDistance,roadStart,inPit,writeRoadMap} from './road-course.mjs';
import {roadChecks} from './road-checks.mjs';
const distance=c=>c.pitGoal?pitDistance(c):roadDistance(c);
const actionCost=(c,a)=>a==='chargePulse'?1:starterActionCost(c,a);`);
rep("import {grid} from './simulation-geometry.mjs';", "const grid=(_track,count)=>roadStart(count);");
rep("const folder='simulation-results/starter-set'", "const folder='simulation-results/road-course'");
rep('const checksPassed=await checks();', 'await writeRoadMap(folder); const checksPassed=[...await checks(),...await roadChecks()];');
rep('const E=await starterEngine()', 'const E=await roadEngine()');
rep("const pace=(c,track)=>gatesDone(c)*(track==='sprint'?5.25:10.5)-distance(c,track);", 'const pace=(c,track)=>c.pitGoal?-pitDistance(c):gatesDone(c)*80-distance(c,track);');
rep("if(c.wrecked||c.stalled)return {action:'pass'};", "if(c.wrecked||c.stalled||c.serviceThisCycle)return {action:'pass'};\n if(race.pitsEnabled&&inPit(c)&&c.lap<race.laps-1&&(c.ammo===0||c.hull<=c.maxHull/2))return {action:'pit'};");
rep("if(c.mods.pulse&&target)options.push", "if(c.mods.chargedWeapon&&c.ammo>0&&target)options.push({action:'chargePulse',target:target.id,score:1.4+(target.hull<=2?2:0)});\n if(c.mods.pulse&&!c.mods.chargedWeapon&&target)options.push");
rep('let race=E.createRace(count,1,track);race.audit=[];', 'let race=E.createRace(count,cohort.laps,track);race.audit=[];race.pitsEnabled=cohort.pits??false;');
rep('const ids=cohort.card?[cohort.card]:preset?.ids??[];', `let ids=[...(preset?.ids??[])];
 if(cohort.triggers&&preset?.color==='Purple')ids=ids.filter(id=>id!=='D02').concat('D05');
 if(cohort.triggers&&preset?.color==='Yellow')ids=ids.filter(id=>!['D04','T01'].includes(id)).concat('D06','T00');
 if(cohort.weapons&&ids.includes('U02'))ids=ids.filter(id=>id!=='U02').concat('U03');`);
rep('race.cars[i].buildName=', `Object.assign(race.cars[i].mods,{checkpointCool:ids.includes('D05'),lapRefresh:ids.includes('D06'),chargedWeapon:ids.includes('U03')});
 if(ids.includes('U03')){race.cars[i].mods.pulse=true;race.cars[i].ammo=2;}
 race.cars[i].buildName=`);
rep('race.round<=70', 'race.round<=160');
rep('for(const c of race.cars){const s=stats[c.id];', `for(const c of race.cars){
 c.serviceThisCycle=!!c.pitDue;c.pitDue=false;
 c.pitGoal=!!race.pitsEnabled&&!c.serviceThisCycle&&c.started&&c.checkpoint===0&&c.lap<race.laps-1&&(c.ammo===0||c.hull<=c.maxHull/2);
 const s=stats[c.id];`);
rep('c.brakeNext?0:movementLength(c)', 'c.brakeNext||c.serviceThisCycle?0:movementLength(c)');
rep('complete:!race.cars.length,finishes,', 'laps:race.laps,complete:!race.cars.length,finishes,');
rep('const stats={},finishes=[],eventCounts={},actionCounts={};','const stats={},finishes=[],eventCounts={},actionCounts={},tailTrace=[];');
if(focus){
 rep("const folder='simulation-results/road-course'", "const folder='simulation-results/road-stalemate'");
 rep('race.cars[i].buildName=', 'race.cars[i].avoidHeadOn=!!cohort.avoidHeadOn;race.cars[i].buildName=');
 rep('const s=pace(c,race.circuit)-30*walls-.06*turns+random()*.3;', `const first=E.destination(car,commands[0]);const avoid=car.avoidHeadOn&&race.cars.some(o=>o.id!==car.id&&E.same(o,first)&&E.wrap(first.facing-o.facing)===3)?4:0;const s=pace(c,race.circuit)-30*walls-.06*turns-avoid+random()*.3;`);
}
rep('const n=race.audit.length;race=E.nextRound',`tailTrace.push({round:race.round,cars:race.cars.map(c=>({id:c.id,q:c.q,r:c.r,facing:c.facing,gear:c.gear,hull:c.hull,lap:c.lap,checkpoint:c.checkpoint,action:c.action,ammo:c.ammo})),recentEvents:race.audit.slice(-10)});if(tailTrace.length>12)tailTrace.shift();
 const n=race.audit.length;race=E.nextRound`);
rep('cutoff:race.cars.length?race.cars:undefined', 'cutoff:race.cars.length?race.cars:undefined,tailTrace:race.cars.length?tailTrace:undefined');
rep("for(const event of race.audit.slice(n))eventCounts[event.type]=(eventCounts[event.type]??0)+1;", "for(const event of race.audit.slice(n)){eventCounts[event.type]=(eventCounts[event.type]??0)+1;if(event.type==='checkpointCool')eventCounts.checkpointHeatRemoved=(eventCounts.checkpointHeatRemoved??0)+event.removed;}");
rep("for(const e of race.audit.slice(n))eventCounts[e.type]=(eventCounts[e.type]??0)+1;", "for(const e of race.audit.slice(n)){eventCounts[e.type]=(eventCounts[e.type]??0)+1;if(e.type==='pitService'){eventCounts.pitHealHull=(eventCounts.pitHealHull??0)+e.healed;eventCounts.pitReloadCharges=(eventCounts.pitReloadCharges??0)+e.ammo;}};");
source+=`
const cohorts=[];
for(const laps of [1,3,5])for(const variant of [
 {name:'starter',triggers:false,weapons:false,pits:false},
 {name:'lap-checkpoint',triggers:true,weapons:false,pits:false},
 {name:'charged-no-pit',triggers:true,weapons:true,pits:false},
 {name:'charged-pit',triggers:true,weapons:true,pits:true}
])cohorts.push({...variant,name:variant.name+'-'+laps+'lap',kind:'mixed',laps,tuning:'burst'});
for(const cohort of cohorts){for(let seed=0;seed<6;seed++)for(let rotation=0;rotation<4;rotation++)await run(cohort,'road',4,305000+seed,rotation);console.log(cohort.name+' done');}
for(const variant of ['charged-no-pit','charged-pit']){const cohort={name:variant+'-eight-3lap',kind:'mixed',laps:3,triggers:true,weapons:true,pits:variant==='charged-pit',tuning:'burst'};cohorts.push(cohort);for(let seed=0;seed<6;seed++)for(let rotation=0;rotation<4;rotation++)await run(cohort,'road',8,305000+seed,rotation);}
`;
let summary= (await fs.readFile(new URL('./starter-suite.mjs',import.meta.url),'utf8')).slice(summaryStart,summaryEnd);
summary=summary.replaceAll("['sprint','ring']","['road']").replace("['mixed-burst','mixed-coolant','mixed-eight']","cohorts.map(c=>c.name)");
summary=summary.replace('# First Grid starter simulation','# Foundry Road, lap triggers and pit service').replace('Four-car baseline, homogeneous presets, seat-rotated mixed presets with Burst/Coolant tuning, individual-card fields, and eight-car repeated-preset stress fields.','Foundry Road: seat-rotated mixed starter builds, 1/3/5 laps; starter, trigger drivers, charged weapons without pits, and charged weapons with pits. Eight-car stress uses 3 laps.').replace('one lap, max-straight base steering','1/3/5 laps, max-straight base steering');
summary=summary.slice(0,summary.indexOf("md+='\\n## Limits and reproducibility"));
source+=summary;
if(focus){const a=source.indexOf('const cohorts=[];'),b=source.indexOf('const mean=a=>a.length?');assert.ok(a>=0&&b>a);source=source.slice(0,a)+`
const cohorts=[false,true].map(avoidHeadOn=>({name:avoidHeadOn?'visible-head-on-avoidance':'original-policy',kind:'mixed',laps:3,triggers:true,weapons:true,pits:false,tuning:'burst',avoidHeadOn}));
for(const cohort of cohorts)await run(cohort,'road',8,305003,3);
`+source.slice(b);}
source+=`
md+='\\n## Rules under test\\n\\n- D05 Gate Reader (2 points): replace Purple driver; remove one heat on each correct ordered checkpoint crossing. D06 Lapper (2 points): replace Yellow driver, drop Street Tires to Standard to preserve 10 points; refresh spent engine tuning at each completed nonfinal lap, never on the first start crossing. Other starter cards unchanged.\\n- U03 Capacitor Pulse (2 points): replaces Blue/Orange Pulse; two charges per race, one heat and two hull damage per locked adjacent shot. Costs spent even on misses; no regular Pulse fallback when empty. Wreck recovery does not reload.\\n- Pit: end an action phase on the green lane and choose Pit instead of another action. If still in the lane and not stopped/wrecked at cleanup, commit service. Next cycle stay put, Pass, and at cleanup heal up to two hull and refill Capacitor Pulse to two charges. No engine-special refresh or free instant repair. Other cars can still hit the servicing car; a wreck cancels service and follows base recovery. Ordinary shifts remain available.\\n- Greedy pit policy seeks service near the finish approach with empty ammo or at/below half hull, only with a later lap remaining. It values eventual replenishment without optimizing whether a shot/pit wins the race. Ending in the lane is checked again at cleanup.\\n- New driver/weapon definitions are experimental replacements, not changes to the shipped First Grid card file. Comparing lap-checkpoint against starter changes both driver effects and Yellow tires. Do not claim it isolates only lap refresh.\\n\\n## Limits\\n\\n- Reproduce: node road-suite.mjs. Engine adapters are simulation-only; browser remains unchanged. Road map and localized directional gates are saved in TRACK.json and TRACK.svg.\\n- Six seed families and four seat rotations per field; eight-car fields repeat builds beyond box inventory. Gates are reachable from all road cells in at least one orientation; an outward-facing car may need base wall recovery.\\n- Bot choices provide tie-break variation, not random ability outcomes. Base turn quotas, committed stacks, and collision consequences remain. The planner targets ordered gates and explicitly seeks the pit when service is indicated.\\n- Historical connected-contact grouping still differs from intended hex-local pileups. Pit service/charged-weapon integration needs human testing. Finishes record tied ranks and fractional wins; per-place gaps are in results.json.\\n- Wreck recovery is still full hull at gear 1 with three movement. Pit repairs may be less valuable than accepting a wreck under that generous base. No elimination or damage-carryover rule was added.\\n';
await fs.writeFile(folder+'/REPORT.md',md);assert.equal(invalid.length,0);console.log(JSON.stringify({total:results.length,completed:results.filter(r=>r.complete).length,invalid:invalid.length,checks:checksPassed.length}));
`;
await import('data:text/javascript;base64,'+Buffer.from(source.replaceAll("from './",`from '${new URL('./',import.meta.url).href}`)).toString('base64'));
if(!focus){const {writeRoadFindings}=await import('./road-findings.mjs');await writeRoadFindings();}
