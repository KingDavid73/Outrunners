import fs from 'node:fs/promises';
import {drivers,builds} from './dual-engine.mjs';
const style=(await fs.readFile('FOCUS.html','utf8')).split('<style>')[1].split('</style>')[0];
const colors=['#155886','#007463','#bb4111','#70449b','#95324a'];
const cards=Object.entries(drivers).map(([name,[id,title,gain,low,high]],i)=>`
<article style="--ink:${colors[i]}"><header>${id} / DRIVER <b>2 PT</b></header>
<h2>${name}</h2><strong>${title}</strong><p><em>+1</em> ${gain}</p><p><em>−1</em> ${low}</p><p><em>−2</em> ${high}</p>
<small>${['Commit Guard secretly. Pay only on a hit, before armor.','Use a later Boost. Check each hex separately.','Use a legal Swerve.','Spend 1 on contact or 2 at step end after gaining.','After firing, gain first. Spend only if you survive.'][i]}</small><footer>FOCUS <span>0</span><span>1</span><span>2</span></footer></article>`).join('');
await fs.writeFile('DUAL_FOCUS.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Furnace Run / Dual Focus</title><style>${style}
article p{line-height:1.25;margin:1.6mm 0}article em{display:inline-block;min-width:5mm}article small{margin-top:1mm}
</style><h1>Furnace Run / Dual Focus</h1>
<nav><a href="TABLETOP.html">Tabletop</a> · <a href="COMBAT.html">Crossfire</a> · <a href="EXPANSION.html">Open Garage</a></nav>
<p>One driver per car. Start at 0 Focus. Keep up to 2 across cycles and wrecks. Spend at most once per step.</p>
<main>${cards}<article style="--ink:#356425"><header>F05 / FRAME <b>3 PT</b></header><h2>Mammoth</h2><strong>7 hull · 6 heat</strong>
<p>On a Rub, keep your heading and remaining bonus moves.</p>
<p>Take normal damage. The other car follows normal contact rules.</p>
<small>If two Mammoths Rub, both keep their headings.</small>
<footer>HEAVY FRAME</footer></article></main>
<aside><h3>Response timing</h3>
<p>Juno, Kit and Vera secretly commit a power with a legal response. Reveal together. Pay from Focus held at commitment. Boost means ordinary Boost. No extra response. Ash and Zed choose when their effects occur. Finish all damage before repairs or reloads. Respect hull, heat and ammo limits.</p>
<strong>First grid · Tabletop 0.6 · Boost costs 3 heat · Burst tuning</strong>
${Object.entries(builds).slice(0,4).map(([k,v],i)=>'<div>'+['Kit','Vera','Zed','Ash'][i]+' / '+k+' &nbsp; '+v+'</div>').join('')}
<p>Try Juno in any seat next race. Light Armor gives Mammoth 8 hull in this build.</p></aside></html>`);
