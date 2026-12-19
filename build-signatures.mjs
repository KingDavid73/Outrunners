import fs from 'node:fs/promises';
import {cards,garage} from './signature-engine.mjs';
const style=(await fs.readFile('DUAL_FOCUS.html','utf8')).split('<style>')[1].split('</style>')[0];
const colors={Speed:'#a83b14',Handling:'#096463',Hunter:'#842041',Express:'#405d21',Tank:'#374878'};
const deck=Object.entries(cards).map(([rig,[name,text,note]],i)=>`
<article style="--ink:${colors[rig]}"><header>S0${i+1} / SIGNATURE <b>1 × RACE</b></header>
<h2>${name}</h2><p>${text}</p><small>${note}</small><footer>${rig.toUpperCase()} · ${["Redline","Full Send","Last Stand"].includes(name)?"ACTIVE THIS CYCLE":"FLIP ON USE"}</footer></article>`).join('');
await fs.writeFile('SIGNATURES.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Furnace Run / Signatures I</title>
<style>${style}article p{margin:4mm 0;font-size:14px}article small{font-size:12px}footer{border-top:1px solid;padding-top:3mm}article:last-child p{margin:2mm 0;font-size:13px}</style>
<h1>Furnace Run / Signatures I</h1><nav><a href="DUAL_FOCUS.html">Drivers</a> · <a href="STOMPY.html">Stompy</a> · <a href="COMBAT.html">Crossfire</a></nav>
<p>Start with one public Signature per car. Rig labels suggest pairings. Keep your Reserve.</p>
<main>${deck}<article><header>TABLE REFERENCE</header><h2>Timing</h2>
<p>Hide a coin under your chosen response to use your Signature. Reveal together.</p>
<p>Flip the Signature face down when legally declared. It stays spent through wrecks and lap changes.</p>
<p>Express and Tank may pair theirs with Pass. No extra action or reply.</p>
<small>Running cars only. Tank must have missing hull. Pay normal costs unless the card says otherwise.</small></article></main>
<aside><h3>First grid · One lap · 3 heat for Boost</h3>
${Object.entries(garage).map(([k,v])=>'<div><strong>'+k+'</strong> &nbsp; '+v+'</div>').join('')}
<p>Use Speed, Handling, Hunter and one heavy. Keep the grid for a second race. Pick one driver to change timing. Ask what they expected to happen and what the other racers did instead.</p></aside></html>`);
