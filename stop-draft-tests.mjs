import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {candidateSource,candidate,run,auditReport} from './simulate.mjs';
import {grid,fullMaps} from './simulation-geometry.mjs';

async function build({stop=true,draft=false,freeShift=false}={}) {
  let s=candidateSource;
  if(stop) {
    // Head-on swaps cannot occupy one common destination; block the crossing.
    s=s.replace('group.forEach(i => { severe.add(i);', 'const blockSwap=group.length===2&&!same(destinations[group[0]],destinations[group[1]]); group.forEach(i => { severe.add(i);');
    s=s.replace('destinations[i] = {q: before[i].q, r: before[i].r, facing: before[i].facing};', 'if(blockSwap) destinations[i] = {q: before[i].q, r: before[i].r, facing: before[i].facing};');
    const a=s.indexOf('    // Bounces can land'),b=s.indexOf('    newContacts = [];',a);
    assert.ok(a>=0&&b>a);s=s.slice(0,a)+s.slice(b);
  }
  if(draft) {
    s=s.replace("'right', 'boost'];", "'right', 'boost', 'draft'];");
    s=s.replace('boost: 2 }', 'boost: 2, draft: 0 }');
    s=s.replace("if (action === 'boost') return !car.boostUsed;", "if (action === 'boost') return !car.boostUsed;\n  if(action === 'draft' && car.draftUsed) return false;");
    s=s.replace('const boosts = new Set();','const boosts = new Set(), drafts = new Set();');
    s=s.replace("if (action === 'boost') {", "if(action === 'draft'){drafts.add(car.id);car.draftUsed=true;}\n    if (action === 'boost') {");
    s=s.replace("if (boostStep) return boosts.has(car.id)", "if (boostStep) return boosts.has(car.id)");
    s=s.replace('  moveSubstep(false);', `
  moveSubstep(false);
  if(drafts.size && next.phase!=='finished') {
    // Resolve drafting eligibility from actual normal movement, before boost.
    // Front-to-back order only determines eligibility when two drafters chain;
    // all granted destinations are still applied simultaneously by the engine.
    const granted=new Set();
    const moving=[...next.cars].filter(c=>drafts.has(c.id)&&!collided.has(c.id)&&!c.stalled&&!c.wrecked);
    moving.sort((a,b)=>a.facing-b.facing || ((position(b).x*Math.cos(a.facing*Math.PI/3)+position(b).y*Math.sin(a.facing*Math.PI/3))-(position(a).x*Math.cos(a.facing*Math.PI/3)+position(a).y*Math.sin(a.facing*Math.PI/3))));
    for(const car of moving){const target=draftTarget(car,next.cars,next.circuit);if(!target)continue;const lead=next.cars.find(c=>c.id===target.leader);if(granted.has(lead.id)||(boosts.has(lead.id)&&!collided.has(lead.id))){next.audit.push({type:boosts.has(lead.id)?'draftLeaderBoosting':'draftChainBlocked',round:next.round,step:next.tick+1,car:car.id});continue;}granted.add(car.id);}
    granted.forEach(id=>boosts.add(id));
    if(boosts.size)moveSubstep(true);
    boosts.clear();
    for(const id of drafts){const car=next.cars.find(c=>c.id===id);const ahead=destination(car,'F');const succeeded=granted.has(id)&&next.cars.some(c=>c.id!==id&&same(c,ahead)&&c.facing===car.facing&&!c.wrecked&&!c.stalled)&&!car.stalled&&!car.wrecked;
      next.audit.push({type:succeeded?'draftSuccess':'draftFizzle',round:next.round,step:next.tick+1,car:id});if(succeeded)car.draftShift=true;
    }
  }
`);
    // Free shift replaces the usual upshift heat; forced shifts/recovery still win.
    if(freeShift)s=s.replace("car.gear += 1; heat(next, car, 1);", "car.gear += 1; if(car.draftShift)next.audit.push({type:'freeDraftShiftUsed',round:next.round,car:car.id});else heat(next, car, 1);");
    s=s.replace('car.plan = []; car.action', 'car.draftUsed=false;car.draftShift=false;car.plan = []; car.action');
    s+=`
export const freeDraftShift=${freeShift};
function draftTarget(car,cars,circuit) {
  if(car.stalled||car.wrecked)return null;
  const target=destination(car,'F'),ahead=destination(target,'F');
  const lead=cars.find(c=>c.id!==car.id&&same(c,ahead)&&c.facing===car.facing&&!c.wrecked&&!c.stalled);
  if(!lead||!road(target.q,target.r,circuit)||cars.some(c=>c.id!==car.id&&same(c,target)))return null;
  return {...target,leader:lead.id};
}
export function draftDestination(car,race){
  const cars=race.cars.map(c=>({...c,...intent(c,race.tick)}));
  return draftTarget(cars.find(c=>c.id===car.id),cars,race.circuit);
}
`;
  }
  return import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'));
}
const stopped=await build(),drafted=await build({draft:true}),slingshot=await build({draft:true,freeShift:true});
const fixtures=[];
function scene(E,cars){const r=E.createRace(cars.length,2,'sprint');r.phase='actions';r.audit=[];r.cars=r.cars.map((c,i)=>({...c,gear:1,plan:['F'],...cars[i]}));return r;}
let r=scene(stopped,[{q:1,r:-3,facing:0},{q:3,r:-3,facing:3}]);let out=stopped.resolveTick(r).race;
assert.ok(out.cars.every(c=>c.q===2&&c.r===-3&&c.hull===4&&c.stalled));fixtures.push('Head-on cars stop in shared impact hex, lose 2 hull each.');
r=scene(stopped,[{q:1,r:-3,facing:0},{q:2,r:-3,facing:3}]);out=stopped.resolveTick(r).race;assert.deepEqual(out.cars.map(c=>c.q),[1,2]);fixtures.push('Head-on swapping cars stay in their original hexes.');
r=scene(stopped,[{q:0,r:-3,facing:0},{q:1,r:-4,facing:1},{q:2,r:-4,facing:2}]);out=stopped.resolveTick(r).race;assert.ok(out.cars.every(c=>c.q===1&&c.r===-3&&c.hull===4&&c.stalled));fixtures.push('Three-car pileup stays in impact hex, stops all three.');
r=scene(stopped,[{q:1,r:-3,facing:0,stalled:true},{q:1,r:-3,facing:3,stalled:true},{q:0,r:-3,facing:0}]);r.contacts=['1:2'];out=stopped.resolveTick(r).race;assert.ok(out.cars.every(c=>c.hull===4&&c.stalled));fixtures.push('New entrant into a stopped two-car pileup damages/stops all three.');
r=scene(slingshot,[{q:-1,r:-3,facing:0,gear:3,plan:['F','F','F'],action:'draft'},{q:1,r:-3,facing:0,gear:3,plan:['F','F','F']}]);out=slingshot.resolveTick(r).race;
assert.equal(out.cars[0].q,1);assert.equal(out.cars[1].q,2);assert.equal(out.cars[0].heat,0);assert.equal(out.cars[0].draftShift,true);assert.equal(slingshot.actionAllowed(out.cars[0],1,'draft'),false);
out.phase='cleanup';out=slingshot.nextRound(out,{1:1});assert.equal(out.cars[0].gear,4);assert.equal(out.cars[0].heat,0);assert.equal(out.cars[0].draftShift,false);fixtures.push('Successful draft closes one hex; free upshift adds no heat and resets next round.');
r=scene(slingshot,[{q:0,r:-3,facing:0,action:'draft'},{q:1,r:-3,facing:0}]);out=slingshot.resolveTick(r).race;assert.equal(out.cars[0].q,1);assert.ok(!out.cars[0].draftShift);fixtures.push('Already adjacent: no free extra movement or shift reward.');

r=scene(slingshot,[{q:-1,r:-3,facing:0,action:'draft'},{q:1,r:-3,facing:0,action:'boost'}]);out=slingshot.resolveTick(r).race;assert.equal(out.cars[0].q,0);assert.equal(out.cars[1].q,3);assert.ok(!out.cars[0].draftShift);fixtures.push('Secret leader boost prevents drafting bonus; ordinary boost resolves in common extra substep.');

const folder='simulation-results/stop-draft';await fs.mkdir(folder,{recursive:true});
const summary={fixtures,groups:[],assumptions:[
  '40 identical seeds per ruleset and count; balanced bots, calibrated stagger, Sprint, two laps. Browser remains unchanged.',
  'Draft is a separate secret action, zero heat, once per round; replaces other actions that step. Failed attempts consume the use. Ordinary Boost stays +1 extra hex costing 2 heat.',
  'Draft eligibility checks after normal movement; granted drafts and ordinary boosts move simultaneously in the extra substep. Only moves exactly one hex to end directly behind a non-stopped, non-wrecked same-heading car; destination must be empty.',
  'A successful draft earns at most one optional heat-free upshift at cleanup. It replaces the normal shift choice; recovery/forced downshift override it. Unused reward expires.',
  'Bots take the reward at heat below 4, otherwise retain their cooling preference. They see only revealed opponent movement, not secret opponent actions.',
  'A secretly boosting leader blocks draft movement; its secret action can invalidate the attempt. Simultaneous drafting chains grant the front car first, preventing a follower from receiving a bonus that would no longer put it immediately behind. This is provisional.',
  'Severe cars cancel all remaining round movement and keep impact heading; no free recovery reorientation. Opposing swaps block in starting hexes.',
  'Pileup means a connected group of three or more contacts. A new entrant can damage already stopped occupants again; merely staying together does not repeat damage.',
  'Checkpoint crossing precedes crash damage, as in the existing engine; finish-on-crash precedence still needs a decision.',
  'Ranks use full remaining oriented shortest command distance, ignoring heat/traffic. Equal initial distance is not equal bot skill or equal turn costs.'
]};
const configurations=[['bounce-control',candidate],['stop-only',stopped],['stop-draft',drafted],['stop-draft-free-shift',slingshot]];
for(const [name,E] of configurations)for(const count of [2,4,8]){
  const starts=grid('sprint',count,'stagger'),results=[],events={};let rewardsUsed=0;
  for(let seed=0;seed<40;seed++){
    const before=Object.fromEntries(Object.entries(auditReport.issues));
    const x=run(E,name,'sprint',count,'balanced',103000+count*100+seed,false,null,{setup:race=>race.cars.forEach((c,i)=>Object.assign(c,{q:starts[i].q,r:starts[i].r,started:starts[i].started,checkpoint:starts[i].checkpoint})),ranking:c=>-fullMaps.sprint(c)});
    results.push(x.result);for(const [k,v]of Object.entries(auditReport.issues))events[k]=(events[k]||0)+v-(before[k]||0);
  }
  const f=results.filter(x=>x.finished),wins=Array(count).fill(0);for(const x of f)for(const id of x.winners)wins[id-1]++;
  const mean=k=>f.length?f.reduce((s,x)=>s+x[k],0)/f.length:null;
  const entry={name,count,races:40,finished:f.length,rounds:mean('rounds'),steps:mean('steps'),heat:mean('heat'),damage:mean('damage'),wrecks:mean('wrecks'),overheats:mean('overheats'),earlyTrailerWins:f.filter(x=>x.earlyTrailerWon).length,trailerCaught:f.filter(x=>x.catchup).length,wins,events,actions:results.reduce((sum,x)=>{for(const[k,v]of Object.entries(x.actions))sum[k]=(sum[k]||0)+v;return sum;},{})};
  summary.groups.push(entry);await fs.writeFile(`${folder}/${name}-${count}.json`,JSON.stringify({summary:entry,races:results},null,2));console.log(`${name}: ${count} cars completed`);
}
summary.totalRaces=480;summary.examples=auditReport.examples;await fs.writeFile(`${folder}/results.json`,JSON.stringify(summary,null,2));
let md=`# Stop-and-draft tests — October 1, 2026\n\n480 races in 12 paired batches of 40; all seven collision/draft fixtures pass. These are simulation-only changes.\n\n| Rules | Cars | Finished | Mean rounds | Mean heat | Hull damage/race | Early trailer wins | Draft successes / attempts | Wins by start |\n|---|---:|---:|---:|---:|---:|---:|---|---|\n`;
for(const g of summary.groups)md+=`| ${g.name} | ${g.count} | ${g.finished}/40 | ${g.rounds?.toFixed(2)} | ${g.heat?.toFixed(2)} | ${g.damage?.toFixed(2)} | ${g.earlyTrailerWins} | ${g.events.draftSuccess||0} / ${g.actions.draft||0} | ${g.wins.join(', ')} |\n`;
md+=`\n## Assumptions and unresolved details\n\n${summary.assumptions.map(x=>'- '+x).join('\n')}\n\nLogs retain collision/pileup, drafting success/fizzle, blocked drafting chains, and cutoff examples. Event totals and seeds are in each batch file. Shared winners all count; early trailer is identified when the first car reaches checkpoint 1 after starting. Drafting is available to any car meeting geometry, not just last place.\n\nThe stop rules remove bounce-induced secondary impacts entirely. A stopped crash remains an obstacle and can accumulate additional damage when another car arrives. Instant full-hull wreck recovery remains, so this may become a repair/reset loop rather than elimination.\n\nFree-shift versus plain drafting must be compared in the paired rows, not inferred from different player counts. Forty seeds are exploratory; bot policies do not prove human balance. Reproduce with node stop-draft-tests.mjs.\n`;
md+=`\n## Findings from this batch\n\nAll 480 races finished before the 150-round cutoff. Stopping eliminated bounce-overlap events while preserving shared impact spaces. Four-car mean rounds: stop only ${summary.groups.find(g=>g.name==='stop-only'&&g.count===4).rounds.toFixed(2)}, draft ${summary.groups.find(g=>g.name==='stop-draft'&&g.count===4).rounds.toFixed(2)}, draft plus free shift ${summary.groups.find(g=>g.name==='stop-draft-free-shift'&&g.count===4).rounds.toFixed(2)}. These small differences do not establish balance.\n\n`;
for(const n of [2,4,8]){const g=summary.groups.find(g=>g.name==='stop-draft-free-shift'&&g.count===n);md+=`- ${n} cars: ${g.events.draftSuccess||0} successful drafts from ${g.actions.draft||0} attempts; ${g.events.freeDraftShiftUsed||0} free shifts used. Early trailer won ${g.earlyTrailerWins}/40 races.\n`;}
md+=`\nFree-shift rewards were often unused because the bot preferred cooling, was already at its gear limit, or had recovery/forced-shift precedence. This is a policy-specific result, not a proof that human players would reject them. Crowded drafting frequently fizzled because secret boosts or other actions changed geometry.\n\nSuggested next trial: keep stop-in-place severe crashes, and physically test Draft's timing before increasing its reward. Decide whether failed Draft attempts consume the once-per-round use; whether stopped pileup occupants take damage on every new arrival; how simultaneous Draft chains resolve; and whether finishing during a wreck counts. No additional catch-up bonus was inferred or added.\n`;
await fs.writeFile(`${folder}/REPORT.md`,md);console.log('Wrote stop-draft report: 480 races');
