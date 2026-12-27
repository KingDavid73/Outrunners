import assert from 'node:assert/strict';
import {destination,same} from '../../prototype-engine.js';

// Static dead-end check. Ignore gear and interactions. For each gate,
// count road poses from which a driver could eventually enter that zone
// with Forward, Left or Right, allowing ordinary recovery after a wall.
export function geometry(track){
 const {road,ice,checkpoints,finish}=track;
 const key=p=>p.q+','+p.r+','+p.facing;
 const states=road.flatMap(t=>Array.from({length:6},(_,facing)=>({...t,facing})));
 const index=new Map(states.map((p,i)=>[key(p),i]));
 const zone=(p,t)=>Math.max(Math.abs(p.q-t.q),Math.abs(p.r-t.r),Math.abs(p.q+p.r-t.q-t.r))<=1;
 for(const normal of [false,true]){
  let facingWall=0,iceWall=0;
  const edges=states.map(p=>{
   const frosty=ice.some(t=>same(t,p));
   const moves=['F','L','R'].map(cmd=>{
    const target=destination(p,cmd);
    return frosty&&!normal?{...destination(p,'F'),facing:target.facing}:target;
   });
   const exits=moves.filter(t=>index.has(key(t)));
   if(!exits.length){facingWall++;if(frosty)iceWall++;}
   if(exits.length<3){
    for(let facing=0;facing<6;facing++){
     const at={...p,facing};
     if(index.has(key(destination(at,'F'))))exits.push(at);
    }
   }
   assert.ok(exits.length,'No legal recovery '+key(p));
   return exits.map(t=>index.get(key(t)));
  });
  for(const goal of [...checkpoints,finish]){
   const found=new Set(),back=states.map(()=>[]);
   for(const [i,outs] of edges.entries())for(const j of outs){
    back[j].push(i);
    if(!zone(states[i],goal)&&zone(states[j],goal))found.add(i);
   }
   for(const j of found)for(const i of back[j])found.add(i);
   assert.equal(found.size,states.length,'No path to gate after recovery '+JSON.stringify(goal));
  }
  console.log(normal?'Studs':'Ice','poses',states.length,'all commands face wall',facingWall,'of those on ice',iceWall);
 }
}

