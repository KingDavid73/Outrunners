import assert from 'node:assert/strict';
import {signatureEngine,cards as second} from './exception-engine.mjs';
import {cards as first} from './signature-engine.mjs';
import {drivers} from './dual-engine.mjs';
import {rigs} from './expansion-engine.mjs';
import {garage} from './stompy-engine.mjs';
import {combat,expansion,heavy,crosswindParts,crosswindRigs,aerieParts,aerieRigs,brineParts,brineRigs,cinderParts,cinderRigs,bloomParts,bloomRigs,vesperParts,vesperRigs,wyrmParts,wyrmRigs,nexusParts,nexusRigs,rivieraParts,rivieraRigs,aurumParts,aurumRigs,marrowParts,marrowRigs,lagunaParts,lagunaRigs,veilParts,veilRigs,mireParts,mireRigs,axiomParts,axiomRigs} from './printed-parts.mjs';
import {surfAt} from './laguna.mjs';
import {rampExitAt} from './aerie.mjs';
import {entersRough,roughHeat} from './brine.mjs';
import {iceExitAt} from './vesper.mjs';
import {foldExitAt} from './nexus.mjs';
import {starterCopy} from './print-copy.mjs';
export function cardData(kit){
 const parts={},presets={},signatures={};
 const add=(id,name,points,text)=>parts[id]={name,points,text};
 const starter=structuredClone(kit.cards);starterCopy(starter);
 for(const c of starter)add(c.id,c.name,c.points,[c.text,c.note].join(' '));
 for(const [id,name,slot,text] of combat)add(id,name,slot==='Body'?1:2,text);
 for(const [id,name,,points,text,note] of expansion)add(id,name,points,text+' '+note);
 for(const [id,,points,name,text,note] of heavy)add(id,name,points,text+' '+note);
 add('F05','Mammoth',3,'6 hull · 6 heat · gears 1–5. On a Rub, keep your heading and remaining bonus movement.');
 for(const [name,[id,title,gain,low,high]] of Object.entries(drivers)){
  add(id,name+' · '+title,2,'+1 '+gain+' −1 '+low+' −2 '+high);
  parts[id].powers=[low,high];
 }
 for(const [n,set] of [first,second].entries())for(const [key,[name,text,note]] of Object.entries(set))
  signatures[name]={name,key,exception:!!n,text:text+' '+note};
 for(const [name,line] of Object.entries({...garage,...Object.fromEntries(Object.entries(rigs).filter(([k])=>!garage[k]))}))
  presets[name]={ids:line.split(' '),signature:first[name]?.[0]??''};
 for(const b of kit.builds)presets[b.vehicleName]={ids:b.ids,signature:''};
 for(const part of [...crosswindParts,...aerieParts,...brineParts,...cinderParts,...bloomParts,...vesperParts,...wyrmParts,...nexusParts,...rivieraParts,...aurumParts,...marrowParts,...lagunaParts,...veilParts,...mireParts,...axiomParts])add(...part);
 for(const [name,[line,signature]] of Object.entries({...crosswindRigs,...aerieRigs,...brineRigs,...cinderRigs,...bloomRigs,...vesperRigs,...wyrmRigs,...nexusRigs,...rivieraRigs,...aurumRigs,...marrowRigs,...lagunaRigs,...veilRigs,...mireRigs,...axiomRigs}))presets[name]={ids:line.split(' '),signature};
 return {parts,presets,signatures};
}
// Keep the simulation rules, substituting player choices for bot decisions.
export async function interactiveSource(){
 let out;
 await signatureEngine(s=>{
  const rep=(a,b)=>{assert.ok(s.includes(a),String(a));s=s.replace(a,b)};
  rep('function resolveTick(race,{movementOnly=false,actionsOnly=false,reactive=false}={}) {',`function resolveTick(race,{movementOnly=false,actionsOnly=false,reactive=false,react=()=>''}={}) {`);
  rep('export function intent(car, tick, useAction = false) {',`
${entersRough}
${roughHeat}
export function terrainCost(car,dest){
  return entersRough(car,dest,COURSE_DEFS[car.course]?.rough)?roughHeat(car):0;
}
export function onExposed(car,hex=car){
  return !!COURSE_DEFS[car.course]?.exposed?.some(h=>same(h,hex));
}
export function onDepot(car,hex=car){
  return !!COURSE_DEFS[car.course]?.depots?.some(h=>same(h,hex));
}
export function onFlower(car,hex=car){
  return !!COURSE_DEFS[car.course]?.flowers?.some(h=>same(h,hex));
}
export function onIce(car,hex=car){
  return !!COURSE_DEFS[car.course]?.ice?.some(h=>same(h,hex));
}
export function onRune(car,hex=car){
  return !!COURSE_DEFS[car.course]?.runes?.some(h=>same(h,hex));
}
export function onHairpin(car,hex=car){
  return !!COURSE_DEFS[car.course]?.hairpins?.some(h=>same(h,hex));
}
export function onCheers(car,hex=car){
  return !!COURSE_DEFS[car.course]?.cheers?.some(h=>same(h,hex));
}
export function onMaw(car,hex=car){
  return !!COURSE_DEFS[car.course]?.maws?.some(h=>same(h,hex));
}
export function onWave(car,hex=car){
  return !!COURSE_DEFS[car.course]?.waves?.some(h=>same(h,hex));
}
export function onMist(car,hex=car){
  return !!COURSE_DEFS[car.course]?.mist?.some(h=>same(h,hex));
}
export function onBog(car,hex=car){
  return !!COURSE_DEFS[car.course]?.bog?.some(h=>same(h,hex));
}
export function onPad(car,hex=car){
  return !!COURSE_DEFS[car.course]?.pads?.some(h=>same(h,hex));
}
function mayHold(car){
  return !car.wrecked&&!car.forcedDownshift&&!car.serviceThisCycle&&!car.finishStamp;
}
export function holdCooling(car,race){
  if(!mayHold(car))return 0;
  return Number(!!car.mods?.regulator)+(!race?.axiomOff&&onPad(car)?2:0);
}
export ${surfAt}
export function canSurf(car,tick,action='pass'){
  return surfAt(car,car.plan?.[tick],action,COURSE_DEFS[car.course]?.waves);
}
${iceExitAt}
export function iceExit(car,command){
  return iceExitAt(car,command,COURSE_DEFS[car.course]?.ice);
}
${foldExitAt}
export function foldExit(car,target){
  return foldExitAt(car,target,COURSE_DEFS[car.course]?.portals);
}
export function driveDestination(car,command){
  const t=iceExit(car,command)??destination(car,command);
  return foldExit(car,t)??t;
}
export function bonusDestination(car,command='F'){
  const t={...destination(car,command),facing:car.facing};
  return foldExit(car,t)??t;
}
${rampExitAt}
export function rampExit(car,command='F',action='pass'){
  return rampExitAt(car,COURSE_DEFS[car.course]?.ramps,command,action);
}
export function launchDestination(car,tick,useAction=false){
  if(car.serviceThisCycle||!canMove(car,tick))return null;
  const action=useAction?(car.action??'pass'):'pass';
  if(!actionAllowed(car,tick,action))return null;
  return rampExit(car,car.plan[tick],action);
}
export function intent(car,tick,useAction=false){
  return launchDestination(car,tick,useAction)??groundIntent(car,tick,useAction);
}
function groundIntent(car, tick, useAction = false,raw=false) {`);
  // Draft always follows the ground route, even if Pass would launch.
  for(let i=0;i<2;i++)rep('intent(car,race.tick)','groundIntent(car,race.tick)');
  // Keep raw targets for the real landing so we can record exactly which
  // entrance each car took. Predictions go directly to the matching exit.
  rep('canMove(car, tick) ? destination(car, command)', 'canMove(car, tick) ? raw?(iceExit(car,command)??destination(car,command)):driveDestination(car,command)');
  // Ordinary rays still measure Draft distance and weapon range. Only
  // actual travel and the projected landing of a side Draft use the exit.
  rep('t=destination(base,side)','t=bonusDestination({...car,...base},side)');
  rep('const t=destination(c,selected.side);return {...t,facing:c.facing};','return bonusDestination(c,selected.side);');
  rep("c={...c,...destination(c,'F')};if(!road", "c={...c,...bonusDestination(c)};if(!road");
  rep('if(selected.gap===1){return bonusDestination(c,selected.side);}',`const bog=!race.mireOff&&!car.mods?.paddle;
  if(bog&&!same(car,c)&&onBog(c))return c;
  if(selected.gap===1){return bonusDestination(c,selected.side);}`);
  rep('c={...c,...bonusDestination(c)};if(!road(c.q,c.r,race.circuit))return null;', 'c={...c,...bonusDestination(c)};if(!road(c.q,c.r,race.circuit))return null;if(bog&&onBog(c))break;');
  rep('selected.ids.includes(o.id)&&same(o,t)', 'selected.ids.includes(o.id)&&same(o,foldExit(car,t)??t)');
  // Some equipment resets the action to Pass internally. Use the original
  // commitment to distinguish firing, cooling etc. from taking the ramp.
  rep('const boosts = new Set()', 'const lostHull=new Set(), launches=new Map(), surfs=new Map(), bogged=new Set(), boosts = new Set()');
  // Bog is local to this reveal and is independent of collision effects.
  // Preserve the Draft selection for the final Free Up check.
  rep('if(!boosts.has(car.id)||car.stalled||car.wrecked)return still;', 'if(!boosts.has(car.id)||car.stalled||car.wrecked||bogged.has(car.id))return still;');
  rep('const valid=actionAllowed(car,next.tick,car.action);',`const valid=actionAllowed(car,next.tick,car.action);
    const landing=!actionsOnly&&launchDestination(car,next.tick,true);
    if(!actionsOnly&&onWave(car)){
      const command=canMove(car,next.tick)&&!car.serviceThisCycle?car.plan[next.tick]:null;
      const active=canSurf(car,next.tick,car.action);
      const surf={type:'surf',car:car.id,round:next.round,step:next.tick+1,q:car.q,r:car.r,facing:car.facing,
        command,action:car.action,carve:!!car.mods.carve,off:!!car.wavesOff,active,completed:false};
      next.audit.push(surf);
      if(active){
        // A single ordinary bonus hex after contact. Do not spend Boost,
        // reset a used Boost, chain waves or apply a Boost-only discount.
        surfs.set(car.id,surf);
        boosts.add(car.id);
      }
    }`);
  rep("if(!car.freeBoost)heat(next,car,Math.max(0,RULES.costs[action]-(action==='boost'?(car.mods?.boostDiscount??0):['left','right'].includes(action)?(car.mods?.swerveDiscount??0):0)));",`const bank=landing&&action!=='pass'?action:null;
    const cost=landing&&!bank?Number(!car.mods?.freeLaunch):
      car.freeBoost?0:Math.max(0,RULES.costs[action]-(action==='boost'?(car.mods?.boostDiscount??0):['left','right'].includes(action)?(car.mods?.swerveDiscount??0):0));
    heat(next,car,cost);
    if(landing&&!car.wrecked){
      launches.set(car.id,landing);
      next.audit.push({type:'rampLaunch',car:car.id,round:next.round,step:next.tick+1,bank,heat:car.gear===1?0:cost});
      log(next,car.name+(bank?' banks '+bank:' launches')+' to ('+landing.q+', '+landing.r+').');
    }`);
  rep('return intent(car, next.tick, true);','return launches.get(car.id)??groundIntent(car, next.tick, true,true);');
  // Only adjacent swaps share a road edge. A flight touches its landing only.
  rep('const swap = !same(car, other)', 'const swap = hexDistance(car.q-other.q,car.r-other.r)===1');
  rep('if(same(c,destinations[i]))return;', 'if(same(c,destinations[i])||transits.has(i)||(!boostStep&&launches.has(c.id)))return;');
  // Read the response once, then spend Swerve before landing. Spending it
  // any earlier makes actionAllowed reject this very same steering change.
  rep("if(['left','right'].includes(c.action))c.swerveUsed=c.power!=='Handling';",'');
  // A slide travels straight until landing. A blocked crossing never lands.
  rep('      const target = destinations[i];',`      const entry=destinations[i],exit=foldExit(car,entry);
      if(exit){
        transits.set(i,{type:'portal',car:car.id,round:next.round,step:next.tick+1,extraIndex,
          portal:COURSE_DEFS[next.circuit].portals.findIndex(p=>same(entry,p))+1,
          inQ:entry.q,inR:entry.r,q:exit.q,r:exit.r,facing:exit.facing});
        destinations[i]=exit;
      }
      const target = destinations[i];
      if(!boostStep&&['left','right'].includes(car.action))car.swerveUsed=car.power!=='Handling';
      if(!boostStep&&target.facing!==car.facing&&onIce(car)){
        const command=target.facing===wrap(car.facing+1)?'R':'L';
        const slid=!car.mods.studs&&!car.iceOff;
        iceTurns.set(i,{type:'slide',car:car.id,round:next.round,step:next.tick+1,
          command,fromQ:car.q,fromR:car.r,fromFacing:car.facing,q:target.q,r:target.r,facing:target.facing,
          off:!!car.iceOff,studs:!!car.mods.studs,slid,wall:!road(target.q,target.r,next.circuit)});
      }`);
  rep('const before = clone(next.cars);','const before = clone(next.cars),iceTurns=new Map(),transits=new Map();');
  rep('r:before[i].r,facing:destinations[i].facing','r:before[i].r,facing:iceTurns.get(i)?.slid?before[i].facing:destinations[i].facing');
  rep(s.match(/const brace=[^;]+;/)[0], "const brace=c.reaction==='brace';");
  rep(s.match(/const cool=shooter[^;]+;/)[0], "const cool=shooter.heat>0&&shooter.reaction==='purge';");
  rep("shooter.policy!=='early'","shooter.reaction==='magazine'");
  rep("c.policy!=='early'&&c.hull<=c.maxHull-2","c.reaction==='patch'&&c.hull<c.maxHull");
  rep('c.focus=0;c.hull+=2;', 'c.focus=0;c.hull=Math.min(c.maxHull,c.hull+2);');
  rep('const frontal=new Set()', 'const asked=new Set(),frontal=new Set()');
  rep('if(!c.mods.unstoppable||c.focus<2||c.braced||c.wrecked||!(turn||amount>=2||c.hull<=2))return;',`
    if(c.braced||c.wrecked||asked.has(k)||amount<=0)return;
    asked.add(k);
    const options=[];
    if(c.mods.unstoppable&&c.focus>=2&&!c.guardReady&&!c.spentFocus)options.push('unstoppable');
    if(c.pilot==='D13'&&c.focus)options.push('brace');
    c.reaction=options.length?react(c,options,'Contact · '+amount+' damage'+(turn?' · heading change':'')):'';
    if(c.reaction!=='unstoppable')return;`);

  rep("const cool=shooter.heat",`const options=[];
    if(shooter.heat&&shooter.focus)options.push('purge');
    if(shooter.focus===2&&shooter.ammo<2)options.push('magazine');
    shooter.reaction=options.length?react(shooter,options,'After firing'):'';
    const cool=shooter.heat`);
  rep("c.reaction==='patch'&&c.hull<c.maxHull","c.hull<c.maxHull&&react(c,['patch'],'End of step')==='patch'");
  rep('car.spend=false;\n    car.evading=',"car.spentFocus=car.focus<selectionRace.cars.find(o=>o.id===car.id).focus;car.spend=false;\n    car.evading=");
  rep('if(car.jamming)next.audit','if(car.jamming&&car.action==="brake")next.audit');
  rep("if(car.pilot==='D11'&&car.focus&&car.spend)", "if(car.pilot==='D11'&&!car.prize&&car.focus&&car.spend)");
  rep('car.jamming=car.mods.decoy','car.jamming=car.jamming||car.mods.decoy');
  rep('if(!target.wrecked||shooter.wrecked)continue;',`if(!target.penetrated||shooter.wrecked||shooter.rewarded)continue;
    shooter.rewarded=true;`);
  rep("car.evading=car.mods.evade&&['left','right'].includes(car.action)&&actionAllowed(car,next.tick,car.action);",
    "car.penetrated=false;car.evading=valid&&(car.mods.evade&&['left','right'].includes(car.action)||car.mods.jammer&&car.action==='brake');");
  rep('car.swerveUsed=false;', 'car.rewarded=false;car.jamming=false;car.swerveUsed=false;');
  rep('car.mods.ace&&car.focus>=2&&car.spend&&car.gear>1','car.mods.ace&&car.focus>=2&&car.spend');
  rep("record('rub');","record('rub');log(next,before[i].name+' and '+before[j].name+' rub.');");
  // Only a would-be Rub passes through Mist. Do this before contact()
  // cancels bonus movement. Any earlier edge collision still stands.
  rep('      group.forEach(contact);\n      const f=destinations[i].facing,g=destinations[j].facing;',`      const f=destinations[i].facing,g=destinations[j].facing;
      if(group.length===2&&wrap(f-g)!==3&&onMist(before[i],destinations[i])){
        const off=!!next.veilOff,{q,r}=destinations[i];
        next.audit.push({type:'mist',ids:[before[i].id,before[j].id],round:next.round,step:next.tick+1,
          extraIndex,q,r,off,active:!off});
        if(!off){
          log(next,before[i].name+' and '+before[j].name+' pass through Mist without rubbing.');
          continue;
        }
      }
      group.forEach(contact);`);
  rep('function record(type){','function record(type){if(type==="headOn"||type==="pileup")log(next,type==="pileup"?"Pileup.":"Head-on collision.");');
  rep('const options = car.severeCrash ?', 'const options = car.severeCrash||!car.stalled ?');
  rep('car.mods?.chargedWeapon?2-', '(car.weapon||car.mods?.chargedWeapon)?2-');
  rep('if(car.mods?.chargedWeapon)car.ammo=2;', 'if(car.weapon||car.mods?.chargedWeapon)car.ammo=2;');
  // Damage prevention can stack. The excess can never become a repair.
  rep('car.hull -= amount; checkWreck', 'car.hull -= Math.max(0,amount); checkWreck');
  rep('if(c.mods.reinforced&&severe.has(i)){amount--;', 'if(c.mods.reinforced&&severe.has(i)){amount-=Number(c.mods.reinforced);');
  rep('t.shieldSpent=true;amount=Math.max(0,amount-2);','t.shieldSpent=true;amount=Math.max(0,amount-(t.mods.reactive?2:3));');
  // Check the final position after every car has completed its bonus moves.
  // A blocked bonus leaves the car eligible if it entered the flower earlier.
  rep('  const hits=[];',`  next.cars.forEach((car,i)=>{
    const from=selectionRace.cars[i];
    if(car.hull<from.hull)lostHull.add(car.id);
    // A Burst with two Rubs can turn a triangle and re-enter the original
    // hex. A stationary car stays there in every movement frame.
    if(car.finishStamp||(same(car,from)&&!frames.some(f=>!same(f.cars[i],from))))return;
    // Draft has already set its Free Up. Resolve Roar on the same set
    // of survivors for every driver, before Vent or any shots can resolve.
    if(onCheers(car)){
      const neighbors=next.cars.filter(o=>!o.finishStamp&&!o.wrecked&&hexDistance(car.q-o.q,car.r-o.r)===1).map(o=>o.id);
      const off=!!next.aurumOff,fanFavorite=!!car.mods.fanFavorite,hadFreeUp=!!car.draftShift;
      const active=!off&&!car.wrecked&&neighbors.length>0,earnedFreeUp=active&&!hadFreeUp;
      const heatBefore=car.heat,cooled=active?Math.min(heatBefore,fanFavorite?2:1):0;
      if(earnedFreeUp)car.draftShift=true;
      car.heat-=cooled;
      next.audit.push({type:'roar',car:car.id,round:next.round,step:next.tick+1,q:car.q,r:car.r,
        neighbors,off,fanFavorite,active,hadFreeUp,earnedFreeUp,heatBefore,cooled,wreckedOnArrival:!!car.wrecked});
      if(active)log(next,car.name+' · Roar · '+(hadFreeUp?'Free Up already held':'Free Up')+(cooled?' · Cool '+cooled:''));
    }
    if(!onFlower(car))return;
    const graft=!!car.mods.graft,off=!!next.bloomOff,active=!off&&!car.wrecked;
    const heatBefore=car.heat,hullBefore=car.hull;
    const cooled=active?Math.min(2,heatBefore):0;
    const repaired=Number(active&&graft&&car.hull<car.maxHull);
    car.heat-=cooled;
    car.hull+=repaired;
    next.audit.push({type:'nectar',car:car.id,round:next.round,step:next.tick+1,q:car.q,r:car.r,
      heatBefore,hullBefore,cooled,repaired,graft,off,wreckedOnArrival:!!car.wrecked});
    if(active)log(next,car.name+' · Nectar'+(cooled?' · Cool '+cooled:'')+(repaired?' · Graft repairs 1 hull.':''));
  });
  const hits=[];`);
  // Ash earns Focus for surviving an actual loss, even if Regrow, Graft
  // or Salvage repairs it before the end of the step.
  rep('c.hull<selectionRace.cars.find(o=>o.id===c.id).hull)gain(c);','lostHull.has(c.id))gain(c);');
  // Resolve all hits against one car as one volley. Check its final hex
  // once, before Guard or shields, even if several shots hit together.
  rep('const hit=target&&!target.evading&&same(target,p.hex)','const hit=target&&!target.wrecked&&!target.evading&&same(target,p.hex)');
  rep('let amount=hits.filter(h=>h.target===t).reduce((v,h)=>v+h.amount,0);',`const volley=hits.filter(h=>h.target===t);
    const base=volley.reduce((v,h)=>v+h.amount,0);
    const exposed=base>0&&onExposed(t);
    const bonus=Number(exposed&&!next.cinderOff&&!t.mods.plated);
    const hullBefore=t.hull;
    let amount=base+bonus;`);
  rep('damage(next,t,amount);',`damage(next,t,amount);
    const hullLost=hullBefore-t.hull;
    t.penetrated=hullLost>0;
    if(t.penetrated)lostHull.add(t.id);
    if(exposed){
      next.audit.push({type:'exposed',car:t.id,round:next.round,step:next.tick+1,q:t.q,r:t.r,
        hits:volley.length,plated:!!t.mods.plated,off:!!next.cinderOff,base,bonus,
        prevented:base+bonus-amount,damage:amount,hullLost,wrecked:!!t.wrecked});
      if(!next.cinderOff)log(next,t.name+' · Exposed'+(bonus?' +1':' blocked by Plated')+' · lost '+hullLost+' hull.');
    }`);
  // Read the whole landing before awarding gates. In particular, Juno cannot
  // use a new Focus from this hex to stop damage on the same landing.
  const landing=s.match(/    next\.cars\.forEach\(\(car, i\) => \{\s+Object\.assign\(car, destinations\[i\]\);[\s\S]+?\n    \}\);/)[0];
  rep(landing,'    next.cars.forEach((car,i)=>Object.assign(car,destinations[i]));');
  rep('    next.contacts = newContacts;',landing.replace(/\s+Object\.assign\(car, destinations\[i\]\);/,'\n      if(car.hull<before[i].hull)lostHull.add(car.id);').replace(/\{\s+const crossings=/,'{\n        const crossings=')+'\n    next.contacts = newContacts;');
  rep('    next.contacts = newContacts;',`    if(extraIndex===1)for(const [id,surf] of surfs){
      const i=next.cars.findIndex(c=>c.id===id),car=next.cars[i];
      surf.completed=!same(car,before[i]);
      log(next,car.name+(surf.completed?' · Surf · 1 extra hex.':' · Surf blocked.'));
    }
    for(const [i,turn] of iceTurns){
      const car=next.cars[i];
      turn.blocked=same(car,before[i]);
      turn.endFacing=car.facing;
      next.audit.push(turn);
      if(turn.slid)log(next,car.name+(turn.blocked?' · Slide blocked.':' · Slide straight, then turn '+(turn.command==='L'?'left.':'right.')));
    }
    next.contacts = newContacts;`);
  // Use final positions after collisions. A blocked swap or a wall never
  // enters its target. A car that reaches Rough and stops there still pays.
  rep('        const crossings=next.crossings.length;',`        const transit=transits.get(i);
        if(transit){
          const sync=!!car.mods.sync,heatBefore=car.heat;
          const cooled=Number(sync&&!car.wrecked&&heatBefore>0);
          car.heat-=cooled;
          next.audit.push({...transit,endFacing:car.facing,sync,heatBefore,cooled,wreckedOnArrival:!!car.wrecked});
          log(next,car.name+' · Portal '+transit.portal+' to ('+car.q+', '+car.r+')'+(cooled?' · Sync cools 1.':'.'));
        }
        if(entersRough(before[i],car,COURSE_DEFS[next.circuit]?.rough)){
          const cost=roughHeat(car);
          const entry={type:'rough',car:car.id,round:next.round,step:next.tick+1,extraIndex,
            q:car.q,r:car.r,gear:car.gear,grip:!!car.mods.grip,heat:cost,heatBefore:car.heat,wreckedOnArrival:!!car.wrecked};
          const afterEntry=next.audit.push(entry);
          if(cost)log(next,car.name+' enters Rough ('+car.q+', '+car.r+'). +'+cost+' heat.');
          heat(next,car,cost);
          entry.overflow=next.audit[afterEntry]?.type==='overheat';
        }
        if(onBog(car)){
          const off=!!next.mireOff,paddle=!!car.mods.paddle,wreckedOnArrival=!!car.wrecked;
          const active=!off&&!paddle&&!wreckedOnArrival;
          const planned=draftMoves.get(car.id)??(boosts.has(car.id)?(car.burstActive?2:1):0);
          const stopped=car.stalled||car.wrecked||(collided.has(car.id)&&car.activeRule!=='Express');
          const remaining=stopped?0:Math.max(0,planned-extraIndex),blocked=active&&remaining>0;
          if(blocked){
            bogged.add(car.id);
            log(next,car.name+' · Bog cancels the remaining bonus movement.');
          }
          next.audit.push({type:'bog',car:car.id,round:next.round,step:next.tick+1,extraIndex,
            q:car.q,r:car.r,off,paddle,active,remaining,blocked,wreckedOnArrival});
        }
        if(onMist(car)){
          const off=!!next.veilOff,lantern=!!car.mods.lantern,wreckedOnArrival=!!car.wrecked;
          const active=lantern&&!off&&!wreckedOnArrival,heatBefore=car.heat,cooled=Number(active&&heatBefore>0);
          car.heat-=cooled;
          next.audit.push({type:'lantern',car:car.id,round:next.round,step:next.tick+1,extraIndex,
            q:car.q,r:car.r,off,active,lantern,heatBefore,cooled,wreckedOnArrival});
          if(cooled)log(next,car.name+' · Lantern · Cool 1.');
        }
        if(onMaw(car)){
          const off=!!next.marrowOff,wreckedOnArrival=!!car.wrecked,active=!off&&!wreckedOnArrival;
          const hullBefore=car.hull,heatBefore=car.heat,cooled=active?heatBefore:0;
          if(active){
            car.heat=0;
            damage(next,car,1);
            log(next,car.name+' · Maw · '+(car.hull<hullBefore?'Lost 1 hull':'Last Stand')+' · Heat cleared.');
          }
          next.audit.push({type:'maw',car:car.id,round:next.round,step:next.tick+1,extraIndex,
            q:car.q,r:car.r,hullBefore,hullAfter:car.hull,heatBefore,cooled,off,active,wreckedOnArrival,wrecked:!!car.wrecked});
        }
        if(onDepot(car)){
          const capacity=car.weapon||car.mods.chargedWeapon?2:0;
          const ammoBefore=car.ammo??0;
          const reloaded=Number(!next.cinderOff&&!car.wrecked&&ammoBefore<capacity);
          if(reloaded){
            car.ammo=ammoBefore+1;
            log(next,car.name+' · Depot · Reload 1 ('+car.ammo+'/'+capacity+').');
          }
          next.audit.push({type:'depot',car:car.id,round:next.round,step:next.tick+1,extraIndex,
            q:car.q,r:car.r,capacity,ammoBefore,reloaded,off:!!next.cinderOff,wreckedOnArrival:!!car.wrecked});
        }
        if(onHairpin(car)){
          const heelToe=!!car.mods.heelToe,off=!!next.rivieraOff,alreadyForced=!!car.forcedDownshift;
          const forced=!off&&!alreadyForced&&!car.wrecked&&(car.gear===5||car.gear===4&&!heelToe);
          if(forced){
            car.forcedDownshift=true;
            log(next,car.name+' · Hairpin · Forced Down at cleanup.');
          }
          next.audit.push({type:'hairpin',car:car.id,round:next.round,step:next.tick+1,extraIndex,
            q:car.q,r:car.r,gear:car.gear,heelToe,off,wreckedOnArrival:!!car.wrecked,alreadyForced,forced});
        }
        if(onRune(car)){
          const spellbound=!!car.mods.spellbound,off=!!next.wyrmOff,active=!off&&!car.wrecked;
          const swerveSpent=!!car.swerveUsed,boostSpent=!!car.boostUsed;
          const swerveReady=active&&swerveSpent,boostReady=active&&spellbound&&boostSpent;
          if(swerveReady)car.swerveUsed=false;
          if(boostReady)car.boostUsed=false;
          next.audit.push({type:'rune',car:car.id,round:next.round,step:next.tick+1,extraIndex,
            q:car.q,r:car.r,spellbound,off,wreckedOnArrival:!!car.wrecked,swerveSpent,boostSpent,swerveReady,boostReady});
          if(swerveReady||boostReady)log(next,car.name+' · Rune readies '+[swerveReady&&'Swerve',boostReady&&'Boost'].filter(Boolean).join(' and ')+'.');
        }
        const crossings=next.crossings.length;`);
  // Every course awards earned numbered checkpoints here, including
  // legacy road lines. Regrow sees hull after contact and terrain.
  rep('progress(next, car, before[i]);',`progress(next, car, before[i]);
        if(car.mods.regrow){
          const gate=next.crossings.slice(crossings).find(e=>e.kind==='checkpoint');
          if(gate){
            const hullBefore=car.hull;
            const repaired=Number(!car.wrecked&&hullBefore>=1&&hullBefore<=3&&hullBefore<car.maxHull);
            if(repaired){
              if(hullBefore<before[i].hull||hullBefore<selectionRace.cars[i].hull)lostHull.add(car.id);
              car.hull++;
              log(next,car.name+' · Regrow · Repair 1.');
            }
            next.audit.push({type:'regrow',car:car.id,round:next.round,step:next.tick+1,extraIndex,
              q:car.q,r:car.r,gate:gate.gate,hullBefore,repaired});
          }
        }`);
  // Component values are computed when the rig is built. Use the same
  // checkpoint and shift effects on legacy circuits and zone-based tracks.
  for(let i=0;i<2;i++)rep('Math.min(car.balanced?2:1,car.heat)','Math.min(car.mods.checkpointCooling??2,car.heat)');
  rep('if(car.mods?.sol)car.heat=Math.max(0,car.heat-1);','if(car.mods?.sol)car.heat=Math.max(0,car.heat-(car.mods.draftCooling??1));');
  rep("car.ammo++;next.audit.push({type:'reload'", "car.ammo=Math.min(2,car.ammo+(car.mods.reloadAmount??1));next.audit.push({type:'reload'");
  rep('shooter.ammo<selectionRace.cars.find(o=>o.id===shooter.id).ammo',
    "pending.some(p=>p.shooter===shooter.id&&(p.kind==='fire'||p.kind==='pulse'))");
  // Cars in service occupy their hex, but are not running Draft leaders.
  rep('!c.wrecked&&!c.stalled);if(!lead)', '!c.wrecked&&!c.stalled&&!c.serviceThisCycle);if(!lead)');
  rep('!o.stalled&&!o.wrecked).map(o=>o.id)', '!o.stalled&&!o.wrecked&&!o.serviceThisCycle).map(o=>o.id)');
  // Read the actual selection before an unavailable Double Down becomes a
  // no-op. An omitted choice is the highlighted default Hold in the UI.
  rep('if(shifts[car.id]===-2&&car.heat+2>car.heatCap)shifts[car.id]=0;', `const pad=onPad(car),regulator=!!car.mods?.regulator;
    if(pad||regulator){
      const requested=Number(shifts[car.id]??0),eligible=requested===0&&mayHold(car);
      const heatBefore=car.heat,cooled=eligible?Math.min(heatBefore,holdCooling(car,race)):0;
      car.heat-=cooled;
      next.audit.push({type:'holdCool',round:race.round,car:car.id,q:car.q,r:car.r,pad,regulator,
        off:!!race.axiomOff,requested,eligible,heatBefore,cooled});
      if(cooled)log(next,car.name+' · Hold · Cool '+cooled+'.');
    }
    if(Number(shifts[car.id])===-2&&(car.gear<3||car.heat+2>car.heatCap))shifts[car.id]=0;`);
  rep("    if(!car.wrecked&&!car.forcedDownshift&&Number(shifts[car.id])===-2&&car.gear<3)throw new Error('Double downshift requires gear 3 or higher.');\n",'');
  out=s+'\nexport {arc};\n';return out;
 });
 return out;
}
