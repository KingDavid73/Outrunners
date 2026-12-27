import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../../prototype-engine.js';
import {inspectBuild} from '../../garage-stats.js';

// Use unchanged, legal garage builds on every course. Expectations here
// come from the card list, independently of what the engine equips.
const fields=[
 ['Sela / Icebreaker','D20 F27 E10 T07 A14 U12',9,'bank studs grip plated graft',1],
 ['Lucia / Manta','D48 F36 E10 T07 A14 U14',10,'heelToe sync grip plated spellbound',2],
 ['Orra / Bleu','D42 F39 E00 T07 A14 U04',9,'heelToe grip plated spellbound',0],
 ['Cassia / Icebreaker','D52 F27 E15 T07 A14 U19',9,'fanFavorite studs grip plated carve',1],
 ['Iva / Manta','D56 F36 E16 T07 A14 U17',10,'regrow sync grip plated fanFavorite',0],
 ['Mika / Forktail','D60 F12 E15 T07 A14 U18',9,'carve bank grip plated regrow',2],
 ['Yune / Icebreaker','D64 F27 E10 T18 A14 U22',10,'lantern studs paddle plated regulator',1],
 ['Skeet / Manta','D68 F36 E10 T07 A14 U20',10,'paddle sync grip plated lantern',1],
 ['Iso / Forktail','D72 F12 E10 T07 A14 U20',10,'regulator bank grip plated lantern',1],
 ['Mara / Relay control','D01 F04 E00 T00 A00 U00',5,'',0]
];
const effects=['bank','studs','grip','plated','graft','heelToe','sync','spellbound','fanFavorite','regrow','carve','lantern','paddle','regulator'];
const terrain=new Set(['rampLaunch','rough','exposed','depot','nectar','slide','rune','portal','hairpin','roar','maw','regrow','surf','mist','lantern','bog','holdCool']);
const shooter={name:'Seeker',ids:'D01 F04 E00 T00 A00 U04'.split(' ')};
const pose=c=>[c.q,c.r,c.facing];

for(const [name,line,points,abilities,checkpointCooling] of fields){
 const build={name,ids:line.split(' ')};
 const has=key=>abilities.split(' ').includes(key);
 const armed=build.ids.includes('U04');

 // Each fixture resolves a complete simultaneous reveal. Only public
 // location, direction, gear and prior resource use are staged.
 function start(course,q,r,gear=3,{facing=0,cmd='F',attack=false,parallel=false,...prior}={}){
  const field=attack?[build,shooter]:parallel?[build,build]:[build];
  const race=E.createRace(field.length,1,course,'garage','burst',false,field);
  const car=race.cars[0];
  assert.deepEqual(car.buildIds,build.ids);
  for(const key of effects)assert.equal(!!car.mods[key],has(key),course+' '+key);
  Object.assign(car,{q,r,facing,gear},prior);
  if(attack)Object.assign(race.cars[1],{q:q-2,r,facing:0,gear});
  if(parallel)Object.assign(race.cars[1],{q,r:r-1,facing:0,gear});
  for(const c of race.cars){
   assert.ok(E.road(c.q,c.r,course));
   c.plan=Array(E.stackLength(c)).fill('F');
  }
  car.plan[0]=cmd;
  return E.submitPlans(race);
 }
 function play(r,expected,action='pass',neighborAction='fire'){
  const [car,gun]=r.cars;
  car.action=action;
  assert.ok(E.responseAllowed(car,r,action));
  if(gun){
   gun.action=neighborAction;
   if(neighborAction==='fire')gun.pulseTarget=car.id;
   assert.ok(E.responseAllowed(gun,r,neighborAction));
  }
  const n=E.resolveTick(r).race;
  const events=n.audit.filter(e=>terrain.has(e.type));
  assert.deepEqual(events.map(e=>e.type),expected?[expected]:[],r.circuit+' terrain events');
  return [n.cars[0],events[0]];
 }

 test(name+' · garage and ordinary checkpoint',()=>{
  const stats=inspectBuild(build);
  assert.equal(stats.points,points);
  assert.deepEqual(stats.warnings,[]);
  for(const key of effects)assert.equal(stats[key],has(key),key);
  const r=start('ring',7,-1,3,{facing:1,started:true,checkpoint:1,heat:4,hull:3,swerveUsed:true,boostUsed:true});
  const [c]=play(r,has('regrow')?'regrow':null);
  assert.deepEqual([c.heat,c.hull,c.swerveUsed,c.boostUsed,c.forcedDownshift],[4-checkpointCooling,3+Number(has('regrow')),true,true,false]);
 });
 test(name+' · Bank and ordinary Swerve at the same Aerie ramp',()=>{
  const [c,e]=play(start('aerie',1,-6),has('bank')?'rampLaunch':null,'right');
  assert.deepEqual(pose(c),has('bank')?[4,-6,1]:[1,-5,1]);
  if(e)assert.equal(e.bank,'right');
  assert.deepEqual([c.swerveUsed,c.heat],[true,build.ids.includes('D68')?1:2]);
 });
 test(name+' · Grip affects each Brine crossing, including the bonus',()=>{
  const [c,e]=play(start('brine',1,-3),'rough');
  assert.deepEqual(pose(c),[2,-3,0]);
  assert.equal(e.heat,has('grip')?1:2);
  assert.equal(c.heat,e.heat);
  const [boosted,extra]=play(start('brine',0,-3),'rough','boost');
  assert.equal(extra.extraIndex,1);
  assert.equal(boosted.heat,inspectBuild(build).boost+e.heat);
 });
 test(name+' · Cinder Exposed and Depot use separate equipment',()=>{
  const r=start('cinder',-4,-1,3,{attack:true});
  const [c,e]=play(r,'exposed');
  const bonus=Number(!has('plated'));
  assert.deepEqual([e.hits,e.base,e.bonus,e.hullLost],[1,2,bonus,2+bonus]);
  assert.equal(c.hull,c.maxHull-2-bonus);
  const [stocked,depot]=play(start('cinder',-2,-2,3,{ammo:0}),'depot');
  assert.deepEqual([stocked.ammo,depot.reloaded],[Number(armed),Number(armed)]);
 });
 test(name+' · Bloom Nectar and Graft',()=>{
  const [c,e]=play(start('bloom',-3,-5,3,{heat:3,hull:3}),'nectar');
  const repair=Number(has('graft'));
  assert.deepEqual([c.heat,c.hull,e.cooled,e.repaired],[1,3+repair,2,repair]);
 });
 test(name+' · Studs on Vesper ice',()=>{
  const [c,e]=play(start('vesper',0,-6,3,{cmd:'R'}),'slide');
  assert.deepEqual(pose(c),has('studs')?[0,-5,1]:[1,-6,1]);
  assert.equal(e.slid,!has('studs'));
  assert.equal(c.heat,0);
 });
 test(name+' · Wyrm Rune readies spent actions only',()=>{
  const [c,e]=play(start('wyrm',-3,-4,3,{heat:3,swerveUsed:true,boostUsed:true,draftUsed:true}),'rune');
  assert.deepEqual([e.swerveReady,e.boostReady],[true,has('spellbound')]);
  assert.deepEqual([c.swerveUsed,c.boostUsed,c.draftUsed,c.heat],[false,!has('spellbound'),true,3]);
 });
 test(name+' · Nexus Sync requires a transit',()=>{
  const [c,e]=play(start('nexus',-2,-4,3,{heat:3,hull:3,boostUsed:true}),'portal');
  assert.deepEqual(pose(c),[5,-4,0]);
  assert.equal(e.cooled,Number(has('sync')));
  assert.deepEqual([c.heat,c.hull,c.boostUsed],[3-e.cooled,3,true]);
  const [ordinary]=play(start('nexus',4,-4,3,{heat:3}));
  assert.deepEqual(pose(ordinary),pose(c));
  assert.equal(ordinary.heat,3);
 });
 test(name+' · Riviera Heel-toe exempts fourth gear only',()=>{
  for(const gear of [3,4,5]){
   const [c,e]=play(start('riviera',-1,-5,gear,{heat:3,hull:3}),'hairpin');
   const forced=gear===5||gear===4&&!has('heelToe');
   assert.deepEqual([c.gear,c.hull,c.heat,e.forced,c.forcedDownshift],[gear,3,3,forced,forced]);
   assert.ok(E.canMove(c,1));
  }
 });
 test(name+' · Aurum Roar checks the neighbor after movement',()=>{
  for(const choice of ['pass','brake']){
   const r=start('aurum',-2,-4,3,{parallel:true,heat:3});
   const [c,e]=play(r,'roar','pass',choice);
   const active=choice==='pass',cooled=active?(has('fanFavorite')?2:1):0;
   assert.deepEqual([e.neighbors,e.active,e.cooled],[active?[2]:[],active,cooled]);
   assert.deepEqual([!!c.draftShift,c.heat,c.hull],[active,3-cooled,c.maxHull]);
  }
 });
 test(name+' · Marrow charges the Maw first and Regrow checks only required gates',()=>{
  const [bitten,bite]=play(start('marrow',-1,-3,3,{heat:3,hull:3}),'maw');
  assert.deepEqual([bite.cooled,bitten.heat,bitten.hull],[3,0,2]);
  for(const hull of [3,4]){
   const [c,e]=play(start('marrow',2,-2,3,{heat:3,hull}),has('regrow')?'regrow':null);
   const repair=Number(has('regrow')&&hull===3);
   assert.deepEqual([c.routeState,c.heat,c.hull],[1,3-checkpointCooling,hull+repair]);
   if(e)assert.equal(e.repaired,repair);
  }
 });
 test(name+' · Laguna Surf requires Pass and only Carve adds a turning ride',()=>{
  for(const [cmd,action,active] of [['F','pass',true],['R','pass',has('carve')],['F','boost',false]]){
   const [c,e]=play(start('laguna',0,-4,3,{cmd}),'surf',action);
   assert.deepEqual([e.active,e.completed],[active,active]);
   assert.deepEqual(pose(c),cmd==='R'?[0,active?-2:-3,1]:[2,-4,0]);
   assert.deepEqual([c.boostUsed,c.heat],action==='boost'?[true,inspectBuild(build).boost]:[false,0]);
  }
 });
 test(name+' · Veil spares both cars but Lantern needs its own equipment',()=>{
  for(const offset of [0,2]){
   const r=start('veil',offset-1,-3,3,{parallel:true,heat:3});
   Object.assign(r.cars[1],{q:offset,r:-4,facing:1,heat:3});
   const n=E.resolveTick(r).race;
   const events=n.audit.filter(e=>terrain.has(e.type));
   assert.deepEqual(events.map(e=>e.type),offset?[]:['mist','lantern','lantern']);
   for(const [i,c] of n.cars.entries()){
    assert.deepEqual(pose(c),[offset,-3,offset?1-i:i]);
    assert.equal(c.hull,c.maxHull-Number(!!offset));
    assert.equal(c.heat,3-Number(!offset&&has('lantern')));
   }
  }
 });
 test(name+' · Mire cuts Burst on either entry without Paddle',()=>{
  for(const q of [-1,-2]){
   const r=start('mire',q,-4);
   const [c]=r.cars;
   c.action='burst';
   assert.ok(E.responseAllowed(c,r,c.action));
   const n=E.resolveTick(r).race,[end]=n.cars;
   const events=n.audit.filter(e=>terrain.has(e.type));
   const paddle=has('paddle');
   const expected=[['bog',-1-q,!paddle]];
   if(paddle&&q===-1)expected.push(['bog',2,false]);
   assert.deepEqual(events.map(e=>[e.type,e.extraIndex,e.blocked]),expected);
   assert.deepEqual(pose(end),[paddle?q+3:0,-4,0]);
   assert.deepEqual([end.specialSpent,end.boostUsed,end.heat],[true,true,inspectBuild(build).boost]);
   assert.ok(E.canMove(end,n.tick));
  }
 });
 test(name+' · Axiom Pads and Regulator combine only on Hold',()=>{
  // Actual full stacks end on the Pad, the adjacent lane and an
  // ordinary unmarked straight off-world. Replay cleanup with Up.
  for(const [course,row] of [['axiom',-4],['axiom',-5],['mire',-5]]){
   let r=start(course,-5,row,3,{heat:4});
   while(r.phase==='actions')r=E.resolveTick(r).race;
   const [c]=r.cars;
   assert.deepEqual(pose(c),[0,row,0]);
   assert.equal(c.heat,4);
   assert.deepEqual(r.audit.filter(e=>terrain.has(e.type)),[]);
   const pad=row===-4,regulator=has('regulator');
   for(const shift of [0,1]){
    const n=E.nextRound(r,{1:shift});
    const events=n.audit.filter(e=>terrain.has(e.type));
    const cooled=shift?0:Number(regulator)+2*Number(pad);
    assert.deepEqual(events.map(e=>[e.type,e.pad,e.regulator,e.cooled]),pad||regulator?[['holdCool',pad,regulator,cooled]]:[]);
    assert.deepEqual([n.cars[0].gear,n.cars[0].heat],[3+shift,4-cooled+shift*inspectBuild(build).up]);
   }
  }
 });
}
