import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import * as live from './engine.js';

// Simulation-only candidate. The browser's engine is intentionally unchanged.
let source = await fs.readFile(new URL('./engine.js', import.meta.url), 'utf8');
source = source.replaceAll('\r\n', '\n');
source = source.replace('const newContacts = [], encounters = [];', 'let newContacts = []; const encounters = [];');
source = source.replace('    next.cars.forEach((car, i) => {\n      Object.assign(car, destinations[i]);', `
    const severe = new Set(), involved = new Set();
    const graph = before.map(() => new Set());
    for (let i = 0; i < before.length; i++) for (let j = i + 1; j < before.length; j++) {
      if (same(destinations[i], destinations[j]) || encounters.some(p => p[0] === i && p[1] === j)) { graph[i].add(j); graph[j].add(i); }
    }
    const visited = new Set();
    for (let root = 0; root < before.length; root++) {
      if (visited.has(root)) continue;
      const group = [], queue = [root]; visited.add(root);
      while (queue.length) { const i = queue.pop(); group.push(i); for (const j of graph[i]) if (!visited.has(j)) { visited.add(j); queue.push(j); } }
      if (!encounters.some(([i,j]) => group.includes(i) && group.includes(j))) continue;
      group.forEach(i => involved.add(i));
      const headOn = group.length === 2 && wrap(destinations[group[0]].facing - destinations[group[1]].facing) === 3;
      if (group.length >= 3 || headOn) {
        next.audit.push({type: group.length >= 3 ? 'pileup' : 'headOn', round: next.round, step: next.tick + 1, boostStep, before: group.map(i => before[i]), targets: group.map(i => destinations[i])});
        group.forEach(i => { severe.add(i); destinations[i] = {q: before[i].q, r: before[i].r, facing: before[i].facing}; next.cars[i].stalled = true; next.cars[i].severeCrash = true; collided.add(before[i].id); });
      } else {
        const [i,j] = group, f = destinations[i].facing; destinations[i].facing = destinations[j].facing; destinations[j].facing = f;
        next.audit.push({type: 'rub', round: next.round, step: next.tick + 1, boostStep});
      }
    }
    // Bounces can land on a hex another car has just entered. Record; do not recurse.
    for (const i of severe) for (let j = 0; j < before.length; j++) if (j !== i && !severe.has(j) && !same(before[i], before[j]) && same(destinations[i], destinations[j])) {
      next.audit.push({type: 'bounceOverlap', round: next.round, step: next.tick + 1, before: [before[i],before[j]], targets: [destinations[i],destinations[j]]});
    }
    newContacts = [];
    for (let i=0;i<before.length;i++) for(let j=i+1;j<before.length;j++) if(same(destinations[i],destinations[j])) newContacts.push(pairId(before[i],before[j]));
    next.cars.forEach((car, i) => {
      Object.assign(car, destinations[i]);`);
source = source.replace('hit.forEach(i => { damage(next, next.cars[i], 1); heat(next, next.cars[i], 1); });', 'involved.forEach(i => { damage(next, next.cars[i], severe.has(i) ? 2 : 1); });');
source = source.replace('const options = legalFacings(car, next.circuit);', 'const options = car.severeCrash ? [car.facing] : legalFacings(car, next.circuit);');
source = source.replace('car.stalled = false; car.wrecked = false;', 'car.severeCrash = false; car.stalled = false; car.wrecked = false;');
const candidate = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));

// Pin candidate collision behavior before interpreting any batch statistics.
function collisionCase(cars) { const race=candidate.createRace(cars.length); race.phase='actions'; race.audit=[]; race.cars=race.cars.map((c,i)=>({...c,gear:1,plan:['F'],...cars[i]})); return candidate.resolveTick(race).race; }
const rub=collisionCase([{q:0,r:-6,facing:0},{q:1,r:-7,facing:1}]);
assert.deepEqual(rub.cars.map(c=>[c.facing,c.hull,c.heat]),[[1,5,0],[0,5,0]]);
const head=collisionCase([{q:0,r:-6,facing:0},{q:1,r:-6,facing:3}]);
assert.deepEqual(head.cars.map(c=>[c.q,c.r,c.hull,c.stalled]),[[0,-6,4,true],[1,-6,4,true]]);
const pile=collisionCase([{q:0,r:-6,facing:0},{q:1,r:-7,facing:1},{q:2,r:-7,facing:2}]);
assert.ok(pile.cars.every(c=>c.hull===4&&c.stalled));

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function gateCross(a,b,g) {
  const p=live.position(a), q=live.position(b);
  if(g===0 || g===2) { if(g===0 ? !(p.x<0 && q.x>=0) : !(p.x>0 && q.x<=0)) return false; const y=p.y+(q.y-p.y)*(-p.x/(q.x-p.x)); return g===0 ? y<0 : y>0; }
  if(g===1 ? !(p.y<0 && q.y>=0) : !(p.y>0 && q.y<=0)) return false;
  const x=p.x+(q.x-p.x)*(-p.y/(q.y-p.y)); return g===1 ? x>0 : x<0;
}
const nodeKey=c=>`${c.q},${c.r},${c.facing}`;
const maps={};
// Exact shortest oriented distance to each next gate, including 60-degree turning.
for(const circuit of Object.keys(live.CIRCUITS)) {
  const nodes=[]; for(let q=-9;q<=9;q++) for(let r=-9;r<=9;r++) if(live.road(q,r,circuit)) for(let facing=0;facing<6;facing++) nodes.push({q,r,facing});
  const reverse=new Map(nodes.map(n=>[nodeKey(n),[]]));
  for(const n of nodes) for(const cmd of live.COMMANDS) { const t=live.destination(n,cmd); if(live.road(t.q,t.r,circuit)) reverse.get(nodeKey(t)).push(n); }
  maps[circuit]=[];
  for(let g=0;g<4;g++) {
    const dist=new Map(), queue=[];
    for(const n of nodes) if(live.COMMANDS.some(cmd=>{const t=live.destination(n,cmd);return live.road(t.q,t.r,circuit)&&gateCross(n,t,g);})) {dist.set(nodeKey(n),1);queue.push(n);}
    for(let i=0;i<queue.length;i++) for(const n of reverse.get(nodeKey(queue[i]))) if(!dist.has(nodeKey(n))) { dist.set(nodeKey(n),dist.get(nodeKey(queue[i]))+1);queue.push(n); }
    maps[circuit].push(dist);
  }
}
function advance(c,t) { const n={...c,...t}; if(gateCross(c,n,c.checkpoint)) { if(!c.started&&c.checkpoint===0)n.started=true; else if(c.checkpoint===0)n.lap++; n.checkpoint=(c.checkpoint+1)%4; } return n; }
const gatesDone=c=>!c.started ? 0 : 1+c.lap*4+(c.checkpoint===0?3:c.checkpoint-1);
const distance=(c,circuit)=>maps[circuit][c.checkpoint].get(nodeKey(c))??100;
// Continuous ranking normalized by circuit size; never Euclidean distance to finish.
const pace=(c,circuit)=>gatesDone(c)*(circuit==='sprint'?5.25:10.5)-distance(c,circuit);
const profiles={ balanced:{heat:0.8,boost:4}, cautious:{heat:1.3,boost:3}, aggressive:{heat:0.15,boost:6}, noBoost:{heat:0.8,boost:-1}, noSwerve:{heat:0.8,boost:4} };
function plan(car,race,random,profile) {
  let best=-Infinity, chosen=[];
  function visit(c,commands,turns) {
    if(commands.length===car.gear) { const score=pace(c,race.circuit)-turns*(car.gear>=4?profile.heat:0.06)+random()*0.65; if(score>best){best=score;chosen=commands;} return; }
    let options=live.COMMANDS.map(cmd=>[cmd,live.destination(c,cmd)]).filter(([,t])=>live.road(t.q,t.r,race.circuit));
    if(!options.length) options=[['F',c]];
    for(const [cmd,t] of options) visit(advance(c,t),[...commands,cmd],turns+(cmd!=='F'));
  }
  visit(car,[],0); return chosen;
}
function optionsFreeShift(E,car){return E.freeDraftShift&&car.gear<5&&car.heat<4;}
function action(car,race,E,random,profile) {
  const raw=race.cars.map(c=>E.intent(c,race.tick)); // Only current revealed commands, never opponents' action choices.
  let best=-Infinity, chosen='pass';
  for(const a of (E.ACTIONS||live.ACTIONS)) {
    if(!E.actionAllowed(car,race.tick,a) || (profile===profiles.noSwerve&&['left','right','straight'].includes(a)) || (a==='boost'&&(profile.boost<0||car.heat>profile.boost)))continue;
    const t=E.intent({...car,action:a},race.tick,true); let c=advance(car,t), score=pace(c,race.circuit)-(E.RULES||live.RULES).costs[a]*profile.heat;
    if(!live.road(t.q,t.r,race.circuit))score-=20;
    for(let i=0;i<race.cars.length;i++)if(race.cars[i].id!==car.id) { const other=race.cars[i]; if(live.same(t,raw[i])||(!live.same(car,other)&&live.same(t,other)&&live.same(raw[i],car)))score-=3; }
    if(a==='draft') {const bonus=E.draftDestination(car,race);if(!bonus)continue; const old=c;c=advance(c,bonus);score+=pace(c,race.circuit)-pace(old,race.circuit)+(optionsFreeShift(E,car)?0.5:0);}
    if(a==='boost') {for(let b=0;b<(E.boostDistance?E.boostDistance(car,race):1);b++){const extra=live.destination(c,'F'); if(!live.road(extra.q,extra.r,race.circuit)){score-=20;break;} else {const old=c;c=advance(c,extra);score+=pace(c,race.circuit)-pace(old,race.circuit); if(raw.some((p,i)=>race.cars[i].id!==car.id&&live.same(extra,p)))score-=3;}} }
    if(car.heat+(E.RULES||live.RULES).costs[a]>6)score-=4*profile.heat+1;
    score+=random()*0.2;
    if(score>best){best=score;chosen=a;}
  }
  return chosen;
}
const report={method:{seed:73001,roundLimit:150,ranking:'ordered gates plus oriented shortest distance to next gate; approximate hex-equivalent gaps',candidate:'ordinary: 1 hull, exchange headings; head-on/pileup: 2 hull, bounce to prior hex, stop round, no free recovery turn; no collision heat',assumptions:['Pileups use connected contact groups, not only three cars at one destination.','Bounce-induced overlap is recorded and allowed without recursively resolving another collision.','Head-on means incoming headings differ by exactly 180 degrees.','Persistent contact does not repeatedly damage; heading exchanges can still cause high-gear turning heat in this candidate.','Current instant wreck repair is retained.','Bots plan independently, see only current revealed opponent commands for reactions, and choose actions simultaneously.']},groups:[],issues:{},examples:{}};
function issue(type,example){report.issues[type]=(report.issues[type]||0)+1;if(!report.examples[type])report.examples[type]=example;}
function run(E,rules,circuit,count,policy,seed,setback=false,policyTarget=null,options={}) {
  let race=E.createRace(count,circuit==='sprint'?2:1,circuit);race.audit=[];
  if(options.setup) options.setup(race);
  const random=rng(seed), p=profiles[policy]; let steps=0, previousEvents=0, heatSum=0,samples=0,damage=0,wrecks=0,overheats=0,wallHits=0,contact=0,shifts=0;
  const actions=Object.fromEntries((E.ACTIONS||live.ACTIONS).map(a=>[a,0])), gearCounts={}; let early=null,earlyLead=null, deficit=0, maxGap=0, leadChanges=0,leader=null,catchup=false, injection=null;
  const trace=[];
  while(race.phase!=='finished'&&race.round<=150) {
    if(race.phase==='planning') {for(const c of race.cars)c.plan=plan(c,race,random,policyTarget!==null&&c.id!==policyTarget?profiles.balanced:p);race=E.submitPlans(race);}
    else if(race.phase==='actions') {
      const choices=race.cars.map(c=>action(c,race,E,random,policyTarget!==null&&c.id!==policyTarget?profiles.balanced:p));race.cars.forEach((c,i)=>{c.action=choices[i];actions[c.action]++;});
      const before=race.cars.map(c=>({...c})); const oldLogs=race.log; race=E.resolveTick(race).race; steps++;
      // Clear log after each step to retain every event despite the engine's rolling buffer.
      const fresh=race.log.slice(oldLogs.length); for(const e of fresh){if(e.message.includes('overheats'))overheats++;if(e.message.includes('track edge'))wallHits++;if(e.message.includes('make contact'))contact++;}race.log=[];
      race.cars.forEach((c,i)=>{damage+=Math.max(0,before[i].hull-c.hull);if(!before[i].wrecked&&c.wrecked)wrecks++;heatSum+=c.heat;samples++;gearCounts[c.gear]=(gearCounts[c.gear]||0)+1;});
      for(const e of race.audit.slice(previousEvents))if(e.type!=='rub')issue(e.type,{rules,circuit,count,policy,seed,...e});previousEvents=race.audit.length;
      const ranking=options.ranking||((c)=>pace(c,circuit)); const ranked=[...race.cars].sort((a,b)=>ranking(b)-ranking(a));const gap=ranking(ranked[0])-ranking(ranked.at(-1));maxGap=Math.max(maxGap,gap);
      if(leader!==null&&leader!==ranked[0].id)leadChanges++;leader=ranked[0].id;
      if(!early&&ranked[0].started&&(ranked[0].lap>0||ranked[0].checkpoint>=2)) {early=ranked.at(-1).id;earlyLead=ranked[0].id;deficit=gap;}
      if(early&&ranking(race.cars.find(c=>c.id===early))>=ranking(ranked[0])-.001)catchup=true;
      trace.push({round:race.round,step:race.tick,leader,gap:+gap.toFixed(2),positions:race.cars.map(c=>({id:c.id,q:c.q,r:c.r,facing:c.facing,gear:c.gear,heat:c.heat,hull:c.hull,lap:c.lap,checkpoint:c.checkpoint}))});if(trace.length>120)trace.shift();
    } else {
      const shiftChoices={}, recovery={};for(const c of race.cars){shiftChoices[c.id]=E.freeDraftShift&&c.draftShift&&c.gear<5&&!c.forcedDownshift&&c.heat<4?1:c.heat>=4&&c.gear>1?-1:c.heat<=2&&c.gear<4?1:0;if(shiftChoices[c.id])shifts++;const legal=E.legalFacings(c,circuit);recovery[c.id]=legal.sort((a,b)=>distance({...c,facing:a},circuit)-distance({...c,facing:b},circuit))[0];}
      race=E.nextRound(race,shiftChoices,recovery);race.log=[];
      if(setback&&!injection&&race.round===4){const c=race.cars[0];c.gear=1;c.heat=6;c.hull=1;injection={round:4,car:1,kind:'stress test: gear 1, heat 6, hull 1; position unchanged'};}
    }
  }
  const unfinished=race.phase!=='finished';if(unfinished)issue('roundLimit',{rules,circuit,count,policy,seed,trace:trace.slice(-5)});
  const result={rules,circuit,count,policy,seed,setback,finished:!unfinished,rounds:race.round,steps,actions,damage,wrecks,overheats,wallHits,contact,shifts,heat:heatSum/samples,gearCounts,earlyTrailerWon:early!==null&&race.winners.includes(early),earlyLeaderWon:earlyLead!==null&&race.winners.includes(earlyLead),catchup,deficit,maxGap,leadChanges,earlyObserved:early!==null,setbackWon:setback&&race.winners.includes(1),winners:race.winners};
  return {result,trace,injection,finalCars:race.cars};
}
export { plan, action, profiles, rng, distance, source as candidateSource, candidate, run, gateCross, nodeKey, advance, gatesDone, report as auditReport };
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
const runs=[];const perGroup=Number(process.env.SIM_RACES||100);let index=0;
for(const [rules,E] of [['current',live],['candidate',candidate]])for(const circuit of ['sprint','ring'])for(const count of [2,3,4,6,8])for(const policy of Object.keys(profiles)) {
  const group=[];for(let n=0;n<perGroup;n++){const seed=73001+count*1000+n;const x=run(E,rules,circuit,count,policy,seed);group.push(x.result);runs.push(x.result);if(n===0&&count===4&&policy==='balanced')report.examples[`${rules}-${circuit}-race`]=x;}
  const finished=group.filter(r=>r.finished),early=finished.filter(r=>r.earlyObserved);const mean=(items,key)=>items.length?items.reduce((s,r)=>s+r[key],0)/items.length:null;
  report.groups.push({rules,circuit,count,policy,races:group.length,finished:finished.length,rounds:mean(finished,'rounds'),steps:mean(finished,'steps'),meanHeat:mean(group,'heat'),damage:mean(group,'damage'),wrecks:mean(group,'wrecks'),overheats:mean(group,'overheats'),wallHits:mean(group,'wallHits'),contacts:mean(group,'contact'),earlySamples:early.length,trailerWins:early.filter(r=>r.earlyTrailerWon).length,leaderWins:early.filter(r=>r.earlyLeaderWon).length,trailerCaughtLeader:early.filter(r=>r.catchup).length,earlyDeficit:mean(early,'deficit'),farBehindSamples:early.filter(r=>r.deficit>=6).length,farBehindWins:early.filter(r=>r.deficit>=6&&r.earlyTrailerWon).length,farBehindCaughtLeader:early.filter(r=>r.deficit>=6&&r.catchup).length,maxGap:mean(group,'maxGap'),leadChanges:mean(group,'leadChanges'),actions:group.reduce((a,r)=>{for(const k in a)a[k]+=r.actions[k];return a;},Object.fromEntries(live.ACTIONS.map(a=>[a,0])))});
  if(++index%10===0)console.log(`Completed ${index}/${100} groups (${runs.length} races)`);
}
report.setbacks=[];for(const [rules,E] of [['current',live],['candidate',candidate]])for(const count of [2,4,8]) {const results=[];for(let n=0;n<perGroup;n++){const seed=73001+count*1000+n;const normal=run(E,rules,'sprint',count,'balanced',seed),stress=run(E,rules,'sprint',count,'balanced',seed,true);results.push({seed,normalWon:normal.result.winners.includes(1),stressWon:stress.result.setbackWon,finished:stress.result.finished,rounds:stress.result.rounds});}report.setbacks.push({rules,count,results});}
report.mixed=[];
for(const policy of Object.keys(profiles)) {const results=[];for(let n=0;n<perGroup;n++){const target=n%4+1, seed=77001+n;const match=run(candidate,'candidate','sprint',4,policy,seed,false,target);const control=runs.find(r=>r.rules==='candidate'&&r.circuit==='sprint'&&r.count===4&&r.policy==='balanced'&&r.seed===seed);results.push({seed,target,won:match.result.winners.includes(target),baselineWon:control.winners.includes(target),finished:match.result.finished,rounds:match.result.rounds});}report.mixed.push({policy,results});}
report.totalRaces=runs.length+report.setbacks.length*perGroup*2+report.mixed.length*perGroup;
await fs.mkdir('simulation-results',{recursive:true});await fs.writeFile('simulation-results/results.json',JSON.stringify(report,null,2));await fs.writeFile('simulation-results/races.json',JSON.stringify(runs));
const columns=Object.keys(report.groups[0]).filter(k=>k!=='actions');await fs.writeFile('simulation-results/summary.csv',[columns.join(','),...report.groups.map(g=>columns.map(k=>g[k]).join(','))].join('\n'));
console.log(JSON.stringify({totalRaces:report.totalRaces,issues:report.issues,output:'simulation-results/results.json'},null,2));

}
