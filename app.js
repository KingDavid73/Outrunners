import {trials} from './world-practice.js';
import {exchangeGrid} from './exchange.js';
import {wavePlan,terrainChoice,planets,surfacePreview,markTerrain,pathPreview} from './worlds.js';
import * as table from './tabletop.js';
import {northBasin,practicePlans,saltPreview,saltLabel} from './brine-practice.js';
import {thirdRamp} from './aerie-practice.js';
import {faces} from './table-assets.js';
import {assignDrivers,respondBots,reorderBot,shiftBots} from './bots.js';
import {seats,garage,cardArt,equipment,powerControls,reactions,reorderPrompt} from './garage.js';
import {canArm,canReorder,changeLine,effective,targets} from './prototype-engine.js';
import { createRace, CIRCUITS, carState, clone, RULES, COLORS, COMMANDS, DIRECTIONS, key, same, road, position, hexDistance,
  canSurf, driveDestination, onIce, intent, rampExit, launchDestination, canMove, planReady, predictedConflicts, actionAllowed, submitPlans, resolveTick, legalFacings, stackLength, turnCap, responseAllowed, draftSelection } from './prototype-engine.js';
import {tracks,actionCost} from './prototype-data.js';

const $ = id => document.getElementById(id);
const svgNS = 'http://www.w3.org/2000/svg';
let SIZE = 23;
const ORIGIN = { x: 440, y: 380 };
const glyph = { L: '↖', F: '↑', R: '↗' };
const directionNames = ['East →', 'Southeast ↘', 'Southwest ↙', 'West ←', 'Northwest ↖', 'Northeast ↗'];
let race = assignDrivers(createRace(4, 1, 'sprint','starter')), selected = 1, busy = false, shifts = {}, facings = {}, history = [];
let animationFrame = null, running = false;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const point = car => { const p = position(car); return { x: ORIGIN.x + p.x * SIZE, y: ORIGIN.y + p.y * SIZE }; };
const hex = car => {
  const p = point(car);
  return Array.from({ length: 6 }, (_, i) => { const angle = (60 * i + 30) * Math.PI / 180; return `${p.x + SIZE * Math.cos(angle)},${p.y + SIZE * Math.sin(angle)}`; }).join(' ');
};
const polygon = (car, cls, color) => `<polygon class="${cls}" points="${hex(car)}"${color ? ` fill="${color}" stroke="${color}"` : ''}/>`;
const pathLine = (a, b, cls, color) => { const p = point(a), q = point(b); return `<line class="${cls}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="${color}"/>`; };

const locations = {
  brine:'Brine', aerie:'Aerie', sprint:'Shift Bell Oval', ring:'Outer Freight Loop', road:'Furnace Run',
  figure8:'Transfer Junction', city:'Ninefold Dispatch', rally:'Ashcut Ascent'
};
let tabletop=$('table-toggle').checked, lastStep='', locked=null;
$('close-view').onchange=renderTrack;
$('table-toggle').onchange=()=>{
 tabletop=$('table-toggle').checked;
 buildTrack();render();
};
$('field').onclick=e=>{
 const button=e.target.closest('[data-seat]');
 if(button&&!busy){selected=+button.dataset.seat;render();}
};
document.addEventListener('click',e=>{
 const id=e.target.closest('[data-face]')?.dataset.face;
 if(!id)return;
 const dialog=$('card-view'),data=faces[id],mini=id.startsWith('hand');
 const img=dialog.querySelector('img');
 dialog.querySelector('h2').textContent=img.alt=mini?data.at(-2):data[2];
 img.src='art/table/'+id+'.png';
 const button=e.target.closest('.choice')?.querySelector('.play');
 const detail=button?.querySelector('span')?.textContent;
 dialog.querySelector('p').textContent=(mini?data.at(-1):data[3])+(detail?' · Now '+detail:'');
 dialog.showModal();
});
const artToggle = $('art-toggle'), landscape = $('track-art');
try { artToggle.checked = localStorage.getItem('outrunners.trackArt') !== 'off'; } catch {}
function showLandscape() {
  if(tabletop&&artToggle.checked){
    landscape.hidden=true;
    $('track-wrap').classList.remove('illustrated');
    return;
  }
  const src = 'art/furnace-run/tracks/' + race.circuit + '.png';
  if (artToggle.checked && landscape.getAttribute('src') !== src) landscape.src = src;
  const visible = artToggle.checked && landscape.complete && landscape.naturalWidth > 0;
  landscape.hidden = !visible;
  $('track-wrap').classList.toggle('illustrated', visible);
}
landscape.onload = showLandscape;
landscape.onerror = () => {
  artToggle.checked = false;
  showLandscape();
};
artToggle.onchange = () => {
  try { localStorage.setItem('outrunners.trackArt', artToggle.checked ? 'on' : 'off'); } catch {}
  buildTrack();render();
};

function buildTrack() {
  const world=planets[race.circuit];
  $('planet-guide').hidden=!world;
  if(world)$('planet-guide').innerHTML='<a href="'+world.planet.toUpperCase()+'.html" target="_blank">'+world.planet+' ↗</a> '+world.guide;
  $('salt-guide').hidden = race.circuit !== 'brine';
  $('ramp-guide').hidden = race.circuit !== 'aerie';
  $('location').textContent = (world?.planet??locations[race.circuit]) + ' ↗';
  $('location').href = 'ATLAS.html#' + race.circuit;
  showLandscape();
  document.body.classList.toggle('tabletop',tabletop);
  const printed=tabletop&&artToggle.checked;
  $('track-wrap').classList.toggle('printed',printed);
  $('track').setAttribute('viewBox','0 0 880 760');
  if(printed){
    const id=race.circuit,g=table.boardGeometry(id);
    SIZE=g.size;ORIGIN.x=g.x;ORIGIN.y=g.y;
    $('track-name').textContent=tracks[id].name;
    document.querySelector('.track-options>span').textContent=world?'1 → 2 → 3 → 4 → F':({brine:'1 → 2 → 3 → 4 → F',aerie:'1 → 2 → 3 → 4 → F',city:'Any order → F',rally:'1 → 2 → 3 → 4 → F',figure8:'1 → 2 → 3 → 4 → F',road:'Clockwise · pits '+(race.pitsEnabled?'on':'off')})[id]||'Clockwise ↻';
    $('track').setAttribute('viewBox','0 0 880 '+g.height);
    $('track').innerHTML=table.boardMarkup({...race,cars:[...race.cars,...race.finishedCars]});
    return;
  }
  const track = CIRCUITS[race.circuit];
  if(!['ring','sprint'].includes(race.circuit)){buildCourse();return;}
  ORIGIN.x=440;ORIGIN.y=380;SIZE = race.circuit === 'sprint' ? 38 : 23;
  $('track-name').textContent = track.name; document.querySelector('.track-options>span').textContent='Clockwise ↻';
  let cells = '';
  for (let q = -10; q <= 10; q++) for (let r = -10; r <= 10; r++) {
    if (hexDistance(q, r) <= track.outer + 1 && hexDistance(q, r) >= track.inner - 1) cells += polygon({ q, r }, road(q, r, race.circuit) ? 'cell' : 'offroad');
  }
  $('track').innerHTML = `<defs><pattern id="finish-pattern" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#b6c6d0"/><path d="M0 0H6V6H0ZM6 6H12V12H6Z" fill="#18252d"/></pattern></defs>
    <g>${cells}</g><g aria-hidden="true">
    <rect x="435" y="68" width="10" height="145" fill="url(#finish-pattern)" opacity=".8"/><text class="gate-label" x="440" y="48">START / FINISH →</text>
    <line x1="634" y1="380" x2="801" y2="380" stroke="#a7b8c3" stroke-width="2" stroke-dasharray="5 5"/><text class="gate-label" x="810" y="365">1 ↓</text>
    <line x1="440" y1="548" x2="440" y2="692" stroke="#a7b8c3" stroke-width="2" stroke-dasharray="5 5"/><text class="gate-label" x="440" y="719">2 ←</text>
    <line x1="78" y1="380" x2="245" y2="380" stroke="#a7b8c3" stroke-width="2" stroke-dasharray="5 5"/><text class="gate-label" x="73" y="365">3 ↑</text>
    <text x="440" y="327" text-anchor="middle" font-size="44" fill="#526773">↻</text>
    <text id="center-title" class="center-title" x="440" y="369">PLAN YOUR LINE</text>
    <text id="center-phase" class="center-phase" x="440" y="396">Round 1 · 4 cars</text>

    </g><g id="paths-layer"></g><g id="cars-layer"></g>`;
  const near = Math.sqrt(3) * (track.inner - .5) * SIZE, far = Math.sqrt(3) * (track.outer + .5) * SIZE;
  const topNear = 1.5 * (track.inner - .5) * SIZE, topFar = 1.5 * (track.outer + .5) * SIZE;
  const finish = $('track').querySelector('rect[fill="url(#finish-pattern)"]');
  finish.setAttribute('y', ORIGIN.y - topFar); finish.setAttribute('height', topFar - topNear);
  const labels = $('track').querySelectorAll('.gate-label');
  labels[0].setAttribute('y', ORIGIN.y - topFar - 18);
  const gates = $('track').querySelectorAll('line[stroke-dasharray]');
  gates[0].setAttribute('x1', ORIGIN.x + near); gates[0].setAttribute('x2', ORIGIN.x + far);
  gates[1].setAttribute('y1', ORIGIN.y + topNear); gates[1].setAttribute('y2', ORIGIN.y + topFar);
  gates[2].setAttribute('x1', ORIGIN.x - far); gates[2].setAttribute('x2', ORIGIN.x - near);
  labels[1].setAttribute('x', ORIGIN.x + far); labels[2].setAttribute('y', ORIGIN.y + topFar + 24); labels[3].setAttribute('x', ORIGIN.x - far);

  $('track').querySelector('text[font-size]').style.display = race.circuit === 'sprint' ? 'none' : '';
  $('center-title').style.fontSize = race.circuit === 'sprint' ? '12px' : '';
  [...race.cars,...race.finishedCars].forEach(car => {
    const group = document.createElementNS(svgNS, 'g');
    group.id = `car-token-${car.id}`; group.setAttribute('class', 'car'); group.setAttribute('data-car', car.id);
    group.setAttribute('role', 'button'); group.setAttribute('tabindex', '0'); group.setAttribute('aria-label', `Select ${car.name}`);
    group.innerHTML = `<circle class="selection-ring" r="22" stroke="${car.color}"/><g class="vehicle"><rect class="car-body" x="-14" y="-8" width="28" height="16" rx="5" fill="${car.color}"/><path d="M8 -5L14 0L8 5" fill="#e8f5ff" opacity=".8"/><rect x="-3" y="-5" width="6" height="10" rx="1" fill="#142631" opacity=".8"/><path d="M-9 -10H-3M-9 10H-3M6 -10H10M6 10H10" stroke="#09151e" stroke-width="3"/></g><circle r="6" fill="${car.color}"/><text class="car-label" y=".5">${car.id}</text>`;
    $('cars-layer').appendChild(group);
  });
}

function buildCourse(){
 const def=tracks[race.circuit],cells=def.road;
 const coords=cells.map(position),xs=coords.map(p=>p.x),ys=coords.map(p=>p.y),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 SIZE=Math.min(760/(maxX-minX+3),630/(maxY-minY+3));ORIGIN.x=440-(minX+maxX)/2*SIZE;ORIGIN.y=380-(minY+maxY)/2*SIZE;
 $('track-name').textContent=def.name; document.querySelector('.track-options>span').textContent=def.format==='unordered'?'Checkpoints in any order':def.format==='point-to-point'?'Point to point':'Ordered checkpoints';
 const checkpoints=def.checkpoints??[{q:8,r:-5},{q:0,r:5},{q:-7,r:0}],finish=def.finish??{q:0,r:-8};
 const gateColor=planets[race.circuit]?.color??(race.circuit==='brine'?'#61ded1':'#e7ac62');
 const marks=checkpoints.map((c,i)=>({...c,label:String(i+1)})).concat({...finish,label:'FINISH'});
 $('track').innerHTML=cells.map(c=>polygon(c,'cell')).join('')+(race.circuit==='road'?'':marks.flatMap(c=>[{q:c.q,r:c.r},...DIRECTIONS.map(([dq,dr])=>({q:c.q+dq,r:c.r+dr}))].filter(p=>road(p.q,p.r,race.circuit)).map(p=>polygon(p,'intent-cell',c.label==='FINISH'?'#cbe980':gateColor))).join(''))+marks.map(c=>{const p=point(c);return polygon(c,'intent-cell',c.label==='FINISH'?'#cbe980':gateColor)+'<text class="gate-label" x="'+p.x+'" y="'+(p.y+4)+'">'+c.label+'</text>';}).join('')+'<text id="center-title" x="440" y="30" text-anchor="middle" class="center-title"></text><text id="center-phase" x="440" y="52" text-anchor="middle" class="center-phase"></text><g id="paths-layer"></g><g id="cars-layer"></g>';
 if(planets[race.circuit])markTerrain(race.circuit,$('paths-layer'),point,polygon,SIZE);
 for(const c of def.rough??[]){
   const {x,y}=point(c);
   $('paths-layer').insertAdjacentHTML('beforebegin',polygon(c,'rough')+
     `<path transform="translate(${x} ${y}) scale(${SIZE/20})" d="M-13 5L-6 -7L1 5ZM-1 7L6 -9L13 7Z" fill="#fff5db"/>`);
 }
 for(const a of def.ramps??[]){
   const b=rampExit({...a,course:race.circuit}),p=point(a),z=point(b);
   $('paths-layer').insertAdjacentHTML('beforebegin',
    pathLine(a,b,'intent-line','#ffc164')+polygon(a,'ramp')+
    `<g fill="none" stroke="#ffcd66" stroke-width="2.5"><path transform="translate(${p.x} ${p.y}) rotate(${a.facing*60})" d="M-10 -9L-4 0L-10 9M-3 -9L3 0L-3 9M4 -9L10 0L4 9"/>
    <circle cx="${z.x}" cy="${z.y}" r="${SIZE*.57}" fill="#142631"/></g>
    <text x="${z.x}" y="${z.y+4}" font-size="12" fill="#ffcd66" text-anchor="middle">+3</text>`);
 }
 if(race.pitsEnabled)for(const c of cells.filter(c=>c.r===-10&&c.q>=-4&&c.q<=4))$('paths-layer').insertAdjacentHTML('beforebegin',polygon(c,'intent-cell','#83dfab'));
 [...race.cars,...race.finishedCars].forEach(car=>{const group=document.createElementNS(svgNS,'g');group.id='car-token-'+car.id;group.dataset.car=car.id;group.setAttribute('class','car');group.setAttribute('tabindex','0');group.setAttribute('role','button');group.innerHTML='<circle class="selection-ring" r="22" stroke="'+car.color+'"/><g class="vehicle"><rect x="-14" y="-8" width="28" height="16" rx="5" fill="'+car.color+'"/><path d="M8 -5L14 0L8 5" fill="#e8f5ff"/></g><text class="car-label" y=".5">'+car.id+'</text>';$('cars-layer').appendChild(group);});
}

function renderTrack() {
  const shown = animationFrame || race;
  for(const el of document.querySelectorAll('#cars-layer [data-car]'))el.style.display=shown.cars.some(c=>c.id===Number(el.dataset.car))?'':'none';
  let overlay = '';
  // Draw up to the entrance, and mark the remote landing without drawing through traffic.
  function segment(a,b,cls,color){
    if(race.circuit==='nexus'&&hexDistance(b.q-a.q,b.r-a.r)>1){
      const entrance=tracks.nexus.portals.find(p=>same(p.exit,b));
      if(entrance){
        const p=point(b);
        return pathLine(a,entrance,cls,color)+'<circle class="portal-landing" cx="'+p.x+'" cy="'+p.y+'" r="'+SIZE*.84+'" fill="none" stroke="'+color+'" stroke-width="2.8"/>';
      }
    }
    return pathLine(a,b,cls,color);
  }
  if($('track-wrap').classList.contains('printed')){
    const h=table.boardGeometry(race.circuit).height;
    const car=shown.cars.find(c=>c.id===selected);
    if($('close-view').checked&&car){
      const ramp=launchDestination(car,race.tick);
      const fold=race.circuit==='nexus'&&!car.profile&&pathPreview(car,race).some(p=>hexDistance(p.q-car.q,p.r-car.r)>4);
      const here=point(car),ahead=ramp?point(ramp):here;
      const x=(here.x+ahead.x)/2,y=(here.y+ahead.y)/2,w=Math.min(620,SIZE*(ramp?19:race.circuit==='brine'?22:16)),height=Math.min(h,w*.74);
      $('track').setAttribute('viewBox',fold?'0 0 880 '+h:[Math.max(0,Math.min(x-w/2,880-w)),Math.max(0,Math.min(y-height/2,h-height)),w,height].join(' '));
    }else $('track').setAttribute('viewBox','0 0 880 '+h);
  }
  const focused = shown.cars.find(c => c.id === selected);
  if (race.phase === 'planning' && $('preview-toggle').checked && focused && !focused.profile) {
    let current = { ...focused };
    const water=race.circuit==='laguna';
    (water?wavePlan(focused):focused.plan).forEach(command => {
      const next = water?command:rampExit(current, command) ?? driveDestination(current, command);
      overlay += segment(current, next, 'preview-line', focused.color);
      overlay += polygon(next, road(next.q, next.r, race.circuit) ? 'planned-cell' : 'danger-cell', road(next.q, next.r, race.circuit) ? focused.color : null);
      current = { ...current, ...next };
    });
  }
  if (race.phase === 'actions' && !busy && !locked) {
    const conflicts = predictedConflicts(race), dangerIds = new Set(conflicts.flatMap(c => c.ids));
    race.cars.forEach(car => {
      if (!canMove(car, race.tick)) return;
      const next = intent(car, race.tick);
      overlay += segment(car, next, 'intent-line', car.color);
      overlay += polygon(next, dangerIds.has(car.id) ? 'danger-cell' : 'intent-cell', dangerIds.has(car.id) ? null : car.color);
      if(!car.profile && car.id===selected){
        if((['nexus','mire'].includes(race.circuit)&&car.action!=='pass')||race.circuit==='laguna'){
          let prev=car;
          for(const p of pathPreview(car,race)){
            overlay+=segment(prev,p,'preview-line',car.color)+polygon(p,'planned-cell',car.color);
            prev=p;
          }
        }
        const chosen=launchDestination(car,race.tick,true)??(onIce(car)&&car.action!=='brake'?intent(car,race.tick,true):null);
        if(chosen){
          const p=point(chosen);
          overlay+=`<path d="M-9 -5H1V-10L13 0L1 10V5H-9Z" transform="translate(${p.x} ${p.y}) rotate(${chosen.facing*60})" fill="${car.color}" stroke="#102330" stroke-width="2"/>`;
        }
      }
    });
  }
  $('paths-layer').innerHTML = overlay;
  const occupants = new Map();
  shown.cars.forEach(car => { const k = key(car); if (!occupants.has(k)) occupants.set(k, []); occupants.get(k).push(car.id); });
  shown.cars.forEach(car => {
    const group = $(`car-token-${car.id}`); if(!group)return; const p = point(car), shared = occupants.get(key(car));
    const index = shared.indexOf(car.id), angle = index * Math.PI * 2 / shared.length;
    const printed=$('track-wrap').classList.contains('printed');
    const scale=printed?SIZE/23:1;
    const offset = shared.length > 1 ? { x: Math.cos(angle) * 10, y: Math.sin(angle) * 10 } : { x: 0, y: 0 };
    group.style.transform = `translate(${p.x + offset.x*scale}px, ${p.y + offset.y*scale}px) scale(${scale*(shared.length>1 ? .68 : 1)})`;
    group.classList.toggle('selected', car.id === selected);
    group.setAttribute('aria-label', `Select ${car.name}, gear ${car.gear}, heat ${car.heat}, hull ${car.hull}`);
    group.querySelector('.vehicle').setAttribute('transform', `rotate(${car.facing * 60})`);
    group.style.opacity = car.wrecked ? '.35' : '1';
  });
  if(!$('center-title'))return;
  $('center-title').textContent = busy ? 'ON THE MOVE' : { planning: 'PLANNING', actions: 'RESPONSES', cleanup: 'SHIFT + RESET', finished: 'FINISH LINE' }[race.phase];
  $('center-phase').textContent = race.phase === 'finished' ? race.winners.map(id => `Car ${id}`).join(' + ') + (race.winners.length > 1 ? ' share the win' : ' wins') : `Round ${race.round} · ${race.phase === 'actions' ? `Step ${race.tick + 1}` : `${race.cars.length} cars`}`;
}

function status(car) {
  if (car.wrecked) return 'Recovering';
  if (car.stalled) return 'Stopped';
  if (race.phase === 'planning' && car.profile) return 'Locked';
  if (race.phase === 'planning') return `${car.plan.length}/${stackLength(car)} planned`;
  if (race.phase === 'actions') return canMove(car, race.tick) ? ({L:'Left',R:'Right',F:'Forward'})[car.plan[race.tick]] : 'No moves left';
  return `Lap ${Math.min(car.lap + 1, race.laps)}/${race.laps}`;
}

function cardHTML(car) {
  const commands = tabletop?table.stack(car,race):Array.from({ length: stackLength(car) }, (_, i) => {
    const command = car.plan[i], revealed = race.phase === 'actions' && i === race.tick && canMove(car,race.tick), done = race.phase !== 'planning' && i < race.tick;
    const concealed = race.phase === 'actions' && i > race.tick || car.profile && (race.phase==='planning'||(i>=race.tick||car.stalled||car.wrecked)&&!revealed);
    return `<span class="command${!command ? ' empty' : ''}${done ? ' done' : ''}${revealed ? ' revealed' : ''}" title="${concealed ? 'Unrevealed command' : command || 'Empty slot'}">${concealed ? '·' : glyph[command] || i + 1}</span>`;
  }).join('');
  const stats = `<div class="stats"><span>Gear <b>${car.gear}${car.gear===(car.mods.fort?4:5)?' · top':''}</b></span><span class="${car.heat >= car.heatCap-1 ? 'hot' : ''}">Heat <b>${car.heat}/${car.heatCap}</b></span><span class="${car.hull <= 3 ? 'hurt' : ''}">Hull <b>${car.hull}/${car.maxHull}</b></span></div><p class="micro">${stackLength(car)} movement cards · ${turnCap(car)} programmed turn${turnCap(car)===1?'':'s'}${car.ammo!=null?' · Ammo '+car.ammo:''}${car.mods.engineSpecial?' · Reserve '+(car.specialSpent?'spent':car.profile?'hidden':car.tuning):''}${/^D1/.test(car.pilot)?' · Focus '+car.focus+'/2':''}${car.serviceThisCycle?' · Pit service':''}</p>`;
  let controls = '';
  if(car.profile){
    controls='<div class="commands">'+commands+'</div>';
    if(car.card)controls+='<p class="micro">'+car.card+' · '+(car.activeRule?'active':car.spentCard?'spent':'ready')+'</p>';
  } else if (race.phase === 'planning') {
    controls = `<div class="commands" aria-label="${car.name} movement sequence">${commands}</div><div class="input-row">${COMMANDS.map(command => `<button data-command="${command}" aria-label="${car.name} ${command === 'F' ? 'Forward' : command === 'L' ? 'Left' : 'Right'}" ${car.plan.length >= stackLength(car) || command!=='F'&&car.plan.filter(c=>c!=='F').length>=turnCap(car) ? 'disabled' : ''}>${glyph[command]} ${command === 'F' ? 'Forward' : command === 'L' ? 'Left' : 'Right'}</button>`).join('')}<button class="small" data-edit="back" aria-label="Undo last command for ${car.name}" ${car.plan.length ? '' : 'disabled'}>⌫</button></div><div class="plan-tools"><button data-edit="fill" ${car.plan.length >= stackLength(car) ? 'disabled' : ''}>Fill with forward</button><button data-edit="clear" ${car.plan.length ? '' : 'disabled'}>Clear</button></div>`;
    if(tabletop)controls='<div class="commands">'+commands+'</div>'+table.moves(car,race);
    else if(saltPreview(car,race))controls+='<p class="micro">'+saltLabel(saltPreview(car,race))+' on Pass</p>';
  } else if (race.phase === 'actions') {
    const actions = [['pass','Pass','keep revealed move'],['brake','Brake','skip this card · +1 heat'],['boost','Boost',effective(car).boostUsed?'used this cycle':`+${actionCost(car,'boost')} heat · +1 hex`],['left','↖ Swerve left',`replace card · +${actionCost(car,'left')} heat`],['right','↗ Swerve right',`replace card · +${actionCost(car,'right')} heat`],['draft','Draft',effective(car).draftUsed?'used this cycle':'locked gap benefit · no heat']];
    if(canSurf(car,race.tick))actions[0]=['pass','Pass · Surf','+1 hex if clear · 0 heat'];
    if(launchDestination(car,race.tick)){
      actions[0]=['pass','Pass · Launch','3 hexes · +'+table.cost(car,'pass',race.tick)+' heat'];
      if(car.mods.bank)for(const [index,side] of [[3,'left'],[4,'right']]){
        actions[index]=[side,'Bank '+side,'Swerve at landing · +'+table.cost(car,side,race.tick)+' heat'];
      }
    }
    if(car.mods.vent)actions.push(['vent','Vent','remove up to 2 heat']);
    if(car.mods.engineSpecial)actions.push([car.tuning,car.tuning==='burst'?'Burst reserve':'Coolant reserve',car.specialSpent?'spent':car.tuning==='burst'?`+2 hex · +${actionCost(car,'burst')} heat`:'remove up to 3 heat']);
    if(car.weapon)actions.push(['fire',car.weapon==='U04'?'Seeker':'Breach Cannon',car.weapon==='U04'?'2 damage · 1 heat':'3 damage · 2 heat']);
    if(car.mods.chargedWeapon)actions.push(['chargePulse','Capacitor Pulse','2 hull · 1 charge · +1 heat']);
    if(race.pitsEnabled)actions.push(['pit','Pit service','commit next cycle if still in lane']);
    for(const entry of actions){
      const warning=table.rampWarning(car,race,entry[0]);
      if(warning&&responseAllowed(car,race,entry[0]))entry[2]='⚠ '+warning+' · '+entry[2];
    }
    controls = `<div class="commands">${commands}</div><div class="action-buttons">${actions.map(([action, label, detail]) => `<button data-action="${action}" class="${car.action === action ? 'active' : ''}" aria-pressed="${car.action === action}" ${responseAllowed(car,race,action) ? '' : 'disabled'}>${label}<small>${car.gear===1||car.action===action&&car.spend||action==='boost'&&car.prize||car.activate&&car.card==='Hairpin'&&['left','right'].includes(action)?detail.replace(/\+?\d heat/g,'0 heat'):detail} ${responseAllowed(car,race,action)?saltLabel(saltPreview(car,race,action)):''}</small></button>`).join('')}</div>`;
    if(car.action==='draft')controls+=`<div class="input-row">${['L','R'].map(side=>`<button data-draft-side="${side}" ${draftSelection({...effective(car),draftSide:side},race)?'':'disabled'} class="${(car.draftSide??'L')===side?'active':''}">Draft ${side==='L'?'left':'right'}</button>`).join('')}</div>`;
    if(tabletop)controls='<div class="commands">'+commands+'</div>'+table.responses(car,race,actions);
  } else if (race.phase === 'cleanup') {
    if (car.wrecked) controls = '<p class="micro">Returns with full hull, zero heat, and gear 1.</p>';
    else if (car.forcedDownshift) controls = `<p class="micro">Forced Down → gear ${Math.max(1, car.gear - 1)}.</p>`;
    else controls = `<div class="cleanup-select">${[[-2, '↓↓ Double Down'], [-1, '↓ Down'], [0, 'Hold'], [1, '↑ Up']].map(([shift, label]) => `<button data-shift="${shift}" class="${(shifts[car.id] || 0) === shift ? 'active' : ''}" aria-pressed="${(shifts[car.id] || 0) === shift}" ${shift === -2 && (car.gear < 3||car.heat+2>car.heatCap) || shift === -1 && car.gear === 1 || shift === 1 && (car.gear === (car.mods.fort?4:5) || race.cars.some(o=>o.id!==car.id&&same(o,car))) ? 'disabled' : ''}>${label}</button>`).join('')}</div>`;
    if (car.stalled && !car.severeCrash) {
      const options = legalFacings(car, race.circuit), chosen = facings[car.id] ?? (options.includes(car.facing) ? car.facing : options[0]);
      controls += `<p class="recovery-label">Recovery heading</p><select class="recovery-select" data-facing="${car.id}" aria-label="${car.name} recovery heading">${options.map(i => `<option value="${i}" ${i === chosen ? 'selected' : ''}>${directionNames[i]}</option>`).join('')}</select>`;
    }
    if(tabletop)controls+=table.shiftInfo(car,race,shifts[car.id]??0);
  } else controls = `<p class="micro">${race.winners.includes(car.id) ? '🏁 ' + (race.winners.length > 1 ? 'Shared winner' : 'Winner') : `${car.lap} completed laps`}</p>`;
  if(tabletop&&locked)controls='<div class="commands">'+commands+'</div>';
  const terrain=surfacePreview(car,race,!!locked);
  if(terrain)controls='<p class="terrain">'+terrain+'</p>'+controls;
  return `<article class="car-card${selected === car.id ? ' selected' : ''}" style="--car:${car.color}" data-car="${car.id}" id="card-${car.id}"><div class="car-heading"><button class="car-select" data-select="${car.id}" aria-label="Select ${car.name} plan"><i class="dot"></i>${car.name}</button><span class="car-state">${status(car)}</span></div>${car.profile?'<span class="ai-label">AI · '+car.profile+'</span>':''}${tabletop?table.dash(car,race)+table.rig(car):stats+cardArt(car.buildIds)+equipment(car)}${controls}${car.profile||locked?'':powerControls(car,race)}${tabletop?table.reference(car,race):''}</article>`;
}

function trialComplete(){
 if($('world-trial').hidden)return false;
 return trials[race.circuit].shift?race.round>1:race.tick>0;
}
function render() {
  const humans=race.cars.filter(c=>!c.profile);
  const total = humans.reduce((n, c) => n + stackLength(c), 0), entered = humans.reduce((n, c) => n + c.plan.length, 0);
  const conflicts = race.phase === 'actions' && !busy && !locked ? predictedConflicts(race) : [];
  $('round-label').textContent = `ROUND ${String(race.round).padStart(2, '0')}${race.phase === 'actions' ? ` / STEP ${race.tick + 1}` : ''}`;
  document.querySelectorAll('[data-phase]').forEach(el => el.classList.toggle('current', el.dataset.phase === race.phase));
  $('phase-title').textContent = busy ? 'Moving together…' : { planning: humans.length?'Plan your moves.':'AI stacks ready.', actions: `Step ${race.tick + 1}: react, or pass.`, cleanup: 'Set your next gear.', finished: race.winners.length > 1 ? 'A shared finish.' : `Car ${race.winners[0]} takes it.` }[race.phase];
  $('phase-help').textContent = {
    planning: 'Commit full stacks: base speed 3 + gear − 1. Turn allowance is 1 / 2 / 2 / 2 / 0 before build modifiers.',
    actions: 'Dashed hexes show planned destinations. Choose your response. AI responses stay hidden until resolution.',
    cleanup: 'Shift only after the full stack. Down cools 2; Up adds 1 heat. Double Down exerts 2 heat before cooling.',
    finished: 'The first car through all checkpoints and the finish wins. Start a new race to try another line.'
  }[race.phase];
  $('conflicts').innerHTML = conflicts.map(c => `<div>⚠ ${c.text}</div>`).join('');
  $('close-label').hidden=!tabletop||!artToggle.checked;
  $('table-toggle').disabled=!!locked||busy;
  $('reveal').innerHTML=locked?table.revealed(locked):'';
  if(locked){
    $('phase-title').textContent=busy?'Driving…':'Responses revealed';
    $('phase-help').textContent='All choices are locked. Drive the revealed moves, then bonus hexes, cooling and shots.';
  }
  if(tabletop){
    $('field').innerHTML=table.field(race,selected);
    const focus=race.cars.find(c=>c.id===selected);
    const occupants=focus?race.cars.filter(c=>same(c,focus)):[];
    $('public-info').innerHTML=focus?`<b>#${focus.id} · ${directionNames[focus.facing]} · (${focus.q}, ${focus.r})</b> · ${table.progress(focus,race)} · ${stackLength(focus)} moves · ${focus.serviceThisCycle?0:turnCap(focus)} turn${!focus.serviceThisCycle&&turnCap(focus)===1?'':'s'}${occupants.length>1?'<div class="alert">Shared hex · '+occupants.map(c=>'#'+c.id+' '+directionNames[c.facing]).join(' / ')+'</div>':''}${focus.profile?table.dash(focus,race)+table.rig(focus):''}`:'';
    $('last-step').innerHTML=lastStep;
    $('public-info').style.setProperty('--car',focus?.color||'#ffc778');
    if(!locked)$('phase-help').textContent=({planning:'Play moves in order. Click a stacked card to read it. Opponent plans stay face down.',actions:'Choose one response per driver. Reveal together. Dashed hexes show the moves before responses.',cleanup:'Pick a shift after the last move. Check next gear, heat and stack before committing.',finished:'Final standings are below.'})[race.phase];
  }
  const opened=[...document.querySelectorAll('.reference[open]')].map(e=>e.closest('[data-car]').id);
  $('cars').innerHTML = humans.map(cardHTML).join('');
  $('opponents').innerHTML = race.cars.filter(c=>c.profile).map(cardHTML).join('');
  for(const id of opened)$(id)?.querySelector('.reference')?.setAttribute('open','');
  $('primary').textContent = busy ? 'Resolving…' : { planning: humans.length?`Submit plans · ${entered}/${total} moves`:'Reveal AI moves', actions: tabletop?(locked?'Drive & reveal next move':'Reveal responses'):'Resolve moves & reveal next', cleanup: `Start round ${race.round + 1}`, finished: 'Race again' }[race.phase];
  if(locked&&!busy&&race.cars.every(c=>!canMove(c,race.tick+1)))$('primary').textContent='Drive & finish cycle';
  const completedTrial=trialComplete();
  if(completedTrial)$('primary').textContent='Reset example';
  $('primary').disabled = busy || !completedTrial && race.phase === 'planning' && !planReady(race);
  $('run').hidden = !$('world-trial').hidden || !!locked || race.phase !== 'actions'; $('run').disabled = busy || conflicts.length > 0 || atRamp() || atSalt() || terrainChoice(race);
  $('run').title = terrainChoice(race) ? 'Check the marked hex before passing.' : atSalt() ? 'Check terrain heat before continuing.' : atRamp() ? 'Choose how to take the ramp.' : conflicts.length ? 'Resolve this conflict first.' : 'Pass automatically until the next predicted conflict.';
  $('undo').disabled = busy || !history.length&&!locked;
  $('undo').textContent=locked?'↶ Undo reveal':'↶ Undo step';
  $('practice-reset').disabled=busy;
  const lesson=$('world-trial');
  if(!lesson.hidden){
    const demo=trials[race.circuit];
    lesson.hidden=(!demo.shift&&race.round!==1)||race.phase==='finished';
    if(!lesson.hidden){
      lesson.querySelector('span').textContent=completedTrial?demo.result(race):demo.shift?
       (race.phase==='cleanup'?'Pick a shift. Hold keeps your gear and collects any available cooling.':demo.explain):
       demo.explain+' Reveal and drive once, then pick another option.';
      if(demo.shift&&race.phase==='cleanup')$('primary').textContent='Resolve shift';
      for(const button of lesson.querySelectorAll('button'))button.disabled=busy;
    }
  }
  const trial=$('salt-trial');
  if(!trial.hidden){
    const c=race.cars[0],route=trial.dataset.route;
    for(const b of trial.querySelectorAll('button'))b.disabled=busy;
    if(race.round>1||race.phase==='finished')trial.hidden=true;
    else $('trial-detail').textContent=race.phase==='cleanup'?
      'Heat '+c.heat+'/'+c.heatCap+' · Hull '+c.hull+'/'+c.maxHull+(c.forcedDownshift?' · Forced Down':' · Free choice of shift')+'. Pick a route to try again.':
      [...practicePlans[route]].join(' ')+' · '+(route==='pave'?'Two turns around the salt.':route==='grip'?'Salt Cleats halve terrain heat.':'Stock tires on three Rough hexes.')+' Play the suggested stack and Pass each time, or try a different response.';
  }
  if(!$('practice').hidden){
    const c=race.cars[0];
    $('practice-outcome').textContent=race.phase==='cleanup'&&race.round===1?
      (c.wallSaved||c.stalled?'Stopped at the wall. '+c.hull+' hull left.':c.q===-5&&c.r===3?'Clear of the wall. Next up is gate 4.':'You finished the stack with '+c.hull+' hull.'):'';
    if(race.round>1||race.phase==='finished')$('practice').hidden=true;
  }
  $('drivers').disabled=busy;$('garage').disabled=busy;$('tuning').disabled=busy||$('build-mode').value==='garage';$('restart').disabled = busy; $('player-count').disabled = busy; $('lap-count').disabled = busy; $('circuit').disabled = busy; $('build-mode').disabled=busy; $('pits').disabled=busy; $('lap-count').disabled=busy||['city','rally'].includes($('circuit').value);
  $('control-hint').textContent = {
    planning: 'Start at gear 1 with three cards. Only the current card is revealed after commitment.',
    actions: 'Future commands stay locked. A car with no moves left stays on the track; it can still boost once.',
    cleanup: 'Gear 1 clears heat. Clean movement adds no heat. Sharing a hex blocks Up.',
    finished: 'Change Cars or Laps above, then start a new race.'
  }[race.phase];
  if(locked)$('control-hint').textContent='Each bonus hex resolves separately. A reaction may pause movement.';
  if(tabletop&&race.phase==='planning')$('control-hint').textContent='Stack the first move first. Use + to enlarge a card. Click any rig card to read its rules.';
  if(tabletop&&race.phase==='actions'&&!locked)$('control-hint').textContent='An empty stack can still respond. Run to next conflict replaces selected responses with Pass.';
  if(terrainChoice(race)&&!busy&&!locked)$('control-hint').textContent='Check the marked terrain before continuing.';
  if(atSalt()&&!busy&&!locked){
    $('control-hint').textContent='Pass enters Rough. Brake skips this move. Swerve can change your path.';
    $('phase-help').textContent='Count each orange hex, including bonus movement. Terrain heat is paid before Vent or Coolant.';
  }
  if(atRamp()&&!busy&&!locked){
    $('control-hint').textContent='Choose a ramp response before continuing. Brake skips this card. Boost and Draft take the road.';
    $('phase-help').textContent='Pass launches straight. Bank uses Swerve to turn on landing. Dashed hexes show Pass. The arrow shows your chosen heading.';
  }
  $('log-count').textContent = `${race.log.length} events`;
  $('log').innerHTML = race.log.length ? race.log.slice(-16).reverse().map(entry => `<div class="log-entry"><time>ROUND ${entry.round} · STEP ${entry.tick}</time>${entry.message}</div>`).join('') : '<p class="empty-log">Contact, actions, and mistakes will appear here.</p>';
  $('end-race').hidden=busy||!!locked||race.phase==='finished'||race.finishedCars.length<3||race.cars.length<2;
  if(completedTrial)$('control-hint').textContent=lesson.querySelector('span').textContent;
  if (busy||locked||completedTrial) $('cars').querySelectorAll('button:not(.inspect):not(.car-select), select').forEach(el => { el.disabled = true; });
  const state = race.cars.length ? carState(race, selected) : null;
  if(state){
  $('state-inspector').innerHTML = `<p class="micro">Car ${selected} · Hex (${state.q}, ${state.r}) · ${directionNames[state.facing]}<br>Completed laps ${state.lap}/${race.laps} · Next: ${race.circuit==='city'?([1,2,3].filter(i=>!(race.cars.find(c=>c.id===selected).routeState&(1<<(i-1)))).join(', ')||'finish'):table.progress(race.cars.find(c=>c.id===selected),race)}<br>${state.wrecked ? 'Wrecked' : state.stalled ? 'Stopped' : 'Running'} · Boost ${state.boostAvailable ? 'ready' : 'used'}<br>Last step crossings: ${state.crossings.map(e => e.kind === 'checkpoint' ? (race.circuit==='city'?'district collected':'checkpoint ' + e.gate) : e.kind).join(', ') || 'none'}</p><p class="micro">${state.neighbors.map(n => `Car ${n.id}: ${n.distance} hex${n.distance === 1 ? '' : 'es'} · ${n.relative}${n.adjacent ? ' · adjacent' : ''}${n.sameHeading ? ' · same heading' : ''}`).join('<br>') || 'No other cars'}</p><p class="micro">Ahead / behind use this car’s heading and a 60° cone. Adjacent means one hex away. Range and relative position are derived from the board.</p>`;
  }else $('state-inspector').innerHTML='<p>All racers finished.</p>';
  $('opponents').insertAdjacentHTML('beforeend',race.finishedCars.map((c,i)=>`<article class="car-card"><h3>🏁 ${table.place(race.finishedCars,i)} · ${c.name}</h3>${tabletop?table.rig(c):cardArt(c.buildIds)}<p>${c.sharedPlace?'Shared place '+c.sharedPlace:c.assignedLast?'Remaining place assigned':`Finished cycle ${c.finishStamp.round}, step ${c.finishStamp.step}`}</p></article>`).join(''));
  renderTrack();
}

function remember() { history.push({ lastStep, race: clone(race), selected, shifts: clone(shifts), facings: clone(facings) }); if (history.length > 100) history.shift(); }
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function move() {
  remember();
  const step=locked||clone(race);
  if(!locked)respondBots(step);
  busy=true;render();
  const result = await reactions(step,resolveTick);
  lastStep=table.review(step,result.race);
  render();
  for (const frame of result.frames) {
    animationFrame = frame; renderTrack(); await wait(reducedMotion ? 40 : 420);
  }
  animationFrame = null;locked=null; race = result.race; shifts = {}; facings = {};
  if(!race.cars.some(c=>c.id===selected))selected=race.cars[0]?.id??selected;
  await beforeReveal();busy = false; render();
}

async function beforeReveal(){
  if(race.phase!=='actions')return;
  for(const c of race.cars)if(canReorder(c,race)){
   if(c.profile){reorderBot(c,race);continue;}
   running=false;
   const next=await reorderPrompt(c,race);
   if(next)changeLine(c,race,next);
  }
}
function atSalt(){
  return race.phase==='actions'&&race.circuit==='brine'&&race.cars.some(c=>!c.profile&&saltPreview(c,race,'pass')?.heat>0);
}
function atRamp(){
  return race.phase==='actions'&&race.cars.some(c=>!c.profile&&launchDestination(c,race.tick));
}
async function runToConflict() {
  if (busy || race.phase !== 'actions' || atRamp() || atSalt() || terrainChoice(race) || predictedConflicts(race).length) return;
  running = true;
  race.cars.forEach(car => { car.action = 'pass';car.activate=false;car.spend=0;car.guard=false; });
  // Pass clean steps only; never automatically accept a predicted conflict.
  await move();
  while (running && !atRamp() && !atSalt() && !terrainChoice(race) && race.phase === 'actions' && predictedConflicts(race).length === 0) {
    race.cars.forEach(car => { car.action = 'pass';car.activate=false;car.spend=0;car.guard=false; });
    await move();
  }
  running = false;
}

const search=new URLSearchParams(location.search);
const grid=search.getAll('rig');
const exchange=!grid.length&&!search.has('field')&&Object.hasOwn(tracks,search.get('track'))?
  exchangeGrid(search.get('crew'),search.get('swap')):[];
const loadouts=garage(restart,grid,exchange);
function restart() {
  $('world-trial').hidden=true;
  $('salt-trial').hidden=true;
  $('practice').hidden=true;
  locked=null;lastStep='';running = false; history = []; shifts = {}; facings = {}; selected = 1;
  const oneRoute=['city','rally'].includes($('circuit').value);if(oneRoute)$('lap-count').value='1';
  race = createRace(Number($('player-count').value), Number($('lap-count').value), $('circuit').value,$('build-mode').value,$('tuning').value,$('pits').checked,$('build-mode').value==='garage'?loadouts():[]);
  assignDrivers(race,seats());selected=race.cars.find(c=>!c.profile)?.id??1;
  buildTrack(); render();
}

for(const panel of [$('cars'),$('opponents')])panel.addEventListener('click', event => {
  const button = event.target.closest('button'), card = event.target.closest('[data-car]');
  if (!button || !card || busy || button.disabled || button.hasAttribute("data-face") || button.hasAttribute("data-art")) return;
  const car = race.cars.find(c => c.id === Number(card.dataset.car)); selected = car.id;
  if(car.profile){render();return;}
  if(locked){render();return;}
  if (button.dataset.command && car.plan.length<stackLength(car) && (button.dataset.command==='F'||car.plan.filter(c=>c!=='F').length<turnCap(car))) car.plan.push(button.dataset.command);
  if (button.dataset.edit === 'back') car.plan.pop();
  if (button.dataset.edit === 'clear') car.plan = [];
  if (button.dataset.edit === 'fill') while (car.plan.length < stackLength(car)) car.plan.push('F');
  if(button.hasAttribute('data-sig')){
    car.activate=!car.activate;car.spend=0;car.guard=false;
    if(!responseAllowed(car,race,car.action))car.action='pass';
  }
  if(button.dataset.cost){
    const cost=+button.dataset.cost,guard=car.pilot==='D10'&&cost===1;
    car.guard=guard&&!car.guard;car.spend=guard||car.spend===cost?0:cost;
  }
  if (button.dataset.action){car.action=button.dataset.action;car.guard=false;car.spend=0;if(!canArm(car))car.activate=false;if(car.action==='draft')car.draftSide=['L','R'].find(side=>draftSelection({...effective(car),draftSide:side},race));car.pulseTarget=targets(car,race,car.action)[0]?.id;}
  if (button.dataset.draftSide)car.draftSide=button.dataset.draftSide;
  if (button.dataset.shift) shifts[car.id] = Number(button.dataset.shift);
  render();
});
$('cars').addEventListener('change', event => { if(event.target.hasAttribute('data-target')){race.cars.find(c=>c.id===+event.target.closest('[data-car]').dataset.car).pulseTarget=+event.target.value;render();} if (event.target.dataset.facing) facings[event.target.dataset.facing] = Number(event.target.value); });
$('track').addEventListener('click', event => { const car = event.target.closest('[data-car]'); if (car && !busy) { selected = Number(car.dataset.car); render(); } });
$('track').addEventListener('keydown', event => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); const car = event.target.closest('[data-car]'); if (car && !busy) { selected = Number(car.dataset.car); render(); } } });
$('primary').addEventListener('click', async () => {
  if (busy) return;
  if(trialComplete()){loadTrial(+$('world-trial').dataset.index);return;}
  running = false;
  if (race.phase === 'planning') { remember(); race = submitPlans(race);await beforeReveal();render(); }
  else if (race.phase === 'actions'){
    if(tabletop&&!locked){
      locked=clone(race);respondBots(locked);render();
    }else await move();
  }
  else if (race.phase === 'cleanup') { remember(); const before=race;race = shiftBots(race, shifts, facings);lastStep=table.shiftReview(before,race); shifts = {}; facings = {}; render(); }
  else restart();
});
$('end-race').onclick=()=>{
 remember();
 for(const c of race.cars){c.sharedPlace=race.finishedCars.length+1;}
 race.finishedCars.push(...race.cars);race.cars=[];race.phase='finished';render();
};
$('run').addEventListener('click', runToConflict);
$('undo').addEventListener('click', () => { if(busy)return;if(locked){locked=null;render();return;}if(!history.length)return; running = false; ({ race, selected, shifts, facings, lastStep } = history.pop()); animationFrame = null; render(); });
$('restart').addEventListener('click', restart);
$('preview-toggle').addEventListener('change', renderTrack);
$('rules-button').addEventListener('click', () => $('rules-dialog').showModal());
$('close-rules').addEventListener('click', () => $('rules-dialog').close());
const field=search.get('field');
function practice(){
  if(busy)return;
  race=thirdRamp();selected=1;
  history=[];lastStep='';locked=null;running=false;facings={};shifts={};
  $('practice').hidden=false;
  $('close-view').checked=true;
  buildTrack();render();
}
$('practice-reset').onclick=practice;
const exercise=field==='aerie'&&search.get('practice')==='bank';
function startSalt(choice){
  if(busy)return;
  race=northBasin(choice);selected=1;
  history=[];lastStep='';locked=null;running=false;facings={};shifts={};
  $('salt-trial').hidden=false;
  $('salt-trial').dataset.route=choice;
  for(const k of Object.keys(practicePlans))$(k).setAttribute('aria-pressed',String(k===choice));
  $('close-view').checked=true;
  buildTrack();render();
}
for(const route of Object.keys(practicePlans))$(route).onclick=()=>startSalt(route);
function loadTrial(index=0){
  if(busy)return;
  const demo=trials[field];
  race=demo.setup(index);selected=field==='cinder'?2:1;
  history=[];lastStep='';locked=null;running=false;facings={};shifts={};
  const lesson=$('world-trial');
  lesson.dataset.index=index;
  lesson.hidden=false;
  lesson.innerHTML='<b>'+demo.title+'</b> '+demo.choices.map((label,i)=>'<button aria-pressed="'+(index===i)+'">'+label+'</button>').join(' ')+' <a href="?field='+field+'">Full race →</a><div><span></span></div>';
  lesson.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>loadTrial(i));
  $('close-view').checked=true;buildTrack();render();
}
const worldExercise=Object.hasOwn(trials,field)&&search.get('practice')==='trial';
const saltExercise=field==='brine'&&search.get('practice')==='rough';
if((exchange.length===4||grid.length===4)&&Object.hasOwn(tracks,search.get('track'))&&!field){
  $('circuit').value=search.get('track');
  $('build-mode').value='garage';
  restart();
}else if(['visitors','overpass','alternates','aerie','brine',...Object.keys(planets)].includes(field)){
  if(exercise||saltExercise)$('player-count').value='1';
  if(worldExercise)$('player-count').value=String(trials[field].players??1);
  $('circuit').value=field==='visitors'?(Object.hasOwn(tracks,search.get('track'))?search.get('track'):'nexus'):['aerie','brine',...Object.keys(planets)].includes(field)?field:'figure8';
  $('garage').click();
  $(field).click();
  $('start-built').click();
  if(exercise)practice();
  if(worldExercise)loadTrial();
  if(saltExercise){
    const route=search.get('route');
    startSalt(Object.hasOwn(practicePlans,route)?route:'cut');
  }
}else{buildTrack();render();}
