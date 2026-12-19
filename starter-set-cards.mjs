import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const cards=[];
const add=(id,name,type,points,count,text,note='')=>cards.push({id,name,type,points,count,text,note});
add('D01','Mara Voss','Driver',2,1,'Boost costs you 1 less heat.','Applies to Burst Reserve too. Minimum cost zero.');
add('D02','Iri Vale','Driver',2,1,'Swerve Left and Swerve Right cost you 1 less heat.');
add('D03','Dax Rook','Driver',1,1,'When ordinary two-car rubbing exchanges headings, keep your incoming heading instead.','The other car receives your incoming heading normally. Damage and severe crashes are unchanged.');
add('D04','Sol Renn','Driver',1,1,'After you actually take a free cleanup upshift earned by Draft, remove 1 heat.','No trigger if the shift is blocked or declined.');
const frame='Base speed 3 · gears 1–5 · heat 6 · hull 6. Four slots: engine, tires, body, utility. Start gear 1.';
add('F01','Arrow','Frame',3,1,'While in top gear, add 1 Forward card to your movement stack.',frame+' Movement 3/4/5/6/8. Top gear remains straight-only.');
add('F02','Switchback','Frame',3,1,'In gear 2, you may include up to three turn cards in your stack.',frame);
add('F03','Bulwark','Frame',3,1,'Your maximum hull is 8.',frame+' Start and recover at modified maximum hull.');
add('F04','Relay','Frame',3,1,'Your heat capacity is 7.',frame+' Overheat above your modified cap.');
add('E00','Stock Engine','Engine',0,4,'No public modifier.');
add('E01','Cooling Engine','Engine',1,2,'Your voluntary Down or Exerted Double Down removes 1 additional heat.','Exertion is paid first. One cooling payment; no forced-downshift cooling.');
add('E02','Efficient Engine','Engine',2,2,'Your ordinary cleanup Up costs 1 less heat.','Does not grant an extra shift.');
add('T00','Standard Tires','Tires / suspension',0,4,'No modifier.');
add('T01','Street Tires','Tires / suspension',1,2,'Swerve Left and Swerve Right cost you 1 less heat.','Reductions stack, minimum zero. Top-gear prohibition remains.');
add('T02','Cornering Tires','Tires / suspension',2,2,'In gears 3 and 4, you may include up to three turn cards in your stack.','No extra movement spaces.');
add('A00','Standard Body','Aero / body',0,4,'No modifier.');
add('A01','Light Armor','Aero / body',1,2,'Your maximum hull increases by 1.','Applies on setup and wreck recovery.');
add('A02','Bumper','Aero / body',2,2,'Reduce your hull loss from the first damaging car-contact substep each cycle by 1.','Automatic. Reset each cycle. Harmless contact does not use it. No protection from walls, heat, or Pulse. Stopping/headings remain.');
add('U00','Empty Utility Mount','Weapon / utility',0,4,'No modifier.');
add('U01','Vent Kit','Weapon / utility',1,2,'Action: remove up to 2 heat. Heat cost 0.','Replaces your ordinary action.');
add('U02','Pulse Emitter','Weapon / utility',2,2,'Action: choose a car in the adjacent hex directly ahead. After action movement, if it remains in that hex, it loses 1 hull. Heat cost 2.','Lock car and hex. Misses still spend heat. Resolve valid shots together after movement; no collision or heading change.');
const tuning=[{name:'Coolant Reserve',text:'Action — once per race: remove up to 3 heat. Heat cost 0.'},{name:'Burst Reserve',text:'Action — once per race: Boost up to two hexes straight ahead instead of one. Heat cost 2; normal Boost modifiers apply.'}];
for(const c of cards)if(c.type==='Engine')c.tuning=tuning;
const builds=[
 {name:'Straight-line racer',color:'Blue',ids:['D01','F01','E02','T00','A01','U02']},
 {name:'Technical racer',color:'Purple',ids:['D02','F02','E01','T02','A01','U01']},
 {name:'Contact racer',color:'Orange',ids:['D03','F03','E01','T01','A02','U02']},
 {name:'Thermal racer',color:'Yellow',ids:['D04','F04','E02','T01','A02','U01']}
];
const inventory=new Map(cards.map(c=>[c.id,c.count]));
for(const b of builds){assert.equal(b.ids.reduce((n,id)=>n+cards.find(c=>c.id===id).points,0),10);for(const id of b.ids){inventory.set(id,inventory.get(id)-1);assert.ok(inventory.get(id)>=0,`Missing copy of ${id}`);}}
assert.equal(cards.length,20);assert.equal(cards.reduce((n,c)=>n+c.count,0),40);
await fs.writeFile('STARTER_CARDS.json',JSON.stringify({version:'0.1',status:'Untested design proposal',pointCap:10,cards,builds},null,2));
import {starterCopy} from './print-copy.mjs';
starterCopy(cards,true);
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const deck=cards.flatMap(c=>Array.from({length:c.count},()=>c));
const render=c=>`<article class="card ${c.type==='Driver'?'driver':c.type==='Frame'?'frame':'part'}"><header><span>${esc(c.type)}</span><b>${c.points} PT</b></header><h2>${esc(c.name)}</h2><p class="rules">${esc(c.text)}</p>${c.note?`<p class="note">${esc(c.note)}</p>`:''}${c.tuning?`<section><strong>Reserve · choose one secretly · once per race</strong>${c.tuning.map(t=>`<p><b>${esc(t.name)}:</b> ${esc(t.text)}</p>`).join('')}<small>Replaces your action. Spend on commitment. No refresh after a wreck. Ordinary engine ability remains.</small></section>`:''}<footer>${c.id} · FIRST GRID · PLAYTEST v0.1</footer></article>`;
let sheets='';for(let i=0;i<deck.length;i+=9)sheets+=`<div class="sheet">${deck.slice(i,i+9).map(render).join('')}</div>`;
await fs.writeFile('STARTER_CARDS.html',`<!doctype html><html lang="en"><meta charset="utf-8"><title>First Grid — printable build cards</title><style>*{box-sizing:border-box}body{margin:0;background:#e9e8e4;color:#18212a;font-family:Arial,sans-serif}.intro{max-width:192mm;margin:20px auto;line-height:1.5}.sheet{display:grid;grid-template-columns:repeat(3,62mm);grid-auto-rows:88mm;gap:3mm;width:192mm;margin:10mm auto;break-after:page}.sheet:last-child{break-after:auto}.card{position:relative;overflow:hidden;background:white;border:1px solid #777;border-radius:3mm;padding:4mm 4mm 8mm;font-size:10pt;line-height:1.25;break-inside:avoid}.card header{display:flex;justify-content:space-between;font-size:8pt;text-transform:uppercase;border-bottom:2px solid #707980;padding-bottom:2mm}.driver header{border-color:#b45a36}.frame header{border-color:#325b9c}.part header{border-color:#568151}h2{font-size:15pt;margin:3mm 0}.rules{font-weight:600;margin:3mm 0}.note{font-size:8pt;color:#465360}.card section{border-top:1px dashed #82909b;padding-top:2mm;margin-top:3mm;font-size:8pt}.card section p{margin:2mm 0}.card section strong{font-size:8pt}.card small{font-size:7pt}.card footer{position:absolute;bottom:3mm;left:4mm;font-size:7pt;color:#596775}@page{size:A4 portrait;margin:8mm}@media print{body{background:white}.intro{display:none}.sheet{margin:0;}.card{border-radius:0}}</style><div class="intro"><p>Historical v0.1 · <a href="STARTER_KIT_CARDS.html">Current starter sheet</a></p><h1>First Grid — 40 build cards</h1><p>Untested four-player starter proposal. Print at 100% on A4: five sheets, 62 × 88 mm cards. Cut around each border. Engine tuning is printed here for testing; cover the chosen option under your frame. This file contains build cards only; movement/action cards and complete set rules are described in STARTER_SET.md.</p></div>${sheets}</html>`);
console.log('20 designs / 40 cards; four 10-point presets fit the included inventory.');
