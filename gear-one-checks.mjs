import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {build} from './locked-draft-engine.mjs';
const E=await build({lowGearSafe:true,draft:true,freeShift:true});
function test(cars){const r=E.createRace(cars.length,2,'ring');r.phase='actions';r.audit=[];r.cars=r.cars.map((c,i)=>({...c,gear:1,plan:['F'],...cars[i]}));return E.resolveTick(r).race;}
const scenarios=[
  [{q:0,r:-6,facing:0},{q:1,r:-7,facing:1}],
  [{q:0,r:-6,facing:0},{q:1,r:-6,facing:3}],
  [{q:0,r:-6,facing:0},{q:1,r:-7,facing:1},{q:2,r:-7,facing:2}]
];
for(const cars of scenarios){const r=test(cars);assert.ok(r.cars.every(c=>c.hull===6&&!c.stalled));assert.deepEqual(r.cars.map(c=>c.facing),cars.map(c=>c.facing));assert.ok(r.audit.some(e=>e.type==='lowSpeedContact'));}
const mixed=test(scenarios[2].map((c,i)=>({...c,gear:i===0?2:1})));
assert.ok(mixed.cars.every(c=>c.hull===4&&c.stalled));
const boosted=test([{q:0,r:-6,facing:0,action:'boost'},{q:1,r:-7,facing:1}]);
assert.equal(boosted.cars[0].q,2);assert.equal(boosted.cars[0].hull,6);
const folder='simulation-results/gear-one';
let md='\n## Gear-1 validation and comparison\n\nFive collision fixtures pass: ordinary contact, head-on crossing, three-car pileup, mixed-speed pileup, and extra Boost movement after harmless contact. No damage, rotation, or collision cancellation applies to all-gear-1 groups. Mixed-speed groups retain standard rules.\n\n| Cars | Previous podium gap | New podium gap | New podium within 2 rounds | Winner round | Complete fields |\n|---|---:|---:|---:|---:|---:|\n';
for(const n of [4,8]){
  const old=JSON.parse(await fs.readFile(`simulation-results/finish-gaps/locked-draft-${n}.json`));
  const next=JSON.parse(await fs.readFile(`${folder}/locked-draft-${n}.json`));
  const complete=x=>x.races.filter(r=>r.complete),gap=r=>r.finishes[2].round-r.finishes[0].round;
  const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
  const a=complete(old),b=complete(next);
  md+=`| ${n} | ${mean(a.map(gap)).toFixed(2)} | ${mean(b.map(gap)).toFixed(2)} | ${b.filter(r=>gap(r)<=2).length}/${b.length} | ${next.summary.winnerRound.toFixed(2)} | ${b.length}/40 |\n`;
  console.log(JSON.stringify({players:n,oldPodium:mean(a.map(gap)),newPodium:mean(b.map(gap)),within2:b.filter(r=>gap(r)<=2).length,completed:b.length,winner:next.summary.winnerRound,gaps:next.summary.gaps.map(g=>g.mean),wreckedCars:next.summary.wreckedCars}));
}
md+='\nThe new rule alone does not eliminate repeated pileup/recovery loops: seed 104416 (four cars) and seed 104809 (eight cars) remain unfinished after 150 rounds. Each has four cars sharing a hex and 12–14 wrecks per car. Seed 104806, previously stuck, now finishes. Current bots can follow similar routes and later upshift; the exemption only applies while every involved car stays in gear 1. These results do not establish that human players would stay trapped. No recovery relocation or priority tracker was added.\n\nPodium statistics exclude incomplete fields; one four-player field never produced a winner. Reproduce with `node finish-gap-tests.mjs --gear-one` followed by `node gear-one-checks.mjs`. The browser rules remain unchanged.\n';
await fs.appendFile(`${folder}/REPORT.md`,md);
console.log('Five gear-1 collision fixtures passed.');
