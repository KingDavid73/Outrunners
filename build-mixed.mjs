import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {tracks,library} from './prototype-data.js';
import {visitors} from './visitors.js';
import {guideStyles,crewSections} from './expansion-guide.mjs';
import {matrix} from './playtest/compatibility/summary.mjs';
import {crews,exchangeGrid} from './exchange.js';
const tests=JSON.parse(await readFile('playtest/compatibility/exchange.json','utf8'));
const trades=tests.rows.map(({group,circuit,mode,rigs,trials})=>{
 assert.deepEqual(exchangeGrid(group,mode).map(b=>b.ids),rigs.map(b=>b.ids));
 const firsts=rigs.map((_,i)=>trials.reduce((sum,t)=>sum+t.wins[i],0));
 return {group,circuit,mode,firsts,n:trials.length,drivers:rigs.map(b=>library.parts[b.ids[0]].name),
  parts:[0,3].map(i=>rigs[i].ids.slice(0,4).map(k=>({id:k,name:library.parts[k].name})))};
});
const crewOptions=Object.keys(crews).map(k=>'<option value="'+k+'">'+k[0].toUpperCase()+k.slice(1)+'</option>').join('');

const data=JSON.parse(await readFile('playtest/compatibility/results.json','utf8'));
assert.deepEqual(data.presets,library.presets);
assert.ok(!data.records.some(r=>r.error));
const csv=matrix(data);
assert.equal(csv,(await readFile('playtest/compatibility/wins.csv','utf8')).replaceAll('\r',''));
const scores=csv.trim().split('\n').slice(1).map(line=>line.slice(1,-1).split('","'));
const lineups={};
for(const [key,field] of Object.entries(data.fields)){
 if(['kit','basic'].includes(key))continue;
 field.forEach((name,i)=>{
  const builds=lineups[name]??={};
  builds[key.startsWith('mix')?'mixed':'same']=field.slice(i).concat(field.slice(0,i));
 });
}
assert.deepEqual(Object.keys(lineups).sort(),Object.keys(library.presets).sort());
for(const b of Object.values(lineups))assert.ok(b.mixed?.length===4&&b.same?.length===4);
const notes=[
 ['Use a cheaper Swerve to reach a flower on Bloom or time a Boost to pass through a portal on Nexus.','Burst · Graft on Bloom, Plated on Cinder and Sync on Nexus. Moonsteel Rims cool 1 at a required checkpoint on any track.'],
 ['Try Lucia in fourth gear on Riviera. Switch the same car to Wyrm and aim for a Rune with Boost already spent.','Coolant · Heel-toe on Riviera, Sync on Nexus, Grip on Brine and Spellbound on Wyrm. Required checkpoints cool 2 and ready Reactive Armor.'],
 ['Sela can Bank off an Aerie ramp. On Vesper the Icebreaker turns before it moves. On either course, check where your target will end up before firing.','Burst · Bank on Aerie and Studs on Vesper. Seeker has two charges, and Heavy Round adds 2 damage once per race.'],
 ['Keep Ash in the traffic. If you survive losing hull, gain Focus. Decide whether to spend it patching the car or save it for Unstoppable.','Coolant · No terrain requirements. With Crash Cage, Pollen Tires and Rosso, start at 8 hull with a heat cap of 6. Pick only one Focus spend per step.']
];
const circuits=Object.entries(tracks).map(([id,t])=>`<option value="${id}" ${id==='nexus'?'selected':''}>${t.name}</option>`).join('');
const rigs=Object.keys(library.presets).sort().map(k=>'<option>'+k+'</option>').join('');
await writeFile('MIXED.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Outrunners · Mixed rigs</title>
<style>${guideStyles('nexus')}
.hero{background:linear-gradient(90deg,#07131afc 8%,#081320cc 39%,#03112214 90%),url('art/furnace-run/tracks/nexus.png') center/cover}
.hero h1{font-size:clamp(50px,11vw,114px)}.hero p{max-width:435px}.hero>div{max-width:1140px;margin:auto;padding:48px 4%}
h2{font-size:clamp(31px,5vw,50px)}.team h3{font-size:34px}.team small{display:none}.team{min-width:0}.team>div,.pair{min-width:0}
select{display:block;max-width:100%;background:#162c3d;color:white;font:inherit;border:1px solid #7892a5;border-radius:4px;padding:8px 12px;margin-top:4px}
.controls{display:flex;gap:22px;flex-wrap:wrap;align-items:flex-end;margin:20px 0}
.controls label{max-width:100%}#table{max-height:495px;overflow:auto;border-block:1px solid #496278}table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}th,td{text-align:right;padding:9px}
th{position:sticky;top:0;background:#234052}td:first-child,th:first-child{text-align:left}td:nth-child(2){width:47%}
#exchange{border-top:1px solid #496278}#exchange h2{margin:0}#exchange .pair{max-width:350px}
#exchange .course{grid-template-columns:minmax(225px,32%) minmax(0,1fr);gap:24px}#exchange td:nth-child(2){width:auto}
#exchange th{position:static;text-align:left}#exchange td{text-align:left}#exchange tbody tr.active{background:#254959}
#exchange p{margin:10px 0}#exchange .controls{margin-top:12px;gap:14px}
@media(max-width:780px){#exchange .course{grid-template-columns:minmax(0,1fr)}#exchange .pair{width:68%}#exchange .controls{display:grid;grid-template-columns:1fr 1.5fr}#exchange .controls label:nth-child(2){grid-column:1/-1;grid-row:2}#exchange select{width:100%}}
.bar{display:flex;align-items:center;gap:12px}.bar i{height:11px;flex:1;background:linear-gradient(90deg,#60ddd6 var(--w),#254259 var(--w))}.bar b{min-width:60px}tr:nth-child(even){background:#142839}
@media(max-width:550px){.hero{background-position:40%}.hero>div{padding-block:34px}.hero p{background:#081320bc;padding:8px}th,td{font-size:13px;padding:6px}td:nth-child(2){width:40%}.bar{gap:4px}.team h3{font-size:28px}header{gap:13px}}
</style><body><header><a href="WORLDS.html">OUTRUNNERS</a><a href="TABLETOP.html">Rules</a><a href="#compare">Results</a><a href="index.html">Play</a></header>
<div class="hero"><div><h1>Mixed rigs</h1><p>Take the same four cars from one world to the next. Only the current board supplies terrain. Keep the other lines on each card active.</p>
<nav><a href="index.html?field=visitors&amp;track=nexus">Race on Nexus →</a><a href="#exchange">Try a parts swap →</a><a href="output/pdf/Mixed-rigs.pdf">Print cards & dashboards ↓</a></nav></div></div>
<main><section><h2>Pick a track</h2><div class="controls"><label>Circuit<select id="track">${circuits}</select></label><a id="race" href="index.html?field=visitors&amp;track=nexus">Race mixed rigs →</a></div>
<p>In the Garage, choose <b>Load mixed rigs</b> to restore these four builds. Each uses 10 points. The four drivers share no cards. For tabletop play, bring a four-gate board, the course sheet, hands and tokens.</p></section>
${crewSections(visitors,notes)}
<section id="compare"><h2>Compare the ${Object.keys(library.presets).length} preset builds</h2><p>Each preset made 20 starts on each of ${Object.keys(tracks).length} boards. Sixteen starts were against the other three drivers in its field, four against a mixed field. Tied winners split first-place credit. A 25% share is five wins in 20 starts.</p>
<p>These results come from the AI races. Opponents and starting positions matter. The four custom rigs above ran separately. Select a row to drive that rig in seat A with Burst. Choose your three AI opponents below.</p>
<div class="controls"><label>Compare<select id="mode"><option>Builds on a track</option><option>Tracks for a build</option></select></label><label id="bytrack">Circuit<select id="board">${circuits}</select></label><label hidden id="bycar">Rig<select id="rig">${rigs}</select></label><label>Sort by<select id="sort"><option>First-place credit</option><option>Mean place</option><option>Name</option></select></label><label>Opponents<select id="rivals"><option value="mixed">Mixed field</option><option value="same">Original field</option></select></label></div>
<div id="table" tabindex="0"><table><thead><tr><th id="head">Rig</th><th>First-place credit</th><th>Mean place</th></tr></thead><tbody id="scores"></tbody></table></div>
<nav><a id="csv" download="Outrunners-${scores.length}-matchups.csv">Download all results ↓</a><a href="WORLDS.html">All worlds</a></nav></section>
<section id="exchange"><h2>Swap parts</h2>
<p>Drivers 1 and 4 trade cards. Both builds still cost 10 points. The other two opponents keep their original rigs.</p>
<div class="controls">
<label>Crews<select id="crew">${crewOptions}</select></label>
<label>Circuit<select id="host">${Object.keys(crews).map(k=>'<option value="'+k+'">'+tracks[k].name+'</option>').join('')}</select></label>
<label>Trade<select id="trade"><option value="stock">None</option><option value="frames" selected>Frames</option><option value="tires">Tires</option><option value="both">Frames and tires</option></select></label></div>
<div class="course"><div id="trade-art" class="pair"></div>
<div aria-live="polite"><p id="swap-detail"></p>
<table><thead><tr><th>Driver</th><th>Original</th><th id="change-title">Swap</th></tr></thead><tbody id="change"></tbody></table>
<p id="sample"></p><nav><a id="trade-link">Race →</a><a id="stock-link">Race originals →</a></nav></div></div>
</section></main>
<script>
const $=id=>document.getElementById(id);
const scores=${JSON.stringify(scores)};
const trades=${JSON.stringify(trades)};
const crewsParam=new URLSearchParams(location.search).get('crew');
if(trades.some(t=>t.group===crewsParam))$('crew').value=$('host').value=crewsParam;
function swap(){
 const group=$('crew').value,circuit=$('host').value,mode=$('trade').value;
 const options=trades.filter(t=>t.group===group&&t.circuit===circuit);
 const stock=options.find(t=>t.mode==='stock'),selected=options.find(t=>t.mode===mode);
 const slot=mode==='tires'?3:1;
 $('trade-art').innerHTML=selected.parts.map(p=>'<a href="art/table/'+p[slot].id+'.png"><img alt="'+p[slot].name+'" src="art/table/'+p[slot].id+'.png"></a>').join('');
 $('swap-detail').textContent=selected.parts.map(([driver,frame,,tires])=>driver.name+' drives '+frame.name+' with '+tires.name+'.').join(' ');
 $('change-title').textContent=$('trade').selectedOptions[0].text;
 $('change-title').hidden=mode==='stock';
 const share=(t,i)=>(t.firsts[i]*100/t.n).toFixed(1)+'%';
 $('change').innerHTML=selected.drivers.map((name,i)=>'<tr class="'+(i===0||i===3?'active':'')+'"><td>'+name+'</td><td>'+share(stock,i)+'</td><td'+(mode==='stock'?' hidden':'')+'>'+share(selected,i)+'</td></tr>').join('');
 $('sample').textContent='First-place credit from '+selected.n+' AI races per setup on this circuit. Ties split credit. All four drivers rotated through each seat and profile.';
 const link='index.html?track='+circuit+'&crew='+group+'&swap=';
 $('trade-link').href=link+mode;
 $('trade-link').textContent='Drive '+selected.parts[0][0].name+' in '+selected.parts[0][1].name+' →';
 $('stock-link').href=link+'stock';
 $('stock-link').hidden=mode==='stock';
}
for(const key of ['crew','host','trade'])$(key).onchange=swap;
swap();
const lineups=${JSON.stringify(lineups)},courses=${JSON.stringify(Object.fromEntries(Object.entries(tracks).map(([id,t])=>[t.name,id])))};
function raceLink(r){
 const q=new URLSearchParams({track:courses[r[2]]});
 for(const rig of lineups[r[1]][$('rivals').value])q.append('rig',rig);
 return 'index.html?'+q;
}
$('csv').href=URL.createObjectURL(new Blob([${JSON.stringify(csv)}],{type:'text/csv;charset=utf-8'}));
function draw(){
 const byCar=$('mode').selectedIndex===1,k=byCar?2:1;
 $('bytrack').hidden=byCar;$('bycar').hidden=!byCar;
 $('head').textContent=byCar?'Board':'Rig';
 const target=byCar?$('rig').value:$('board').selectedOptions[0].text;
 const rows=scores.filter(s=>s[byCar?1:2]===target);
 rows.sort((a,b)=>[b[6]-a[6],a[7]-b[7],0][$('sort').selectedIndex]||a[k].localeCompare(b[k]));
 $('scores').innerHTML=rows.map(r=>'<tr><td><a href="'+raceLink(r)+'" aria-label="Drive '+r[1]+' on '+r[2]+'">'+r[k]+' ↗</a></td><td><div class="bar"><i style="--w:'+r[6]+'%"></i><b>'+Number(r[6])+'%</b></div></td><td>'+Number(r[7]).toFixed(2)+'</td></tr>').join('');
 $('table').scrollTop=0;
}
$('track').onchange=()=>{$('race').href='index.html?field=visitors&track='+$('track').value;$('board').value=$('track').value;draw();};
for(const key of ['mode','sort','board','rig','rivals'])$(key).onchange=draw;
draw();
</script></body></html>`);

