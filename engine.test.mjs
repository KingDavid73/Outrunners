import test from 'node:test';
import assert from 'node:assert/strict';
import { createRace, carState, clone, road, destination, intent, planReady, predictedConflicts, actionAllowed, submitPlans, resolveTick, nextRound } from './engine.js';

function scenario(cars) {
  const race = createRace(cars.length); race.phase = 'actions';
  race.cars = race.cars.map((c, i) => ({ ...c, gear: 1, plan: ['F'], ...cars[i] }));
  return race;
}

test('all configurable grids start on the road and before the finish', () => {
  for (let n = 1; n <= 8; n++) {
    const race = createRace(n);
    assert.equal(new Set(race.cars.map(c => `${c.q},${c.r}`)).size, n);
    assert.ok(race.cars.every(c => road(c.q, c.r) && c.q + c.r / 2 < 0));
  }
  assert.throws(() => createRace(9)); assert.throws(() => createRace(2, 0));
});
test('left/right rotate then move relative to facing', () => {
  assert.deepEqual(destination({ q: 0, r: -7, facing: 0 }, 'L'), { q: 1, r: -8, facing: 5 });
  assert.deepEqual(destination({ q: 0, r: -7, facing: 0 }, 'R'), { q: 0, r: -6, facing: 1 });
  assert.deepEqual(destination({ q: 0, r: -7, facing: 3 }, 'R'), { q: 0, r: -8, facing: 4 });
});
test('plans must be complete, valid, and remain hidden until submission', () => {
  const race = createRace(2);
  assert.equal(planReady(race), false); assert.throws(() => submitPlans(race));
  race.cars.forEach(c => { c.plan = ['L', 'F', 'R']; });
  const next = submitPlans(race);
  assert.equal(next.phase, 'actions'); assert.equal(race.phase, 'planning');
  race.cars[0].plan[0] = 'invalid'; assert.equal(planReady(race), false);
});
test('same destination is a simultaneous contact, independent of player order', () => {
  const race = scenario([{ q: 0, r: -6, facing: 0 }, { q: 1, r: -7, facing: 1 }]);
  assert.equal(predictedConflicts(race).length, 1);
  const next = resolveTick(race).race;
  assert.deepEqual(next.cars.map(c => [c.q, c.r, c.hull, c.heat]), [[1, -6, 5, 1], [1, -6, 5, 1]]);
  const reversed = clone(race); reversed.cars.reverse();
  const result = resolveTick(reversed).race.cars.sort((a, b) => a.id - b.id);
  assert.deepEqual(result, next.cars);
});
test('swapping adjacent hexes is also contact', () => {
  const next = resolveTick(scenario([{ q: 0, r: -6, facing: 0 }, { q: 1, r: -6, facing: 3 }])).race;
  assert.deepEqual(next.cars.map(c => c.hull), [5, 5]);
});
test('vacated hexes can be followed into without a false collision', () => {
  const next = resolveTick(scenario([{ q: 0, r: -6, facing: 0 }, { q: 1, r: -6, facing: 0 }])).race;
  assert.deepEqual(next.cars.map(c => c.hull), [6, 6]);
});
test('sharing a hex across consecutive steps does not repeatedly cause damage', () => {
  const race = scenario([{ q: 0, r: -6, facing: 0 }, { q: 0, r: -6, facing: 0 }]);
  race.contacts = ['1:2'];
  const next = resolveTick(race).race;
  assert.deepEqual(next.cars.map(c => c.hull), [6, 6]);
  assert.deepEqual(next.contacts, ['1:2']);
});
test('a three-car pileup penalizes each car once per substep', () => {
  const next = resolveTick(scenario([{ q: 0, r: -6, facing: 0 }, { q: 1, r: -7, facing: 1 }, { q: 2, r: -6, facing: 3 }])).race;
  assert.deepEqual(next.cars.map(c => c.hull), [5, 5, 5]);
});
test('brake consumes a command without moving or changing facing', () => {
  const next = resolveTick(scenario([{ q: 0, r: -6, facing: 0, plan: ['R'], action: 'brake' }])).race;
  assert.equal(next.cars[0].q, 0); assert.equal(next.cars[0].r, -6);
  assert.equal(next.cars[0].facing, 0); assert.equal(next.cars[0].heat, 1);
  assert.equal(next.phase, 'cleanup');
});
test('swerve can prevent contact before damage resolves', () => {
  const next = resolveTick(scenario([{ q: 0, r: -6, facing: 0, action: 'left' }, { q: 1, r: -7, facing: 1 }])).race;
  assert.deepEqual(next.cars.map(c => c.hull), [6, 6]); assert.equal(next.cars[0].heat, 2);
  assert.deepEqual([next.cars[0].q, next.cars[0].r, next.cars[0].facing], [1, -7, 5]);
});
test('boost travels through both hexes and can be used only once each round', () => {
  const result = resolveTick(scenario([{ q: 0, r: -6, facing: 0, action: 'boost', gear: 2, plan: ['F', 'F'] }]));
  assert.equal(result.frames.length, 2); assert.equal(result.race.cars[0].q, 2);
  assert.equal(result.race.cars[0].heat, 2); assert.equal(actionAllowed(result.race.cars[0], 1, 'boost'), false);
});
test('boost cannot skip an intermediate collision', () => {
  const next = resolveTick(scenario([{ q: 0, r: -6, facing: 0, action: 'boost' }, { q: 1, r: -6, facing: 0, plan: [] }])).race;
  assert.equal(next.cars[0].q, 1); assert.equal(next.cars[0].hull, 5);
});
test('boost can collide at its second substep', () => {
  const next = resolveTick(scenario([{ q: 0, r: -6, facing: 0, action: 'boost' }, { q: 2, r: -6, facing: 0, plan: [] }])).race;
  assert.equal(next.cars[0].q, 2); assert.deepEqual(next.cars.map(c => c.hull), [5, 5]);
});
test('a slower car is a stationary obstacle but can still activate an unused boost', () => {
  const race = scenario([{ q: 0, r: -6, facing: 0, plan: [] }, { q: 1, r: -6, facing: 0 }]);
  assert.deepEqual(intent(race.cars[0], 0), { q: 0, r: -6, facing: 0 });
  race.cars[0].action = 'boost';
  const next = resolveTick(race).race;
  assert.equal(next.cars[0].q, 1); assert.equal(next.cars[1].q, 2);
});
test('wall hits stay in the last legal hex and cancel remaining commands', () => {
  const next = resolveTick(scenario([{ q: 9, r: 0, facing: 0, plan: ['F', 'F'], gear: 2, action: 'boost' }])).race;
  assert.equal(next.cars[0].q, 9); assert.equal(next.cars[0].hull, 5);
  assert.equal(next.cars[0].stalled, true); assert.equal(next.phase, 'cleanup');
  const recovery = nextRound(next);
  assert.equal(recovery.cars[0].stalled, false);
  const forward = destination(recovery.cars[0], 'F'); assert.ok(road(forward.q, forward.r));
});
test('high gear turning generates heat; overheat is deterministic', () => {
  const next = resolveTick(scenario([{ q: 0, r: -6, facing: 0, gear: 4, plan: ['R'], heat: 6 }])).race;
  assert.equal(next.cars[0].heat, 6); assert.equal(next.cars[0].hull, 5); assert.equal(next.cars[0].forcedDownshift, true);
  const shifted = nextRound(next, { 1: 1 }); assert.equal(shifted.cars[0].gear, 3);
});
test('downshifting cools; holding does not; upshifting adds heat', () => {
  const race = createRace(3); race.phase = 'cleanup'; race.cars.forEach(c => { c.heat = 2; });
  const next = nextRound(race, { 1: -1, 2: 0, 3: 1 });
  assert.deepEqual(next.cars.map(c => [c.gear, c.heat]), [[2, 1], [3, 2], [4, 3]]);
  assert.equal(next.round, 2); assert.equal(next.phase, 'planning'); assert.ok(next.cars.every(c => !c.plan.length));
});
test('wrecks recover without permanent elimination', () => {
  const next = resolveTick(scenario([{ q: 9, r: 0, facing: 0, hull: 1 }])).race;
  assert.equal(next.cars[0].wrecked, true);
  const recovered = nextRound(next);
  assert.equal(recovered.cars[0].hull, 6); assert.equal(recovered.cars[0].heat, 0);
  assert.equal(recovered.cars[0].gear, 1); assert.equal(recovered.cars[0].wrecked, false);
});
test('a finish requires all checkpoints and simultaneous finishers share a win', () => {
  const race = scenario([{ q: 3, r: -7, facing: 0, checkpoint: 0, started: true }, { q: 2, r: -5, facing: 0, checkpoint: 0, started: true }]);
  const next = resolveTick(race).race;
  assert.equal(next.phase, 'finished'); assert.deepEqual(next.winners, [1, 2]);
  const unstarted = clone(race); unstarted.cars.forEach(c => { c.started = false; });
  assert.equal(resolveTick(unstarted).race.phase, 'cleanup');
  const wrongCheckpoint = clone(race); wrongCheckpoint.cars.forEach(c => { c.checkpoint = 2; });
  assert.equal(resolveTick(wrongCheckpoint).race.phase, 'cleanup');
});
test('the initial start crossing is not a completed lap', () => {
  const race = scenario([{ q: 3, r: -7, facing: 0 }]);
  const next = resolveTick(race).race;
  assert.equal(next.cars[0].lap, 0); assert.equal(next.cars[0].checkpoint, 1); assert.equal(next.cars[0].started, true);
});
test('race input is not mutated by resolution', () => {
  const race = scenario([{ q: 0, r: -6, facing: 0, action: 'boost' }]), original = clone(race);
  resolveTick(race); assert.deepEqual(race, original);
});

test('short circuit supports eight legal unique starts and circuit-specific walls', () => {
  const race = createRace(8, 2, 'sprint');
  assert.ok(race.cars.every(c => road(c.q, c.r, race.circuit)));
  assert.equal(new Set(race.cars.map(c => `${c.q},${c.r}`)).size, 8);
  assert.equal(road(0, -3, 'sprint'), true);
  assert.equal(road(0, -3), false);
  race.cars = [{ ...race.cars[0], q: 5, r: 0, facing: 0, plan: ['F'] }];
  race.phase = 'actions';
  assert.equal(predictedConflicts(race).length, 1);
  assert.equal(resolveTick(race).race.cars[0].stalled, true);
});
test('relationships follow observer heading, range and adjacency', () => {
  const race = createRace(4);
  Object.assign(race.cars[0], { q: 0, r: -5, facing: 0 });
  Object.assign(race.cars[1], { q: 1, r: -5 });
  Object.assign(race.cars[2], { q: -2, r: -5 });
  Object.assign(race.cars[3], { q: 0, r: -4 });
  let state = carState(race, 1);
  assert.equal(state.neighbors[0].relative, 'ahead');
  assert.equal(state.neighbors[0].adjacent, true);
  assert.equal(state.neighbors[1].relative, 'behind');
  assert.equal(state.neighbors[1].distance, 2);
  assert.equal(state.neighbors[2].relative, 'side');
  race.cars[0].facing = 3;
  assert.equal(carState(race, 1).neighbors[0].relative, 'behind');
  Object.assign(race.cars[1], { q: 0, r: -5 });
  assert.equal(carState(race, 1).neighbors[0].relative, 'same hex');
});
test('gate events distinguish start, checkpoint and lap without rewarding them', () => {
  const race = createRace(1, 2, 'sprint'); race.phase = 'actions';
  Object.assign(race.cars[0], { q: 1, r: -3, facing: 0, plan: ['F'] });
  let result = resolveTick(race).race;
  assert.equal(result.crossings[0].kind, 'start');
  assert.equal(result.cars[0].lap, 0);
  Object.assign(race.cars[0], { started: true, checkpoint: 0 });
  result = resolveTick(race).race;
  assert.equal(result.crossings[0].kind, 'lap');
  assert.equal(result.cars[0].lap, 1);
  assert.equal(result.cars[0].heat, 0);
  Object.assign(race.cars[0], { q: 3, r: -1, facing: 1, checkpoint: 1 });
  result = resolveTick(race).race;
  assert.equal(result.crossings[0].gate, 1);
  assert.equal(result.cars[0].checkpoint, 2);
});
