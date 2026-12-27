import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {DIRECTIONS,COMMANDS,destination,position,hexDistance} from './engine.js';
import {roadDefinition,roadAdvance,roadDistance,roadStart,pitDistance,inPit} from './road-course.mjs';
import {advance as circleAdvance,distance as circleDistance,gatesDone} from './simulate.mjs';
import {grid} from './simulation-geometry.mjs';
import {rampExitAt} from './aerie.mjs';
import {iceExitAt} from './vesper.mjs';
import {foldExitAt} from './nexus.mjs';
function ribbon(vertices){const cells=new Set();for(let i=1;i<vertices.length;i++){let [q,r]=vertices[i-1];const [tq,tr]=vertices[i];const d=DIRECTIONS.find(([dq,dr])=>{const n=dq?(tq-q)/dq:(tr-r)/dr;return Number.isInteger(n)&&n>0&&q+n*dq===tq&&r+n*dr===tr;});assert.ok(d,'Axis-aligned segment');while(true){cells.add(`${q},${r}`);for(const [dq,dr]of DIRECTIONS)cells.add(`${q+dq},${r+dr}`);if(q===tq&&r===tr)break;q+=d[0];r+=d[1];}}return [...cells].map(k=>{const [q,r]=k.split(',').map(Number);return {q,r};});}
// Two causeways go around the dry basins. Close the gaps with a single
// drivable line of salt each. Keep the shoulders of the paved road clear.
function saltworks(){
 const road=ribbon([[-6,-3],[0,-3],[3,-6],[6,-6],[6,-3],[9,-3],[9,0],[7,2],[1,2],[-2,5],[-6,5],[-6,2],[-9,2],[-9,0],[-6,-3]]);
 const rough=[];
 for(const [q,r,steps] of [[0,-3,6],[-6,2,7]])for(let i=1;i<steps;i++){
  const cell={q:q+i,r};
  if(!road.some(p=>p.q===cell.q&&p.r===cell.r))rough.push(cell);
 }
 return {
  name:'The Saltworks',format:'circuit',road:[...road,...rough],rough,
  checkpoints:[{q:8,r:-3},{q:6,r:2},{q:-7,r:2},{q:-8,r:-1}],
  finish:{q:-4,r:-3},start:{q:-4,r:-3,facing:0},
  grid:[[-3,-3],[-3,-4],[-3,-2],[-4,-2]],
  description:'Follow gates 1–4 and return to F. Cross the two salt flats on Rough or take the longer paved roads around them.'
 };
}
function breakyard(){
 // The eastbound drag strip crosses the diagonal return road at grade.
 // Two gravel spurs split at gate 1. Leave a wall between the exposed
 // shortcut and the reload lane, so the choice commits for four hexes.
 const road=ribbon([[-8,-1],[8,-1],[8,2],[4,6],[-6,6],[6,-6],[-3,-6],[-8,-1]]);
 const cells=list=>list.map(([q,r])=>({q,r}));
 for(const c of cells([[4,1],[3,2],[2,3],[1,4],[6,1],[5,2],[4,3],[3,4]]))if(!road.some(o=>o.q===c.q&&o.r===c.r))road.push(c);
 return {
  name:'The Breakyard',format:'circuit',road,
  checkpoints:cells([[5,-1],[-3,6],[5,-6],[-3,-6]]),
  finish:{q:-7,r:-1},start:{q:-7,r:-1,facing:0},
  grid:[[-6,-1],[-6,-2],[-7,0],[-7,-2],[-8,-1],[-8,0],[-8,-2],[-9,0]],
  exposed:cells([[-4,-1],[-3,-1],[-2,-1],[0,-1],[2,-1],[3,-1],
   [-3,0],[-2,0],[-1,0],[2,0],[3,0],[4,1],[3,2],[2,3],[1,4],
   [-2,2],[3,-3],[4,-4],[2,-5],[1,-5],[0,-5],[-1,-5]]),
  depots:cells([[-1,-2],[6,1],[4,3],[7,2],[4,5],[-5,4],[-2,1],[2,-3],[0,-7]]),
  description:'Cross the drag strip, take the cut or swing wide for ammunition, then race back through the crossing. Follow gates 1–4 to F.'
 };
}
function canopyRun(){
 // The north bridge leads to a flower. The long south bridge trades
 // the two flowers on the inner bend for a clean run at speed.
 const road=ribbon([[-6,-5],[1,-5],[1,-2],[6,-2],[10,-6],[10,-3],[6,1],[6,5],[5,6],[0,6],[0,3],[-4,3],[-7,6],[-10,6],[-10,2],[-6,-2],[-6,-5]]);
 const cells=list=>list.map(([q,r])=>({q,r}));
 for(const c of cells([[3,-5],[4,-5],[4,-4],[-2,6],[-3,6],[-4,6],[-5,6]]))if(!road.some(o=>o.q===c.q&&o.r===c.r))road.push(c);
 return {
  name:'The Canopy Run',format:'circuit',road,
  checkpoints:cells([[4,-2],[9,-3],[3,6],[-10,4]]),
  finish:{q:-5,r:-5},start:{q:-5,r:-5,facing:0},
  grid:[[-4,-5],[-4,-6],[-5,-4],[-5,-6],[-6,-5],[-6,-4],[-6,-6],[-7,-4]],
  flowers:cells([[-2,-5],[4,-5],[1,-3],[7,-3],[6,1],[5,4],[-1,4],[-5,3],[-7,0],[-6,-3]]),
  description:'Take the flowering branches or cut through the middle. End a step on a flower you entered that step to collect Nectar. Follow gates 1–4 to F.'
 };
}
function mirrorMile(){
 // The two halves of the lake mirror one another. A dry outer line
 // circles each sheet. The ice links the inside edges of the chicanes.
 const half=[[0,-6],[4,-6],[4,-3],[9,-3],[9,0],[3,6],[0,6]];
 const reflect=points=>points.map(([q,r])=>[-q,-r]);
 const pairs=points=>[...points,...reflect(points)].map(([q,r])=>({q,r}));
 const road=ribbon([...half,...reflect(half.slice(1))]);
 for(const c of pairs([[1,-4],[2,-4],[2,-3],[6,-5],[6,-6],[7,-5],[7,-4],[8,2],[6,2],[7,0],[6,1],[5,2],[4,3],[3,4],[-4,-7]]))if(!road.some(p=>p.q===c.q&&p.r===c.r))road.push(c);
 return {
  name:'The Mirror Mile',format:'circuit',road,
  checkpoints:pairs([[5,-3],[8,1]]),
  finish:{q:-3,r:-6},start:{q:-3,r:-6,facing:0},
  grid:[[-2,-6],[-2,-7],[-3,-5],[-3,-7],[-4,-6],[-4,-5],[-4,-7],[-5,-5]],
  ice:pairs([[0,-6],[1,-6],[1,-5],[2,-5],[3,-5],[2,-4],[3,-4],[3,-3],[4,-4],[6,-5],[7,-3],[7,-2],[8,-2],[8,-1],[6,2],[5,3],[4,4]]),
  description:'Follow gates 1–4 to F. On ice, a turn moves straight first, then rotates at the landing. Studs turn normally.'
 };
}
function dragonsToll(){
 // Three staggered castle walls. Take the wide road around the
 // ramparts or cut a tight zigzag across the rune stones.
 const road=ribbon([[-6,-4],[-1,-4],[-1,-1],[2,-1],[2,-4],[4,-6],[10,-6],[10,-3],[7,0],[7,3],[4,6],[1,6],[1,3],[-3,3],[-6,6],[-10,6],[-10,3],[-7,0],[-7,-3],[-6,-4]]);
 const cells=list=>list.map(([q,r])=>({q,r}));
 return {
  name:'The Dragon’s Toll',format:'circuit',road,
  checkpoints:cells([[1,-1],[8,-5],[5,5],[-8,5]]),
  finish:{q:-5,r:-4},start:{q:-5,r:-4,facing:0},
  grid:[[-4,-4],[-4,-5],[-5,-3],[-5,-5],[-6,-4],[-6,-3],[-6,-5],[-7,-3]],
  runes:cells([[-2,-4],[-3,-3],[-1,-3],[2,-3],[3,-4],[5,-5],[8,-2],[7,-1],[6,1],[6,3],[3,5],[2,4],[0,4],[-2,3],[-4,4],[-6,5],[-9,3],[-7,1],[-7,-1]]),
  description:'Follow gates 1–4 to F. Enter a Rune to ready a spent Swerve for a later step this cycle.'
 };
}
function foldway(){
 // The first wormhole skips a drag strip. The eastern and southern
 // pairs shift the racing line sideways as well as forward.
 const road=ribbon([[-6,-4],[9,-4],[9,0],[6,3],[4,3],[4,6],[-1,6],[-1,2],[-5,2],[-9,6],[-11,6],[-11,4],[-8,1],[-8,-2],[-6,-4]]);
 const cells=list=>list.map(([q,r])=>({q,r}));
 const portals=[[-1,-4,5,-4],[9,-1,5,3],[0,6,-4,2]].map(([q,r,x,y])=>({q,r,exit:{q:x,r:y}}));
 return {
  name:'The Foldway',format:'circuit',road,
  checkpoints:cells([[8,-4],[3,6],[-7,4],[-8,0]]),
  // The centre lane starts one hex behind the flanks. Lining it up
  // farther forward lets it reach portal A cleanly before the pack.
  finish:{q:-6,r:-4},start:{q:-5,r:-4,facing:0},
  grid:[[-5,-4],[-4,-5],[-5,-3],[-4,-3],[-5,-5],[-6,-3],[-6,-5],[-7,-3]],
  portals,outlets:portals.map(g=>g.exit),
  description:'Enter a purple IN to land on its matching turquoise OUT with the same heading. Follow gates 1–4 to F.'
 };
}
function bellavista(){
 // The promenade runs east above two terraced switchbacks. The tight
 // line around each inside kerb saves distance at the cost of a gear.
 const road=ribbon([[-6,-5],[10,-5],[10,-2],[9,-1],[2,-1],[1,0],[1,2],[7,2],[7,3],[4,6],[-10,6],[-10,2],[-6,-2],[-6,-5]])
  .filter(p=>p.r!==0||p.q<4);
 const cells=list=>list.map(([q,r])=>({q,r}));
 road.push(...cells([[-7,4],[-7,3],[-7,2],[-7,1]]));
 return {
  name:'The Bellavista Trophy',format:'circuit',road,
  checkpoints:cells([[9,-4],[1,0],[6,3],[-8,5]]),
  finish:{q:-5,r:-5},start:{q:-5,r:-5,facing:0},
  grid:[[-4,-5],[-4,-6],[-5,-4],[-5,-6],[-6,-5],[-6,-4],[-6,-6],[-7,-4]],
  hairpins:cells([[0,-5],[7,-4],[8,-2],[7,-2],[3,-1],[3,0],[2,1],[3,1],[5,2],[3,5],[-6,5],[-7,3],[-7,2],[-9,4],[-6,-1],[-5,-3]]),
  description:'Follow gates 1–4 to F. Enter a scarlet Hairpin in gear 4 or 5 and finish the stack, then take Forced Down at cleanup. Heel-toe exempts gear 4.'
 };
}
function circus(){
 // Measure distance to the long centre line in the plane of the board.
 // Circular end stands leave four racing lanes beside the central spine.
 const road=[];
 for(let r=-6;r<=6;r++)for(let q=-13;q<=13;q++){
  const gap=Math.max(0,Math.abs(q+r/2)-4.5);
  const radius=Math.hypot(gap,r*Math.sqrt(3)/2);
  if(radius>=2.4&&radius<=5.55)road.push({q,r});
 }
 const cells=list=>list.map(([q,r])=>({q,r}));
 return {
  name:'The Circus of Suns',format:'circuit',road,
  checkpoints:cells([[6,-4],[8,0],[0,4],[-8,0]]),
  finish:{q:-3,r:-4},start:{q:-3,r:-4,facing:0},
  grid:[[-2,-4],[-2,-5],[-3,-3],[-3,-5],[-4,-4],[-4,-3],[-4,-5],[-3,-6]],
  cheers:cells([[-1,-4],[1,-5],[2,-5],[3,-4],[4,-3],[8,-4],[8,-2],[6,2],[4,3],[2,4],
   [-2,4],[-3,3],[-4,5],[-5,4],[-6,3],[-8,3],[-9,2],[-6,-2],[-7,-2]]),
  description:'Follow gates 1–4 to F. Land on a laurel beside another surviving racer to earn Free Up and Cool 1.'
 };
}
function hungerLoop(){
 // A rib on either side of the heart leads around the shorter throat.
 // The two outer bends have separate cuts between the teeth.
 const road=ribbon([[-7,-2],[-4,-5],[1,-5],[1,-2],[4,-2],[8,-6],[10,-6],[10,-2],[6,2],[4,2],[4,6],[-2,6],[-2,3],[-6,3],[-9,6],[-11,6],[-11,3],[-7,-1],[-7,-2]])
  .filter(p=>p.q+p.r/2>=-10);
 const cells=list=>list.map(([q,r])=>({q,r}));
 for(const p of cells([[-4,-3],[-3,-3],[-2,-3],[-1,-3],[0,-3],[-2,-2],[-1,-2],[5,-2],[6,-2],[7,-2],[8,-2],[3,3],[2,3],[1,3],[0,3],[-1,3],[-7,3],[-8,3],[-9,3],[-9,4]]))
  if(!road.some(c=>p.q===c.q&&p.r===c.r))road.push(p);
 return {
  name:'The Hunger Loop',format:'circuit',road,
  checkpoints:cells([[4,-2],[7,2],[-3,4],[-9,4]]),
  finish:{q:-5,r:-3},start:{q:-5,r:-3,facing:0},
  grid:[[-4,-3],[-4,-4],[-4,-5],[-5,-4],[-6,-3],[-6,-2],[-5,-5],[-6,-4]],
  maws:cells([[0,-3],[6,-2],[1,3],[-7,3]]),
  description:'Follow gates 1–4 to F. Enter a Maw to lose 1 hull and clear all heat. The outer roads are safe.'
 };
}
function glasswater(){
 // The reef splits into two high channels and a lower slalom. Waves on
 // either side of the islands can send a racer into the next coral gate.
 const road=ribbon([[-6,-4],[0,-4],[0,-1],[4,-1],[9,-6],[11,-6],[11,-3],[6,2],[3,2],[3,6],[-4,6],[-4,2],[-7,2],[-11,6],[-12,6],[-12,4],[-7,-1],[-7,-3],[-6,-4]])
  .filter(p=>Math.abs(p.q+p.r/2)<=10);
 const cells=list=>list.map(([q,r])=>({q,r}));
 for(const p of cells([[2,-4],[3,-4],[4,-4],[5,-4],[6,-4],[1,-5],[2,-5],[3,-5],[4,-5],[5,-5],[6,-5],[7,-1],[6,-1],[5,-1],[2,3],[1,3],[0,3],[-1,3],[-2,3],[-3,3]]))
  if(!road.some(c=>p.q===c.q&&p.r===c.r))road.push(p);
 return {
  name:'The Glasswater Cup',format:'circuit',road,
  checkpoints:cells([[10,-5],[5,2],[-4,3],[-11,5]]),
  finish:{q:-5,r:-4},start:{q:-5,r:-4,facing:0},
  grid:[[-4,-4],[-4,-5],[-5,-3],[-5,-5],[-6,-4],[-6,-3],[-6,-5],[-7,-3]],
  waves:cells([[0,-4],[-1,-5],[2,-4],[1,-2],[3,-1],[5,-5],[8,-4],[10,-3],[8,-1],
   [7,1],[3,4],[1,3],[1,5],[0,6],[-4,5],[-5,2],[-7,3],[-8,4],[-9,1],[-7,0],[-6,-2]]),
  description:'Follow gates 1–4 to F. Start on a wave and Pass on Forward to Surf an extra hex. Carve lets Left and Right Surf too.'
 };
}
function longVigil(){
 // Two processions cross the river. The vault roads climb around the
 // northern and southern courts, then empty onto the misty causeways.
 const road=ribbon([[-6,-3],[8,-3],[8,2],[4,6],[0,6],[0,-3],[3,-6],[8,-6],[8,-4],[-2,6],[-10,6],[-10,2],[-6,-2],[-6,-3]]);
 const cells=list=>list.map(([q,r])=>({q,r}));
 return {
  name:'The Long Vigil',format:'circuit',road,
  checkpoints:cells([[8,0],[2,5],[4,-5],[-7,5]]),
  finish:{q:-5,r:-3},start:{q:-5,r:-3,facing:0},
  grid:[[-4,-3],[-4,-4],[-5,-2],[-5,-4],[-6,-3],[-6,-2],[-6,-4],[-7,-2]],
  mist:cells([[-2,-3],[0,-3],[1,-2],[4,-3],[5,-3],[6,-2],[7,-1],[6,3],[4,5],
   [1,4],[0,4],[0,3],[0,1],[-1,-2],[2,-5],[6,-4],[5,-1],[3,1],[1,3],[-1,5],[-4,5],[-9,3],[-8,1]]),
  description:'Follow gates 1–4 to F. A two-car Rub in Mist is harmless. Head-ons, pileups, edge swaps and shots still resolve normally.'
 };
}
function crawdad500(){
 // Raised levees bend around the islands. The inside chutes run through
 // shallow mud, with a choice of dry lanes leading into each split.
 const road=ribbon([[-6,-4],[9,-4],[9,0],[3,6],[1,6],[1,0],[-3,0],[-3,6],[-10,6],[-10,2],[-7,-1],[-7,-3],[-6,-4]]);
 const cells=list=>list.map(([q,r])=>({q,r}));
 for(const p of cells([[8,-1],[7,0],[6,1],[5,2],[4,3],[3,4],[2,5],[-4,1],[-5,2],[-6,3],[-7,4],[-8,5]]))
  if(!road.some(c=>p.q===c.q&&p.r===c.r))road.push(p);
 return {
  name:'The Crawdad 500',format:'circuit',road,
  checkpoints:cells([[9,-4],[2,6],[-2,0],[-10,4]]),
  finish:{q:-5,r:-4},start:{q:-5,r:-4,facing:0},
  grid:[[-4,-4],[-4,-5],[-5,-3],[-5,-5],[-6,-4],[-6,-3],[-6,-5],[-7,-3]],
  bog:cells([[0,-4],[2,-4],[3,-4],[4,-3],[5,-3],[8,-2],[7,0],[6,1],[5,2],[4,3],[3,4],[0,3],
   [0,2],[-1,1],[-4,1],[-5,2],[-6,3],[-7,4],[-9,2],[-8,1],[-6,-1]]),
  description:'Follow gates 1–4 to F. Enter Bog to lose any remaining bonus moves this step. Paddle ignores Bog.'
 };
}
function clockworkExchange(){
 // Two matching conveyor bends meet at the inner axle. Each bank
 // of Pads spans several possible stack lengths near a turn.
 const half=[[-6,-4],[2,-4],[4,-6],[10,-6],[10,-2],[3,-2],[3,1],[6,1],[6,4]];
 const mirror=points=>points.map(([q,r])=>[-q,-r]);
 const road=ribbon([...half,...mirror(half.slice(1))]).filter(({q,r})=>{
  // Keep open transfer points at alternate ends of the two belts.
  if(r===0&&Math.abs(q)>=5)return false;
  if(Math.abs(r)===3&&q*r>0&&Math.abs(q)>=1&&Math.abs(q)<=2)return false;
  if(Math.abs(r)===3&&q*r<0&&Math.abs(q)>=3&&Math.abs(q)<=7)return false;
  return true;
 });
 const cells=list=>list.map(([q,r])=>({q,r}));
 const pairs=points=>cells([...points,...mirror(points)]);
 return {
  name:'The Clockwork Exchange',format:'circuit',road,
  checkpoints:pairs([[9,-5],[3,0]]),
  finish:{q:-5,r:-4},start:{q:-5,r:-4,facing:0},
  grid:[[-4,-4],[-4,-5],[-5,-3],[-5,-5],[-6,-4],[-6,-3],[-6,-5],[-7,-3]],
  pads:pairs([[0,-4],[2,-4],[3,-5],[5,-5],[7,-5],[8,-3],[7,-2],[5,-2],[4,-2],[2,-1],[5,1],[3,2],[3,3]]),
  description:'Follow gates 1–4 to F. Hold your gear on a Pad to Cool 2. Regulator lets you Cool 1 more on any Hold.'
 };
}
export const catalog={
 axiom:clockworkExchange(),
 mire:crawdad500(),
 veil:longVigil(),
 laguna:glasswater(),
 marrow:hungerLoop(),
 aurum:circus(),
 riviera:bellavista(),
 nexus:foldway(),
 wyrm:dragonsToll(),
 vesper:mirrorMile(),
 bloom:canopyRun(),
 cinder:breakyard(),
 brine:saltworks(),
 aerie:{
  name:'The Bell Run',format:'circuit',
  road:ribbon([[-3,-6],[1,-6],[1,-2],[5,-6],[9,-6],[9,-2],[5,2],[1,2],[1,6],[-5,6],[-5,2],[-9,2],[-9,0],[-3,-6]]),
  checkpoints:[{q:6,r:-6},{q:3,r:2},{q:0,r:5},{q:-7,r:2}],
  finish:{q:-2,r:-6},start:{q:-2,r:-6,facing:0},
  // The offset fourth start leaves the finish label clear on the four-seat board.
  grid:[[-1,-6],[-1,-5],[-1,-7],[-3,-6]],
  ramps:[{q:1,r:-6,facing:0},{q:8,r:-2,facing:2},{q:-2,r:5,facing:3},{q:-8,r:0,facing:5}],
  description:'Fly across the notch between the two wings or take the lower bend. Follow gates 1–4 to the finish. Ramps also let you leap traffic on the way home.'
 },
 sprint:{name:'Sprint Ring',format:'circuit',legacy:true},ring:{name:'Hex Ring',format:'circuit',legacy:true},
 road:{...roadDefinition,name:'Foundry Road',format:'circuit',legacy:true},
 figure8:{name:'Crossroads Eight',format:'circuit',road:ribbon([[0,0],[6,0],[6,-6],[0,-6],[0,0],[-6,6],[-6,0],[0,0]]),checkpoints:[{q:6,r:-3},{q:0,r:-5},{q:-6,r:4},{q:-5,r:0}],finish:{q:0,r:0},start:{q:0,r:0,facing:0},description:'Same-level central crossing. Visit four checkpoints in order to complete both lobes.'},
 city:{name:'City Scramble',format:'unordered',road:[],checkpoints:[{q:6,r:-6},{q:6,r:6},{q:-6,r:6}],finish:{q:-6,r:-6},start:{q:-6,r:-6,facing:0},description:'Collect all three checkpoints in any order, then return to the finish. One route per race.'},
 rally:{name:'Switchback Rally',format:'point-to-point',road:ribbon([[-12,0],[-7,0],[-7,-4],[-2,-4],[-2,0],[3,0],[3,-5],[8,-5],[8,-1],[12,-1]]),checkpoints:[{q:-7,r:-3},{q:-2,r:-1},{q:3,r:-4},{q:8,r:-2}],finish:{q:12,r:-1},start:{q:-12,r:0,facing:0},description:'Four ordered checkpoints and one finish. No lap refresh during a stage.'}
};
for(let q=-7;q<=7;q++)for(let r=-7;r<=7;r++)if([-6,0,6].some(k=>Math.abs(q-k)<=1||Math.abs(r-k)<=1))catalog.city.road.push({q,r});
export function zone(c,z){return Math.max(Math.abs(c.q-z.q),Math.abs(c.r-z.r),Math.abs(c.q+c.r-z.q-z.r))<=1;}
// Entry, rather than occupancy, earns a checkpoint. Route state stays independent of speed.
export function routeAdvance(c,t,def){const n={...c,...t},count=def.checkpoints.length;let state=c.routeState??0;
 if(def.format==='unordered'){for(let i=0;i<count;i++)if(!(state&(1<<i))&&!zone(c,def.checkpoints[i])&&zone(n,def.checkpoints[i]))state|=1<<i;}
 else if(state<count&&!zone(c,def.checkpoints[state])&&zone(n,def.checkpoints[state]))state++;
 const all=def.format==='unordered'?state===(1<<count)-1:state===count;
 if(all&&!zone(c,def.finish)&&zone(n,def.finish)){n.lap=(c.lap??0)+1;state=0;}
 n.routeState=state;n.started=true;n.checkpoint=all?0:state+1;return n;
}
const maps={},groundMaps={};const key=c=>`${c.q},${c.r},${c.facing}`;
function routeMap(id,def,special=false){
 const cells=new Set(def.road.map(c=>`${c.q},${c.r}`)),nodes=def.road.flatMap(c=>DIRECTIONS.map((_,facing)=>({...c,facing}))),states=def.format==='unordered'?1<<def.checkpoints.length:def.checkpoints.length+1;
 const reverse=new Map(),dist=new Map(),queue=[];const k=(c,state)=>`${key(c)}:${state}`;
 for(const c of nodes)for(let s=0;s<states;s++)reverse.set(k(c,s),[]);
 for(const c of nodes)for(let s=0;s<states;s++)for(const cmd of COMMANDS){
  const step=(special&&(rampExitAt(c,def.ramps,cmd)??iceExitAt(c,cmd,def.ice)))||destination(c,cmd);
  const t=special&&def.portals?foldExitAt(c,step,def.portals)??step:step;
  if(!cells.has(`${t.q},${t.r}`))continue;
  const n=routeAdvance({...c,routeState:s,lap:0},t,def),from=k(c,s);
  if(n.lap){if(!dist.has(from)){dist.set(from,1);queue.push(from);}}
  else reverse.get(k(n,n.routeState)).push(from);
 }
 for(let i=0;i<queue.length;i++)for(const from of reverse.get(queue[i]))if(!dist.has(from)){dist.set(from,dist.get(queue[i])+1);queue.push(from);}
 assert.ok(def.road.every(c=>DIRECTIONS.some((_,facing)=>dist.has(k({...c,facing},0)))),'Disconnected route '+id);
 return c=>dist.get(k(c,c.routeState??0))??999;
}
for(const [id,def]of Object.entries(catalog))if(!def.legacy){
 maps[id]=routeMap(id,def,true);
 def.routeLength=maps[id]({...def.start,routeState:0});
 if(def.ramps||def.ice||def.portals){
  groundMaps[id]=routeMap(id,def);
  def.groundLength=groundMaps[id](def.start);
 }
}
export function advance(c,t){return c.course==='road'?roadAdvance(c,t):catalog[c.course]?.legacy?circleAdvance(c,t):routeAdvance(c,t,catalog[c.course]);}
export function useGround(c,id){return catalog[id].portals?c.portalsOff:catalog[id].ice?(c.iceOff||c.mods?.studs):c.rampsOff;}
export function distance(c,id=c.course){return c.pitGoal?pitDistance(c):id==='road'?roadDistance(c):catalog[id].legacy?circleDistance(c,id):(useGround(c,id)&&groundMaps[id]||maps[id])(c);}
export function pace(c,id=c.course){if(c.pitGoal)return -pitDistance(c);return catalog[id].legacy?gatesDone(c)*(id==='road'?80:id==='sprint'?5.25:10.5)-distance(c,id):(c.lap??0)*(useGround(c,id)&&catalog[id].groundLength||catalog[id].routeLength)-distance(c,id);}
export function starts(id,count){const def=catalog[id];if(def.legacy)return (id==='road'?roadStart(count):grid(id,count,'stagger')).map(c=>({...c,course:id}));
 const options=def.road.filter(c=>hexDistance(c.q-def.start.q,c.r-def.start.r)<=3&&c.q<=def.start.q+1).map(c=>({...c,facing:def.start.facing,course:id,started:true,lap:0,checkpoint:1,routeState:0}));
 const slot=c=>{const i=def.grid?.findIndex(([q,r])=>q===c.q&&r===c.r)??-1;return i<0?options.length:i;};
 options.sort((a,b)=>slot(a)-slot(b)||distance(a,id)-distance(b,id)||a.r-b.r);assert.ok(options.length>=count);return options.slice(0,count);
}
export const inCoursePit=(c,id=c.course)=>id==='road'&&inPit(c);
export async function writeTrackGallery(folder){await fs.mkdir(folder,{recursive:true});let html='<!doctype html><meta charset="utf-8"><title>Outrunners track lab</title><style>body{background:#111b24;color:#e5edf4;font:16px system-ui;max-width:1100px;margin:30px auto}article{margin:28px 0;padding:20px;background:#1c2b38;border-radius:12px}img{width:100%;max-height:700px}a{color:#a9d9ff}</style><h1>Outrunners · Track lab</h1><p>Yellow zones mark checkpoints. Green marks the finish or pit lane. On The Bell Run, a dashed line connects each Launch arrow to its landing circle.</p>';
 for(const [id,def]of Object.entries(catalog)){
 const cells=def.road??Array.from({length:19},(_,i)=>i-9).flatMap(q=>Array.from({length:19},(_,i)=>i-9).filter(r=>hexDistance(q,r)>=(id==='sprint'?2:5)&&hexDistance(q,r)<=(id==='sprint'?5:9)).map(r=>({q,r})));
 const ps=cells.map(position),minX=Math.min(...ps.map(p=>p.x))-1.5,maxX=Math.max(...ps.map(p=>p.x))+1.5,minY=Math.min(...ps.map(p=>p.y))-1.5,maxY=Math.max(...ps.map(p=>p.y))+1.5,scale=Math.min(900/(maxX-minX),650/(maxY-minY));const project=c=>{const p=position(c);return {x:30+(p.x-minX)*scale,y:30+(p.y-minY)*scale};};
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${60+(maxX-minX)*scale} ${60+(maxY-minY)*scale}"><rect width="100%" height="100%" fill="#111b24"/>`;
 for(const c of cells){const p=project(c),points=Array.from({length:6},(_,i)=>{const a=(i*60-30)*Math.PI/180;return `${p.x+scale*Math.cos(a)},${p.y+scale*Math.sin(a)}`;}).join(' '),checkpoint=def.checkpoints?.some(z=>zone(c,z)),finish=def.finish&&zone(c,def.finish);svg+=`<polygon points="${points}" fill="${finish||inCoursePit(c,id)?'#49795e':checkpoint?'#856c38':'#304352'}" stroke="#526473" stroke-width="1"/>`;}
 for(const c of def.rough??[]){
  const p=project(c);
  svg+='<path d="M-9 -4L-5 -7M-8 4L7 -7M0 8L9 1" stroke="#fbbb70" stroke-width="3" transform="translate('+p.x+' '+p.y+')"/>';
 }
  for(const c of def.exposed??[]){
   const p=project(c);
   svg+=`<g transform="translate(${p.x} ${p.y})" stroke="#ff905e" fill="none" stroke-width="2"><circle r="7"/><path d="M-11 0H11M0 -11V11"/></g>`;
  }
  for(const c of def.depots??[]){
   const p=project(c);
   svg+=`<g transform="translate(${p.x} ${p.y})"><rect x="-9" y="-9" width="18" height="18" fill="#90e7d0"/><text y="5" text-anchor="middle" font-family="Arial" font-size="14">D</text></g>`;
  }
  for(const c of def.flowers??[]){
   const p=project(c);
   svg+=`<g transform="translate(${p.x} ${p.y})" fill="#ff91be">${[0,60,120].map(a=>'<ellipse rx="4" ry="11" transform="rotate('+a+')"/>').join('')}<circle r="4" fill="#ffe979"/></g>`;
  }
  for(const c of def.ice??[]){
   const p=project(c);
   svg+=`<path transform="translate(${p.x} ${p.y})" d="M-10 3L0 -7 M-4 7L8 -5 M4 7L10 1" fill="none" stroke="#81e7ff" stroke-width="3"/>`;
  }
  for(const c of def.runes??[]){
   const p=project(c);
   svg+=`<g transform="translate(${p.x} ${p.y})" fill="none" stroke="#ffd36d" stroke-width="2"><circle r="10"/><path d="M0 -7L6 4H-6Z M0 7L6 -4H-6Z"/></g>`;
  }
  for(const [i,gate] of (def.portals??[]).entries())for(const c of [gate,gate.exit]){
   const p=project(c);
   svg+=`<g transform="translate(${p.x} ${p.y})" fill="${c===gate?'#c99dfa':'#72edda'}"><circle r="13"/><text y="4" font-size="11" text-anchor="middle" font-family="Arial" fill="#101928">${'ABC'[i]}${c===gate?'↓':'↑'}</text></g>`;
  }
  for(const c of def.hairpins??[]){
   const p=project(c);
   svg+=`<path transform="translate(${p.x} ${p.y})" d="M-10 -6L-3 0L-10 6 M0 -6L7 0L0 6" fill="none" stroke="#ff6156" stroke-width="4"/>`;
  }
  for(const c of def.cheers??[]){
   const p=project(c);
   svg+=`<g transform="translate(${p.x} ${p.y})" fill="none" stroke="#ffdb65" stroke-width="3"><path d="M-7 -7 Q-13 4 2 10 M7 -7 Q13 4 -2 10 M-9 0L-4 -4 M9 0L4 -4"/></g>`;
  }
  for(const c of def.maws??[]){
   const p=project(c);
   svg+=`<g transform="translate(${p.x} ${p.y})"><ellipse rx="13" ry="9" fill="#8a224f" stroke="#ff86ac" stroke-width="2"/><path fill="#fff3ce" d="M-8 -6L-4 2L-1 -6 M1 -6L5 2L8 -6 M-4 7L0 1L4 7"/></g>`;
  }
  for(const c of def.waves??[]){
   const p=project(c);
   svg+=`<path transform="translate(${p.x} ${p.y})" d="M-12 -2Q-6 -9 0 -3T12 -4 M-12 5Q-6 -2 0 4T12 3" fill="none" stroke="#46c9ff" stroke-width="3"/>`;
  }
  for(const c of def.pads??[]){
   const p=project(c);
   svg+=`<path transform="translate(${p.x} ${p.y})" d="M-9 -7H9V7H-9Z M-3 -3V3 M3 -3V3" fill="none" stroke="#72efff" stroke-linecap="round" stroke-width="3"/>`;
  }
  for(const c of def.bog??[]){
   const p=project(c);
   svg+=`<path transform="translate(${p.x} ${p.y})" d="M-10 -2q5 5 10 0t10 0 M-10 4q5 5 10 0t10 0" fill="none" stroke="#dbec75" stroke-linecap="round" stroke-width="3"/>`;
  }
  for(const c of def.mist??[]){
   const p=project(c);
   svg+=`<path transform="translate(${p.x} ${p.y})" d="M-10 -6H6 M-6 0H10 M-10 6H6" fill="none" stroke="#c3dcff" stroke-linecap="round" stroke-width="3"/>`;
  }
 for(const ramp of def.ramps??[]){
  const p=project(ramp),t=project(rampExitAt(ramp,def.ramps));
  svg+=`<g stroke="#74ebe4" stroke-width="2" fill="none"><path d="M${p.x},${p.y} L${t.x},${t.y}" stroke-dasharray="4 5"/><path d="M-6 -7 L6 0 L-6 7 Z" fill="#74ebe4" transform="translate(${p.x} ${p.y}) rotate(${60*ramp.facing})"/><circle cx="${t.x}" cy="${t.y}" r="8"/></g>`;
 }
 for(const [i,z]of (def.checkpoints??[]).entries()){const p=project(z);svg+=`<text x="${p.x}" y="${p.y}" fill="white" text-anchor="middle" font-family="Arial" font-size="20">${i+1}</text>`;}
 if(def.finish){const p=project(def.finish);svg+=`<text x="${p.x}" y="${p.y}" fill="white" text-anchor="middle" font-family="Arial" font-size="14">FINISH</text>`;}
 for(const [i,c]of starts(id,4).entries()){const p=project(c);svg+=`<circle cx="${p.x}" cy="${p.y}" r="${scale*.27}" fill="${['#54c7ff','#c4a0ff','#ff8667','#f6d570'][i]}"/>`;}
 await fs.writeFile(`${folder}/${id}.svg`,svg+'</svg>');html+=`<article id="${id}"><h2>${def.name}</h2><p>${def.description??'Ordered checkpoints, then finish; configurable laps.'}</p><img src="${id}.svg" alt="${def.name}"></article>`;
 }await fs.writeFile(folder+'/TRACKS.html',html);await fs.writeFile(folder+'/TRACKS.json',JSON.stringify(catalog,null,2));
}
