export const DIRECTIONS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
export const COLORS = ['#54c7ff', '#ff8667', '#c4a0ff', '#f6d570', '#83dfab', '#f397cc', '#b7d9ed', '#dbb58f'];
export const COMMANDS = ['L', 'F', 'R'];
export const ACTIONS = ['pass', 'brake', 'left', 'straight', 'right', 'boost'];
export const RULES = { maxGear: 5, heatCap: 6, hull: 6, costs: { pass: 0, brake: 1, left: 2, straight: 2, right: 2, boost: 2 } };
export const clone = value => structuredClone(value);
export const key = ({ q, r }) => `${q},${r}`;
export const same = (a, b) => a.q === b.q && a.r === b.r;
export const wrap = n => (n + 6) % 6;
export const hexDistance = (q, r) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
export const CIRCUITS = { ring: { name: 'The hex ring', inner: 5, outer: 9 }, sprint: { name: 'Sprint ring', inner: 2, outer: 5 } };
export const road = (q, r, circuit = 'ring') => { const track = CIRCUITS[circuit]; return hexDistance(q, r) >= track.inner && hexDistance(q, r) <= track.outer; };
export const position = ({ q, r }) => ({ x: Math.sqrt(3) * (q + r / 2), y: 1.5 * r });

export function createRace(count = 4, laps = 1, circuit = 'ring') {
  if (!Number.isInteger(count) || count < 1 || count > 8) throw new Error('Choose 1–8 cars.');
  if (!Number.isInteger(laps) || laps < 1 || laps > 3) throw new Error('Choose 1–3 laps.');
  if (!CIRCUITS[circuit]) throw new Error('Unknown circuit.');
  return {
    circuit, crossings: [], phase: 'planning', round: 1, tick: 0, laps, winners: [], contacts: [], log: [],
    cars: Array.from({ length: count }, (_, i) => {
      const r = (circuit === 'sprint' ? -5 : -8) + i % 4;
      return { id: i + 1, name: `Car ${i + 1}`, color: COLORS[i], q: Math.floor(-r / 2) - 1 - Math.floor(i / 4) * (circuit === 'sprint' ? 1 : 2), r,
        facing: 0, gear: 3, heat: 0, hull: RULES.hull, plan: [], action: 'pass', boostUsed: false,
        stalled: false, wrecked: false, forcedDownshift: false, checkpoint: 0, lap: 0, started: false };
    })
  };
}

export const canMove = (car, tick) => !car.stalled && !car.wrecked && tick < car.plan.length;
export const hasMoves = race => race.cars.some(c => canMove(c, race.tick));
export const planReady = race => race.cars.every(c => c.plan.length === c.gear && c.plan.every(p => COMMANDS.includes(p)));

export function destination(car, command) {
  const facing = wrap(car.facing + (command === 'L' ? -1 : command === 'R' ? 1 : 0));
  const [dq, dr] = DIRECTIONS[facing];
  return { q: car.q + dq, r: car.r + dr, facing };
}

export function actionAllowed(car, tick, action) {
  if (!ACTIONS.includes(action)) return false;
  if (action === 'pass') return true;
  if (car.stalled || car.wrecked) return false;
  if (action === 'boost') return !car.boostUsed;
  if (!canMove(car, tick)) return false;
  const replacement = { left: 'L', straight: 'F', right: 'R' }[action];
  return !replacement || replacement !== car.plan[tick];
}

export function intent(car, tick, useAction = false) {
  const action = useAction && actionAllowed(car, tick, car.action) ? car.action : 'pass';
  if (car.stalled || car.wrecked || action === 'brake') return { q: car.q, r: car.r, facing: car.facing };
  const command = { left: 'L', straight: 'F', right: 'R' }[action] || car.plan[tick];
  return canMove(car, tick) ? destination(car, command) : { q: car.q, r: car.r, facing: car.facing };
}

function pairId(a, b) { return [a.id, b.id].sort((x, y) => x - y).join(':'); }

export function predictedConflicts(race) {
  const destinations = race.cars.map(c => intent(c, race.tick));
  const result = [];
  race.cars.forEach((car, i) => {
    if (canMove(car, race.tick) && !road(destinations[i].q, destinations[i].r, race.circuit)) result.push({ ids: [car.id], text: `${car.name}: track edge ahead` });
    for (let j = i + 1; j < race.cars.length; j++) {
      const other = race.cars[j];
      const overlap = same(destinations[i], destinations[j]);
      const swap = !same(car, other) && same(destinations[i], other) && same(destinations[j], car);
      if ((overlap && !race.contacts.includes(pairId(car, other))) || swap) {
        result.push({ ids: [car.id, other.id], text: `${car.name} + ${other.name}: ${swap ? 'crossing paths' : 'same hex'}` });
      }
    }
  });
  return result;
}

function log(race, message) {
  race.log.push({ round: race.round, tick: race.tick + 1, message });
  race.log = race.log.slice(-100);
}

function checkWreck(race, car) {
  if (car.hull <= 0 && !car.wrecked) {
    car.hull = 0; car.wrecked = true;
    log(race, `${car.name} needs recovery. Returns next round.`);
  }
}

function heat(race, car, amount) {
  if (car.wrecked || !amount) return;
  car.heat += amount;
  if (car.heat > RULES.heatCap) {
    car.heat = RULES.heatCap; car.hull -= 1; car.forcedDownshift = true;
    log(race, `${car.name} overheats: −1 hull; forced downshift at cleanup.`);
    checkWreck(race, car);
  }
}

function damage(race, car, amount) {
  if (car.wrecked) return;
  car.hull -= amount; checkWreck(race, car);
}

function crossedGate(from, to, gate) {
  const a = position(from), b = position(to);
  if (gate === 0 || gate === 2) {
    if (gate === 0 ? !(a.x < 0 && b.x >= 0) : !(a.x > 0 && b.x <= 0)) return false;
    const y = a.y + (b.y - a.y) * (-a.x / (b.x - a.x));
    return gate === 0 ? y < 0 : y > 0;
  }
  if (gate === 1 ? !(a.y < 0 && b.y >= 0) : !(a.y > 0 && b.y <= 0)) return false;
  const x = a.x + (b.x - a.x) * (-a.y / (b.y - a.y));
  return gate === 1 ? x > 0 : x < 0;
}

function progress(race, car, from) {
  if (!crossedGate(from, car, car.checkpoint)) return;
  const gate = car.checkpoint;
  race.crossings.push({ carId: car.id, gate, kind: gate === 0 ? (car.started ? 'lap' : 'start') : 'checkpoint', round: race.round, step: race.tick + 1 });
  log(race, `${car.name} crosses ${gate === 0 ? (car.started ? 'the finish: lap complete' : 'the start line') : `checkpoint ${gate}`}.`);
  if (car.checkpoint === 0 && !car.started) {
    car.started = true; car.checkpoint = 1; return; // First start crossing starts lap one.
  }
  if (car.checkpoint === 0) {
    car.lap += 1;
  } else if (car.checkpoint === 3) {
    car.checkpoint = 0;
    return;
  }
  car.checkpoint = (car.checkpoint + 1) % 4;
}

export function submitPlans(race) {
  if (race.phase !== 'planning' || !planReady(race)) throw new Error('Complete every car’s plan first.');
  const next = clone(race); next.phase = 'actions'; next.tick = 0;
  next.cars.forEach(c => { c.action = 'pass'; });
  return next;
}

// A tick has one common movement substep, plus an optional boost substep.
// Every destination is calculated from the same pre-movement snapshot.
export function resolveTick(race) {
  if (race.phase !== 'actions' || !hasMoves(race)) throw new Error('No movement step to resolve.');
  const next = clone(race), frames = [], collided = new Set();
  next.crossings = [];
  const boosts = new Set();
  next.cars.forEach(car => {
    if (!actionAllowed(car, next.tick, car.action)) car.action = 'pass';
    const action = car.action;
    if (action !== 'pass') log(next, `${car.name}: ${action === 'straight' ? 'swerve straight' : action}.`);
    if (action === 'boost') { boosts.add(car.id); car.boostUsed = true; }
    heat(next, car, RULES.costs[action]);
  });

  const moveSubstep = boostStep => {
    const before = clone(next.cars);
    const destinations = before.map(car => {
      if (boostStep) return boosts.has(car.id) && !collided.has(car.id) && !car.stalled && !car.wrecked ? destination(car, 'F') : { q: car.q, r: car.r, facing: car.facing };
      return intent(car, next.tick, true);
    });
    next.cars.forEach((car, i) => {
      const target = destinations[i];
      if (same(target, before[i])) return;
      if (!road(target.q, target.r, next.circuit)) {
        car.stalled = true;
        damage(next, car, 1); heat(next, car, 1);
        log(next, `${car.name} hits the track edge: −1 hull, +1 heat. Remaining moves canceled.`);
        destinations[i] = { q: before[i].q, r: before[i].r, facing: before[i].facing };
      }
    });
    const newContacts = [], encounters = [];
    for (let i = 0; i < before.length; i++) {
      for (let j = i + 1; j < before.length; j++) {
        const pair = pairId(before[i], before[j]);
        const overlap = same(destinations[i], destinations[j]);
        const swap = !same(before[i], before[j]) && same(destinations[i], before[j]) && same(destinations[j], before[i]);
        if (overlap) newContacts.push(pair);
        if ((overlap && !next.contacts.includes(pair)) || swap) {
          encounters.push([i, j]); collided.add(before[i].id); collided.add(before[j].id);
        }
      }
    }
    next.cars.forEach((car, i) => {
      Object.assign(car, destinations[i]);
      if (!same(before[i], car)) {
        if (!boostStep && car.gear >= 4 && before[i].facing !== car.facing) heat(next, car, 1);
        progress(next, car, before[i]);
      }
    });
    // Each car takes one collision penalty per substep, even in a pileup.
    const hit = new Set();
    encounters.forEach(([i, j]) => {
      log(next, `${next.cars[i].name} + ${next.cars[j].name} make contact.`);
      hit.add(i); hit.add(j);
    });
    hit.forEach(i => { damage(next, next.cars[i], 1); heat(next, next.cars[i], 1); });
    next.contacts = newContacts;
    const finishers = next.cars.filter(c => c.lap >= next.laps);
    if (finishers.length) {
      next.winners = finishers.map(c => c.id); next.phase = 'finished';
      log(next, `${finishers.map(c => c.name).join(' + ')} ${finishers.length > 1 ? 'share the win' : 'wins'}!`);
    }
    frames.push(clone(next));
  };
  moveSubstep(false);
  if (boosts.size && next.phase !== 'finished') moveSubstep(true);
  next.tick += 1;
  next.cars.forEach(c => { c.action = 'pass'; });
  if (next.phase !== 'finished') next.phase = hasMoves(next) ? 'actions' : 'cleanup';
  return { race: next, frames };
}

export function legalFacings(car, circuit = 'ring') {
  return DIRECTIONS.map((_, i) => i).filter(i => {
    const target = destination({ ...car, facing: i }, 'F'); return road(target.q, target.r, circuit);
  });
}

export function nextRound(race, shifts = {}, recoveryFacings = {}) {
  if (race.phase !== 'cleanup') throw new Error('Finish movement before shifting.');
  const next = clone(race);
  next.cars.forEach(car => {
    if (car.wrecked) {
      car.hull = RULES.hull; car.heat = 0; car.gear = 1;
      log(next, `${car.name} recovered: hull restored, heat cleared, gear 1.`);
    } else if (car.forcedDownshift) {
      car.gear = Math.max(1, car.gear - 1);
    } else {
      const shift = Number(shifts[car.id] || 0);
      if (![-1, 0, 1].includes(shift)) throw new Error('Invalid shift.');
      if (shift === -1 && car.gear > 1) { car.gear -= 1; car.heat = Math.max(0, car.heat - 1); }
      if (shift === 1 && car.gear < RULES.maxGear) { car.gear += 1; heat(next, car, 1); }
      if (car.wrecked) { car.hull = RULES.hull; car.heat = 0; car.gear = 1; }
      else if (car.forcedDownshift) car.gear = Math.max(1, car.gear - 1);
    }
    if (car.stalled || car.wrecked) {
      const options = legalFacings(car, next.circuit);
      const requested = Number(recoveryFacings[car.id]);
      if (options.includes(requested)) car.facing = requested;
      else if (!options.includes(car.facing)) car.facing = options[0] ?? car.facing;
    }
    car.plan = []; car.action = 'pass'; car.boostUsed = false;
    car.stalled = false; car.wrecked = false; car.forcedDownshift = false;
  });
  next.round += 1; next.tick = 0; next.phase = 'planning'; next.crossings = [];
  return next;
}

// Derived from current positions: no stale proximity flags and no ability effects.
export function carState(race, carId) {
  const car = race.cars.find(c => c.id === carId);
  if (!car) throw new Error('Unknown car.');
  const neighbors = race.cars.filter(c => c.id !== carId).map(other => {
    const dq = other.q - car.q, dr = other.r - car.r;
    const distance = hexDistance(dq, dr);
    const sector = distance ? wrap(Math.round(Math.atan2(1.5 * dr, Math.sqrt(3) * (dq + dr / 2)) / (Math.PI / 3))) : null;
    const relative = sector === null ? 'same hex' : wrap(sector - car.facing) === 0 ? 'ahead' : wrap(sector - car.facing) === 3 ? 'behind' : 'side';
    return { id: other.id, distance, relative, adjacent: distance === 1, facing: other.facing, sameHeading: other.facing === car.facing };
  });
  return { q: car.q, r: car.r, facing: car.facing, gear: car.gear, heat: car.heat, hull: car.hull, lap: car.lap, nextCheckpoint: car.checkpoint, started: car.started, stalled: car.stalled, wrecked: car.wrecked, boostAvailable: !car.boostUsed, movesRemaining: Math.max(0, car.plan.length - race.tick), neighbors, crossings: race.crossings.filter(e => e.carId === carId) };
}
