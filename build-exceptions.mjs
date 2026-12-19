import fs from 'node:fs/promises';
import {cards} from './exception-engine.mjs';
const style=(await fs.readFile('DUAL_FOCUS.html','utf8')).split('<style>')[1].split('</style>')[0];
const colors={Speed:'#a83b14',Handling:'#096463',Hunter:'#842041',Express:'#405d21',Tank:'#374878'};
const deck=Object.entries(cards).map(([rig,[name,text,note]],i)=>`
<article style="--ink:${colors[rig]}"><header>S${String(i+6).padStart(2,'0')} / SIGNATURE <b>1 × RACE</b></header>
<h2>${name}</h2><p>${text}</p><small>${note}</small><footer>${rig.toUpperCase()} · ${["Redline","Full Send","Last Stand"].includes(name)?"ACTIVE THIS CYCLE":"FLIP ON USE"}</footer></article>`).join('');
await fs.writeFile('EXCEPTIONS.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Furnace Run / Signatures II</title>
<style>${style}article p{margin:4mm 0;font-size:14px}article small{font-size:12px}footer{border-top:1px solid;padding-top:3mm}article:last-child p{margin:2mm 0;font-size:13px}</style>
<h1>Furnace Run / Signatures II</h1><nav><a href="SIGNATURES.html">Original cards and rigs</a> · <a href="DUAL_FOCUS.html">Drivers</a> · <a href="STOMPY.html">Stompy</a></nav>
<p>Replace the original Signature. Keep your Reserve. Start face up. Once spent, a card stays spent even after a wreck.</p>
<main>${deck}<article><header>TABLE REFERENCE</header><h2>Timing</h2>
<p>Play Perfect Line openly before revealing a move. Reorder in secret.</p>
<p>Otherwise hide a coin with your response. Reveal together. Apply before actions.</p>
<p>Turn cycle powers sideways until they end. Flip spent cards face down.</p>
<small>Only running cars can activate. Normal costs and limits apply unless changed here.</small></article></main>
<aside><h3>First test · Four cars · One lap</h3>
<p>Try Perfect Line on Handling and Overdrive on Hunter. Use the same grid twice. In the second race, hold one power until cycle five. Track whether it changed the line, saved an action or went unused.</p>
<p>Full Send keeps future cards and bonus movement after contact. It never replays a canceled hex. Last Stand must be active before damage. Redline expires before shifting.</p></aside></html>`);
