import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as E from './prototype-engine.js';
import {library,tracks} from './prototype-data.js';
import {wyrmParts,wyrmRigs} from './printed-parts.mjs';
import {wyrmField,inspectBuild} from './garage-stats.js';

const runes=r=>r.audit.filter(e=>e.type==='rune');
const pos=c=>[c.q,c.r,c.facing];
function race({name='Coinshot',count=1,gear=3,course='wyrm',signature}={}){
 const build=name.includes(' ')?{name:'Custom',ids:name.split(' ')}:{name,...library.presets[name]};
 if(signature)build.signature=signature;
 const r=E.createRace(count,1,course,'garage','burst',false,Array(count).fill(build));
 for(const [i,c] of r.cars.entries()){
  Object.assign(c,{q:-3+i,r:-4,facing:0,gear});
  c.plan=Array(E.stackLength(c)).fill('F');
 }
 return E.submitPlans(r);
}

test('All gold tiles ready only spent actions. Spellbound, disabled control and empty charges stay distinct',()=>{
 const {runes:tiles,checkpoints,finish}=tracks.wyrm;
 assert.ok(tiles.length);
 for(const tile of tiles){
  assert.ok(E.road(tile.q,tile.r,'wyrm'));
  assert.ok([...checkpoints,finish].every(p=>E.hexDistance(p.q-tile.q,p.r-tile.r)>1));
  const facing=E.DIRECTIONS.findIndex(([dq,dr])=>E.road(tile.q-dq,tile.r-dr,'wyrm'));
  const [dq,dr]=E.DIRECTIONS[facing];
  for(const [name,off,spent] of [['Pyre',true,true],['Coinshot',false,true],['Drawbridge',false,true],['Pyre',false,false]]){
   const r=race({name}),c=r.cars[0];
   r.wyrmOff=off;
   Object.assign(c,{q:tile.q-dq,r:tile.r-dr,facing,swerveUsed:spent,boostUsed:spent,draftUsed:true,heat:3});
   const n=E.resolveTick(r).race,v=n.cars[0],[entry]=runes(n);
   assert.equal(runes(n).length,1);
   assert.ok(E.onRune(v));
   const swerveReady=spent&&!off,boostReady=swerveReady&&name!=='Drawbridge';
   assert.deepEqual([entry.swerveReady,entry.boostReady,entry.off],[swerveReady,boostReady,off]);
   assert.deepEqual([!!v.swerveUsed,v.boostUsed,v.draftUsed,v.heat],[spent&&!swerveReady,spent&&!boostReady,true,3]);
  }
 }
});

test('The Swerve that reaches a Rune readies both directions for a later step and never refunds heat',()=>{
 const r=race({name:'Oathkeeper'}),c=r.cars[0];
 c.action='right';
 const first=E.resolveTick(r),n=first.race,v=n.cars[0];
 assert.equal(first.frames.length,1);
 assert.deepEqual(pos(v),[-3,-3,1]);
 assert.deepEqual([v.heat,v.swerveUsed,runes(n)[0].swerveReady],[1,false,true]);
 assert.ok(E.responseAllowed(v,n,'left')&&E.responseAllowed(v,n,'right'));
 v.action='left';
 const last=E.resolveTick(n).race,final=last.cars[0];
 assert.deepEqual(pos(final),[-2,-3,0]);
 assert.deepEqual([final.heat,final.swerveUsed],[2,true]);
 assert.ok(!E.responseAllowed(final,last,'left')&&!E.responseAllowed(final,last,'right'));
});

test('Spellbound readies ordinary Boost after Burst without refreshing the Reserve or extending the next Boost',()=>{
 const r=race(),c=r.cars[0];
 Object.assign(c,{q:-5,action:'burst'});
 const burst=E.resolveTick(r),n=burst.race,v=n.cars[0];
 assert.equal(burst.frames.length,3);
 assert.deepEqual(runes(n).map(e=>[e.extraIndex,e.boostReady]),[[2,true]]);
 assert.deepEqual([v.heat,v.specialSpent,v.boostUsed],[2,true,false]);
 assert.ok(E.responseAllowed(v,n,'boost')&&!E.responseAllowed(v,n,'burst'));
 v.action='boost';
 const boost=E.resolveTick(n);
 assert.equal(boost.frames.length,2);
 assert.deepEqual(pos(boost.race.cars[0]),[0,-4,0]);
 assert.equal(boost.race.cars[0].heat,4);
 assert.equal(boost.race.cars[0].boostUsed,true);
});

test('Afterburner and two adjacent Runes never bank extra moves or replenish a spent Signature',()=>{
 const r=race(),c=r.cars[0];
 Object.assign(c,{q:9,r:-3,facing:2,action:'boost',activate:true});
 const first=E.resolveTick(r),v=first.race.cars[0];
 assert.equal(first.frames.length,3);
 assert.deepEqual(runes(first.race).map(e=>e.boostReady),[true,false]);
 assert.deepEqual([v.spentCard,v.boostUsed,v.specialSpent],[true,false,false]);
 assert.ok(E.responseAllowed(v,first.race,'burst'));
});

test('Overdrive is applied first. A Rune can ready the new Boost but does not reset Draft or Overdrive',()=>{
 for(const action of ['pass','boost']){
  const r=race({signature:'Overdrive'}),c=r.cars[0];
  Object.assign(c,{boostUsed:true,draftUsed:true,activate:true,action});
  const n=E.resolveTick(r).race,v=n.cars[0];
  assert.deepEqual([v.boostUsed,v.draftUsed,v.spentCard],[false,false,true]);
  assert.equal(runes(n)[0].boostReady,action==='boost');
  assert.equal(n.audit.filter(e=>e.type==='response').length,Number(action==='boost'));
 }
});

test('Hairpin keeps Swerve ready with no second reward. A legal Draft can reach a Rune on its bonus',()=>{
 const hairpin=race({name:'Oathkeeper'});
 Object.assign(hairpin.cars[0],{action:'right',activate:true,heat:2});
 const n=E.resolveTick(hairpin).race;
 assert.deepEqual([n.cars[0].swerveUsed,n.cars[0].heat,n.cars[0].spentCard],[false,0,true]);
 assert.equal(runes(n)[0].swerveReady,false);
 const draft=race({count:2});
 Object.assign(draft.cars[0],{q:-4,action:'draft',boostUsed:true,swerveUsed:true});
 const v=E.resolveTick(draft).race;
 assert.deepEqual(runes(v).map(e=>[e.car,e.extraIndex,e.swerveReady,e.boostReady]),[[1,1,true,true]]);
 assert.equal(v.cars[0].draftUsed,true);
});

test('Gear 5 and empty stacks still bar Swerve. An empty stack can use a refreshed Boost on a later reveal',()=>{
 const r=race({gear:5}),car=r.cars[0];
 Object.assign(car,{swerveUsed:true,boostUsed:true});
 const n=E.resolveTick(r).race,v=n.cars[0];
 assert.ok(!v.swerveUsed&&!E.responseAllowed(v,n,'left')&&E.responseAllowed(v,n,'boost'));
 const empty=race({count:2}),[a,b]=empty.cars;
 Object.assign(a,{plan:[],action:'boost'});
 Object.assign(b,{q:-5,r:-5});
 const game=E.resolveTick(empty).race,c=game.cars[0];
 assert.equal(runes(game)[0].extraIndex,1);
 assert.ok(!E.responseAllowed(c,game,'right')&&E.responseAllowed(c,game,'boost'));
 c.action='boost';
 const next=E.resolveTick(game).race;
 assert.deepEqual(pos(next.cars[0]),[-1,-4,0]);
 assert.ok(next.cars[0].boostUsed);
});

test('Contact comes first. Stopped survivors refresh but cannot act. A wreck gains no refresh unless Last Stand saves it',()=>{
 for(const [hull,save] of [[3,false],[2,false],[2,true]]){
  const r=race({count:2,signature:'Last Stand'}),[a,b]=r.cars;
  Object.assign(a,{hull,activate:save,swerveUsed:true,boostUsed:true});
  Object.assign(b,{stalled:true,facing:3,swerveUsed:true});
  const n=E.resolveTick(r).race,[event]=runes(n),alive=hull>2||save;
  assert.equal(runes(n).length,1);
  assert.ok(n.audit.findIndex(e=>e.type==='headOn')<n.audit.indexOf(event));
  assert.deepEqual([event.wreckedOnArrival,event.swerveReady,event.boostReady],[!alive,alive,alive]);
  assert.ok(n.cars[0].stalled&&!E.responseAllowed(n.cars[0],n,'boost'));
  assert.ok(n.cars[1].swerveUsed);
 }
});

test('Staying put, braking, blocked swaps and wall stops never refresh a card',()=>{
 for(const mode of ['swap','wall','brake','stationary']){
  const r=race({count:2}),[a,b]=r.cars;
  Object.assign(a,{boostUsed:true,swerveUsed:true});
  if(mode==='swap')b.facing=3;
  else{
   b.q=-5;
   Object.assign(a,{q:-3,r:-3,facing:1});
   if(mode==='brake')a.action='brake';
   if(mode==='stationary')a.plan=[];
  }
  const n=E.resolveTick(r).race;
  assert.equal(runes(n).length,0,mode);
  assert.ok(n.cars[0].swerveUsed&&n.cars[0].boostUsed);
 }
});

test('Aerie, Brine, Cinder, Bloom and Vesper keep their terrain effects. Spellbound travels without creating Runes',()=>{
 const rigs=[
  ['aerie','D20 F32 E06 T11 A01 U14',{q:1,r:-6},'rampLaunch',e=>e.heat===0],
  ['brine','D42 F15 E11 T05 A01 U01',{q:1,r:-3},'rough',e=>e.grip&&e.heat===1],
  ['cinder','D42 F18 E11 T05 A01 U04',{q:-2,r:-2,ammo:0},'depot',e=>e.reloaded===1],
  ['bloom','D42 F22 E11 T05 A01 U01',{q:-3,r:-5,hull:2},'nectar',e=>e.graft&&e.repaired===1],
  ['vesper','D42 F27 E11 T05 A01 U01',{q:0,r:-6,plan:['R','F','F','F','F']},'slide',e=>e.studs&&!e.slid]
 ];
 for(const [course,name,start,type,check] of rigs){
  const r=race({course,name}),c=r.cars[0];
  assert.ok(c.mods.spellbound);
  assert.ok(tracks.wyrm.runes.every(h=>!E.onRune(c,h)));
  Object.assign(c,start,{boostUsed:true,swerveUsed:true});
  const n=E.resolveTick(r).race;
  assert.equal(runes(n).length,0);
  assert.ok(n.cars[0].boostUsed&&n.cars[0].swerveUsed);
  assert.ok(n.audit.some(e=>e.type===type&&check(e)),course);
 }
});

test('Spellbound from two slots never stacks. Overflow still strips hull and forces a downshift',()=>{
 const r=race({name:'D42 F33 E11 T05 A01 U14'});
 Object.assign(r.cars[0],{heat:5,action:'boost'});
 const n=E.resolveTick(r).race,v=n.cars[0];
 assert.deepEqual([v.hull,v.heat,v.forcedDownshift,v.boostUsed],[8,5,true,false]);
 assert.equal(runes(n).filter(e=>e.boostReady).length,1);
 assert.equal(E.nextRound({...n,phase:'cleanup'},{1:1}).cars[0].gear,2);
});

test('Four independent 10-point rigs use all Wyrm cards. Offworld checkpoint, draft and protection bonuses stack',()=>{
 const all=new Set();
 assert.deepEqual(wyrmField,Object.keys(wyrmRigs));
 for(const [name,stats] of Object.entries({
  Oathkeeper:[7,7,3,2,3,1,7,false],Coinshot:[6,6,2,2,2,2,8,true],Pyre:[5,7,2,3,3,1,7,true],Drawbridge:[8,6,2,2,3,2,7,false]
 })){
  const b={name,...library.presets[name]},s=inspectBuild(b);
  assert.equal(s.points,10);
  assert.deepEqual(s.warnings,[]);
  assert.deepEqual([s.hull,s.heat,s.turns[1],s.turns[2],s.boost,s.swerve,s.moves[4],s.spellbound],stats,name);
  for(const id of b.ids)all.add(id);
 }
 assert.equal(all.size,24);
 assert.equal(wyrmParts.length,12);
 for(const [id] of wyrmParts)assert.ok(all.has(id),id);
 const r=race({course:'ring',name:'D41 F33 E08 T11 A15 U00'});
 Object.assign(r.cars[0],{q:7,r:-1,facing:1,started:true,checkpoint:1,heat:6});
 assert.equal(E.resolveTick(r).race.cars[0].heat,1);
 const shift=race({course:'ring',name:'D42 F32 E11 T05 A16 U00'});
 Object.assign(shift.cars[0],{q:0,r:-7,draftShift:true,heat:6});
 assert.equal(E.nextRound({...shift,phase:'cleanup'},{1:1}).cars[0].heat,0);
 const duel=race({count:2,name:'Drawbridge'});
 duel.cars[1].facing=3;
 assert.ok(E.resolveTick(duel).race.cars.every(c=>c.stalled&&c.hull===c.maxHull));
});
