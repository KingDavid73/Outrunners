import fs from 'node:fs/promises';
import {rigs} from './expansion-engine.mjs';
import {expansion as cards} from './printed-parts.mjs';
const style=(await fs.readFile('COMBAT.html','utf8')).split('<style>')[1].split('</style>')[0];
const deck=cards.map(([id,name,slot,points,text,note])=>`<article><header>${id} · ${slot} · ${points} PT</header><h2>${name}</h2><p>${text}</p><small>${note}</small></article>`);
const builds=Object.entries(rigs).map(([k,v])=>'<tr><th>'+k+'</th><td>'+v+'</td></tr>').join('');
await fs.writeFile('EXPANSION.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Furnace Run • Open Garage</title><style>${style}
article{font:10.5pt/1.28 system-ui;padding:4mm}h2{font-size:15pt;margin:3mm 0}article small{font-size:9pt;color:#354854}td,th{padding:4px 10px;text-align:left;border-bottom:1px solid #aaa}section{break-before:page}@media print{section{font-size:9pt}section p{margin:2mm 0}section h3{margin:3mm 0}article{height:88mm}body>p{display:none}body>h1{font-size:13pt}}h1{font-size:18pt}header{font-size:9pt}</style>
<h1>Furnace Run / Open Garage</h1><nav><a href="TABLETOP.html">Tabletop rules</a> · <a href="COMBAT.html">Crossfire</a> · <a href="STARTER_KIT_CARDS.html">Starter</a></nav>
<main>${deck.slice(0,6).join("")}</main><section><main>${deck.slice(6).join("")}<article><header>DRIVER REFERENCE</header><h2>Focus</h2><p>Start at 0. Move a cube as you earn or spend Focus.</p><h2>□ 0　　 □ 1　　 □ 2</h2><small>Guard applies once per volley, before armor. Commit with 1 Focus already available. Pay only on a hit.</small></article></main>
<h1>Garage sheet • 10 points per car</h1><p>Use tabletop 0.6 and Crossfire. Boost and Burst cost 3 heat before discounts. Replace existing components in their slots. T03 occupies Tires / suspension. The presets below all cost 10 points.</p>
<table><tr><th>Rig</th><th>Driver · frame · engine · tires · body · utility</th></tr>${builds}</table>
<h3>Timing</h3><p>Use the usual secret action. Juno places a concealed marker under that card for Guard, free Boost or neither. Flip with the action. No one gets to respond again. A Predator credit pays before Focus. Ordinary Boost still uses your response. Refreshing it does not move the car immediately.</p>
<p>After all movement, determine valid hits. If you chose Guard, spend 1 available Focus against an incoming hit, then apply armor to the combined volley. A damaging shot means your shot hit a car that lost hull in this volley. All contributing shooters qualify. Fully absorbed volleys grant no rewards. Apply all damage before rewarding survivors.</p>
<p>Reset once-per-cycle parts at cleanup. Leave spent Reactive Armor sideways until its checkpoint. Use a single marker for an unspent Predator reward. A checkpoint can refresh armor before shots resolve. Wreck recovery never refreshes ammunition or armor.</p>
<p>To start, race Speed, Handling, Ace and Predator. Rotate the Hunter seat through the other attack builds. To test defense, race Shield against Speed, Hunter and Sniper. Substitute parts using spare printed copies as needed.</p></section></html>`);
