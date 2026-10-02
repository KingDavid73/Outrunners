import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {DIRECTIONS,COMMANDS,destination,position,hexDistance} from './engine.js';
import {roadDefinition,roadAdvance,roadDistance,roadStart,pitDistance,inPit} from './road-course.mjs';
import {advance as circleAdvance,distance as circleDistance,gatesDone} from './simulate.mjs';
import {grid} from './simulation-geometry.mjs';
function ribbon(vertices){const cells=new Set();for(let i=1;i<vertices.length;i++){let [q,r]=vertices[i-1];const [tq,tr]=vertices[i];const d=DIRECTIONS.find(([dq,dr])=>{const n=dq?(tq-q)/dq:(tr-r)/dr;return Number.isInteger(n)&&n>0&&q+n*dq===tq&&r+n*dr===tr;});assert.ok(d,'Axis-aligned segment');while(true){cells.add(`${q},${r}`);for(const [dq,dr]of DIRECTIONS)cells.add(`${q+dq},${r+dr}`);if(q===tq&&r===tr)break;q+=d[0];r+=d[1];}}return [...cells].map(k=>{const [q,r]=k.split(',').map(Number);return {q,r};});}
export const catalog={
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
const maps={},sets={};const key=c=>`${c.q},${c.r},${c.facing}`;
for(const [id,def]of Object.entries(catalog))if(!def.legacy){
 const cells=sets[id]=new Set(def.road.map(c=>`${c.q},${c.r}`)),nodes=def.road.flatMap(c=>DIRECTIONS.map((_,facing)=>({...c,facing}))),states=def.format==='unordered'?1<<def.checkpoints.length:def.checkpoints.length+1;
 const reverse=new Map(),dist=new Map(),queue=[];const k=(c,state)=>`${key(c)}:${state}`;
 for(const c of nodes)for(let s=0;s<states;s++)reverse.set(k(c,s),[]);
 for(const c of nodes)for(let s=0;s<states;s++)for(const cmd of COMMANDS){const t=destination(c,cmd);if(!cells.has(`${t.q},${t.r}`))continue;const n=routeAdvance({...c,routeState:s,lap:0},t,def),from=k(c,s);if(n.lap){if(!dist.has(from)){dist.set(from,1);queue.push(from);}}else reverse.get(k(n,n.routeState)).push(from);}
 for(let i=0;i<queue.length;i++)for(const from of reverse.get(queue[i]))if(!dist.has(from)){dist.set(from,dist.get(queue[i])+1);queue.push(from);}
 assert.ok(def.road.every(c=>DIRECTIONS.some((_,facing)=>dist.has(k({...c,facing},0)))),'Disconnected route '+id);
 maps[id]=c=>dist.get(k(c,c.routeState??0))??999;
 def.routeLength=maps[id]({...def.start,routeState:0});
}
export function advance(c,t){return c.course==='road'?roadAdvance(c,t):catalog[c.course]?.legacy?circleAdvance(c,t):routeAdvance(c,t,catalog[c.course]);}
export function distance(c,id=c.course){return c.pitGoal?pitDistance(c):id==='road'?roadDistance(c):catalog[id].legacy?circleDistance(c,id):maps[id](c);}
export function pace(c,id=c.course){if(c.pitGoal)return -pitDistance(c);return catalog[id].legacy?gatesDone(c)*(id==='road'?80:id==='sprint'?5.25:10.5)-distance(c,id):(c.lap??0)*catalog[id].routeLength-distance(c,id);}
export function starts(id,count){const def=catalog[id];if(def.legacy)return (id==='road'?roadStart(count):grid(id,count,'stagger')).map(c=>({...c,course:id}));
 const options=def.road.filter(c=>hexDistance(c.q-def.start.q,c.r-def.start.r)<=3&&c.q<=def.start.q+1).map(c=>({...c,facing:def.start.facing,course:id,started:true,lap:0,checkpoint:1,routeState:0}));
 options.sort((a,b)=>distance(a,id)-distance(b,id)||a.r-b.r);assert.ok(options.length>=count);return options.slice(0,count);
}
export const inCoursePit=(c,id=c.course)=>id==='road'&&inPit(c);
export async function writeTrackGallery(folder){await fs.mkdir(folder,{recursive:true});let html='<!doctype html><meta charset="utf-8"><title>Outrunners track lab</title><style>body{background:#111b24;color:#e5edf4;font:16px system-ui;max-width:1100px;margin:30px auto}article{margin:28px 0;padding:20px;background:#1c2b38;border-radius:12px}img{width:100%;max-height:700px}a{color:#a9d9ff}</style><h1>Outrunners · Track lab</h1><p>Six simulation courses. Yellow zones are checkpoints; green is the finish or pit lane. All hexes are at the same level.</p>';
 for(const [id,def]of Object.entries(catalog)){
 const cells=def.road??Array.from({length:19},(_,i)=>i-9).flatMap(q=>Array.from({length:19},(_,i)=>i-9).filter(r=>hexDistance(q,r)>=(id==='sprint'?2:5)&&hexDistance(q,r)<=(id==='sprint'?5:9)).map(r=>({q,r})));
 const ps=cells.map(position),minX=Math.min(...ps.map(p=>p.x))-1.5,maxX=Math.max(...ps.map(p=>p.x))+1.5,minY=Math.min(...ps.map(p=>p.y))-1.5,maxY=Math.max(...ps.map(p=>p.y))+1.5,scale=Math.min(900/(maxX-minX),650/(maxY-minY));const project=c=>{const p=position(c);return {x:30+(p.x-minX)*scale,y:30+(p.y-minY)*scale};};
 let svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${60+(maxX-minX)*scale} ${60+(maxY-minY)*scale}"><rect width="100%" height="100%" fill="#111b24"/>`;
 for(const c of cells){const p=project(c),points=Array.from({length:6},(_,i)=>{const a=(i*60-30)*Math.PI/180;return `${p.x+scale*Math.cos(a)},${p.y+scale*Math.sin(a)}`;}).join(' '),checkpoint=def.checkpoints?.some(z=>zone(c,z)),finish=def.finish&&zone(c,def.finish);svg+=`<polygon points="${points}" fill="${finish||inCoursePit(c,id)?'#49795e':checkpoint?'#856c38':'#304352'}" stroke="#526473" stroke-width="1"/>`;}
 for(const [i,z]of (def.checkpoints??[]).entries()){const p=project(z);svg+=`<text x="${p.x}" y="${p.y}" fill="white" text-anchor="middle" font-family="Arial" font-size="20">${i+1}</text>`;}
 if(def.finish){const p=project(def.finish);svg+=`<text x="${p.x}" y="${p.y}" fill="white" text-anchor="middle" font-family="Arial" font-size="14">FINISH</text>`;}
 for(const [i,c]of starts(id,4).entries()){const p=project(c);svg+=`<circle cx="${p.x}" cy="${p.y}" r="${scale*.27}" fill="${['#54c7ff','#c4a0ff','#ff8667','#f6d570'][i]}"/>`;}
 await fs.writeFile(`${folder}/${id}.svg`,svg+'</svg>');html+=`<article id="${id}"><h2>${def.name}</h2><p>${def.description??'Ordered checkpoints, then finish; configurable laps.'}</p><img src="${id}.svg" alt="${def.name}"></article>`;
 }await fs.writeFile(folder+'/TRACKS.html',html);await fs.writeFile(folder+'/TRACKS.json',JSON.stringify(catalog,null,2));
}
