import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {DIRECTIONS,COMMANDS,destination,position} from './engine.js';
const vertices=[[-6,-8],[8,-8],[8,-2],[5,1],[5,5],[-3,5],[-3,2],[-7,2],[-7,-1],[-6,-2],[-6,-8]];
const cells=new Set(),center=[];
for(let i=0;i<vertices.length-1;i++){let [q,r]=vertices[i];const [tq,tr]=vertices[i+1],delta=DIRECTIONS.find(([dq,dr])=>{const n=dq?(tq-q)/dq:(tr-r)/dr;return Number.isInteger(n)&&n>0&&q+dq*n===tq&&r+dr*n===tr;});assert.ok(delta);
 while(q!==tq||r!==tr){center.push({q,r});cells.add(`${q},${r}`);for(const [dq,dr]of DIRECTIONS)cells.add(`${q+dq},${r+dr}`);q+=delta[0];r+=delta[1];}}
export const pitCells=Array.from({length:9},(_,i)=>({q:i-4,r:-10}));for(const p of pitCells)cells.add(`${p.q},${p.r}`);
export const roadCells=[...cells].map(k=>{const [q,r]=k.split(',').map(Number);return {q,r};});
export const roadLegal=(q,r)=>cells.has(`${q},${r}`);
export const inPit=c=>c.r===-10&&c.q>=-4&&c.q<=4;
export function roadGate(a,b,g){
 if(g===0)return a.q<0&&b.q>=0&&a.r<=-7&&b.r<=-7;
 if(g===1)return a.r<-5&&b.r>=-5&&a.q>=6&&b.q>=6;
 if(g===2)return a.q>0&&b.q<=0&&a.r>=4&&b.r>=4;
 return a.r>0&&b.r<=0&&a.q<=-5&&b.q<=-5;
}
export function roadAdvance(c,t){const n={...c,...t};if(roadGate(c,n,c.checkpoint)){if(!c.started&&c.checkpoint===0)n.started=true;else if(c.checkpoint===0)n.lap++;n.checkpoint=(c.checkpoint+1)%4;}return n;}
const key=c=>`${c.q},${c.r},${c.facing}`,nodes=roadCells.flatMap(c=>DIRECTIONS.map((_,facing)=>({...c,facing}))),reverse=new Map(nodes.map(c=>[key(c),[]]));
for(const c of nodes)for(const cmd of COMMANDS){const t=destination(c,cmd);if(roadLegal(t.q,t.r))reverse.get(key(t)).push(c);}
const maps=[];
for(let gate=0;gate<4;gate++){const map=new Map(),queue=[];for(const c of nodes)if(COMMANDS.some(cmd=>{const t=destination(c,cmd);return roadLegal(t.q,t.r)&&roadGate(c,t,gate);})){map.set(key(c),1);queue.push(key(c));}
 for(let i=0;i<queue.length;i++)for(const c of reverse.get(queue[i]))if(!map.has(key(c))){map.set(key(c),map.get(queue[i])+1);queue.push(key(c));}assert.ok(roadCells.every(c=>DIRECTIONS.some((_,facing)=>map.has(key({...c,facing})))),'Disconnected road cell');maps.push(map);}
export const roadDistance=c=>maps[c.checkpoint].get(key(c))??999;
const pitMap=new Map(),pitQueue=[];for(const c of nodes)if(inPit(c)){pitMap.set(key(c),0);pitQueue.push(key(c));}
for(let i=0;i<pitQueue.length;i++)for(const c of reverse.get(pitQueue[i]))if(!pitMap.has(key(c))){pitMap.set(key(c),pitMap.get(pitQueue[i])+1);pitQueue.push(key(c));}
export const pitDistance=c=>pitMap.get(key(c))??999;
export const roadStart=count=>Array.from({length:count},(_,i)=>({q:-4-Math.floor(i/3),r:-9+i%3,facing:0,started:false,lap:0,checkpoint:0}));
export const roadDefinition={name:'Foundry Road',centerline:vertices,road:roadCells,pit:pitCells,lanes:'three-hex-wide main route, one-hex pit lane',gates:'localized directional cuts; checkpoint order 1/2/3/finish'};
export async function writeRoadMap(folder){await fs.mkdir(folder,{recursive:true});await fs.writeFile(folder+'/TRACK.json',JSON.stringify(roadDefinition,null,2));
 const scale=22,project=c=>{const p=position(c);return {x:430+p.x*scale,y:450+p.y*scale};};
 const polygon=c=>{const p=project(c);return Array.from({length:6},(_,i)=>{const a=(i*60-30)*Math.PI/180;return `${(p.x+scale*Math.cos(a)).toFixed(1)},${(p.y+scale*Math.sin(a)).toFixed(1)}`;}).join(' ');};
 let svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 850 740"><rect width="850" height="740" fill="#121b24"/><text x="25" y="32" fill="#fff" font-family="Arial" font-size="22">Foundry Road — simulation course</text><text x="25" y="57" fill="#b4c3d0" font-family="Arial" font-size="14">Long straight · tight bends · offset sections · pit lane</text>';
 for(const c of roadCells)svg+=`<polygon points="${polygon(c)}" fill="${inPit(c)?'#537d67':'#304352'}" stroke="#526473" stroke-width="1"/>`;
 for(const [label,c]of [['START / FINISH',{q:0,r:-8}],['1',{q:8,r:-5}],['2',{q:0,r:5}],['3',{q:-7,r:0}],['PIT',{q:0,r:-10}]]){const p=project(c);svg+=`<text x="${p.x}" y="${p.y}" text-anchor="middle" fill="#ffe891" font-family="Arial" font-size="16" font-weight="bold">${label}</text>`;}
 for(const [i,c]of roadStart(4).entries()){const p=project(c);svg+=`<circle cx="${p.x}" cy="${p.y}" r="10" fill="${['#54c7ff','#c4a0ff','#ff8667','#f6d570'][i]}"/><text x="${p.x}" y="${p.y+4}" text-anchor="middle" font-size="12">${i+1}</text>`;}
 await fs.writeFile(folder+'/TRACK.svg',svg+'</svg>');
}
