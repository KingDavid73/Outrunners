import fs from 'node:fs/promises';
import {drivers,builds} from './focus-engine.mjs';
const notes=['Commit secretly. Guard pays only on a hit, before armor.','Spend on a later step. Your Draft still counts if the leader moves.','Burst earns nothing. Keep the usual Swerve limit.','Spend automatically on car contact. Walls and shots bypass this.','Automatic at the end of a firing step. Equip a charged weapon.'];
const colors=['#155886','#007463','#bb4111','#70449b','#95324a'];
const cards=Object.entries(drivers).map(([name,[id,title,gain,pay]],i)=>`
<article style="--ink:${colors[i]}"><header>${id} / DRIVER <b>2 PT</b></header>
<h2>${name}</h2><strong>${title}</strong><p><em>+1</em> ${gain}</p><p><em>−</em> ${pay}</p>
<small>${notes[i]}</small><footer>FOCUS <span>0</span><span>1</span><span>2</span></footer></article>`).join('');
await fs.writeFile('FOCUS.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Furnace Run / Focus drivers</title><style>
@page{margin:10mm}body{max-width:186mm;margin:0 auto;padding:4mm;font:14px/1.33 system-ui;color:#182334}main{display:grid;grid-template-columns:repeat(auto-fit,62mm)}
article{height:88mm;border:1px dashed #85939a;box-sizing:border-box;padding:4mm;display:flex;flex-direction:column;break-inside:avoid;font-size:13px;--ink:#243649}
header,footer{font:bold 11px system-ui;letter-spacing:1px;color:var(--ink)}header{border-bottom:3px solid;padding-bottom:2mm}b{float:right}em,strong{font-weight:800;font-style:normal;color:var(--ink)}h2{font-size:24px;line-height:1;margin:3mm 0 1mm}h1{margin:0}p{margin:2mm 0}small{font-size:11px}footer{margin-top:auto;display:flex;align-items:center;justify-content:space-between}span{border:1px solid;border-radius:50%;width:8mm;text-align:center;line-height:8mm}aside{font-size:12px}a{color:#007463}@media print{body{padding:0}nav{display:none}}
</style><h1>Furnace Run / Focus</h1><nav><a href="TABLETOP.html">Tabletop</a> · <a href="COMBAT.html">Crossfire</a> · <a href="EXPANSION.html">Open Garage</a></nav>
<p>Early single-power trial · <a href="DUAL_FOCUS.html">Current drivers</a>. Use a cube on the circles. Keep Focus across cycles and wrecks.</p>
<main>${cards}<article><header>TABLE REFERENCE</header><h2>Focus</h2>
<p>Start at 0. Cap at 2. Ignore excess gains.</p>
<p>Commit secretly with your response. Spend only Focus already held.</p>
<p>Discounts give no extra action. Boost excludes Burst.</p>
<small>Ash spends on contact before earning at step end. Zed earns before reloading. No extra response window.</small></article></main>
<aside><h3>First race · Foundry Road · One lap · Burst tuning</h3>
${Object.entries(builds).map(([k,v],i)=>'<div><strong>'+['Kit','Vera','Zed','Ash'][i]+' / '+k+'</strong> &nbsp; '+v+'</div>').join('')}
<p>Use Tabletop 0.6 and Crossfire with 3 heat for Boost. Codes list frame, engine, tires, body and utility. Swap Juno in for any driver next race. Try leaving the cars in place and passing only the drivers.</p></aside></html>`);
