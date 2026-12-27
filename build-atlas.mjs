import {tracks} from './prototype-data.js';
import {road,position,DIRECTIONS,rampExit} from './browser-core.js';
import {writeFile} from 'node:fs/promises';

const courses={
 road:['Furnace Run','Caldera Works','#ffab56',
 'The first prize here was a week on day shift. Two ladle crews bet their schedules on a lap around the open furnace, and the foreman drove the loader that blocked the road. The Meridian broadcast still starts with a shot of the yellow loader. Its driver gets a royalty every season.',
 'Follow the three gates in order. The turquoise strip along the north straight is the optional pit lane.'],
 sprint:['Shift Bell Oval','East stamping works','#ffe270',
 'The brass bell used to summon the press crews. When the factory switched to silent pagers, the night shift borrowed a forklift and moved the bell to the proving ground. The winner rings it once for every car that makes it home. People in the flats keep count from bed.',
 'Run clockwise through gates 1, 2 and 3, then cross the line.'],
 ring:['Outer Freight Loop','Saltport dry docks','#ff925b',
 'The red freighter brought the first cooling plant to Kestrel Nine. Its landing gear sank through the salt, so the dockers unloaded it through the roof. Their haul road became the long circuit. Every year the ship loses a few more panels to the teams racing around it.',
 'Run clockwise through gates 1, 2 and 3, then cross the line.'],
 figure8:['Transfer Junction','North cut and the breaker yards','#5ee6e3',
 'The ore haulers and the scrap crews each built half a course. Neither guild would pay to lift its road over the other. After the first televised near miss, the camera rights at the crossing paid for both halves. The bridge fund now buys prize money.',
 'Take gates 1 through 4 in order. Traffic crosses at road level in the middle.'],
 city:['Ninefold Dispatch','Lower market district','#ff91ce',
 'A dispatch clerk once sent the same rush order to three couriers. They came back together, each swearing by a different shortcut. The market still runs the argument every wet season. On race night the old dispatch office takes bets in bowls of soup.',
 'Visit all three numbered zones in any order and return to the finish.'],
 rally:['Ashcut Ascent','West repair camp to the summit fans','#b2edff',
 'An avalanche took out the cable line the winter the summit fans froze. Mechanics drove replacement bearings up the maintenance road in relay teams. The last driver arrived with the bearing warm under her jacket. A polished copy of it goes to the fastest crew up the mountain.',
 'Start on the left. Pass the four numbered zones in order and finish at the cooling station.'],
 aerie:['The Bell Run','Courier towers','#ffcb64',
 'At dawn the fog on Aerie rises fast enough to catch a mail van halfway up the pass. Even a hawk has to steer by the sound of the brass bells. The postal crews built four ramps to beat the fog, then started timing each other. The winner still gets the first mailbag of the morning.',
 'Take gates 1–4 in order, then enter F. To Launch, start a step on a ramp facing the gold arrows. Reveal Forward and choose Pass to jump to the +3 ring for 1 heat, free in first gear. With Bank, Swerve instead to turn on landing and pay only the Swerve cost.'],
 brine:['The Saltworks','Tidal basins','#61ded1',
 'Once a year the tide retreats far enough to strand the ferries on Brine. The captains sell seats on the upper decks. Below them, salt miners race their dredgers between the ribs of fossil whales. The winning crew takes home the Last Anchor, cast in brass from the fittings of the first ferry to run aground.',
 'Enter the teal gates in order from 1 to 4, then enter F. The orange hexes with white salt crystals are Rough. Each one you enter costs 2 heat in gears 3–5, or 1 with Grip. Count bonus moves too. Cross for free in gears 1–2 or take the paved way around.'],
 cinder:['The Breakyard','Battleship graveyard','#60baff',
 'After the war, the crews who cut up the battleships built a town inside the last one. They kept the flight deck for a drag strip. The first demolition derby punched a hole through the deck and dropped two cars into the magazine. The crews built a ramp down to it, and the magazine is still open on race day.',
 'Enter the blue gates in order from 1 to 4, then enter F. On an orange crosshair when shots hit, add 1 damage to the whole volley before prevention. Plated ignores the extra damage. Enter a green crate hex to reload 1 charge, up to 2.'],
 bloom:['The Canopy Run','Orchid district','#b38dfd',
 'On Bloom, a trip across town can take a week at ground level. Up in the canopy, tree frogs run taxis along the flowering vines between the treetops. Every spring the drivers put their meters back to zero and race for the right to paint the first orchid of the season on their doors.',
 'Take the purple gates in order from 1 to 4, then enter F. End a step on a pink flower you entered that step to collect Nectar. Cool 2 and, with Graft, Repair 1. Check once after all bonus moves, before weapons fire. Stopped cars qualify. Wrecks do not.'],
 vesper:['The Mirror Mile','Lake Observatory','#f6ad45',
 'The astronomers on Vesper spend most of the polar night chasing a clear view of the stars. When the aurora gets too bright to work, they haul their ice yachts down to the lake. The old telescope domes turn to follow the race, and the crews steer by the neon gate lights reflected in the ice.',
 'Take the amber gates in order from 1 to 4, then enter F. Start a turn or Swerve on a blue snowflake and you slide one hex straight, then turn before contact. A wall or blocked swap stops the slide before you turn. With Studs, turn normally.'],
 wyrm:['The Dragon’s Toll','Castle causeways','#b88bff',
 'The first goblin who drove over Crown Bridge kept his horse and gave the dragon a taste for racing. Every spring she presses gold pieces into the cobbles to mark the course. The winning crew gets a year of free passage and the right to wear her colors.',
 'Take the violet gates in order from 1 to 4, then enter F. Survive entry onto a gold Rune to ready both Swerve cards. With Spellbound, ready Boost too. Use them on later steps at the usual heat cost.'],
 nexus:['The Foldway','Orbital transit ring','#f6ad45',
 'The station at Nexus circles a black hole. Its first cargo pilots used the folds to carry fresh fruit from the greenhouses to the far end of the ring. Now the freight docks open for a race once an orbit. The pilots still have to bring back a ripe pear without a bruise to claim the trophy.',
 'Take the amber gates in order from 1 to 4, then enter F. Any move onto a violet IN lands on the matching turquoise OUT. Keep your heading and resolve contact at OUT. With Sync, Cool 1 if you survive. Continue any bonus moves from there.'],
 riviera:['The Bellavista Trophy','Mediterranean promenade','#4cdece',
 'In 1934 the hotel owners of Bellavista closed the promenade for a Grand Prix. A fishmonger refused to move his stall, so the drivers had to turn hard twice to reach the harbour. The stall is long gone. The turns are still there, and his grandchildren rent out the best balcony on the circuit.',
 'Take the teal gates in order from 1 to 4, then enter F. Enter a red hairpin in gear 4 or 5 and mark Forced Down. Finish your stack and drop one gear at cleanup. No heat or hull cost. Heel-toe lets you ignore hairpins in gear 4.'],
 aurum:['The Circus of Suns','Chariot grounds','#fa607c',
 'The loudest seats on Aurum belong to the stable hands. They built the first grandstand out of broken chariot wheels and kept the front row when the city rebuilt it in marble. The gold laurels in the sand mark the places where the teams run close enough for the horses to hear their own names.',
 'Take the ruby gates in order from 1 to 4, then enter F. After all bonus moves, end on a gold laurel you entered this step with another racer exactly one hex away. If both survived and are still racing, earn Roar once. Gain Free Up and Cool 1, or Cool 2 with Fan Favorite.'],
 marrow:['The Hunger Loop','Ribcage roads','#bd95ff',
 'By the time the first survey team felt the ground rise under their boots, they had already named three mountain ranges. All three turned out to be ribs. The road crews who live inside Marrow time the race between meals and keep a lookout at the throat in case the creature gets hungry early.',
 'Take the violet gates in order from 1 to 4, then enter F. Each time you enter a pink Maw and survive contact, lose 1 hull and clear your heat, even if you were cold. With Regrow, Repair 1 at each required numbered gate when you have 1–3 hull.'],
 laguna:['The Glasswater Cup','Lagoon islands','#ff8d72',
 'The first jet bikes on Laguna had clear hulls so the ferry crews could watch for sand in the pumps. The riders kept them clear for the view. On race mornings the dolphins line up under the starting grid and follow the bikes all the way to the reef.',
 'Take the coral gates in order from 1 to 4, then enter F. Start on a blue Wave and Pass on Forward to Surf. Resolve the move, then travel one extra hex straight if contact or a wall did not stop you. With Carve you can also Surf on Left or Right with Pass.'],
 veil:['The Long Vigil','River courts','#f6ad45',
 'At dusk the ferrymen on Veil float a paper lantern for each name in the river ledger. The racers follow the lights through the two courts, carrying the last lantern back to the quay. Now and then a second crew steps ashore with the very same light.',
 'Take the amber gates in order from 1 to 4, then enter F. If two cars would Rub on a blue crescent, skip the Rub. Both keep their headings and bonus moves. Resolve head-ons, pileups, swaps and shots normally. With Lantern, Cool 1 each time you enter Mist and survive contact.'],
 mire:['The Crawdad 500','Backwater levees','#ffa053',
 'The first Crawdad 500 paid out in crawdads. Five hundred of them, hauled up in a trap from under the judge’s cabin. The winner fed both banks of the river, and every year since, the crews have set up their boiling pots along the levee before the first fanboat starts.',
 'Take the orange gates in order from 1 to 4, then enter F. Enter a brown Bog hex to cancel any bonus moves you have left this step. Keep the costs paid and play the rest of your stack as usual. Paddle ignores Bog.'],
 axiom:['The Clockwork Exchange','Central transit district','#ff6464',
 'On Axiom the freight robots finish their deliveries at exactly the same instant each day. A few of them started racing home on the empty transit loops. Now half the city comes out to watch, and the grandstands fold back into the pavement two seconds before the night shift begins.',
 'Take the red gates in order from 1 to 4, then enter F. Choose Hold on a cyan Pad at cleanup to Cool 2. Regulator adds 1 cooling to Hold anywhere, for a total of 3 on a Pad. You can Hold while sharing a hex.']
};
const planets={aerie:'Aerie',brine:'Brine',cinder:'Cinder',bloom:'Bloom',vesper:'Vesper',wyrm:'Wyrm',nexus:'Nexus',riviera:'Riviera',aurum:'Aurum',marrow:'Marrow',laguna:'Laguna',veil:'Veil',mire:'Mire',axiom:'Axiom'};

function board(id,color){
 const def=tracks[id],cells=def.road??[];
 if(!def.road)for(let q=-9;q<=9;q++)for(let r=-9;r<=9;r++)if(road(q,r,id))cells.push({q,r});
 const coords=cells.map(position),xs=coords.map(p=>p.x),ys=coords.map(p=>p.y);
 const x0=Math.min(...xs),y0=Math.min(...ys),x1=Math.max(...xs),y1=Math.max(...ys);
 const size=Math.min(1430/(x1-x0+2),935/(y1-y0+2));
 const at=c=>{const {x,y}=position(c);return [768+(x-(x1+x0)/2)*size,512+(y-(y1+y0)/2)*size]};
 const hex=c=>Array.from({length:6},(_,i)=>{
  const a=(i-.5)*Math.PI/3,[x,y]=at(c);
  return [x+size*Math.cos(a),y+size*Math.sin(a)].map(n=>+n.toFixed(2));
 });
 let edge='',grid='',zones='',labels='';
 function mark(c,t,finish=false){
  const [x,y]=at(c),rad=size*.62;
  labels+='<circle cx="'+x+'" cy="'+y+'" r="'+rad+'" fill="'+(finish?'#bcff91':color)+'" stroke="#12191d" stroke-width="3"/><text x="'+x+'" y="'+(y+rad*.36)+'" font-size="'+rad+'" text-anchor="middle" font-family="Arial" font-weight="900" fill="#101720">'+t+'</text>';
 }
 for(const c of cells){
  const points=hex(c);
  const path='M'+points.join('L')+'Z';
  grid+=path;
  DIRECTIONS.forEach(([q,r],i)=>{if(!road(c.q+q,c.r+r,id))edge+='M'+points[i]+'L'+points[(i+1)%6]});
  if(id==='road'&&c.r===-10&&Math.abs(c.q)<=4)zones+='<path d="'+path+'" fill="#44ebd6" opacity=".42"/>';
 }
 if(def.legacy){
  const ring=id!=='road',n=id==='ring'?7:4;
  const gates=ring?[[n/2,-n],[n,0],[-n/2,n],[-n,0]]:[[0,-8],[8,-5],[0,5],[-7,0]];
  gates.forEach(([q,r],i)=>{
   const [x,y]=at({q,r});
   const angle=i%2?0:ring?90:120;
   const length=ring?size*(i%2?1.732:1.5)*(id==='ring'?5:4):size*5.5;
   const offset=id==='sprint'&&!(i%2)?size*.75:0;
   const cy=y+(i===0?offset:-offset);
   zones+='<path transform="translate('+x+' '+cy+') rotate('+angle+')" d="M'+(-length/2)+' 0h'+length+'" stroke="'+(i?color:'white')+'" stroke-width="6" stroke-dasharray="10 6" clip-path="none"/>';
   mark({q,r},['F→','1↓','2←','3↑'][i],!i);
  });
 }else{
  [...def.checkpoints,def.finish].forEach((c,i)=>{
   const finish=i===def.checkpoints.length;
   for(const [dq,dr] of [[0,0],...DIRECTIONS]){
    const p={q:c.q+dq,r:c.r+dr};
    if(road(p.q,p.r,id))zones+='<polygon points="'+hex(p).join(' ')+'" fill="'+(finish?'#bcff91':color)+'" opacity=".42"/>';
   }
   mark(c,finish?'F':i+1,finish);
  });
  if(id==='rally')mark(def.start,'S',true);
  for(const [i,portal] of (def.portals??[]).entries()){
   for(const [cell,tag,fill,ink] of [[portal,'IN','#8132d3','#fff'],[portal.exit,'OUT','#50e2cc','#10334a']]){
    const [x,y]=at(cell);
    zones+=`<g class="portal" font-family="Arial" font-weight="900" text-anchor="middle" fill="${ink}">
     <polygon points="${hex(cell).join(' ')}" fill="${fill}" stroke="#111b31" stroke-width="2"/>
     <text x="${x}" y="${y-size*.08}" font-size="${size*.53}">${tag}</text>
     <text x="${x}" y="${y+size*.61}" font-size="${size*.84}">${i+1}</text>
    </g>`;
   }
  }
  for(const [type,cells,fill,icon] of [
   ['pad',def.pads,'#126780','<path d="M-.25 -.46V.46M.25 -.46V.46" stroke="#78f4ff" stroke-width=".24" stroke-linecap="square"/>'],
   ['bog',def.bog,'#70601f','<path d="M-.59 -.4Q-.3 -.66 0 -.4T.59 -.4M-.59 0Q-.3 -.26 0 0T.59 0M-.59 .4Q-.3 .14 0 .4T.59 .4" stroke="#ffdc87" stroke-width=".14"/>'],
   ['mist',def.mist,'#4258a0','<path d="M-.22 -.62A.65 .65 0 1 1 -.22 .62Q.59 0 -.22 -.62Z" stroke="#b7d4ff" fill="#e7f1ff" stroke-width=".06"/>'],
   ['wave',def.waves,'#127fce','<path d="M-.6 -.23Q-.3 -.52 0 -.23T.6 -.23M-.6 .23Q-.3 -.06 0 .23T.6 .23" stroke-width=".18"/>'],
   ['maw',def.maws,'#fa669c','<path d="M0 -.74Q.10 -.10 .7 0Q.10 .10 0 .74Q-.10 .10 -.7 0Q-.10 -.10 0 -.74Z" stroke="#541436" fill="#541436" stroke-width=".05"/>'],
   ['cheers',def.cheers,'#ffcf53',[-1,1].map(side=>'<path stroke="#612611" transform="scale('+side+' 1)" d="M-.1 .58Q.59 .33 .46 -.31L.31 -.56M.16 .44L.59 .32M.38 .19L.66 -.04M.45 -.11L.59 -.4M.18 .04L.31 .28M.22 -.26L.46 -.04"/>').join('')],
   ['hairpin',def.hairpins,'#c53839','<path d="M-.4 .48V-.12a.4 .4 0 0 1 .8 0V.45M.15 .2L.4 .45L.65 .2" stroke-width=".17"/>'],
   ['rune',def.runes,'#ffc650','<path d="M0 -.67L.46 -.10L0 .54L-.46 -.10ZM0 -.67V.67M-.46 -.10H.46" stroke="#652974"/>'],
   ['ice',def.ice,'#88dbff','<g stroke="#11406e">'+Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+')" d="M0 0V-.65M-.17 -.46L0 -.3L.17 -.46"/>').join('')+'</g>'],
   ['exposed',def.exposed,'#d85b2f','<circle r=".42"/><path d="M-.65 0H-.23M.65 0H.23M0 -.65V-.23M0 .65V.23"/>'],
   ['depot',def.depots,'#208352','<path d="M-.53 -.31H.53V.41H-.53ZM-.22 -.31V-.49H.22V-.31M-.53 -.08H.53M-.19 -.08V.2M.19 -.08V.2"/>'],
   ['flower',def.flowers,'#d84391','<g stroke="none" fill="white">'+Array.from({length:5},(_,i)=>'<ellipse rx=".22" ry=".34" cy="-.31" transform="rotate('+72*i+')"/>').join('')+'<circle r=".21" fill="#ffdf60" stroke="#912765" stroke-width=".085"/></g>']
  ])for(const cell of cells??[]){
   const [x,y]=at(cell);
   zones+=`<g class="${type}"><polygon points="${hex(cell).join(' ')}" fill="${fill}" stroke="#17202d" stroke-width="2"/>
    <g transform="translate(${x} ${y}) scale(${size})" fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width=".12">${icon}</g>
   </g>`;
  }
  for(const cell of def.rough??[]){
   const [x,y]=at(cell);
   zones+=`<g class="rough"><polygon points="${hex(cell).join(' ')}" fill="#d57637" stroke="#45281e" stroke-width="2"/>
    <path transform="translate(${x} ${y}) scale(${size})" d="M-.65 .32L-.28 -.44L.02 .12L.29 -.27L.64 .32" fill="none" stroke="white" stroke-linecap="round" stroke-linejoin="round" stroke-width=".15"/>
   </g>`;
  }
  for(const start of def.ramps??[]){
   const end=rampExit({...start,course:id});
   const [x,y]=at(start),[tx,ty]=at(end);
   // Keep the flight path visible across gaps in the road and the +3 upright.
   labels+=`<g class="ramp" stroke="#ffdb73" stroke-width="3" stroke-linejoin="round">
    <path d="M${x} ${y}L${tx} ${ty}" stroke="#161c24" stroke-width="8"/>
    <path d="M${x} ${y}L${tx} ${ty}" stroke-dasharray="10 7"/>
    <polygon points="${hex(start).join(' ')}" fill="#a64622"/>
    <path transform="translate(${x} ${y}) rotate(${start.facing*60}) scale(${size})" d="M-.62 -.32l.23 .32-.23 .32M-.18 -.32l.23 .32-.23 .32M.26 -.32l.23 .32-.23 .32" stroke-width=".16" fill="none"/>
    <circle cx="${tx}" cy="${ty}" r="${size*.7}" fill="#161c24"/>
    <text x="${tx}" y="${ty+size*.23}" text-anchor="middle" font-family="Arial" font-size="${size*.64}" font-weight="900" fill="#ffdb73" stroke="none">+3</text>
   </g>`;
  }
 }
 return `<svg viewBox="0 0 1536 1024" aria-label="${def.name} board with ${cells.length} road hexes" role="img">
 <defs><clipPath id="cut-${id}"><path d="${grid}"/></clipPath></defs>
 <g stroke-linejoin="round" fill="none"><path d="${edge}" stroke="#070f15" stroke-width="17"/><path d="${edge}" stroke="${color}" stroke-width="10"/><path d="${edge}" stroke="#171d23" stroke-width="8" stroke-dasharray="14 12"/>
 <path d="${grid}" stroke="#a4b1ba" stroke-opacity=".6" stroke-width="1.7" fill="#18232f" fill-opacity=".93"/></g>
 <g clip-path="url(#cut-${id})">${zones}</g>${labels}</svg>`;
}
const drivers=[['juno','Juno','Ace'],['kit','Kit','Slipstream'],['vera','Vera','Redline'],['ash','Ash','Survivor'],['zed','Zed','Gunner']];
const pages=Object.entries(courses).map(([id,[name,place,color,history,guide]],i)=>`
<article id="${id}" style="--ink:${color}">
 <header><small>${String(i+1).padStart(2,'0')} / ${planets[id]??tracks[id].name} &nbsp; · &nbsp; ${place}</small><h2>${name}</h2></header>
 <figure><img width="1536" height="1024" src="art/furnace-run/tracks/${id}.png" alt="${name}">${board(id,color)}</figure>
 <aside><button aria-pressed="true">Hide grid</button><a href="art/furnace-run/tracks/${id}.png">Full artwork ↗</a>${planets[id]?`<a href="art/table/${id}.png">Full board ↗</a><a href="index.html?field=${id}">Race this track</a><a href="${id.toUpperCase()}.html">${planets[id]} rules and builds</a>`:''}</aside>
 <div class="copy"><p>${history}</p><p>${guide}</p></div>
</article>`).join('');
await writeFile('ATLAS.html',`<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Outrunners • Track atlas</title>
<style>
*{box-sizing:border-box}body{background:#101316;color:#f4efe0;max-width:1536px;padding:0 4vw;margin:32px auto;font:17px/1.52 system-ui}
h1,h2{font:italic bold clamp(32px,5vw,76px)/1.1 Georgia;margin:6px 0 20px}small{color:var(--ink,#fabe58);letter-spacing:.095em;text-transform:uppercase;font:bold 13px/1.6 monospace}
nav,aside{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:center}a{color:inherit;text-underline-offset:5px}a:hover{color:#fabe58}
article,section{border-top:1px solid #515253;padding:32px 0 40px;margin-top:30px}
figure{margin:0;position:relative}img{display:block;width:100%;height:auto}svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
aside{margin:16px 0;font-size:15px}button{font:inherit;background:var(--ink);color:#111820;border:0;padding:8px 18px;font-weight:bold;cursor:pointer}
.copy{display:grid;grid-template-columns:2fr 1fr;gap:4vw;max-width:1100px}p{margin:8px 0}p+p{color:var(--ink)}
.cast{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(360px,100%),1fr));gap:30px 20px}.cast a{text-decoration:none}.cast img{margin-bottom:8px}
@media(max-width:700px){.copy{display:block}body{font-size:15px}}
@media print{@page{size:landscape;margin:0}body{padding:0;margin:0}body>header,article header,aside,.copy,section{display:none}article{padding:0;margin:0;border:0;break-after:page}article:last-of-type{break-after:auto}figure{width:min(100vw,149vh);margin:auto}svg{display:block!important}*{print-color-adjust:exact}}
</style>
<header><small>Outrunners &nbsp; / &nbsp; Kestrel Nine, ${Object.values(planets).slice(0,-1).join(', ')} &amp; ${Object.values(planets).at(-1)}</small><h1>Track atlas</h1>
<nav>${Object.entries(courses).map(([id,[name]])=>'<a href="#'+id+'">'+name+'</a>').join('')}<a href="#drivers">Focus drivers</a></nav></header>
${pages}
<section id="drivers"><h2>Focus drivers</h2><div class="cast">${drivers.map(([id,n,role])=>`<a href="art/furnace-run/${id}.png"><img width="1536" height="1024" alt="${n}" src="art/furnace-run/${id}.png"><b>${n}</b> &nbsp; <small>${role}</small></a>`).join('')}</div></section>
<script>
for(const button of document.querySelectorAll('button'))button.onclick=()=>{
 const svg=button.closest('article').querySelector('svg'),visible=svg.style.display==='none';
 svg.style.display=visible?'':'none';
 button.textContent=visible?'Hide grid':'Show grid';
 button.setAttribute('aria-pressed',visible);
};
</script></html>`);
