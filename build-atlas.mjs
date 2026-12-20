import {tracks} from './prototype-data.js';
import {road,position,DIRECTIONS} from './browser-core.js';
import {writeFile} from 'node:fs/promises';

const courses={
 road:['Furnace Run','Caldera Works','#ffab56',
 'The first prize here was a week on day shift. Two ladle crews bet their schedules on a lap around the open furnace, and the foreman drove the loader that blocked the road. The Meridian broadcast still starts with a shot of the yellow loader. Its driver gets a royalty every season.',
 'Follow the three gates in order. The turquoise strip along the north straight is the optional pit lane.'],
 sprint:['Shift Bell Oval','East stamping works','#ffe270',
 'The brass bell used to summon the press crews. When the factory switched to silent pagers, the night shift borrowed a forklift and moved the bell to the proving ground. The winner rings it once for every car that makes it home. People in the flats keep count from bed.',
 'Run clockwise through gates 1, 2 and 3, then cross the line.'],
 ring:['Outer Freight Loop','Saltport dry docks','#ff925b',
 'The red freighter brought the first cooling plant to Kestrel Nine. Its landing gear sank through the salt, so the dockers unloaded it through the roof. Their haul road became the long circuit. Every year the ship loses a few more panels to the teams racing around it.',
 'Run clockwise through gates 1, 2 and 3, then cross the line.'],
 figure8:['Transfer Junction','North cut and the breaker yards','#5ee6e3',
 'The ore haulers and the scrap crews each built half a course. Neither guild would pay to lift its road over the other. After the first televised near miss, the camera rights at the crossing paid for both halves. The bridge fund now buys prize money.',
 'Take gates 1 through 4 in order. Traffic crosses at road level in the middle.'],
 city:['Ninefold Dispatch','Lower market district','#ff91ce',
 'A dispatch clerk once sent the same rush order to three couriers. They came back together, each swearing by a different shortcut. The market still runs the argument every wet season. On race night the old dispatch office takes bets in bowls of soup.',
 'Visit all three numbered zones in any order and return to the finish.'],
 rally:['Ashcut Ascent','West repair camp to the summit fans','#b2edff',
 'An avalanche took out the cable line the winter the summit fans froze. Mechanics drove replacement bearings up the maintenance road in relay teams. The last driver arrived with the bearing warm under her jacket. A polished copy of it goes to the fastest crew up the mountain.',
 'Start on the left. Pass the four numbered zones in order and finish at the cooling station.']
};

function board(id,color){
 const def=tracks[id],cells=def.road??[];
 if(!def.road)for(let q=-9;q<=9;q++)for(let r=-9;r<=9;r++)if(road(q,r,id))cells.push({q,r});
 const coords=cells.map(position),xs=coords.map(p=>p.x),ys=coords.map(p=>p.y);
 const x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);
 const size=Math.min(1430/(x1-x0+2),935/(y1-y0+2));
 const at=c=>{const {x,y}=position(c);return [768+(x-(x1+x0)/2)*size,512+(y-(y1+y0)/2)*size]};
 const hex=c=>Array.from({length:6},(_,i)=>{
  const a=(i-.5)*Math.PI/3,[x,y]=at(c);
  return [x+size*Math.cos(a),y+size*Math.sin(a)].map(n=>+n.toFixed(2));
 });
 let edge='',grid='',zones='',labels='';
 function mark(c,t,finish=false){
  const [x,y]=at(c),rad=size*.62;
  labels+='<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+(finish?'#bcff91':color)+'" stroke="#12191d" stroke-width="3"/><text x="'+x+'" y="'+(y+rad*.36)+'" font-size="'+rad+'" text-anchor="middle" font-family="Arial" font-weight="900" fill="#101720">'+t+'</text>';
 }
 for(const c of cells){
  const points=hex(c);
  const path='M'+points.join('L')+'Z';
  grid+=path;
  DIRECTIONS.forEach(([q,r],i)=>{if(!road(c.q+q,c.r+r,id))edge+='M'+points[i]+'L'+points[(i+1)%6]});
  if(id==='road'&&c.r===-10&&Math.abs(c.q)<=4)zones+='<path d="'+path+'" fill="#44ebd6" opacity=".42"/>';
 }
 if(def.legacy){
  const ring=id!=='road',n=id==='ring'?7:4;
  const gates=ring?[[n/2,-n],[n,0],[-n/2,n],[-n,0]]:[[0,-8],[8,-5],[0,5],[-7,0]];
  gates.forEach(([q,r],i)=>{
   const [x,y]=at({q,r});
   const angle=i%2?0:ring?90:120;
   const length=ring?size*(i%2?1.732:1.5)*(id==='ring'?5:4):size*5.5;
   const offset=id==='sprint'&&!(i%2)?size*.75:0;
   const cy=y+(i===0?offset:-offset);
   zones+='<path transform="translate('+x+' '+cy+') rotate('+angle+')" d="M'+(-length/2)+' 0h'+length+'" stroke="'+(i?color:'white')+'" stroke-width="6" stroke-dasharray="10 6" clip-path="none"/>';
   mark({q,r},['F→','1↓','2←','3↑'][i],!i);
  });
 }else{
  [...def.checkpoints,def.finish].forEach((c,i)=>{
   const finish=i===def.checkpoints.length;
   for(const [dq,dr] of [[0,0],...DIRECTIONS]){
    const p={q:c.q+dq,r:c.r+dr};
    if(road(p.q,p.r,id))zones+='<polygon points="'+hex(p).join(' ')+'" fill="'+(finish?'#bcff91':color)+'" opacity=".42"/>';
   }
   mark(c,finish?'F':i+1,finish);
  });
  if(id==='rally')mark(def.start,'S',true);
 }
 return `<svg viewBox="0 0 1536 1024" aria-label="${def.name} board with ${cells.length} road hexes" role="img">
 <defs><clipPath id="cut-${id}"><path d="${grid}"/></clipPath></defs>
 <g stroke-linejoin="round" fill="none"><path d="${edge}" stroke="#070f15" stroke-width="17"/><path d="${edge}" stroke="${color}" stroke-width="10"/><path d="${edge}" stroke="#171d23" stroke-width="8" stroke-dasharray="14 12"/>
 <path d="${grid}" stroke="#a4b1ba" stroke-opacity=".6" stroke-width="1.7" fill="#18232f" fill-opacity=".93"/></g>
 <g clip-path="url(#cut-${id})">${zones}</g>${labels}</svg>`;
}
const drivers=[['juno','Juno','Ace'],['kit','Kit','Slipstream'],['vera','Vera','Redline'],['ash','Ash','Survivor'],['zed','Zed','Gunner']];
const pages=Object.entries(courses).map(([id,[name,place,color,history,guide]],i)=>`
<article id="${id}" style="--ink:${color}">
 <header><small>0${i+1} / ${tracks[id].name} &nbsp; · &nbsp; ${place}</small><h2>${name}</h2></header>
 <figure><img width="1536" height="1024" src="art/furnace-run/tracks/${id}.png" alt="${name}">${board(id,color)}</figure>
 <aside><button aria-pressed="true">Hide grid</button><a href="art/furnace-run/tracks/${id}.png">Full artwork ↗</a></aside>
 <div class="copy"><p>${history}</p><p>${guide}</p></div>
</article>`).join('');
await writeFile('ATLAS.html',`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Outrunners • Kestrel Nine</title>
<style>
*{box-sizing:border-box}body{background:#101316;color:#f4efe0;max-width:1536px;padding:0 4vw;margin:32px auto;font:17px/1.52 system-ui}
h1,h2{font:italic bold clamp(32px,5vw,76px)/1.1 Georgia;margin:6px 0 20px}small{color:var(--ink,#fabe58);letter-spacing:.095em;text-transform:uppercase;font:bold 13px/1.6 monospace}
nav,aside{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center}a{color:inherit;text-underline-offset:5px}a:hover{color:#fabe58}
article,section{border-top:1px solid #515253;padding:32px 0 40px;margin-top:30px}
figure{margin:0;position:relative}img{display:block;width:100%;height:auto}svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
aside{margin:16px 0;font-size:15px}button{font:inherit;background:var(--ink);color:#111820;border:0;padding:8px 18px;font-weight:bold;cursor:pointer}
.copy{display:grid;grid-template-columns:2fr 1fr;gap:4vw;max-width:1100px}p{margin:8px 0}p+p{color:var(--ink)}
.cast{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:30px 20px}.cast a{text-decoration:none}.cast img{margin-bottom:8px}
@media(max-width:700px){.copy{display:block}body{font-size:15px}}
@media print{@page{size:landscape;margin:0}body{padding:0;margin:0}body>header,article header,aside,.copy,section{display:none}article{padding:0;margin:0;border:0;break-after:page}article:last-of-type{break-after:auto}figure{width:min(100vw,149vh);margin:auto}svg{display:block!important}*{print-color-adjust:exact}}
</style>
<header><small>Outrunners &nbsp; / &nbsp; Furnace Run</small><h1>Kestrel Nine</h1>
<nav>${Object.entries(courses).map(([id,[name]])=>'<a href="#'+id+'">'+name+'</a>').join('')}<a href="#drivers">Focus drivers</a></nav></header>
${pages}
<section id="drivers"><h2>Focus drivers</h2><div class="cast">${drivers.map(([id,n,role])=>`<a href="art/furnace-run/${id}.png"><img width="1536" height="1024" alt="${n}" src="art/furnace-run/${id}.png"><b>${n}</b> &nbsp; <small>${role}</small></a>`).join('')}</div></section>
<script>
for(const button of document.querySelectorAll('button'))button.onclick=()=>{
 const svg=button.closest('article').querySelector('svg'),visible=svg.style.display==='none';
 svg.style.display=visible?'':'none';
 button.textContent=visible?'Hide grid':'Show grid';
 button.setAttribute('aria-pressed',visible);
};
</script></html>`);
