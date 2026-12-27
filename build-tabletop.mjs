import fs from 'node:fs/promises';
import assert from 'node:assert/strict';

// Share the handbook's Markdown renderer without rebuilding the digital edition.
import {markdown} from './handbook-markdown.mjs';
const chapter = markdown(await fs.readFile('TABLETOP_RULES.md','utf8'),'physical');
const style = `
*{box-sizing:border-box}body{margin:0;background:#edeae2;color:#132b38;font:16px/1.5 system-ui,sans-serif}
main,article{max-width:860px;margin:auto;background:white;padding:32px}h1,h2{line-height:1.15;break-after:avoid}
h2{margin-top:2em;border-top:3px solid #167568;padding-top:10px}strong,a{color:#115d57}
table{border-collapse:collapse;width:100%;font-size:.91em}th,td{border:1px solid #94aaa9;padding:6px;text-align:left}
th{background:#e6efec}tr,blockquote,li{break-inside:avoid}blockquote{margin:14px 0;border-left:4px solid #ed854b;padding:6px 16px}
nav{display:flex;gap:1em;flex-wrap:wrap}article{margin-top:20px}article h1{font-size:21px;margin:0 0 6px}
.panel{border:2px solid;padding:4mm;margin-bottom:5mm;break-inside:avoid}
.panel p{margin:5px 0}.strip{display:flex;gap:0;margin:4px 0}.strip b,.strip span{border:1px solid #627c7c;text-align:center;padding:4px;flex:1}
.strip b{flex:1.6}.cut{display:grid;grid-template-columns:repeat(4,1fr)}
.card{height:49mm;border:1px dashed #607881;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2mm;line-height:1.25}
.card b{font-size:16px}.card em{font: bold 26px system-ui}.card small{font-size:12px;margin-top:6px}
.card i{font: bold 10px system-ui;letter-spacing:2px;color:#166d62}
@page{margin:12mm} @media print{body{background:white;font-size:10pt}main,article{padding:0;margin:0;max-width:none}article{break-before:page}h2,h3{break-after:avoid}thead{display:table-header-group}nav,.screen{display:none}h2{margin-top:1em}p{margin:6px 0}th,td{padding:4px}a{color:inherit}.panel{font:9.5pt/1.25 Arial,sans-serif}.panel p{margin:3px 0}.panel .strip{margin:2px 0}.panel .strip>*{padding:3px}.card{height:48mm}}
@media(max-width:600px){main,article{padding:12px}.table-wrap{overflow:auto}.cut{grid-template-columns:repeat(2,1fr)}.strip{font-size:11px}}
`;
const strip=(name,values)=>'<div class="strip"><b>'+name+'</b>'+values.split(' ').map(x=>'<span>'+x+'</span>').join('')+'</div>';
const panel=`<div class="panel"><h1>OUTRUNNERS　 /　 Driver ____　 Rig __________</h1>
<p>Reveal one move per step. Shift after the last step.</p>
${strip('Gear','1 2 3 4 5')}${strip('Moves','3 4 5 6 7')}${strip('Turns','1 2 2 2 0')}
${strip('Heat','0 1 2 3 4 5 6 (7)')}${strip('Hull','0 1 2 3 4 5 6 (7) (8) (9) (10)')}
${strip('Next','Start 1 2 3 (4) Finish')}${strip('Laps done','0 1 2 3 4 5')}
<p>City　□ 1　□ 2　□ 3　　 Ammo　□ □　Free Up　□　　 Forced Down　□</p>
<p>Cross out unused boxes. Write rig changes over base values. First gear clears all heat. Flip marker on overflow and lose 1 hull per overflow.</p>
<p><b>Spent this cycle</b>　 Swerve pair　 /　 Boost　 /　 Draft pair (mark Free Up separately)</p></div>`;
const ref=`<div class="panel"><h1>Resolution order</h1>
<p>Normal → first bonus → second bonus → cooling → simultaneous shots.</p>
<p><b>Draft</b>　Same facing, first occupied hex ahead. Lock before moving.</p>
<p>1　Diagonal after move, keep facing. Empty road at choice. No gear 5.</p>
<p>2　+1 straight. Still directly behind and aligned? Mark Free Up.</p>
<p>3　Up to +2 straight. Forward Draft stops short of its leader.</p>
<p><b>Traffic</b>　Walls first (−1 hull, +1 heat, stop). Block head-on swaps, then landings, entry effects and gates. All first gear is harmless.</p>
<p>Rub　−1 hull, swap headings. Head-on or 3+　−2 hull, stop. Apply worst car hit once. Damaging contact cancels bonuses.</p>
<p><b>Shift</b>　Recover wrecks, then forced Down without cooling. Others reveal fingers together. Sharing blocks Up.</p>
<p>0 Hold　 •　1 Up (+1 heat)　 •　2 Down (cool 2)　 •　3 Double Down (gear 3+, room for 2 heat, pay 2 then cool once).</p>
<p>Ready cycle cards. Clear Free Up. Keep spent Reserve and ammo as is.</p></div>`;
const card=(type,icon,name,detail)=>`<div class="card"><i>${type}</i><em>${icon}</em><b>${name}</b><small>${detail}</small></div>`;
const moves=[...Array(8).fill('↑'),...Array(3).fill('↖'),...Array(3).fill('↗')].map(icon=>card('MOVE',icon,{'↑':'Forward','↖':'Left','↗':'Right'}[icon],icon==='↑'?'Drive one hex':'Turn 60° and drive one hex'));
const responses=[['○','Pass','Drive as planned'],['Ⅱ','Brake','Skip this move and turn • +1 heat'],['↖','Swerve L','Turn left and move • +2 heat'],['↗','Swerve R','Turn right and move • +2 heat'],['↑','Boost','+1 straight • +3 heat'],['↖','Draft L','Left at gap 1, else straight'],['↗','Draft R','Right at gap 1, else straight'],['◇','Utility','Use a Utility action'],['★','Reserve','Reveal chosen tuning'],['P','Pit','Commit service in lane']].map(c=>card('ACTION',...c));
const tuning=[card('TUNING','↑↑','Burst','Exhaust Boost • +2 straight • 3 heat'),card('TUNING','−3','Coolant','Cool 3')];
assert.equal(moves.length,14);assert.equal(responses.length,10);
const sheet=(title,content)=>'<article><h1>'+title+'</h1><div class="cut">'+content.join('')+'</div></article>';
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Furnace Run • Tabletop 0.6</title><style>${style}</style><main><nav><a href="WORLDS.html">Expansion guides</a><a href="PLAYER_REFERENCE.html">Player reference</a><a href="#aid">Driver dashboard</a><a href="#cards">Cut sheets</a><a href="STARTER_KIT_CARDS.html">Build cards</a><a href="simulation-results/balance-tracks/TRACKS.html">Track gallery</a></nav>${chapter}
<h2>Print and play</h2><p>Print the rules once and the dashboard and two card sheets once per driver on opaque stock or use identical opaque sleeves. Supply the board, car arrows, pencils and markers separately. Use the track gallery as a layout guide. Check token fit before enlarging a map. The separate build cards are optional for presets.</p>
<p>Basic cars leave out the eighth Forward, third Left, third Right, Utility, Reserve, Pit and both tuning cards. Use the same blank backs for every secret choice. For builds, apply your dashboard discounts to the printed base costs. Keep the two tuning cards separate from the response hand.</p></main>
<article id="aid">${panel}${ref}</article><div id="cards">${sheet('Movement cards',moves)}${sheet('Responses and tuning',responses.concat(tuning))}</div></html>`;
await fs.writeFile('TABLETOP.html',html);
