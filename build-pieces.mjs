import {library,kit} from './prototype-data.js';
import {writeFile,readFile,access} from 'node:fs/promises';
import assert from 'node:assert/strict';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const pics={D01:'mara-voss',D02:'iri-vale',D03:'dax-rook',D04:'sol-renn',D10:'juno',D11:'kit',D12:'vera',D13:'ash',D14:'zed',F01:'afterburn',F02:'needle',F03:'shiftbreaker',F04:'longlight'};
const groups={D:'Driver',F:'Frame',E:'Engine',T:'Tires',A:'Body',U:'Utility',S:'Signature'};
const colors={D:'#78dce1',F:'#ffb262',E:'#ff9167',T:'#d2ed8a',A:'#9cd6ba',U:'#9ecaff',S:'#ffcc65'};
const panels={
 brine:'D24 D25 D26 D27 F14 F15 F16 F17 E07',
 salt:'T07 A13 U10',
 aerie:'D20 D21 D22 D23 F10 F11 F12 F13 T06',
 bells:'E06 A12 U09',
 overpass:'F07 F08 F09 E04 E05 T05 A10 A11 U08',
 power:'E00 E01 E02 E03 T00 T01 T02 T03 T04',
 armor:'A00 A01 A02 A03 A04 A05 A06 A07 A08',
 utility:'A09 U00 U01 U03 U04 U05 U06 U07 F05',
 specials:'S01 S02 S03 S04 S05 S06 S07 S08 S09',
 pilots:'D05 D06 D07 D08 D09 F06 S10'
};
import {readdir} from 'node:fs/promises';
for(const file of (await readdir('planets')).filter(n=>n.endsWith('.json')).sort()){
 const s=JSON.parse(await readFile('planets/'+file,'utf8'));
 const codes=s.codes;
 panels[s.id]=codes.slice(0,9).join(' ');
 panels[s.extra]=codes.slice(9).join(' ');
}
const locations=new Map();
for(const [file,list] of Object.entries(panels))list.split(' ').forEach((id,i)=>locations.set(id,[file,i]));
function tile(file,i,n=3,cls='picture'){
 const size=n===5?100:104;
 return `<div class="tile ${cls}"><img alt="" src="art/pieces/${file}.png" style="width:${size*n}%;height:${size*n}%;left:${(100-size)/2-i%n*size}%;top:${(100-size)/2-Math.floor(i/n)*size}%"></div>`;
}
function art(id){
 if(locations.has(id))return tile(...locations.get(id));
 assert(pics[id],id);
 return `<img class="picture" src="art/furnace-run/${pics[id]}.png" alt="">`;
}
const field=(s,tag='span')=>`<${tag} contenteditable="plaintext-only" spellcheck="false">${esc(s)}</${tag}>`;
function large(id,c,blank=false){
 const g=id[0];
 const image=blank?'<div class="picture empty"></div>':art(id);
 return `<article style="--color:${colors[g]}"><header>${field(groups[g])}${field(blank?'___':g==='S'?'Once per race':c.points+' PT')}</header>
 ${field(c.name,'h3')}${image}<div class="rules">${field(c.text,'div')}</div>
 <footer>${field(blank?'___':id)}<b>OUTRUNNERS</b></footer></article>`;
}
const moves=[['↑','Forward','Drive one hex.',8],['↖','Left','Turn 60° left and drive one hex.',3],['↗','Right','Turn 60° right and drive one hex.',3]];
const actions=[['○','Pass','Drive as planned.'],['Ⅱ','Brake','Skip this card and its turn. Keep facing.',1],
 ['↖','Swerve L','Replace with Left. Exhaust both Swerves.',2],['↗','Swerve R','Replace with Right. Exhaust both Swerves.',2],
 ['↑','Boost','Drive 1 extra straight. Exhaust Boost.',3],['⇖','Draft L','Gap 1 goes left. Otherwise straight. Exhaust both Drafts.'],['⇗','Draft R','Gap 1 goes right. Otherwise straight. Exhaust both Drafts.'],
 ['◇','Utility','Use your equipped Utility action.'],['★','Reserve','Reveal and use your chosen tuning.'],['P','Pit','Commit to service if still in the pit lane.']];
const tuning=[['↑↑','Burst','Exhaust Boost. Drive 2 extra straight. Spend Reserve.',3],['−3','Coolant','Cool 3. Spend Reserve.']];
const handNames=[...moves,...actions,...tuning].map(a=>a[1]);
function small(type,[symbol,name,text,heat]){
 const color={Move:'#74d6ef',Action:'#ff975d',Tuning:'#d4ee86'}[type];
 return `<article style="--color:${color}"><header>${field(type)}${field(heat?'+'+heat+' HEAT':'')}</header>
 <div class="scene">${name?tile('maneuvers',handNames.indexOf(name),4,'') : ''}${field(symbol,'strong')}</div>${field(name,'h3')}<div class="rules">${field(text,'div')}</div></article>`;
}
const back='<img class="back" src="art/pieces/back.png" alt="Card back">';
const player=[...moves.flatMap(([s,n,t,count])=>Array(count).fill(small('Move',[s,n,t]))),...actions.map(a=>small('Action',a)),...tuning.map(a=>small('Tuning',a))];
const loadout=kit.builds.flatMap(b=>b.ids);
const builds=[...loadout,...Object.keys(library.parts).sort().filter(id=>!loadout.includes(id))].map(id=>large(id,library.parts[id]));
const sigs=Object.values(library.signatures).map((c,i)=>large('S'+String(i+1).padStart(2,'0'),c));
assert.equal(player.length,26);
assert.equal(new Set([...builds,...sigs].map(c=>c.match(/<img [^>]+>/)[0])).size,Object.keys(library.parts).length+sigs.length);
const blank=(type)=>small(type,['','','']);
const samples=Object.keys(groups).map(g=>large(g,{name:'',text:''},true));
function sheets(cards,mini=false){
 const n=mini?16:9;
 return repeat(Math.ceil(cards.length/n),i=>`<section class="sheet ${mini?'mini':''}">${cards.slice(i*n,i*n+n).join('')}</section>`);
}
const icon=i=>tile('badges',i,5,'icon');
const labels={Gear:0,Heat:1,Hull:2,Next:3,'Laps done':4,Focus:5,Ammo:6,City:7,Flags:19,Moves:14,Turns:13,Phase:19,Step:14};
const row=(label,values)=>`<div class="row"><b>${icon(labels[label])}${label}</b>${values.split(' ').map(s=>field(s)).join('')}</div>`;
const dash=`<div class="dash">
 ${row('Gear','1 2 3 4 5')}${row('Moves','3 4 5 6 7')}${row('Turns','1 2 2 2 0')}
 ${row('Heat','0 1 2 3 4 5 6 7')}${row('Hull','0 1 2 3 4 5 6 7 8 9 10')}
 ${row('Next','Start 1 2 3 4 Finish')}${row('Laps done','0 1 2 3 4 5')}
 <div class="split">${row('Focus','0 1 2')}${row('Ammo','1 2')}${row('City','1 2 3')}</div>
 ${row('Flags','Free↑ Forced↓ Boost Swerve Draft')}</div>`;
const colors8=['#67caff','#bb8aff','#ff8352','#ffda54','#b7e751','#fb79b6','#eeeef1','#d6905e'];
function cars(tiny=false){
 return `<div class="cars ${tiny?'tiny':''}">${repeat(8,i=>{
 const k=[0,2,1,3,4,5,6,7][i];
 return `<div class="car" style="--color:${colors8[i]}"><i></i><div style="background-position:${k%4*100/3}% ${k<4?0:100}%;transform:rotate(${k===0?0:180}deg)"></div><b>${i+1}</b></div>`;
 })}</div>`;
}
const markers=(values,cls='',icons=[])=>`<div class="markers ${cls}">${values.map((s,i)=>icons.length?`<div class="chip">${icon(icons[i])}${field(s)}</div>`:field(s)).join('')}</div>`;
const personal=`<section class="sheet tools">${dash}
<h3>Dashboard markers</h3>
${markers(['Gear','Heat','Hull','Next','Lap','Focus','Ammo','Ammo','City 1','City 2','City 3','Free ↑','Force ↓','Boost','Swerve','Draft','Pit','Guard','Stop','Wreck','Ready','Spent','Shield','Credit'],'',[0,1,2,3,4,5,6,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22])}
<h3>Concealed choices</h3>
${markers(['—','1','2','3','4','5','6','7','8','—','−1','−2','—','★'],'secret',[...Array(9).fill(23),5,5,5,24,24])}
<p>Hide one target, one Focus cost and one Signature choice together. Use a dash for each unused choice. Reveal with your response.</p></section>`;
const fleet=`<section class="sheet tools"><h3>Car tokens</h3>${cars()}${cars(true)}
<p>The triangle points forward. Use the smaller set for tight spaces. Keep the same numbers throughout the race.</p>
<div class="spill">${['A','B'].map((k,i)=>`<div><div class="hex">${tile('pilots',7+i,3,'road')}<b>${k}</b></div>${markers([k])}</div>`).join('')}</div>
<p>Place the letter on a crowded hex. Move the cars to its enlarged copy and preserve their headings relative to the board.</p>
<div class="turn">${tile('maneuvers',15,4,'lights')}<div>${row('Phase','Plan Reveal Respond Resolve Shift')}${row('Step','1 2 3 4 5 6 7 8')}</div>${markers(['Phase','Step'],'',[19,14])}</div>
</section>`;
const sets=[
 ['hand','Moves, actions & tuning',sheets(player,true)],
 ['mat','Dashboard & markers',personal],
 ['fleet','Cars, shared hexes & turn strip',fleet],
 ['rig','Garage & Signatures',sheets([...builds,...sigs])],
 ['blank','Blank templates',sheets(samples)+sheets(['Move','Action','Tuning'].flatMap(t=>Array(4).fill(blank(t))),true)],
 ['miniBack','Small backs',sheets(Array(16).fill(back),true)],
 ['back','Large backs',sheets(Array(9).fill(back))]
];
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><title>Outrunners • Piece templates</title>
<meta name="viewport" content="width=device-width,initial-scale=1"><style>${await readFile('pieces.css','utf8')}</style>
<nav><h1>Outrunners <em>Furnace Run</em></h1>
<p>Move the Phase marker from Resolve back to Reveal until all stacks are done, then Shift. Print the hand and dashboard once per driver, and the car sheet once per table. The first 24 Garage cards form four complete rigs. Additional designs appear once each. Print extra copies for duplicate builds.</p>
<p>Print single-sided at 100% on A4 with background graphics on and headers off. Small cards measure 44 × 60 mm, large cards 62 × 88 mm. Sleeve matching backs with all hidden choices. Gear 1 clears heat. Apply discounts to printed costs.</p>
<p>Click text to edit before printing. Reload to reset. <a href="TABLETOP.html">Rules</a> · <a href="PLAYER_REFERENCE.html">Reference</a> · <a href="ATLAS.html">Boards</a></p>
<select aria-label="Sheet group">${sets.map(([id,label])=>`<option value="${id}">${label}</option>`).join('')}<option value="all">All sheets</option></select>
<button onclick="window.print()">Print selected sheets</button></nav>
${sets.map(([id,,pages])=>`<main id="${id}">${pages}</main>`).join('')}
<script>
const select=document.querySelector('select');
function show(){for(const group of document.querySelectorAll('main'))group.hidden=select.value!=='all'&&select.value!==group.id}
select.onchange=show;show();
</script></html>`;
for(const [,src] of html.matchAll(/src="([^"]+)"/g))await access(src);
await writeFile('PIECES.html',html);
console.log(player.length,builds.length,sigs.length);
