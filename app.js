import { createRace, CIRCUITS, carState, clone, RULES, COLORS, COMMANDS, DIRECTIONS, key, same, road, position, hexDistance,
  destination, intent, canMove, planReady, predictedConflicts, actionAllowed, submitPlans, resolveTick, nextRound, legalFacings } from './engine.js';

const $ = id => document.getElementById(id);
const svgNS = 'http://www.w3.org/2000/svg';
let SIZE = 23;
const ORIGIN = { x: 440, y: 380 };
const glyph = { L: '↖', F: '↑', R: '↗' };
const directionNames = ['East →', 'Southeast ↘', 'Southwest ↙', 'West ←', 'Northwest ↖', 'Northeast ↗'];
let race = createRace(4, 1, 'sprint'), selected = 1, busy = false, shifts = {}, facings = {}, history = [];
let animationFrame = null, running = false;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const point = car => { const p = position(car); return { x: ORIGIN.x + p.x * SIZE, y: ORIGIN.y + p.y * SIZE }; };
const hex = car => {
  const p = point(car);
  return Array.from({ length: 6 }, (_, i) => { const angle = (60 * i + 30) * Math.PI / 180; return `${p.x + SIZE * Math.cos(angle)},${p.y + SIZE * Math.sin(angle)}`; }).join(' ');
};
const polygon = (car, cls, color) => `<polygon class="${cls}" points="${hex(car)}"${color ? ` fill="${color}" stroke="${color}"` : ''}/>`;
const pathLine = (a, b, cls, color) => { const p = point(a), q = point(b); return `<line class="${cls}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}" stroke="${color}"/>`; };

function buildTrack() {
  const track = CIRCUITS[race.circuit];
  SIZE = race.circuit === 'sprint' ? 38 : 23;
  $('track-name').textContent = track.name;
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
    <text class="track-caption" x="440" y="431">SAME CARS. YOUR CALLS.</text>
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
  $('track').querySelector('.track-caption').style.display = race.circuit === 'sprint' ? 'none' : '';
  $('track').querySelector('text[font-size]').style.display = race.circuit === 'sprint' ? 'none' : '';
  $('center-title').style.fontSize = race.circuit === 'sprint' ? '12px' : '';
  race.cars.forEach(car => {
    const group = document.createElementNS(svgNS, 'g');
    group.id = `car-token-${car.id}`; group.setAttribute('class', 'car'); group.setAttribute('data-car', car.id);
    group.setAttribute('role', 'button'); group.setAttribute('tabindex', '0'); group.setAttribute('aria-label', `Select ${car.name}`);
    group.innerHTML = `<circle class="selection-ring" r="22" stroke="${car.color}"/><g class="vehicle"><rect class="car-body" x="-14" y="-8" width="28" height="16" rx="5" fill="${car.color}"/><path d="M8 -5L14 0L8 5" fill="#e8f5ff" opacity=".8"/><rect x="-3" y="-5" width="6" height="10" rx="1" fill="#142631" opacity=".8"/><path d="M-9 -10H-3M-9 10H-3M6 -10H10M6 10H10" stroke="#09151e" stroke-width="3"/></g><circle r="6" fill="${car.color}"/><text class="car-label" y=".5">${car.id}</text>`;
    $('cars-layer').appendChild(group);
  });
}

function renderTrack() {
  const shown = animationFrame || race;
  let overlay = '';
  const focused = shown.cars.find(c => c.id === selected);
  if (race.phase === 'planning' && $('preview-toggle').checked && focused) {
    let current = { ...focused };
    focused.plan.forEach(command => {
      const next = destination(current, command);
      overlay += pathLine(current, next, 'preview-line', focused.color);
      overlay += polygon(next, road(next.q, next.r, race.circuit) ? 'planned-cell' : 'danger-cell', road(next.q, next.r, race.circuit) ? focused.color : null);
      current = { ...current, ...next };
    });
  }
  if (race.phase === 'actions' && !busy) {
    const conflicts = predictedConflicts(race), dangerIds = new Set(conflicts.flatMap(c => c.ids));
    race.cars.forEach(car => {
      if (!canMove(car, race.tick)) return;
      const next = intent(car, race.tick);
      overlay += pathLine(car, next, 'intent-line', car.color);
      overlay += polygon(next, dangerIds.has(car.id) ? 'danger-cell' : 'intent-cell', dangerIds.has(car.id) ? null : car.color);
    });
  }
  $('paths-layer').innerHTML = overlay;
  const occupants = new Map();
  shown.cars.forEach(car => { const k = key(car); if (!occupants.has(k)) occupants.set(k, []); occupants.get(k).push(car.id); });
  shown.cars.forEach(car => {
    const group = $(`car-token-${car.id}`), p = point(car), shared = occupants.get(key(car));
    const index = shared.indexOf(car.id), angle = index * Math.PI * 2 / shared.length;
    const offset = shared.length > 1 ? { x: Math.cos(angle) * 10, y: Math.sin(angle) * 10 } : { x: 0, y: 0 };
    group.style.transform = `translate(${p.x + offset.x}px, ${p.y + offset.y}px)`;
    group.classList.toggle('selected', car.id === selected);
    group.setAttribute('aria-label', `Select ${car.name}, gear ${car.gear}, heat ${car.heat}, hull ${car.hull}`);
    group.querySelector('.vehicle').setAttribute('transform', `rotate(${car.facing * 60})`);
    group.style.opacity = car.wrecked ? '.35' : '1';
  });
  $('center-title').textContent = busy ? 'ON THE MOVE' : { planning: 'PLAN YOUR LINE', actions: 'MAKE YOUR CALL', cleanup: 'SHIFT + RESET', finished: 'FINISH LINE' }[race.phase];
  $('center-phase').textContent = race.phase === 'finished' ? race.winners.map(id => `Car ${id}`).join(' + ') + (race.winners.length > 1 ? ' share the win' : ' wins') : `Round ${race.round} · ${race.phase === 'actions' ? `Step ${race.tick + 1}` : `${race.cars.length} cars`}`;
}

function status(car) {
  if (car.wrecked) return 'Recovering';
  if (car.stalled) return 'Stopped';
  if (race.phase === 'planning') return `${car.plan.length}/${car.gear} planned`;
  if (race.phase === 'actions') return canMove(car, race.tick) ? `Move ${car.plan[race.tick]}` : 'No moves left';
  return `Lap ${Math.min(car.lap + 1, race.laps)}/${race.laps}`;
}

function cardHTML(car) {
  const commands = Array.from({ length: car.gear }, (_, i) => {
    const command = car.plan[i], revealed = race.phase === 'actions' && i === race.tick, done = race.phase !== 'planning' && i < race.tick;
    const concealed = race.phase === 'actions' && i > race.tick;
    return `<span class="command${!command ? ' empty' : ''}${done ? ' done' : ''}${revealed ? ' revealed' : ''}" title="${concealed ? 'Unrevealed command' : command || 'Empty slot'}">${concealed ? '·' : glyph[command] || i + 1}</span>`;
  }).join('');
  const stats = `<div class="stats"><span>Gear <b>${car.gear}</b></span><span class="${car.heat >= 5 ? 'hot' : ''}">Heat <b>${car.heat}/6</b></span><span class="${car.hull <= 3 ? 'hurt' : ''}">Hull <b>${car.hull}/6</b></span></div>`;
  let controls = '';
  if (race.phase === 'planning') {
    controls = `<div class="commands" aria-label="${car.name} movement sequence">${commands}</div><div class="input-row">${COMMANDS.map(command => `<button data-command="${command}" aria-label="${car.name} ${command === 'F' ? 'Forward' : command === 'L' ? 'Left' : 'Right'}" ${car.plan.length >= car.gear ? 'disabled' : ''}>${glyph[command]} ${command === 'F' ? 'Forward' : command === 'L' ? 'Left' : 'Right'}</button>`).join('')}<button class="small" data-edit="back" aria-label="Undo last command for ${car.name}" ${car.plan.length ? '' : 'disabled'}>⌫</button></div><div class="plan-tools"><button data-edit="fill" ${car.plan.length >= car.gear ? 'disabled' : ''}>Fill with forward</button><button data-edit="clear" ${car.plan.length ? '' : 'disabled'}>Clear</button></div>`;
  } else if (race.phase === 'actions') {
    const actions = [['pass', 'Pass', 'no heat'], ['brake', 'Brake', '+1 heat'], ['boost', 'Boost', car.boostUsed ? 'used this round' : '+2 heat · +1 hex'], ['left', '↖ Swerve left', '+2 heat'], ['straight', '↑ Straighten', '+2 heat'], ['right', '↗ Swerve right', '+2 heat']];
    controls = `<div class="commands">${commands}</div><div class="action-buttons">${actions.map(([action, label, detail]) => `<button data-action="${action}" class="${car.action === action ? 'active' : ''}" aria-pressed="${car.action === action}" ${actionAllowed(car, race.tick, action) ? '' : 'disabled'}>${label}<small>${detail}</small></button>`).join('')}</div>`;
  } else if (race.phase === 'cleanup') {
    if (car.wrecked) controls = '<p class="micro">Returns with full hull, zero heat, and gear 1.</p>';
    else if (car.forcedDownshift) controls = `<p class="micro">Overheated → forced gear ${Math.max(1, car.gear - 1)}.</p>`;
    else controls = `<div class="cleanup-select">${[[-1, '↓ Down'], [0, 'Hold'], [1, '↑ Up']].map(([shift, label]) => `<button data-shift="${shift}" class="${(shifts[car.id] || 0) === shift ? 'active' : ''}" aria-pressed="${(shifts[car.id] || 0) === shift}" ${shift === -1 && car.gear === 1 || shift === 1 && car.gear === 5 ? 'disabled' : ''}>${label}</button>`).join('')}</div>`;
    if (car.stalled || car.wrecked) {
      const options = legalFacings(car, race.circuit), chosen = facings[car.id] ?? (options.includes(car.facing) ? car.facing : options[0]);
      controls += `<p class="recovery-label">Recovery heading</p><select class="recovery-select" data-facing="${car.id}" aria-label="${car.name} recovery heading">${options.map(i => `<option value="${i}" ${i === chosen ? 'selected' : ''}>${directionNames[i]}</option>`).join('')}</select>`;
    }
  } else controls = `<p class="micro">${race.winners.includes(car.id) ? '🏁 ' + (race.winners.length > 1 ? 'Shared winner' : 'Winner') : `${car.lap} completed laps`}</p>`;
  return `<article class="car-card${selected === car.id ? ' selected' : ''}" style="--car:${car.color}" data-car="${car.id}" id="card-${car.id}"><div class="car-heading"><button class="car-select" data-select="${car.id}" aria-label="Select ${car.name} plan"><i class="dot"></i>${car.name}</button><span class="car-state">${status(car)}</span></div>${stats}${controls}</article>`;
}

function render() {
  const total = race.cars.reduce((n, c) => n + c.gear, 0), entered = race.cars.reduce((n, c) => n + c.plan.length, 0);
  const conflicts = race.phase === 'actions' && !busy ? predictedConflicts(race) : [];
  $('round-label').textContent = `ROUND ${String(race.round).padStart(2, '0')}${race.phase === 'actions' ? ` / STEP ${race.tick + 1}` : ''}`;
  document.querySelectorAll('[data-phase]').forEach(el => el.classList.toggle('current', el.dataset.phase === race.phase));
  $('phase-title').textContent = busy ? 'Moving together…' : { planning: 'Choose every racing line.', actions: `Step ${race.tick + 1}: react, or pass.`, cleanup: 'Set your next gear.', finished: race.winners.length > 1 ? 'A shared finish.' : `Car ${race.winners[0]} takes it.` }[race.phase];
  $('phase-help').textContent = {
    planning: 'You control all cars. Queue one direction per gear, then reveal the first move together.',
    actions: 'Dashed hexes show planned destinations. Choose one action per car; movement and damage resolve together.',
    cleanup: 'Down cools 1 heat. Up adds 1 heat. Your gear is the number of moves you must plan next round.',
    finished: 'The first car through all checkpoints and the finish wins. Start a new race to try another line.'
  }[race.phase];
  $('conflicts').innerHTML = conflicts.map(c => `<div>⚠ ${c.text}</div>`).join('');
  $('cars').innerHTML = race.cars.map(cardHTML).join('');
  $('primary').textContent = busy ? 'Resolving…' : { planning: `Submit plans · ${entered}/${total} moves`, actions: 'Resolve moves & reveal next', cleanup: `Start round ${race.round + 1}`, finished: 'Race again' }[race.phase];
  $('primary').disabled = busy || race.phase === 'planning' && !planReady(race);
  $('run').hidden = race.phase !== 'actions'; $('run').disabled = busy || conflicts.length > 0;
  $('run').title = conflicts.length ? 'Resolve this conflict first.' : 'Pass automatically until the next predicted conflict.';
  $('undo').disabled = busy || !history.length;
  $('restart').disabled = busy; $('player-count').disabled = busy; $('lap-count').disabled = busy; $('circuit').disabled = busy;
  $('control-hint').textContent = {
    planning: 'Turn 60° and move one hex. All cars start in gear 3.',
    actions: 'Future commands stay locked. A car with no moves left stays on the track; it can still boost once.',
    cleanup: 'No automatic cooling. At gear 4–5, each turn adds 1 heat.',
    finished: 'Change Cars or Laps above, then start a new race.'
  }[race.phase];
  $('log-count').textContent = `${race.log.length} events`;
  $('log').innerHTML = race.log.length ? race.log.slice(-16).reverse().map(entry => `<div class="log-entry"><time>ROUND ${entry.round} · STEP ${entry.tick}</time>${entry.message}</div>`).join('') : '<p class="empty-log">Contact, actions, and mistakes will appear here.</p>';
  if (busy) $('cars').querySelectorAll('button, select').forEach(el => { el.disabled = true; });
  const state = carState(race, selected);
  $('state-inspector').innerHTML = `<p class="micro">Car ${selected} · Hex (${state.q}, ${state.r}) · ${directionNames[state.facing]}<br>Completed laps ${state.lap}/${race.laps} · Next: ${state.nextCheckpoint === 0 ? 'finish / start' : 'checkpoint ' + state.nextCheckpoint}<br>${state.wrecked ? 'Wrecked' : state.stalled ? 'Stopped' : 'Running'} · Boost ${state.boostAvailable ? 'ready' : 'used'}<br>Last step crossings: ${state.crossings.map(e => e.kind === 'checkpoint' ? 'checkpoint ' + e.gate : e.kind).join(', ') || 'none'}</p><p class="micro">${state.neighbors.map(n => `Car ${n.id}: ${n.distance} hex${n.distance === 1 ? '' : 'es'} · ${n.relative}${n.adjacent ? ' · adjacent' : ''}${n.sameHeading ? ' · same heading' : ''}`).join('<br>') || 'No other cars'}</p><p class="micro">Ahead / behind use this car’s heading and a 60° cone. Adjacent means one hex away. No abilities activate yet.</p>`;
  renderTrack();
}

function remember() { history.push({ race: clone(race), selected, shifts: clone(shifts), facings: clone(facings) }); if (history.length > 100) history.shift(); }
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function move() {
  remember();
  const result = resolveTick(race);
  busy = true; render();
  for (const frame of result.frames) {
    animationFrame = frame; renderTrack(); await wait(reducedMotion ? 40 : 420);
  }
  animationFrame = null; race = result.race; shifts = {}; facings = {};
  busy = false; render();
}

async function runToConflict() {
  if (busy || race.phase !== 'actions' || predictedConflicts(race).length) return;
  running = true;
  race.cars.forEach(car => { car.action = 'pass'; });
  // Pass clean steps only; never automatically accept a predicted conflict.
  await move();
  while (running && race.phase === 'actions' && predictedConflicts(race).length === 0) {
    race.cars.forEach(car => { car.action = 'pass'; });
    await move();
  }
  running = false;
}

function restart() {
  running = false; history = []; shifts = {}; facings = {}; selected = 1;
  race = createRace(Number($('player-count').value), Number($('lap-count').value), $('circuit').value);
  buildTrack(); render();
}

$('cars').addEventListener('click', event => {
  const button = event.target.closest('button'), card = event.target.closest('[data-car]');
  if (!button || !card || busy || button.disabled) return;
  const car = race.cars.find(c => c.id === Number(card.dataset.car)); selected = car.id;
  if (button.dataset.command) car.plan.push(button.dataset.command);
  if (button.dataset.edit === 'back') car.plan.pop();
  if (button.dataset.edit === 'clear') car.plan = [];
  if (button.dataset.edit === 'fill') while (car.plan.length < car.gear) car.plan.push('F');
  if (button.dataset.action) car.action = button.dataset.action;
  if (button.dataset.shift) shifts[car.id] = Number(button.dataset.shift);
  render();
});
$('cars').addEventListener('change', event => { if (event.target.dataset.facing) facings[event.target.dataset.facing] = Number(event.target.value); });
$('track').addEventListener('click', event => { const car = event.target.closest('[data-car]'); if (car && !busy) { selected = Number(car.dataset.car); render(); } });
$('track').addEventListener('keydown', event => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); const car = event.target.closest('[data-car]'); if (car && !busy) { selected = Number(car.dataset.car); render(); } } });
$('primary').addEventListener('click', async () => {
  if (busy) return;
  running = false;
  if (race.phase === 'planning') { remember(); race = submitPlans(race); render(); }
  else if (race.phase === 'actions') await move();
  else if (race.phase === 'cleanup') { remember(); race = nextRound(race, shifts, facings); shifts = {}; facings = {}; render(); }
  else restart();
});
$('run').addEventListener('click', runToConflict);
$('undo').addEventListener('click', () => { if (busy || !history.length) return; running = false; ({ race, selected, shifts, facings } = history.pop()); animationFrame = null; render(); });
$('restart').addEventListener('click', restart);
$('preview-toggle').addEventListener('change', renderTrack);
$('rules-button').addEventListener('click', () => $('rules-dialog').showModal());
$('close-rules').addEventListener('click', () => $('rules-dialog').close());
buildTrack(); render();
