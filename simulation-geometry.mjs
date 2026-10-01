import * as live from './engine.js';
import {gateCross,nodeKey,gatesDone} from './simulate.mjs';
// Full remaining-movement distance is used for ranking and start placement.
// Bots still plan to checkpoints with the same policy as the first experiment.
const fullMaps={};
for(const circuit of ['sprint','ring']) {
  const laps=circuit==='sprint'?2:1, end=1+4*laps, nodes=[];
  for(let q=-9;q<=9;q++)for(let r=-9;r<=9;r++)if(live.road(q,r,circuit))for(let facing=0;facing<6;facing++)nodes.push({q,r,facing});
  const reverse=new Map(), distances=new Map(), queue=[];
  const k=(c,stage)=>`${nodeKey(c)}:${stage}`;
  for(let stage=0;stage<=end;stage++)for(const n of nodes)reverse.set(k(n,stage),[]);
  for(let stage=0;stage<end;stage++)for(const n of nodes)for(const cmd of live.COMMANDS){const t=live.destination(n,cmd);if(!live.road(t.q,t.r,circuit))continue;const next=stage+(gateCross(n,t,stage%4)?1:0);reverse.get(k(t,next)).push(k(n,stage));}
  for(const n of nodes){const key=k(n,end);distances.set(key,0);queue.push(key);}
  for(let i=0;i<queue.length;i++)for(const from of reverse.get(queue[i]))if(!distances.has(from)){distances.set(from,distances.get(queue[i])+1);queue.push(from);}
  fullMaps[circuit]=c=>distances.get(k(c,Math.min(end,gatesDone(c))))??999;
}
function startingState(q,r){const started=q+r/2>=0;return {q,r,facing:0,started,checkpoint:started?1:0,lap:0};}
function grid(circuit,count,kind){
  const cars=live.createRace(count,circuit==='sprint'?2:1,circuit).cars;
  if(kind==='original')return cars.map(c=>({...c}));
  const lanes=Array.from({length:4},(_,i)=>(circuit==='sprint'?-5:-8)+i);
  const possibilities=lanes.map(r=>{const cells=[];for(let q=-9;q<=9;q++)if(live.road(q,r,circuit))cells.push(startingState(q,r));return cells;});
  if(kind==='singleLane')return cars.map((c,i)=>({...c,...startingState(Math.floor(-lanes[3]/2)-1-i,lanes[3])}));
  // Offset by lane while leaving unrestricted lane changes after the start.
  // Choose the feasible common shortest total distance for the leading row.
  let best=null;
  for(let target=1;target<100;target++) {
    const cells=possibilities.map(options=>[...options].sort((a,b)=>Math.abs(fullMaps[circuit](a)-target)-Math.abs(fullMaps[circuit](b)-target)||a.q-b.q)[0]);
    const spread=Math.max(...cells.map(fullMaps[circuit]))-Math.min(...cells.map(fullMaps[circuit]));
    const error=cells.reduce((s,c)=>s+Math.abs(fullMaps[circuit](c)-target),0);
    if(!best||spread<best.spread||spread===best.spread&&error<best.error)best={target,cells,spread,error};
  }
  return cars.map((c,i)=>{const front=best.cells[i%4],second=i>=4;const cell=second?possibilities[i%4].find(x=>x.q===front.q-1):front;if(!cell)throw new Error('Staggered second row is outside track');return {...c,...cell};});
}

export {fullMaps,grid};
