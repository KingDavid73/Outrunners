import {readFile,writeFile,readdir} from 'node:fs/promises';
import {trials} from './world-practice.js';
import {library,tracks} from './prototype-data.js';
import {guideStyles,crewSections,card} from './expansion-guide.mjs';
import {boards} from './table-assets.js';
import * as registry from './printed-parts.mjs';
import assert from 'node:assert/strict';
const worlds={},pages=[];
const head=(label,art)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Outrunners · ${label}</title><style>${guideStyles(art)}
.hero{background-image:linear-gradient(90deg,#08131afb,#08131a9e 40%,transparent 85%),url('art/furnace-run/tracks/${art}.png')}
.hero p{max-width:420px}.team h3{overflow-wrap:anywhere}h1{font-size:clamp(68px,12vw,150px)}
main>section{scroll-margin-top:8px}h2{font-size:clamp(32px,5vw,53px)}
nav a:first-child{background:var(--accent,#fc5)}.switch{margin:14px 0}.switch button{flex:auto}h3{margin:16px 0 6px}
.route{position:relative;overflow:hidden}.route img{width:100%}.route svg{position:absolute;inset:0}
.route circle{stroke:white;stroke-width:1.4;fill:none;filter:drop-shadow(0 1px 2px black)}
.miniatures{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin:16px 0 20px}
.miniatures a{background:#080e19;max-width:100%;width:270px;border-radius:6px;display:flex;aspect-ratio:1.5;overflow:hidden}
.miniatures span{flex:1;background-size:400% 100%}
.miniatures p{flex:1;min-width:min(225px,100%)}
[hidden]{display:none!important}.reel{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.reel div{aspect-ratio:1.5;background-size:300%}
@media(max-width:600px){.hero{background-image:linear-gradient(90deg,#08131aea,#08131a75),url('art/furnace-run/tracks/${art}.png')}.hero p{font-size:15px}h1{font-size:clamp(51px,16vw,90px)}}
</style></head>`;
for(const fn of (await readdir('planets')).filter(f=>f.endsWith('.json')).sort()){
 const s=JSON.parse(await readFile('planets/'+fn,'utf8'));
 const {id,planet,course,guide,themes,color,extra,intro,gates,plays,tips,rules}=s;
 const field=Object.keys(registry[id+'Rigs']).map(name=>({name,...library.presets[name]}));
 assert.deepEqual(s.codes,registry[id+'Parts'].map(p=>p[0]));
 assert.equal(field.length,4);
 const [w,h,ox,oy]=boards[id];
 const highlights=themes.map(([key,label])=>`<g data-zone="${key}" style="display:none">${tracks[id][key].map(p=>`<circle cx="${ox+25*(p.q+p.r/2)}" cy="${oy+p.r*25*Math.sqrt(3)/2}" r="13"/>`).join('')}</g>`).join('');
 const content=crewSections(field,plays.map((p,i)=>[p,tips[i]]));
 const html=planet.toUpperCase()+'.html';
 worlds[id]={planet,guide,color,themes,...(s.tokens?{frames:s.codes.slice(4,8),...(s.reverse?{reverse:s.reverse}:{})}:{})};
 await writeFile(html,head(planet,id)+`<body style="--accent:${color}"><header><a href="WORLDS.html">OUTRUNNERS</a><a href="ATLAS.html#${id}">Atlas</a><a href="TABLETOP.html">Rules</a><a href="#teams">Rigs</a><a href="#print">Print</a></header>
 <div class="hero"><div><h1>${planet}</h1><p>${intro}</p><nav><a href="index.html?field=${id}">Race ${course} →</a><a href="#track">Inspect the board ↓</a></nav></div></div>
 <main><section class="course" id="track"><div><h2>${course}</h2><p>Start at A–D in gear 1, facing right. Enter the ${gates} gates in order from 1 to 4, then return to green F.</p>
 <div class="route"><img src="print-tracks/${id}.png" alt="Board of ${course}"><svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${highlights}</svg></div>
 <div class="steps switch" role="group" aria-label="Highlight marked hexes">${[['','All'],...themes].map(([k,t])=>`<button data-show="${k}" aria-pressed="${!k}">${t}${k?' · '+tracks[id][k].length:''}</button>`).join('')}</div>
 <a href="print-tracks/${id}-board.pdf">Open full board ↗</a></div>
 <div>${rules.map(([k,v])=>'<p><strong>'+k+'</strong> · '+v+'</p>').join('')}</div></section>
 ${trials[id]?'<section><h3>'+trials[id].title+'</h3><p>'+trials[id].explain+'</p><nav><a href="index.html?field='+id+'&amp;practice=trial">Drive this example →</a></nav></section>':''}
 <div class="reel" aria-hidden="true">${[0,50,100].map(x=>'<div style="background-image:url(art/pieces/'+extra+'.png);background-position:'+x+'% 50%"></div>').join('')}</div>
 <section id="teams"><h2>Starting grid</h2><p>Drive ${field[0].name} against three AI drivers, or choose your own car in the Garage. Each crew brings a 10-point rig and a Signature. Open the parts list to inspect each card.</p>${s.tokens?`<div class="miniatures"><a href="art/pieces/${id}-tokens.png" aria-label="Open the vehicle sheet">${field.map((b,i)=>'<span style="background-image:url(art/pieces/'+id+'-tokens.png);background-position:'+i*100/3+'% center;transform:rotate('+(s.reverse?.includes(i)?180:0)+'deg)"></span>').join('')}</a><p>From left to right, ${field.map(b=>library.parts[b.ids[1]].name).join(' · ')}. Each vehicle takes one hex. On the printed board, use the triangle for its heading. In the prototype, the token follows the frame you equip on any course.</p></div>`:''}${content}
 <h3>Parts from ${planet}</h3><div class="parts">${s.codes.slice(8).map(card).join('')}</div></section>
 <section id="print"><h2>Print and play</h2><p>Print pages 1–14 if you already have hands, cars and rules.${s.tokens?' Include page 15 for the four new vehicle tokens.':''} Print through page 28 for all components. Pages 29–35 provide optional backs. Print at actual size. The four A4 board tiles go together edge to edge, with 25 mm between neighboring hex centers.</p>
 <nav>${['veil','mire','axiom'].includes(id)?'<a href="MIXED.html?crew='+id+'#exchange">Try a parts swap →</a>':''}<a href="index.html?field=visitors&amp;track=${id}">Race mixed rigs →</a><a href="output/pdf/${planet}.pdf">Four-player kit ↓</a><a href="print-tracks/${id}.pdf">Board tiles ↓</a></nav></section>
 </main><footer><a href="WORLDS.html">All worlds</a> &nbsp; · &nbsp; <a href="index.html?field=${id}">Play ${course} →</a></footer>
 <script>for(const b of document.querySelectorAll('[data-show]'))b.onclick=()=>{
 for(const other of document.querySelectorAll('[data-show]'))other.setAttribute('aria-pressed',b===other);
 for(const g of document.querySelectorAll('[data-zone]'))g.style.display=g.dataset.zone===b.dataset.show?'inline':'none';
 };</script></body></html>`);
 pages.push({planet,id,course,guide,color,html});
}
await writeFile('world-data.js','// Generated by build-worlds.mjs\nexport const worldData='+JSON.stringify(worlds,null,2)+';\n');
pages.push({planet:'Brine',id:'brine',course:'The Saltworks',guide:'Cross the salt in a low gear, equip Grip or push your luck at speed.',html:'BRINE.html'},
{planet:'Aerie',id:'aerie',course:'The Bell Run',guide:'Commit to a straight jump or Bank on landing. The third ramp points at a wall.',html:'AERIE.html'});
const order=['veil','mire','axiom','aurum','marrow','laguna','wyrm','nexus','riviera','cinder','bloom','vesper','brine','aerie'];
pages.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
await writeFile('WORLDS.html',head('Worlds',pages[0].id)+`<body><header><a href="index.html">OUTRUNNERS</a><a href="TABLETOP.html">Rules</a><a href="ATLAS.html">Atlas</a><a href="PIECES.html">Cards</a></header>
<main><section><h2>Racing worlds</h2><p>Choose a race to drive against three AI opponents. Open a guide to see the course, four crews and print kit. Mix cards across sets in the Garage.</p><nav><a href="MIXED.html#compare">Compare results →</a><a href="MIXED.html#exchange">Try a parts swap →</a><a href="index.html?track=axiom&amp;rig=Index&amp;rig=Knell&amp;rig=Grits&amp;rig=Splash">Race a robot, a hearse, a fanboat and a jet bike →</a><a href="index.html?track=laguna&amp;rig=Splash&amp;rig=Triumph&amp;rig=Molt&amp;rig=Scuderia">Race a bike, a chariot, a living racer and a roadster →</a><a href="output/pdf/World-cards-4.pdf">Veil, Mire & Axiom cards and tokens ↓</a><a href="output/pdf/World-cards-3.pdf">Aurum, Marrow & Laguna cards and tokens ↓</a><a href="output/pdf/World-cards-2.pdf">Wyrm, Nexus & Riviera cards ↓</a><a href="output/pdf/World-cards.pdf">Cinder, Bloom & Vesper cards ↓</a></nav></section>
${pages.map(({planet,id,course,guide,color,html})=>`<section class="course" style="--accent:${color??'#ffcf73'}"><a href="${html}"><img src="art/furnace-run/tracks/${id}.png" alt="${course}"></a><div><small>${course}</small><h3>${planet}</h3><p>${guide}</p><nav><a href="index.html?field=${id}">Race →</a><a href="index.html?field=visitors&amp;track=${id}">Mixed rigs</a><a href="${html}">Guide</a><a href="output/pdf/${planet}.pdf">Kit ↓</a></nav></div></section>`).join('')}</main></body></html>`);

