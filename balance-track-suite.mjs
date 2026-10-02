// One matched old/adjusted pass. Policies use public positions, never secret rival plans.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
export async function buildBalanceRunnerPrefix(){
let source=await fs.readFile(new URL('./starter-suite.mjs',import.meta.url),'utf8');source=source.slice(0,source.indexOf('const cohorts='));
const rep=(a,b)=>{assert.ok(source.includes(a),'Suite hook missing '+a);source=source.replace(a,b);};
rep("import {starterEngine,equip,finalizeEquipment,movementLength,turnCap,actionCost}","import {equip,finalizeEquipment,movementLength,turnCap,actionCost as starterActionCost}");
rep("import {rng,distance,advance,gatesDone} from './simulate.mjs';",`import {rng} from './simulate.mjs';
import {trackEngine} from './track-engine.mjs';
import {catalog,starts,advance,distance,pace,inCoursePit,writeTrackGallery} from './track-catalog.mjs';
import {trackChecks} from './track-checks.mjs';
const actionCost=(c,a)=>a==='chargePulse'?1:starterActionCost(c,a);`);
rep("import {grid} from './simulation-geometry.mjs';","const grid=(track,count)=>starts(track,count);");
rep("const folder='simulation-results/starter-set'","const folder='simulation-results/balance-tracks'");
rep('const checksPassed=await checks();','const checksPassed=[...await checks(),...await trackChecks()];await writeTrackGallery(folder);');
rep('const E=await starterEngine()', 'const E=await trackEngine()');
rep("const pace=(c,track)=>gatesDone(c)*(track==='sprint'?5.25:10.5)-distance(c,track);",'');
rep('const s=pace(c,race.circuit)-30*walls-.06*turns+random()*.3;',`const first=E.destination(car,commands[0]);const avoid=race.cars.some(o=>o.id!==car.id&&E.same(o,first)&&E.wrap(first.facing-o.facing)===3)?4:0;const s=pace(c,race.circuit)-30*walls-.06*turns-avoid+random()*.3;`);
rep("if(c.wrecked||c.stalled)return {action:'pass'};", "if(c.wrecked||c.stalled||c.serviceThisCycle)return {action:'pass'};\n if(race.pitsEnabled&&inCoursePit(c)&&c.lap<race.laps-1&&(c.ammo===0||c.hull<=c.maxHull/2))return {action:'pit'};");
rep('if(c.mods.pulse&&target)options.push',"if(c.mods.chargedWeapon&&c.ammo>0&&target)options.push({action:'chargePulse',target:target.id,score:1.4+(target.hull<=2?2:0)});\n if(c.mods.pulse&&!c.mods.chargedWeapon&&target)options.push");
rep('let race=E.createRace(count,1,track);race.audit=[];',"let race=E.createRace(count,cohort.laps,track);race.audit=[];race.pitsEnabled=track==='road';");
rep('const ids=cohort.card?[cohort.card]:preset?.ids??[];',`let ids=[...(preset?.ids??[])];if(preset?.color==='Purple')ids=ids.filter(id=>id!=='D02').concat('D05');if(preset?.color==='Yellow')ids=ids.filter(id=>!['D04','T01'].includes(id)).concat('D06','T00');if(ids.includes('U02'))ids=ids.filter(id=>id!=='U02').concat('U03');`);
rep('race.cars[i].buildName=',`race.cars[i].balanced=cohort.balanced;
 if(cohort.balanced&&ids.includes('F03')){race.cars[i].maxHull--;race.cars[i].hull--;}
 Object.assign(race.cars[i].mods,{checkpointCool:ids.includes('D05'),lapRefresh:ids.includes('D06'),chargedWeapon:ids.includes('U03')});if(ids.includes('U03')){race.cars[i].mods.pulse=true;race.cars[i].ammo=2;}
 race.cars[i].buildName=`);
rep('race.round<=70','race.round<=120');
rep('for(const c of race.cars){const s=stats[c.id];',`for(const c of race.cars){c.serviceThisCycle=!!c.pitDue;c.pitDue=false;c.pitGoal=!!race.pitsEnabled&&!c.serviceThisCycle&&c.started&&c.checkpoint===0&&c.lap<race.laps-1&&(c.ammo===0||c.hull<=c.maxHull/2);const s=stats[c.id];`);
rep('c.brakeNext?0:movementLength(c)','c.brakeNext||c.serviceThisCycle?0:movementLength(c)');
rep('complete:!race.cars.length,finishes,','laps:race.laps,complete:!race.cars.length,finishes,');
rep("for(const event of race.audit.slice(n))eventCounts[event.type]=(eventCounts[event.type]??0)+1;", "for(const event of race.audit.slice(n)){eventCounts[event.type]=(eventCounts[event.type]??0)+1;if(event.type==='checkpointCool'||event.type==='lapCool')eventCounts[event.type+'HeatRemoved']=(eventCounts[event.type+'HeatRemoved']??0)+event.removed;}");
rep("for(const e of race.audit.slice(n))eventCounts[e.type]=(eventCounts[e.type]??0)+1;", "for(const e of race.audit.slice(n)){eventCounts[e.type]=(eventCounts[e.type]??0)+1;if(e.type==='pitService'){eventCounts.pitHullRepaired=(eventCounts.pitHullRepaired??0)+e.healed;eventCounts.pitChargesReloaded=(eventCounts.pitChargesReloaded??0)+e.ammo;}};");
return source;
}
if(process.argv[1]?.endsWith('balance-track-suite.mjs')){
let source=await buildBalanceRunnerPrefix();
source+=`
const cohorts=[];for(const balanced of [false,true])for(const laps of [1,3]){const cohort={name:(balanced?'adjusted':'original')+'-'+laps+'lap',kind:'mixed',tuning:'burst',laps,balanced};cohorts.push(cohort);for(const track of Object.keys(catalog)){if(laps>1&&catalog[track].format!=='circuit')continue;for(let seed=0;seed<3;seed++)for(let rotation=0;rotation<4;rotation++)await run(cohort,track,4,405000+seed,rotation);console.log(cohort.name+' '+track+' done');}}
for(const balanced of [false,true]){const cohort={name:(balanced?'adjusted':'original')+'-eight',kind:'mixed',tuning:'burst',laps:2,balanced};for(let seed=0;seed<2;seed++)for(let rotation=0;rotation<4;rotation++)await run(cohort,'figure8',8,405000+seed,rotation);}
await fs.writeFile(folder+'/races.json',JSON.stringify(results,null,2));
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,summaries=[];
for(const cohort of [...new Set(results.map(r=>r.cohort))])for(const track of Object.keys(catalog)){const all=results.filter(r=>r.cohort===cohort&&r.track===track);if(!all.length)continue;const done=all.filter(r=>r.complete);const buildsSummary=builds.map(b=>{const entries=[];for(const r of done)for(const f of r.finishes.filter(f=>f.build===b.color)){const tie=x=>x.round===f.round&&x.stage===f.stage&&x.step===f.step&&x.extraIndex===f.extraIndex;const first=r.finishes.findIndex(tie),n=r.finishes.filter(tie).length;entries.push({place:first+1+(n-1)/2,cycles:f.round,gap:f.round-r.winnerCycles,wins:first===0?1/n:0});}return {build:b.color,meanPlace:mean(entries.map(e=>e.place)),meanCycles:mean(entries.map(e=>e.cycles)),meanGap:mean(entries.map(e=>e.gap)),wins:entries.reduce((s,e)=>s+e.wins,0)};});const events={};for(const r of all)for(const [k,v]of Object.entries(r.eventCounts))events[k]=(events[k]??0)+v;summaries.push({cohort,track,races:all.length,completed:done.length,winnerCycles:mean(done.map(r=>r.winnerCycles)),podiumGap:mean(done.map(r=>r.podiumGap)),within2:done.filter(r=>r.podiumGap<=2).length,placeGaps:Array.from({length:all[0].count},(_,i)=>mean(done.map(r=>r.placeGaps[i]))),builds:buildsSummary,events});}
await fs.writeFile(folder+'/results.json',JSON.stringify({total:results.length,completed:results.filter(r=>r.complete).length,invalid,summaries,checksPassed},null,2));
await fs.writeFile(folder+'/unresolved.json',JSON.stringify({invalid,cutoffs:results.filter(r=>!r.complete),known:['Connected collision groups may span multiple hexes; intended physical collisions remain hex-local.','Tie ranking is provisional.','Bots use greedy shifting and route planning, not optimal racing.','City and rally are one-route formats; Lapper intentionally has no refresh there.']},null,2));
let md='# One balance pass and six-track suite\\n\\n'+results.length+' races. Matched seeds and four seat rotations; three seed families per four-car field, two per eight-car field. Both configurations use the same public-board head-on avoidance.\\n\\n| Values | Track | Finished | Winner cycles | Podium gap | Within two |\\n|---|---|---:|---:|---:|---:|\\n';const f=x=>x==null?'n/a':x.toFixed(2);for(const s of summaries)md+='| '+s.cohort+' | '+s.track+' | '+s.completed+'/'+s.races+' | '+f(s.winnerCycles)+' | '+f(s.podiumGap)+' | '+s.within2+' |\\n';
md+='\\nOne tuning configuration: Bulwark hull 8 to 7; Dax heading retention limited to gears 1–3; Gate Reader cooling 1 to 2; Lapper additionally cools 2 at nonfinal completed laps; pit repair 2 to 3. Other costs, charges, base speed and collision rules unchanged. Original and adjusted both use experimental trigger drivers and charged weapons.\\n\\nCity collects three unique checkpoints in any order then returns to finish. Rally uses ordered checkpoints and a single finish. Figure eight has a shared central crossing and four ordered checkpoints. Circuit formats use one/three laps; eight-car figure-eight stress uses two. Pit lane exists only on Foundry Road. No new city/rally service or weapon mechanics.\\n\\nFull finishing fields determine cycle means; partial fields and invalid states are retained in unresolved.json. Counts and results are exploratory, with greedy bots and known collision locality limitations. These are simulation courses and modifiers; the browser engine remains on its earlier rules. Reproduce: node balance-track-suite.mjs.\\n';await fs.writeFile(folder+'/REPORT.md',md);assert.equal(invalid.length,0);console.log(JSON.stringify({total:results.length,completed:results.filter(r=>r.complete).length,invalid:invalid.length,checks:checksPassed.length}));
`;
await import('data:text/javascript;base64,'+Buffer.from(source.replaceAll("from './",`from '${new URL('./',import.meta.url).href}`)).toString('base64'));
}
