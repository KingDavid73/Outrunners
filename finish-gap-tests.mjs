import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {build} from './locked-draft-engine.mjs';
import {plan,action,profiles,rng,distance} from './simulate.mjs';
import {grid} from './simulation-geometry.mjs';

const lowGearSafe=process.argv.includes('--gear-one');
const base=await build({fullRace:true,lowGearSafe}),draft=await build({draft:true,freeShift:true,fullRace:true,lowGearSafe});
function scene(cars){const r=draft.createRace(cars.length,2,'sprint');r.phase='actions';r.audit=[];r.cars=r.cars.map((c,i)=>({...c,gear:1,plan:['F'],...cars[i]}));return r;}
let r=scene([{q:-1,r:-3,facing:0,action:'draft'},{q:1,r:-3,facing:0,action:'boost'}]);assert.ok(draft.draftDestination(r.cars[0],r));let out=draft.resolveTick(r).race;
assert.equal(out.cars[0].q,1);assert.equal(out.cars[1].q,3);assert.ok(!out.cars[0].draftShift);
r=scene([{q:-1,r:-3,facing:0,action:'draft'},{q:1,r:-3,facing:0}]);out=draft.resolveTick(r).race;assert.equal(out.cars[0].q,1);assert.ok(out.cars[0].draftShift);
r=scene([{q:0,r:-3,facing:0,action:'draft'},{q:1,r:-3,facing:0,action:'boost'}]);out=draft.resolveTick(r).race;assert.equal(out.cars[0].q,2);assert.ok(out.cars[0].draftShift);
const fixtures=['Leader boosts away: Draft still moves one extra hex, no shift reward unless adjacency remains.','Leader stays in reach: extra movement and cleanup shift reward.','One-hex following gap: simultaneous boost/Draft can preserve adjacency and earn reward.'];
const folder=lowGearSafe?'simulation-results/gear-one':'simulation-results/finish-gaps';await fs.mkdir(folder,{recursive:true});
const results=[],groups=[];
for(const [name,E] of [['stop-base',base],['locked-draft',draft]])for(const count of [2,4,8]){
  const batch=[];
  for(let n=0;n<40;n++){
    const seed=104000+count*100+n,random=rng(seed),starts=grid('sprint',count,'stagger');let race=E.createRace(count,2,'sprint');race.audit=[];
    race.cars.forEach((c,i)=>Object.assign(c,{q:starts[i].q,r:starts[i].r,checkpoint:starts[i].checkpoint,started:starts[i].started}));
    const finishes=[],wrecks=Object.fromEntries(race.cars.map(c=>[c.id,0]));let steps=0,extraMoves=0,shiftRewards=0,freeShifts=0;
    while(race.cars.length&&race.round<=150){
      if(race.phase==='planning'){for(const c of race.cars)c.plan=plan(c,race,random,profiles.balanced);race=E.submitPlans(race);}
      else if(race.phase==='actions'){
        const choices=race.cars.map(c=>action(c,race,E,random,profiles.balanced));race.cars.forEach((c,i)=>c.action=choices[i]);
        const before=new Map(race.cars.map(c=>[c.id,{wrecked:c.wrecked,q:c.q,r:c.r,action:c.action}]));
        const oldAudit=race.audit.length;race=E.resolveTick(race).race;steps++;
        for(const c of race.cars){if(!before.get(c.id).wrecked&&c.wrecked)wrecks[c.id]++;if(c.finishStamp)finishes.push({id:c.id,...c.finishStamp,movementStep:steps,wrecks:wrecks[c.id],wreckedAtFinish:c.wrecked});}
        for(const e of race.audit.slice(oldAudit))if(e.type==='draftShiftEarned')shiftRewards++;
        extraMoves+=choices.filter(x=>x==='draft').length;
        race.cars=race.cars.filter(c=>!c.finishStamp);race.log=[];
        if(race.cars.length)race.phase=E.hasMoves(race)?'actions':'cleanup';
      }else{
        const shifts={},facings={};for(const c of race.cars){shifts[c.id]=E.freeDraftShift&&c.draftShift&&c.gear<5&&!c.forcedDownshift&&c.heat<4?1:c.heat>=4&&c.gear>1?-1:c.heat<=2&&c.gear<4?1:0;const options=E.legalFacings(c,race.circuit);facings[c.id]=options.sort((a,b)=>distance({...c,facing:a},race.circuit)-distance({...c,facing:b},race.circuit))[0];}
        const oldAudit=race.audit.length;race=E.nextRound(race,shifts,facings);freeShifts+=race.audit.slice(oldAudit).filter(e=>e.type==='freeDraftShiftUsed').length;race.log=[];
      }
    }
    finishes.sort((a,b)=>a.round-b.round||a.step-b.step||Number(a.boostStep)-Number(b.boostStep)||a.id-b.id);
    const gaps=finishes.slice(1).map((c,i)=>c.round-finishes[i].round),spread=finishes.length===count?finishes.at(-1).round-finishes[0].round:null;
    const row={name,count,seed,complete:finishes.length===count,finishes,gaps,spread,wrecks,dnf:race.cars.map(c=>({id:c.id,wrecks:wrecks[c.id],q:c.q,r:c.r,gear:c.gear,heat:c.heat,hull:c.hull})),draftActivations:extraMoves,shiftRewards,freeShifts};batch.push(row);results.push(row);
  }
  const completed=batch.filter(x=>x.complete),mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null,sorted=a=>[...a].sort((x,y)=>x-y),p90=a=>a.length?sorted(a)[Math.ceil(a.length*.9)-1]:null;
  const spreads=completed.map(x=>x.spread),gaps=Array.from({length:count-1},(_,i)=>{const a=completed.map(x=>x.gaps[i]);return {from:i+1,to:i+2,mean:mean(a),p90:p90(a),max:a.length?Math.max(...a):null};});
  const wrecked=completed.flatMap(x=>x.finishes.filter(c=>c.wrecks>0).map(c=>({id:c.id,last:x.finishes.filter(f=>f.round===x.finishes.at(-1).round&&f.step===x.finishes.at(-1).step&&f.boostStep===x.finishes.at(-1).boostStep).some(f=>f.id===c.id),gap:c.round-x.finishes[0].round}))),clean=completed.flatMap(x=>x.finishes.filter(c=>!c.wrecks).map(c=>c.round-x.finishes[0].round));
  const g={name,count,races:40,completed:completed.length,winnerRound:mean(completed.map(x=>x.finishes[0].round)),meanSpread:mean(spreads),p90Spread:p90(spreads),maxSpread:spreads.length?Math.max(...spreads):null,within2:spreads.filter(x=>x<=2).length,gaps,nonWreckedMeanGap:mean(clean),wreckedCars:wrecked.length,wreckedCarsLast:wrecked.filter(c=>c.last).length,wreckedMeanGap:mean(wrecked.map(c=>c.gap)),draftActivations:batch.reduce((s,x)=>s+x.draftActivations,0),shiftRewards:batch.reduce((s,x)=>s+x.shiftRewards,0),freeShifts:batch.reduce((s,x)=>s+x.freeShifts,0)};groups.push(g);
  await fs.writeFile(`${folder}/${name}-${count}.json`,JSON.stringify({summary:g,races:batch},null,2));console.log(`${name}: ${count} cars, ${completed.length}/40 full fields finished`);
}
const report={totalRaces:240,fixtures,groups,assumptions:[
  `40 paired seeds each: 2/4/8 cars, Sprint two laps, same calibrated stagger and balanced bot policy. Gear-1 harmless contact: ${lowGearSafe}. No permanent browser changes.`,
  'Turn means one full movement-stack round. Finish timestamp includes round, reveal step and boost substep. Same-round gaps are zero rounds even if finishing in different reveals.',
  'Draft activation: one or two hexes directly behind a non-stopped, non-wrecked same-heading car at selection. The target car is locked. That is an explicit range assumption.',
  'Valid Draft grants one extra forward hex after normal movement, simultaneous with Boost, without rechecking the target. Walls/crashes still cancel movement normally. Free shift requires adjacency behind the original target after movement.',
  'Draft costs zero heat, once per round, replaces other actions that step. Free upshift replaces normal cleanup choice and cannot override forced downshift or recovery. Bots prefer cooling at heat 4+.',
  'Severe contact stops cars in impact hexes; head-on swaps block in original hexes. New entrants can damage pileup occupants again. Bouncing remains excluded from the base model.',
  'Existing next-round full-hull/zero-heat/gear-1 wreck repair remains. Wrecked cars are not artificially assigned last place; their actual finishes are measured.',
  'Cars leave the track immediately upon finishing; unfinished cars continue racing with reduced traffic. This measures actual continuation, not an ETA extrapolation with the original full field.',
  '150-round cutoff; incomplete fields excluded from complete-field gap means and counts but DNFs/seeds logged. This can hide the worst gaps if many fields are incomplete.',
  'Wreck-last comparisons use exact finish timestamps for ties. Table place slots break ties by ID only for presentation. None of these results assumes future upgrades.'
]};
await fs.writeFile(`${folder}/results.json`,JSON.stringify(report,null,2));
const unresolved=results.filter(x=>!x.complete).map(x=>({seed:x.seed,rules:x.name,players:x.count,issue:'Shared-hex pileup persists through repeated wreck repairs; field unfinished at 150 rounds.',cars:x.dnf}));
await fs.writeFile(`${folder}/unresolved.json`,JSON.stringify(unresolved,null,2));
let md=`# Finish-gap tests — October 1, 2026\n\n240 paired races; three locked-drafting fixtures pass. All cars continue until finishing or the 150-round cutoff.\n\n| Rules | Cars | Full fields finished | Winner mean round | Mean first-to-last gap | 90th percentile gap | Largest gap | Fields within 2 rounds |\n|---|---:|---:|---:|---:|---:|---:|---:|\n`;
const f=x=>x===null?'n/a':x.toFixed(2);for(const g of groups)md+=`| ${g.name} | ${g.count} | ${g.completed}/40 | ${f(g.winnerRound)} | ${f(g.meanSpread)} | ${g.p90Spread} | ${g.maxSpread} | ${g.within2}/${g.completed} |\n`;
md+=`\n## Gaps between consecutive places\n\n| Rules | Cars | Places | Mean round gap | 90th percentile | Largest |\n|---|---:|---|---:|---:|---:|\n`;for(const g of groups)for(const x of g.gaps)md+=`| ${g.name} | ${g.count} | ${x.from} → ${x.to} | ${f(x.mean)} | ${x.p90} | ${x.max} |\n`;
md+=`\n## Wrecks separated from clean finishers\n\n| Rules | Cars | Clean cars: mean gap to winner | Wrecked cars observed | Wrecked cars finished last (ties count) | Wrecked cars: mean gap to winner |\n|---|---:|---:|---:|---:|---:|\n`;for(const g of groups)md+=`| ${g.name} | ${g.count} | ${f(g.nonWreckedMeanGap)} | ${g.wreckedCars} | ${g.wreckedCarsLast} | ${f(g.wreckedMeanGap)} |\n`;
md+=`\n## Drafting use\n\n| Cars | Committed Draft actions | Shift rewards earned | Free shifts used |\n|---|---:|---:|---:|\n`;for(const g of groups.filter(g=>g.name==='locked-draft'))md+=`| ${g.count} | ${g.draftActivations} | ${g.shiftRewards} | ${g.freeShifts} |\n`;
md+=`\nDraft activations include cases where walls or crashes prevent the extra movement. Losing the target does not invalidate the action.\n\n## Assumptions and limits\n\n${report.assumptions.map(x=>'- '+x).join('\n')}\n\nRaw files include each car's finish round/reveal/substep, wreck count, adjacent-place gaps, and DNF state. Compare base and drafting with the same seed. These are exploratory bot races; closeness is assessed directly rather than expecting equal comeback wins. Reproduce with node finish-gap-tests.mjs.\n`;
await fs.writeFile(`${folder}/REPORT.md`,md);console.log(JSON.stringify(groups,null,2));
if(!lowGearSafe)await fs.appendFile(`${folder}/REPORT.md`, `\n## Findings and unresolved cases\n\nAdjacent-place averages with drafting are 2.73 rounds for two cars; 2.65, 2.33, 1.30 for four cars; and 2.34, 1.68, 1.68, 1.45, 1.74, 1.87, 0.97 for eight cars. These individual gaps accumulate: mean first-to-last spread is 6.28 rounds with four cars and 11.74 with eight. Drafting reduces average winner finish time but does not consistently compress the field under this bot policy.\n\nTwo eight-car drafting races remain unresolved: seeds 104806 and 104809. Each leaves four cars sharing one hex at the cutoff, after 13–15 wrecks per remaining car. This suggests a repeated pileup/recovery loop; it needs a recovery or separation rule, or a bot decision check, before attributing those outcomes to ordinary race balance. Details are saved in unresolved.json.\n\nWrecks substantially hurt eight-car results, but do not guarantee last because current rules repair cars next round. No automatic last-place assignment or new bounce rule was added.\n`);
