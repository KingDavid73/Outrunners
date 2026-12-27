import {replay} from './replay-data.js';
import {boards} from './table-assets.js';
const {example:s,rigs}=replay;
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const W=1140,H=820;
canvas.width=W*4;canvas.height=H*4;
document.querySelector('footer').lastChild.textContent='Bot race · Seed '+s.seed+' · Layout 114 × 82 cm · Unused hands off table · Click to magnify';
const colors=['#64cdff','#ff8752','#c196ff','#ffda56'];
const board=boards.figure8;
const cache={};
async function load(id,path='art/table/'+id+'.png'){
 const img=new Image();img.src=path;cache[id]=img;await img.decode();
}
const files=rigs.slice(0,4).flatMap(b=>b.ids.concat(b.signatureId)).concat(['hand0','hand1','hand2','hand3','hand4','hand7','hand10','hand13']);
await Promise.all([...files.map(f=>load(f)),load('board','print-tracks/figure8.png'),load('back','art/pieces/back.png'),load('table','art/pieces/walnut.png'),...[2,3,4,5,6].map(i=>load(i,'art/replay/'+i+'.png'))]);
// Coordinates are physical millimeters. The five source pages are 5 pixels/mm.
function place(id,x,y,w,h,deg=0,crop=null,raise=1){
 const img=cache[id];
 ctx.save();ctx.translate(x+w/2,y+h/2);ctx.rotate(deg*Math.PI/180);
 ctx.shadowColor='rgba(10,5,2,.84)';ctx.shadowBlur=raise*7;ctx.shadowOffsetY=raise*6;ctx.shadowOffsetX=raise*3;
 ctx.fillStyle='#140d09';ctx.fillRect(-w/2,-h/2,w,h);ctx.shadowColor='transparent';
 const src=crop?[crop[0]*5+.6,crop[1]*5+.6,w*5-1.2,h*5-1.2]:[0,0,img.width,img.height];
 ctx.drawImage(img,...src,-w/2,-h/2,w,h);
 ctx.strokeStyle='rgba(255,230,195,.38)';ctx.lineWidth=.27;ctx.strokeRect(-w/2,-h/2,w,h);ctx.restore();
}
function seat(i,c,after){
 const b=rigs[i],p=play(i),src=i+2;
 ctx.save();
 const right=i===1||i===3;
 if(i<2){ctx.translate(W,H);ctx.rotate(Math.PI)}
 if(right)ctx.translate(W/2,0);
 ctx.translate(0,H-410);
 const dx=right?363:17,dy=174;
 place(src,dx,dy,190,217,0,[10,10]);
 const chip=(k,x,y)=>place(src,x,y,10,9.8,(k%3-1)*3,[10+k*12.7,231],1.35);
 const bar=(k,row,val,n,span=146)=>chip(k,dx+38.65+val*span/n,dy+50.6+row*11);
 bar(0,0,c.gear-1,5);bar(1,3,c.heat,b.heat+1);bar(2,4,c.hull,b.hull+1);
 bar(3,5,c.routeState,5);
 if(b.focus)bar(5,7,c.focus,3,44);
 if(c.forcedDownshift)chip(7,dx+127,dy+127.6);
 const gx=right?75:228,gy=199;
 const order=[0,1,6,2,3,4,5];
 for(const [j,idx] of order.entries()){
  const x=gx+(j%4)*67,y=gy+Math.floor(j/4)*94;
  if(idx===2)place('hand13',x+10,y+63,44,60,-2);
  const id=idx===6?(c.spentCard?'back':b.signatureId):b.ids[idx];
  place(id,x,y,62,88,[.7,-.4,.5,1.6,-.6,.4,-1][j]);
  if(idx===5)for(let a=0;a<c.ammo;a++)chip(10+a,x+5+a*12,y+34);
 }
 const x=right?234:184,y=right?71:70;
 for(let a=0;a<p.left;a++)place('back',x-a*.6,y-a*.8,44,60,a-2);
 place('hand'+'FLR'.indexOf(p.move),x+52,y,44,60,-2.5);
 place('hand'+({boost:7,pass:3,brake:4,fire:10}[p.action]),x+108,y,44,60,after&&p.action==='boost'?90:2);
 if(!after)for(const [j,index] of [p.target??0,5,8].entries())place(src,x+109+j*15,y+63,13,15,1,[10+index*14,254]);
 ctx.restore();
}
let after=false,brake=false,flip=false;
const play=i=>brake&&i===2?{...s.plays[i],action:'brake'}:s.plays[i];
const boardX=(W-board[0])/2,boardY=(H-board[1])/2;
function render(){
 ctx.setTransform(4,0,0,4,0,0);if(flip){ctx.translate(W,H);ctx.rotate(Math.PI)}ctx.drawImage(cache.table,0,0,W,H);
 place('board',boardX,boardY,board[0],board[1],0,null,2);
 place(6,48,399,154,26,0,[10,72]);
 place(6,48+24+3*26+1,400,10,10,2,[168,76]);
 place(6,48+25,413,10,10,-2,[185,76]);
 const cs=brake?s.brake:after?s.after:s.before;
 for(const [i,c] of cs.entries()){
  seat(i,c,after);
  const x=boardX+board[2]+25*(c.q+c.r/2),y=boardY+board[3]+25*c.r*Math.sqrt(3)/2;
  if(brake&&i>=2){
   const offset=i===2?-5.3:5.3;
   place(6,x-4.5+offset*.866,y-7-offset*.5,9,14,90+c.facing*60,[38+48*i,30],1.4);
  }else place(6,x-6,y-9.5,12,19,90+c.facing*60,[10+48*i,30],1.4);
 }
 $('show').setAttribute('aria-pressed',String(!after));$('resolve').setAttribute('aria-pressed',String(after&&!brake));$('brake').setAttribute('aria-pressed',String(brake));
 $('story').textContent=brake?'Change only #3 to Brake. Bandolier drives into the same hex. The shot misses, but both cars lose 1 hull in a Rub. Bandolier also overheats.':after?'Seeker hits for 2. Bandolier loses 1 hull to overheating, then cools 1 on the hit. The forced downshift still applies.':'At the heat cap, Bandolier fires its last Seeker charge at Switchblade. Switchblade reveals Boost. Will it escape the firing arc?';
 $('seats').innerHTML=cs.map((c,i)=>{
  const p=play(i),b=rigs[i];
  return '<article style="--t:'+colors[i]+'"><b>'+c.id+' · '+b.name+'</b><br>'+({F:'Forward',L:'Left',R:'Right'}[p.move])+' + '+({pass:'Pass',brake:'Brake',boost:'Boost',fire:'Seeker → #3'}[p.action])+
  '<small>Gear '+c.gear+' · Heat '+c.heat+'/'+b.heat+' · Hull '+c.hull+'/'+b.hull+'<br>Next gate '+(c.routeState+1)+(b.focus?' · Focus '+c.focus:'')+(b.ammo?' · Ammo '+c.ammo:'')+(c.forcedDownshift?' · Forced Down':'')+'</small></article>';
 }).join('');
 canvas.dataset.frame=brake?'brake':after?'after':'before';
}
$('show').onclick=()=>{after=brake=false;render()};
$('resolve').onclick=()=>{after=true;brake=false;render()};
$('brake').onclick=()=>{brake=after=true;render()};
const view=$('view');
$('flip').onclick=()=>{
 const x=(view.scrollLeft+view.clientWidth/2)/canvas.clientWidth;
 const y=(view.scrollTop+view.clientHeight/2)/canvas.clientHeight;
 flip=!flip;render();
 if(view.classList.contains('large'))magnify(1-x,1-y,true);
};
function magnify(x=.5,y=.5,on=!view.classList.contains('large')){
 view.classList.toggle('large',on);$('zoom').textContent=on?'Fit':'Zoom';
 view.scrollTo(canvas.clientWidth*x-view.clientWidth/2,canvas.clientHeight*y-view.clientHeight/2);
}
canvas.onclick=e=>magnify(e.offsetX/canvas.clientWidth,e.offsetY/canvas.clientHeight);
$('zoom').onclick=()=>magnify();
for(const btn of document.querySelectorAll('[data-lens]'))btn.onclick=()=>{
 const i=Number(btn.dataset.lens);
 flip=i===1||i===2;render();
 magnify(...[[.54,.34],[.25,.82],[.75,.82],[.25,.82],[.75,.82],[.5,.5]][i],i!==5);
};
render();
