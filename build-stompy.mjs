import fs from 'node:fs/promises';
import {garage} from './stompy-engine.mjs';
const style=(await fs.readFile('DUAL_FOCUS.html','utf8')).split('<style>')[1].split('</style>')[0];
import {heavy as cards} from './printed-parts.mjs';
const deck=cards.map(([id,slot,cost,name,rule,note])=>`<article style="--ink:#385c26"><header>${id} / ${slot.toUpperCase()} <b>${cost} PT</b></header><h2>${name}</h2><p>${rule}</p><small>${note}</small><footer>FURNACE RUN &nbsp; / &nbsp; STOMPY</footer></article>`).join('');
await fs.writeFile('STOMPY.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Furnace Run / Stompy</title><style>${style}article p{margin:5mm 0;font-size:14px}article small{font-size:12px}</style>
<h1>Furnace Run / Stompy</h1><nav><a href="DUAL_FOCUS.html">Ash and Mammoth</a> · <a href="TABLETOP.html">Tabletop</a> · <a href="COMBAT.html">Crossfire</a></nav>
<p>Pick one heavy build for the fourth seat. Use Tabletop 0.6, 3 heat for Boost and one Burst per race.</p>
<main>${deck}</main><aside><h3>Four-car test · 10 points each</h3>
${Object.entries(garage).map(([k,v])=>'<div><strong>'+k+'</strong> &nbsp; '+v+'</div>').join('')}
<p>Both heavies use Ash and have no weapon. Express uses Mammoth to hold its line. Tank uses Rolling Fortress to absorb hits. Use the other three cars as rivals. Codes list driver, frame, engine, tires, body and utility.</p>
<p>Try a second race with the same starting positions. Change only when the heavy car uses Burst. Did it gain clear road, lose bonus movement to contact, or finish with Burst unused?</p></aside></html>`);
