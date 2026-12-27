import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {resolveTick,submitPlans} from './prototype-engine.js';
import {library} from './prototype-data.js';
import {northBasin,practicePlans} from './brine-practice.js';
import {boards} from './table-assets.js';
import {brineField} from './garage-stats.js';
import {brineParts} from './printed-parts.mjs';
import {card,crewSections,guideStyles} from './expansion-guide.mjs';

const field=brineField.map(name=>({name,...library.presets[name]}));
const notes=[
 ['Paz marks out the salt road for the dredgers. Her crew bets on how many of her own flags she’ll clip in the Jackrabbit. Last year she got every one.',
  'Paz brings Grip, leaving the tire slot free for Street Tires. Stack three turns in gear 3 or 4 and save Hairpin for the merge. A Rub in gears 1–3 costs hull but the Rib Cage keeps you pointing down the road.'],
 ['Orris built Ironclad out of a machine that used to pull ferries off the flats. The towing winch is still on the back. He brought the second and third place cars home on it last year.',
  'Light Armor brings Ironclad to 8 hull. Its heat cap is only 5. Use Vent before you need the room. Orris cools at each gate, and the Tide Turbine cools 2 more if you earn and use a Free Up from Draft.'],
 ['Kara sold both sets of salt tires to buy the cannon on Sawtooth. The harbormaster makes her leave it on the dock the other 364 days of the year.',
  'Drive the narrow south crossing in gear 2 and line up a shot on the car in front. Or save Redline for a fast crossing. It prevents new overheating for the rest of the cycle, even without Grip.'],
 ['The race office has issued the same number to Lumen for sixty years. Every time anyone asks about it, a different voice comes over the radio.',
  'The Glass Eel can turn three times in gear 2. Use the outside lane to set up the next straight. If traffic closes in, play Perfect Line before a reveal to reorder the movement cards still face down.']
];
const extras=brineParts.filter(([id])=>!['D','F'].includes(id[0])).map(([id])=>card(id)).join('');
const [w,h,ox,oy]=boards.brine;
const pt=c=>[ox+(c.q+c.r/2)*25,oy+c.r*25*Math.sqrt(3)/2].join(' ');
const routes=[
 ['cut','Stock tires','#ff9c60','Five Forward cards cut straight across the salt. The third payment goes over the cap. Lose 1 hull and mark Down. Finish the stack before shifting.'],
 ['grip','Salt Cleats','#83f4d6','Keep all five Forward cards and change only the tires. Each orange hex costs 1 heat. You reach the same spot with enough room to shift Up.'],
 ['pave','Pavement','#f8d473','Turn left, go straight, then turn right onto the causeway. Spend two turns and keep your engine cool. You still have the bend into gate 1 ahead of you.']
];
function demo([key,name,color,description],i){
 let race=submitPlans(northBasin(key));
 const path=[race.cars[0]];
 for(let n=0;n<5;n++){
  race=resolveTick(race).race;
  path.push(race.cars[0]);
 }
 const end=path.at(-1);
 assert.deepEqual([end.hull,end.heat,end.forcedDownshift],[[5,6,true],[6,5,false],[6,2,false]][i]);
 const segments=[];
 const steps=path.map((c,n)=>{
  const p=pt(c);
  const segment=n?'<path d="M'+pt(path[n-1])+' L'+p+'" stroke="#051519" stroke-width="4"/><path d="M'+pt(path[n-1])+' L'+p+'" stroke="currentColor" stroke-width="2"/>':'';
  segments.push(`<g data-at="${n}">${segment}</g>`);
  return `<g data-at="${n}"><g transform="translate(${p})"><path d="M-7 -6H3L10 0L3 6H-7Z" transform="rotate(${c.facing*60})" fill="currentColor" stroke="#0a1a1c" stroke-width="1"/><text y="2.6" font-size="7.5" font-weight="800" fill="#0a1a1c" text-anchor="middle">${n||'S'}</text></g></g>`;
 }).join('');
 const stats=path.map((c,n)=>`<span ${n!==5?'hidden':''} data-step="${n}">Heat ${c.heat}/6 &nbsp; · &nbsp; Hull ${c.hull}/6${c.forcedDownshift?' &nbsp; · &nbsp; Forced Down':''}</span>`).join('');
 return `<article class="course line" style="--car:${color}" data-line="${key}" ${i?'hidden':''}>
 <svg viewBox="222 45 220 122" role="img" aria-label="${name} route from the fork toward gate 1">
 <image width="${w}" height="${h}" href="art/table/brine.png" preserveAspectRatio="none"/>${segments.join('')}${steps}</svg>
 <div><h3>${name}</h3><div class="stack">${[...practicePlans[key]].map((m,n)=>'<span data-card="'+(n+1)+'">'+({F:'↑',L:'↖',R:'↗'})[m]+'</span>').join('')}</div>
 <strong>${stats}</strong><p>${description}</p></div></article>`;
}
await writeFile('BRINE.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Outrunners · Brine</title>
<style>${guideStyles('brine')}
body{background:#101f23}h1{color:#fff2d8;text-shadow:6px 6px 0 #ab4121}
.hero{background-image:linear-gradient(90deg,#061d24f7,#061b25a6 40%,transparent 81%),url('art/furnace-run/tracks/brine.png');border-color:#ec9252}
.hero p{max-width:430px}.hero nav a:first-child,.routes button[aria-pressed=true]{background:#85f1d6;border-color:#85f1d6}
.line{background:#182f32;gap:20px;color:var(--car);border-bottom:3px solid var(--car)}
.line>div{padding:18px 20px 18px 0}.line p{color:#e1eceb}.routes{gap:10px}
.stack{display:flex;gap:6px;margin:16px 0}.stack span{display:grid;place-items:center;border:1px solid currentColor;width:34px;height:44px;border-radius:3px;font:bold 24px system-ui}
.stack .now{color:#092325;background:var(--car)}[hidden]{display:none!important}
.actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center}.actions .steps{margin:0}.actions{margin-top:18px}
.actions a{font-weight:bold}strong{letter-spacing:.02em}
@media(max-width:800px){.line>div{padding:0 18px 18px}.hero{background-image:linear-gradient(90deg,#09242ae8,#081b2580),url('art/furnace-run/tracks/brine.png')}.steps button{padding:8px 10px}.line{gap:14px}.actions{gap:16px}}
</style></head>
<body><header><a href="index.html">OUTRUNNERS</a><a href="ATLAS.html#brine">Atlas</a><a href="TABLETOP.html#physical-13-brine">Rules</a><a href="#crews">Builds</a><a href="#print">Print</a></header>
<div class="hero"><div><h1>Brine</h1>
<p>Once a year Brine’s three moons draw the tide low enough to strand the ferries. The captains sell seats on the upper decks. Below them, the salt crews race between the ribs of fossil whales for the Last Anchor, cast from the brass fittings of the first ferry to run aground.</p>
<nav><a href="index.html?field=brine">Race The Saltworks →</a><a href="#practice">Try the crossing ↓</a></nav></div></div>
<main><section class="course"><div><h2>The Saltworks</h2><a href="print-tracks/brine-board.pdf"><img src="print-tracks/brine.png" alt="Map of The Saltworks. The north shortcut has three orange hexes. The south shortcut has four. Open the full board."></a></div>
<div><p>Start facing right in gear 1. Enter teal zones 1–4 in order, then return to green F. Start with one lap. Watch the fork after gate 2. The pavement bends south. The salt road cuts straight across.</p>
<p><strong>Rough</strong> · Each orange crystal hex you enter costs 2 heat in gears 3–5. Gears 1–2 cross free. You can always take the paved road around.</p>
<p><strong>Grip</strong> · Paz Flint, Ironclad or Salt Cleats cuts that cost to 1 heat per hex. One copy is enough. Use the gear and heat gauges already on your dashboard.</p>
<p>Check contact first. Pay for every Rough hex you enter and survive, including bonus moves. Brake and standing still cost no terrain heat. <a href="TABLETOP.html#physical-13-brine">Full timing rules</a></p></div></section>
<section id="practice"><h2>North basin</h2><p>Start at S in gear 3 with 2 heat and 6 hull. Pass on every reveal. Choose a line and step through the five movement cards to see where the heat goes.</p>
<div class="steps routes" role="group" aria-label="Choose a route">${routes.map(([id,label],i)=>'<button data-route="'+id+'" aria-pressed="'+(i===0)+'">'+label+'</button>').join('')}</div>
<div aria-live="polite">${routes.map(demo).join('')}</div>
<div class="actions"><div class="steps" role="group" aria-label="Show progress after each card">${['Start','1','2','3','4','5'].map((label,i)=>'<button data-at-step="'+i+'" aria-pressed="'+(i===5)+'">'+label+'</button>').join('')}</div>
<a id="drive-example" href="index.html?field=brine&amp;practice=rough">Drive this example →</a></div></section>
<section id="crews"><h2>The salt crews</h2><p>Each rig costs 10 points and carries one Signature. Open the list under each build for the rest of its cards. Try trading parts with <a href="AERIE.html">Aerie</a> in the Garage.</p>${crewSections(field,notes)}
<h3>Parts from Brine</h3><div class="parts">${extras}</div></section>
<section id="print"><h2>Print and play</h2><p>The <a href="output/pdf/Brine.pdf">four-player kit</a> includes the board, rules, four rigs, dashboards, cars, tokens and hands. Print pages 1–14 if you already have hands, cars and rules. The board takes four landscape A4 sheets at 100%. Check the 50 mm mark before trimming.</p>
<p><a href="print-tracks/brine.pdf">Board and assembly guide</a> &nbsp; · &nbsp; <a href="print-tracks/brine-board.pdf">Single 542 × 376 mm sheet</a> &nbsp; · &nbsp; <a href="PIECES.html">All cards</a></p>
<p>In the one-lap simulation, the south bypass drew 25% of cars with Rough active and 8% with free crossings. Third finished within two cycles of first in 339 of 352 races. At the table, watch whether anyone chooses the long road when Dredger takes the shortcut.</p></section>
</main><footer><a href="index.html?field=brine">Drive Sandrail against three AI opponents →</a></footer><script>
const all=s=>document.querySelectorAll(s);
for(const b of all('[data-route]'))b.onclick=()=>{
 for(const a of all('[data-route]'))a.setAttribute('aria-pressed',a===b);
 for(const el of all('[data-line]'))el.hidden=el.dataset.line!==b.dataset.route;
 document.getElementById('drive-example').href='index.html?field=brine&practice=rough&route='+b.dataset.route;
};
function show(step){
 for(const b of all('[data-at-step]'))b.setAttribute('aria-pressed',+b.dataset.atStep===step);
 for(const g of all('[data-at]'))g.style.display=+g.dataset.at<=step?'':'none';
 for(const c of all('[data-card]'))c.classList.toggle('now',+c.dataset.card===step);
 for(const s of all('[data-step]'))s.hidden=+s.dataset.step!==step;
}
for(const b of all('[data-at-step]'))b.onclick=()=>show(+b.dataset.atStep);
show(5);
</script></body></html>`);

