// Swap equal-cost parts within each kit. Leave the drivers, weapon packages and signatures intact.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {library} from '../../prototype-data.js';
import {veilField,mireField,axiomField,inspectBuild} from '../../garage-stats.js';
import {race} from '../paired.mjs';
const fields={veil:veilField,mire:mireField,axiom:axiomField};
const modes={stock:[],frames:[1],tires:[3],both:[1,3]};
const seed=20270123;
function compare(group,circuit){
 const field=fields[group],rows=[];
 for(const [mode,slots] of Object.entries(modes)){
  const loadout=name=>{
   const b={name,...structuredClone(library.presets[name]),tuning:'burst'};
   const other=name===field[0]?field[3]:name===field[3]?field[0]:name;
   for(const slot of slots)b.ids[slot]=library.presets[other].ids[slot];
   return b;
  };
  const rigs=field.map(loadout);
  assert.equal(new Set(rigs.flatMap(b=>b.ids)).size,24);
  for(const b of rigs){
   const check=inspectBuild(b);
   assert.equal(check.points,10);
   assert.deepEqual(check.warnings,[]);
  }
  const trials=[];
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const result=race({mode,group,seed,i,j},{circuit,loadout,tick(){}},fields);
   const cars=field.map(name=>result.stats.find(s=>s.name===name));
   trials.push({i,j,cycles:result.counts.cycles,gap:result.gap,wins:cars.map(c=>c.win),wrecks:cars.map(c=>c.wrecks)});
  }
  rows.push({group,circuit,mode,rigs,trials});
 }
 return rows;
}
if(!isMainThread)parentPort.postMessage(compare(...workerData));
else{
 const boards=Object.keys(fields);
 const tasks=boards.flatMap(group=>boards.map(id=>[group,id]));
 const rows=(await Promise.all(tasks.map(workerData=>new Promise((resolve,reject)=>{
  const w=new Worker(new URL(import.meta.url),{workerData});
  w.once('message',resolve);w.once('error',reject);
 })))).flat();
 const path=new URL('exchange.json',import.meta.url);
 const data={seed,rows};
 if(process.argv.includes('--save'))writeFileSync(path,JSON.stringify(data));
 else assert.deepEqual(data,JSON.parse(readFileSync(path)));
 for(const group of boards)for(const mode in modes){
  const trials=rows.filter(r=>r.group===group&&r.mode===mode).flatMap(r=>r.trials);
  assert.equal(trials.length,48);
  console.log(group,mode,fields[group].map((name,i)=>name+' '+(100*trials.reduce((n,t)=>n+t.wins[i],0)/trials.length).toFixed(1)+'%').join(' / '));
 }
 console.log(rows.flatMap(r=>r.trials).length,'completed');
}
