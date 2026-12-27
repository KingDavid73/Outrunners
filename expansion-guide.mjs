import {faces} from './table-assets.js';
import {inspectBuild} from './garage-stats.js';
import assert from 'node:assert/strict';

const colors=['#69d0ff','#ff8657','#cdabff','#ffd064'];
export const card=id=>`<a class="card" title="View ${faces[id][2]}" href="art/table/${id}.png"><img src="art/table/${id}.png" alt="${faces[id][2]} · ${faces[id][1]} · ${faces[id][3]}" loading="lazy" width="437" height="620"></a>`;
export const crewSections=(field,notes)=>field.map((b,i)=>{
 const s=inspectBuild(b);
 assert.equal(s.points,10);
 const [pilot,car,...kit]=b.ids;
 const sig=Object.keys(faces).find(id=>id.startsWith('S')&&faces[id][2]===b.signature);
 return `<section class="team" style="--car:${colors[i]}"><div class="pair">${card(pilot)}${card(car)}</div><div><small>${faces[pilot][2]} &nbsp; / &nbsp; ${faces[car][2]}</small>
 <h3>${b.name}</h3><p>${notes[i][0]}</p><p>${notes[i][1]}</p>
 <div class="stats">${s.hull} hull &nbsp; · &nbsp; ${s.heat} heat cap &nbsp; · &nbsp; ${s.points} points</div>
 <details><summary>${[...kit,sig].map(k=>faces[k][2]).join(' · ')}</summary>
 <div class="kit">${[...kit,sig].map(card).join('')}</div></details></div></section>`;
}).join('');

export const guideStyles=planet=>`
*{box-sizing:border-box}body{margin:0;color:#f6efdb;background:#0e1d2a;font:16px/1.55 system-ui,sans-serif}
main,header,footer{max-width:1140px;margin:auto;padding:0 4%}a{color:#ffd47b;text-underline-offset:4px}
header{display:flex;gap:22px;align-items:center;flex-wrap:wrap;padding-block:17px;font-size:.95rem}header a:first-child{margin-right:auto;letter-spacing:.18em;color:#fff;text-decoration:none;font-weight:900}
.hero{background:linear-gradient(90deg,#0b1c2dde,#11233183 47%,transparent 83%),url('art/furnace-run/tracks/${planet}.png') center 45%/cover;border-block:2px solid #d09c53}
.hero>div{margin:auto;max-width:1140px;padding:56px 4% 64px}.hero p{max-width:490px;color:#fff;font-weight:500;font-size:1.1rem;text-shadow:0 2px 5px #071720}
h1,h2,h3{font:normal 46px/1 Impact,'Arial Narrow',system-ui,sans-serif;text-transform:uppercase;margin:0;letter-spacing:.02em}
h1{font-size:clamp(94px,14vw,158px);font-style:italic;line-height:.95;letter-spacing:.01em;text-shadow:5px 6px 0 #a34325}
h2{font-size:clamp(36px,6vw,60px);margin-bottom:20px}h3{font-size:34px;color:var(--car,#ffce6d)}
small,.stats,strong{color:var(--car,#ffc761);font-weight:750;letter-spacing:.055em}small{text-transform:uppercase}
nav{display:flex;gap:12px;flex-wrap:wrap;margin-top:28px}nav a{background:#ffca68;color:#102131;text-decoration:none;padding:12px 19px;font-weight:800;border-radius:3px;box-shadow:0 3px 0 #a04d2e}
nav a+a{background:#13273c;color:#ffe9c9;box-shadow:0 3px 0 #061625}
a:hover,summary:hover{filter:brightness(1.14)}img,svg{display:block;width:100%;height:auto}
main>section{padding-block:42px}p{margin:.65em 0 1em;color:#dae4ea}main>section+section,footer{border-top:1px solid #536374}
.course{display:grid;grid-template-columns:1.35fr 1fr;gap:30px;align-items:center}
.course p{font-size:15px}.course p:last-child{margin:0}.course img,.example,.card img{box-shadow:0 5px 20px #0004}
.steps{display:flex;flex-wrap:wrap;gap:9px;margin:0 0 20px}.steps button{border:1px solid #7294ab;border-radius:3px;background:#13283a;color:#deebf3;font:bold 15px system-ui;padding:8px 17px;cursor:pointer}
.steps button[aria-pressed=true]{background:#ffd383;color:#112438;border-color:#ffd383}.steps button:hover{border-color:#ffce79}
.examples,.pair,.kit,.parts{display:grid;grid-template-columns:1fr 1fr;gap:18px}.example{background:#193145;border-bottom:3px solid var(--car)}
.example>div{padding:20px}.example p{font-size:15px}.example strong,.stats{font-size:14px}
.team{display:grid;grid-template-columns:41% 1fr;align-items:center;gap:32px;padding:26px 0;border-top:1px solid #364859}
.team h3{font-size:43px;margin-top:8px}.team details{margin-top:12px;font-size:14px}
summary{cursor:pointer;color:#f7dbab}.pair,.kit{gap:8px}.kit{grid-template-columns:repeat(5,1fr);margin-top:10px}
.parts{grid-template-columns:repeat(4,1fr);margin-top:18px}footer{padding-block:24px 48px}
@media(max-width:800px){.course,.team{grid-template-columns:1fr;gap:22px}.pair{max-width:410px}.parts{grid-template-columns:1fr 1fr}.hero{background-image:linear-gradient(90deg,#0c2031eb,#10283c5c),url('art/furnace-run/tracks/${planet}.png')}.hero>div{padding-block:34px}main>section{padding-block:28px}}
@media(max-width:600px){.examples{grid-template-columns:1fr}header{gap:12px;font-size:.78rem}h3{font-size:29px}.hero p{font-size:1rem}nav a{padding:10px 14px}header a:first-child{letter-spacing:.08em}}
`;
