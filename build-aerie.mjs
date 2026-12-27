import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library} from './prototype-data.js';
import {thirdRamp} from './aerie-practice.js';
import {card,crewSections,guideStyles} from './expansion-guide.mjs';
import {boards} from './table-assets.js';
import {aerieField} from './garage-stats.js';
import {aerieParts} from './printed-parts.mjs';

const field=aerieField.map(name=>({name,...library.presets[name]}));
const notes=[
 ['Sela used to drop letters through the slots in the tower roofs. She still flies Sunskate low enough to cut the strings on the festival kites.','Street Tires cut the cost of Bank to 1 heat above first gear. Save Hairpin to Bank for free and keep Swerve ready. Sunskate stacks eight Forward cards in fifth gear.'],
 ['Bront’s crew hauled the first bell up to the west tower in Belfry. The two smaller bells on its exhaust pipes still ring when the truck lands.','Bront launches straight for free. Weather Vane and Bront each cool 1 at a required checkpoint. Boost early to reach the arrows, then use the next Forward to Launch.'],
 ['Tavi races the storm front in from the sea. The split tail on Forktail came from a pair of broken harbor vanes. Each fin can fold down on its own.','Bank to line up a cannon shot on the following reveal. Perfect Line lets you reorder the cards still in your stack. Leave a Forward for the next ramp.'],
 ['Nox ran the night mail before the towers had lamps. The brass plate under Moon Moth still bears the marks of every landing he made by ear.','Launch straight for free or thread the lower bend with three turns in gear 2. Keel Guard cuts a severe impact by 1 hull. You still stop.']
];
const crews=crewSections(field,notes);
// Teach both outcomes from live rules. Keep the exported guide usable from disk.
function drive(action){
 let r=thirdRamp();
 const path=[r.cars[0]];
 for(const move of [action,'pass','pass']){
  r.cars[0].action=move;
  r=E.resolveTick(r).race;
  path.push(r.cars[0]);
 }
 return path;
}
const [w,h,ox,oy]=boards.aerie;
const pt=({q,r})=>[ox+(q+r/2)*25,oy+r*25*Math.sqrt(3)/2];
const locate=c=>pt(c).join(' ');
const pass=drive('pass'),bank=drive('right');
assert.ok(pass[3].stalled&&pass[3].hull===4);
assert.ok(!bank[3].stalled&&bank[3].hull===5&&bank[3].r===3);
assert.ok(E.same(pass[1],bank[1]));
const line=(path,color)=>`<path d="M${path.map(locate).join(' L')}" stroke="#091720" stroke-width="4" fill="none"/><path d="M${path.map(locate).join(' L')}" stroke="${color}" stroke-width="2.4" fill="none"/>`;
const token=(c,k,color)=>`<g transform="translate(${locate(c)})"><path transform="rotate(${c.facing*60})" d="M-7 -7H4L12 0L4 7H-7Z" fill="${color}" stroke="#0b1c2c" stroke-width=".9"/><text text-anchor="middle" font-size="8" font-weight="bold" y="2.8" fill="#0b1c2c">${k}</text></g>`;
const demo=(path,success)=>{
 const col=success?'#91f1db':'#ff9a72';
 const impact=E.destination(path[2],'F');
 return `<article class="example" style="--car:${col}"><svg viewBox="99 197 218 154" role="img" aria-label="${success?'Bank right and continue northwest':'Launch straight and stop at the wall'}">
 <image width="${w}" height="${h}" href="art/table/aerie.png" preserveAspectRatio="none"/>
 <g data-at="1">${line(path.slice(0,2),col)}</g>
 ${path.slice(2,success?4:3).map((_,i)=>'<g data-at="'+(i+2)+'">'+line(path.slice(i+1,i+3),col)+'</g>').join('')}
 ${path.slice(1,success?4:3).map((c,i)=>'<g data-at="'+(i+1)+'">'+token(c,i+1,col)+'</g>').join('')}
 ${success?'':'<g data-at="3" transform="translate('+locate(impact)+')"><circle r="8" fill="#391d18"/><path d="M-4 -4L4 4M-4 4L4 -4" stroke="'+col+'" stroke-width="2.4"/></g>'}
 </svg><div><h3>${success?'Bank right':'Pass'}</h3><p>${success?'Swerve right on the first reveal. Land facing northwest. Pass twice and drive up the approach to gate 4.':'Pass on all three reveals. Land facing west. The second card drives one hex. The last hits the wall and costs 1 hull.'}</p>
 <strong>${path.at(-1).hull} hull left &nbsp; · &nbsp; ${success?'Swerve spent':'Stopped'}</strong></div></article>`;
};
const extras=aerieParts.filter(([id])=>!['D','F'].includes(id[0])).map(([id])=>card(id)).join('');
await writeFile('AERIE.html',`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Outrunners · Aerie</title>
<style>${guideStyles('aerie')}</style></head>
<body><header><a href="index.html">OUTRUNNERS</a><a href="ATLAS.html#aerie">Atlas</a><a href="TABLETOP.html">Rules</a><a href="#crews">Builds</a></header>
<div class="hero"><div><h1>Aerie</h1>
<p>Every morning the fog rises through the bell towers of Aerie. The first couriers steered by ear. Their grandchildren built ramps above the cloud line and started racing for the right to carry the first mailbag.</p>
<nav><a href="index.html?field=aerie">Race the Bell Run →</a><a href="output/pdf/Aerie.pdf">Print the kit ↓</a></nav></div></div>
<main><section class="course"><div><h2>The Bell Run</h2><a href="print-tracks/aerie-board.pdf"><img src="print-tracks/aerie.png" alt="Four ramps, starting grid, four purple gates and a green finish in the west tower district. Open the full board."></a></div>
<div><p>Start facing right. Enter gates 1–4 from outside each purple zone, then enter green F. The first ramp crosses a gap. Take the lower bend if you want to stay on the road.</p>
<p><strong>Launch</strong> · Start on the arrows facing their direction. Reveal Forward and choose Pass. Pay 1 heat and land on the ring three hexes ahead. First gear, Bront or Lift Fan makes this free.</p>
<p><strong>Bank</strong> · With Sela Quill or Forktail, choose Swerve instead. Pay only its usual cost. Jump to the same ring, turn 60° on landing, then resolve contact. Exhaust Swerve as usual. Fifth gear forbids it.</p>
<p>Skip both intervening hexes. All cars land or drive together. Other responses use the road. <a href="TABLETOP.html#physical-12-aerie">Full rules</a></p></div></section>
<section><h2>After gate 3</h2><p>Kestrel faces west on the third ramp in gear 1. Three Forward cards are locked in. Compare the same stack with two different responses on the first card. The numbers show where each card takes you.</p>
<div class="steps" role="group" aria-label="Compare the two stacks">${['Start','Card 1','Card 2','Card 3'].map((label,i)=>'<button type="button" aria-pressed="'+(i===3)+'">'+label+'</button>').join('')}</div>
<div class="examples">${demo(pass,false)}${demo(bank,true)}</div>
<nav><a href="index.html?field=aerie&amp;practice=bank">Drive this example →</a></nav><p>On the first ramp, try this from slot A. Fill the stack with Forward. Pass twice. On card three, compare the heading shown for Pass with the one shown for Swerve Right. You can undo the step to try the other line.</p></section>
<section id="crews"><h2>Four courier crews</h2><p>Each build uses six public cards and a once-per-race Signature. Open a card to read it. In the Garage, you can swap any piece with one from an older set.</p>${crews}
<h3>Parts from Aerie</h3><div class="parts">${extras}</div></section>
<section><h2>Print and play</h2><p>The <a href="output/pdf/Aerie.pdf">four-player kit</a> includes the rules, hands, cars, tokens and dashboards. If you have base hands and cars, print pages 1–14. The board uses four landscape A4 sheets at actual size. Check the 50 mm mark before trimming.</p>
<p><a href="print-tracks/aerie.pdf">Board and assembly guide</a> &nbsp; · &nbsp; <a href="print-tracks/aerie-board.pdf">Single 542 × 376 mm sheet</a> &nbsp; · &nbsp; <a href="PIECES.html">All cards</a></p></section>
</main><footer><a href="index.html?field=aerie">Play as Kestrel against three AI drivers →</a></footer><script>
const steps=[...document.querySelectorAll('.steps button')];
steps.forEach((b,i)=>b.onclick=()=>{
 steps.forEach(button=>button.setAttribute('aria-pressed',button===b));
 for(const g of document.querySelectorAll('[data-at]'))g.style.display=Number(g.dataset.at)>i?'none':'';
});
</script></body></html>`);

