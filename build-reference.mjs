import fs from 'node:fs/promises';
const pair=`<section><article>
<header>OUTRUNNERS  /  0.6 <b>MOVEMENT</b></header>

<table><tr><th>Gear</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th></tr>
<tr><td>Moves</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td></tr>
<tr><td>Max turns</td><td>1</td><td>2</td><td>2</td><td>2</td><td>0</td></tr></table>
<p>Stack secretly, first move on top. Left and Right share the limit. Turn 60° then move 1.</p>
<h3>Responses</h3>
<p>Reveal one move. Choose one response secretly. Flip together. Pay, then drive. No replies.</p>
<table><tr><th>Action</th><th>Heat</th><th>Effect</th></tr>
<tr><td>Pass</td><td>0</td><td>Keep your move.</td></tr>
<tr><td>Brake</td><td>1</td><td>Skip this move and its turn.</td></tr>
<tr><td>Swerve*</td><td>2</td><td>Replace with Left or Right.</td></tr>
<tr><td>Boost*</td><td>3</td><td>+1 straight after moving.</td></tr>
<tr><td>Draft*</td><td>0</td><td>Use the starting gap below.</td></tr></table>
<p>* Exhaust on use, including both directions. Gear 1 stays cold. Gear 5 forbids Swerve and gap 1 Draft.</p>
<h3>Draft</h3>
<p>Use the first occupied hex ahead. Choose a running car facing your way.</p>
<p><b>1</b> Diagonal to empty road. Keep heading.<br>
<b>2</b> +1 straight. Still directly behind and aligned after bonuses? Mark Free Up.<br>
<b>3</b> Up to +2 straight. Forward Drafts stop short of the leader.</p>
<footer>Focus 0–2 · Spend once per step · Signature once per race</footer>
</article><article>
<header>OUTRUNNERS  /  0.6 <b>RESOLUTION</b></header>

<p>Move together. Walls, swaps, landings, entry effects, gates. Repeat for each bonus hex.</p>
<h3>Contact</h3>
<p><b>Wall</b> Stay put. Lose 1 hull, gain 1 heat, stop.<br>
<b>All in first</b> Harmless. Allow swaps.<br>
<b>Rub</b> Two cars, headings not opposite. Lose 1 hull each and exchange headings.<br>
<b>Head-on or 3+</b> Lose 2 hull each and stop. Block opposite swaps before checking landings.</p>
<p>Apply the worst new contact once per move. Damaging contact cancels bonus moves even if prevented. At 0 hull, wreck.</p>
<h3>End of step</h3>
<p>Check final hex, cool, then resolve shots together. Empty stacks can respond except Brake and Swerve. Repeat until stacks end.</p>
<h3>Cleanup</h3>
<p>End cycle effects. Shift together. Wrecks reset to full hull, gear 1, heat 0. Overflow costs 1 hull each. Cap heat. Force one Down without cooling.</p>
<p><b>0</b> Hold · <b>1</b> Up +1 heat unless Free Up<br>
<b>2</b> Down, Cool 2 · <b>3</b> Double Down from gear 3+, pay 2 heat without overflow, then Cool 2.</p>
<p>Sharing blocks Up. Clear Free Up. Ready cycle cards. Keep Focus, ammo and spent race cards.</p>
<footer>Sideways = exhausted  /  Face down = spent race card</footer>
</article></section>`;
await fs.writeFile('PLAYER_REFERENCE.html',`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Outrunners • Four player references</title>
<style>
@page{margin:9mm}*{box-sizing:border-box}body{margin:5mm auto;width:188mm;color:#172f39;background:#fff;font:9pt/1.16 Arial,sans-serif}
nav{margin:3mm 0;font-size:11pt}a{color:#135f58}section{border:1px dashed #789190;break-inside:avoid}
article{padding:3mm}article:first-child footer{margin-top:1.5mm;font-size:7.5pt}
header{margin-bottom:2mm;font:bold 8pt Arial;letter-spacing:1px;border-bottom:2px solid #1a6660;padding-bottom:1mm}header b{float:right}
h3{font-size:9pt;color:#844119;border-bottom:1px solid #a9784e;padding-bottom:.6mm;margin:1mm 0 .7mm}
p{margin:1mm 0}table{border-collapse:collapse;width:100%;font-size:8.8pt}td,th{padding:.33mm 1mm;border:1px solid #a3b1af;text-align:left}th,b{color:#0c605b}
footer{font:bold 7.8pt Arial;color:#0c605b;border-top:1px solid;padding-top:1mm}
main{display:grid;grid-template-columns:94mm 94mm}section{width:94mm;display:block}article{width:100%;height:124mm}article+article{border-top:1px dotted #789190}section{height:248mm}@media screen and (max-width:720px){body,main{width:94mm}main{display:block}}
@media print{article+article{transform:rotate(180deg);border-bottom:1px dotted #789190;border-top:0}nav{display:none}body{margin:auto}main+main{break-before:page}}
</style><nav><a href="TABLETOP.html">Tabletop rules</a> · Four copies on two pages. Print single-sided at 100% on A4 or Letter. Cut outer edges. Fold each strip in half with the text facing out.</nav>
<main>${pair.repeat(2)}</main><main>${pair.repeat(2)}</main></html>`);
