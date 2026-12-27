// Run from the project root with node playtest/aerie/grid.mjs.
// Replay the suite's live matchups with only seat C's starting hex changed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {availableParallelism} from 'node:os';
import {Worker} from 'node:worker_threads';
import {grids} from '../../prototype-data.js';
import {road} from '../../prototype-engine.js';

const saved=JSON.parse(readFileSync(new URL('results.json',import.meta.url)));
const live=saved.rows.filter(r=>r.mode==='live');
assert.ok(live.length && live.every(r=>!r.error),'Run the Aerie suite first');
const printed=grids.aerie[3].map(c=>[c.q,c.r]);
assert.deepEqual(printed,[[-1,-6],[-1,-5],[-1,-7],[-3,-6]],'The printed grid changed');
const slots=[printed[2],[-2,-7],[0,-7],[-2,-5],[0,-5]];
for(const [q,r] of slots){
  assert.ok(road(q,r,'aerie'),'C must be on the road');
  assert.ok(!printed.some(([x,y],i)=>i!==2 && x===q && y===r),'C needs an empty hex');
}

const tests=slots.flatMap(cSlot=>live.map(({mode,group,i,j,seed})=>({mode,group,i,j,seed,cSlot})));
const threads=Math.max(1,Math.min(6,availableParallelism()-1));
const batches=await Promise.all(Array.from({length:threads},(_,k)=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL('run.mjs',import.meta.url),{
    workerData:tests.filter((_,i)=>i%threads===k)
  });
  w.once('error',reject);
  w.once('message',resolve);
  w.once('exit',code=>{if(code)reject(Error('Worker exited with code '+code));});
})));
for(const b of batches)assert.deepEqual(b.fingerprint,batches[0].fingerprint,'Engine changed during grid tests');
const rows=batches.flatMap(b=>b.rows);
assert.equal(rows.length,tests.length);
for(const r of rows)assert.ok(!r.error,r.error);

function totals(races){
  const wins=printed.map((_,i)=>races.reduce((n,r)=>n+r.stats[i].win,0)*100/races.length);
  const jumps=races.flatMap(r=>r.log.filter(e=>e[3]===1));
  const close=races.filter(r=>r.gap<=2).length;
  return [...wins.map(n=>n.toFixed(1)+'%'),(Math.max(...wins)-Math.min(...wins)).toFixed(1),
    close+'/'+races.length,jumps.filter(e=>e[7]).length+'/'+jumps.length];
}
console.log(rows.length,'races completed. Win range in percentage points.');
console.log('| C (q, r) | A | B | C | D | Range | Podium within 2 | Shared at ramp 1 |');
console.log('|---|---:|---:|---:|---:|---:|---:|---:|');
for(const slot of slots){
  const runs=rows.filter(r=>String(r.cSlot)===String(slot));
  assert.equal(runs.length,live.length);
  const cells=totals(runs);
  if(slot===printed[2])assert.deepEqual(cells,totals(live),'Printed baseline changed. Rerun run.mjs');
  console.log('| '+['('+slot.join(', ')+')',...cells].join(' | ')+' |');
}
