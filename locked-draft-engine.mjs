import assert from 'node:assert/strict';
import {candidateSource} from './simulate.mjs';
async function build({stop=true,draft=false,freeShift=false,fullRace=false,lowGearSafe=false,redesignedDraft=false,blockSharingShift=false,draftReward='follow',gearOneReset=false,downCooling=1,cornerSlowdown='none',cornerHeat=true,rollingWindows=false,maxStraight=false,doubleDownshift=false,transformSource}={}) {
  let s=candidateSource;
  if(lowGearSafe){
    const marker='      group.forEach(i => involved.add(i));';
    assert.ok(s.includes(marker));
    s=s.replace(marker, `      if(group.every(i=>before[i].gear===1)) {
        group.forEach(i=>collided.delete(before[i].id));
        next.audit.push({type:'lowSpeedContact',round:next.round,step:next.tick+1,boostStep,cars:group.map(i=>before[i].id)});
        continue;
      }
`+marker);
  }
  if(stop) {
    // Head-on swaps cannot occupy one common destination; block the crossing.
    s=s.replace('group.forEach(i => { severe.add(i);', 'const blockSwap=group.length===2&&!same(destinations[group[0]],destinations[group[1]]); group.forEach(i => { severe.add(i);');
    s=s.replace('destinations[i] = {q: before[i].q, r: before[i].r, facing: before[i].facing};', 'if(blockSwap) destinations[i] = {q: before[i].q, r: before[i].r, facing: before[i].facing};');
    const a=s.indexOf('    // Bounces can land'),b=s.indexOf('    newContacts = [];',a);
    assert.ok(a>=0&&b>a);s=s.slice(0,a)+s.slice(b);
  }
  if(draft) {
    s=s.replace("'right', 'boost'];", "'right', 'boost', 'draft'];");
    s=s.replace('boost: 2 }', 'boost: 2, draft: 0 }');
    s=s.replace("if (action === 'boost') return !car.boostUsed;", "if (action === 'boost') return !car.boostUsed;\n  if(action === 'draft' && car.draftUsed) return false;");
    s=s.replace('const boosts = new Set();','const boosts = new Set(), drafts = new Set();');
    s=s.replace("if (action === 'boost') {", "if(action === 'draft'){drafts.add(car.id);car.draftUsed=true;}\n    if (action === 'boost') {");
    s=s.replace("if (boostStep) return boosts.has(car.id)", "if (boostStep) return boosts.has(car.id)");
    s=s.replace('const boosts = new Set(), drafts = new Set();','const boosts = new Set(), drafts = new Set(), draftLeaders = new Map();');
    s=s.replace("if(action === 'draft'){drafts.add(car.id);car.draftUsed=true;}", "if(action === 'draft'){drafts.add(car.id);draftLeaders.set(car.id,draftLeader(car,next.cars)?.id);car.draftUsed=true;}");
    s=s.replace("if(action === 'draft' && car.draftUsed) return false;", "if(action === 'draft') return !car.draftUsed && !!draftLeader(car, raceDraftCars);".replace('raceDraftCars','selectionCars'));
    // actionAllowed has no race parameter: eligibility is checked by the controller
    // before committing, and resolveTick captures that same geometry before motion.
    s=s.replace("if(action === 'draft') return !car.draftUsed && !!draftLeader(car, selectionCars);", "if(action === 'draft') return !car.draftUsed;");
    s=s.replace('  moveSubstep(false);', `
  moveSubstep(false);
  for(const id of drafts) boosts.add(id);
`);
    const after="if (boosts.size && next.phase !== 'finished') moveSubstep(true);";
    s=s.replace(after,after+`
  for(const id of drafts){const car=next.cars.find(c=>c.id===id), lead=next.cars.find(c=>c.id===draftLeaders.get(id)); const ahead=destination(car,'F');
    const shift=lead&&same(lead,ahead)&&lead.facing===car.facing&&!lead.wrecked&&!car.wrecked&&!car.stalled;
    next.audit.push({type:shift?'draftShiftEarned':'draftMovementOnly',round:next.round,step:next.tick+1,car:id});if(shift)car.draftShift=true;
  }
`);
    // Free shift replaces the usual upshift heat; forced shifts/recovery still win.
    if(freeShift)s=s.replace("car.gear += 1; heat(next, car, 1);", "car.gear += 1; if(car.draftShift)next.audit.push({type:'freeDraftShiftUsed',round:next.round,car:car.id});else heat(next, car, 1);");
    s=s.replace('car.plan = []; car.action', 'car.draftUsed=false;car.draftShift=false;car.plan = []; car.action');
    s+=`
export const freeDraftShift=${freeShift};
function draftLeader(car,cars){
  if(car.stalled||car.wrecked)return null;
  let next=car;
  for(let gap=1;gap<=2;gap++){next=destination(next,'F');const leader=cars.find(c=>c.id!==car.id&&same(c,next)&&c.facing===car.facing&&!c.wrecked&&!c.stalled);if(leader)return leader;}
  return null;
}
export function draftDestination(car,race){
  if(car.draftUsed||!draftLeader(car,race.cars))return null;
  return destination({...car,...intent(car,race.tick)},'F');
}

`;
  }
  if(redesignedDraft){
    assert.ok(draft);
    s=s.replace('  const boosts = new Set(), drafts = new Set(), draftLeaders = new Map();', '  const selectionRace = clone(next);\n  const boosts = new Set(), drafts = new Set(), draftLeaders = new Map();');
    s=s.replace('draftLeaders = new Map();','draftLeaders = new Map(), draftMoves = new Map(); let extraIndex=0;');
    s=s.replace("if (!actionAllowed(car, next.tick, car.action)) car.action = 'pass';", "if (!actionAllowed(car, next.tick, car.action) || (car.action==='draft'&&!draftSelection(car,selectionRace))) car.action = 'pass';");
    s=s.replace("draftLeaders.set(car.id,draftLeader(car,next.cars)?.id);", "const selected=draftSelection(car,selectionRace); draftLeaders.set(car.id,selected); draftMoves.set(car.id,selected.gap===3?2:1); next.audit.push({type:'draftCommitted',round:next.round,car:car.id,...selected});");
    const old="if (boostStep) return boosts.has(car.id) && !collided.has(car.id) && !car.stalled && !car.wrecked ? destination(car, 'F') : { q: car.q, r: car.r, facing: car.facing };";
    assert.ok(s.includes(old));
    s=s.replace(old, `if (boostStep) {
        const still={q:car.q,r:car.r,facing:car.facing};
        if(!boosts.has(car.id)||collided.has(car.id)||car.stalled||car.wrecked)return still;
        const selected=draftLeaders.get(car.id);
        if(!selected)return extraIndex===1?destination(car,'F'):still;
        if(extraIndex>draftMoves.get(car.id))return still;
        if(selected.gap===1){const t=destination(car,selected.side);return {...t,facing:car.facing};}
        const t=destination(car,'F'),target=before.find(c=>c.id===selected.id);
        return target&&same(target,t)?still:t;
      }`);
    s=s.replace("if (boosts.size && next.phase !== 'finished') moveSubstep(true);", "if(boosts.size&&next.phase!=='finished'){extraIndex=1;moveSubstep(true);if([...draftMoves.values()].some(n=>n===2)){extraIndex=2;moveSubstep(true);}}");
    s=s.replace('lead=next.cars.find(c=>c.id===draftLeaders.get(id))', 'selected=draftLeaders.get(id), lead=next.cars.find(c=>c.id===selected?.id)');
    s=s.replace('const shift=lead&&same(lead,ahead)', 'const shift=selected.gap===2&&lead&&same(lead,ahead)');
    const a=s.indexOf('function draftLeader(car,cars){');assert.ok(a>=0);
    s=s.slice(0,a)+`
export function draftSelection(car,race){
  if(car.draftUsed||car.stalled||car.wrecked)return null;
  let p=car;
  for(let gap=1;gap<=3;gap++){
    p=destination(p,'F');if(!road(p.q,p.r,race.circuit))return null;
    const occupants=race.cars.filter(c=>c.id!==car.id&&same(c,p));
    if(occupants.length){const lead=occupants.find(c=>c.facing===car.facing&&!c.wrecked&&!c.stalled);if(!lead)return null;
      const side=car.draftSide==='R'?'R':'L';
      if(gap===1){const base=intent(car,race.tick),t=destination(base,side);if(!road(t.q,t.r,race.circuit)||race.cars.some(c=>c.id!==car.id&&same(c,t)))return null;}
      return {id:lead.id,gap,side};
    }
  }
  return null;
}
export function draftDestination(car,race){
  const selected=draftSelection(car,race);if(!selected)return null;
  let c={...car,...intent(car,race.tick)};
  if(selected.gap===1){const t=destination(c,selected.side);return {...t,facing:c.facing};}
  for(let i=0;i<(selected.gap===3?2:1);i++){c={...c,...destination(c,'F')};if(!road(c.q,c.r,race.circuit))return null;}
  return c;
}
`;
  }
  if(blockSharingShift){
    s=s.replace("if (shift === 1 && car.gear < RULES.maxGear) {", "if(shift===1&&next.cars.some(other=>other.id!==car.id&&same(other,car)))next.audit.push({type:'sharedHexUpshiftBlocked',round:next.round,car:car.id});\n      if (shift === 1 && car.gear < RULES.maxGear && !next.cars.some(other=>other.id!==car.id&&same(other,car))) {");
  }
  if(redesignedDraft&&draftReward==='range3')s=s.replace('const shift=selected.gap===2&&lead&&same(lead,ahead)', 'const shift=selected.gap>=2&&lead&&same(lead,ahead)');
  if(redesignedDraft&&draftReward==='locked')s=s.replace('const shift=selected.gap===2&&lead&&same(lead,ahead)&&lead.facing===car.facing&&!lead.wrecked&&!car.wrecked&&!car.stalled;', 'const shift=selected.gap===2&&!car.wrecked&&!car.stalled;');
  if(downCooling!==1)s=s.replace('car.heat = Math.max(0, car.heat - 1);', `car.heat = Math.max(0, car.heat - ${downCooling});`);
  if(!cornerHeat)s=s.replace("if (!boostStep && car.gear >= 4 && before[i].facing !== car.facing) heat(next, car, 1);", '');
  if(cornerSlowdown!=='none'){
    const marker='      Object.assign(car, destinations[i]);';assert.ok(s.includes(marker));
    s=s.replace(marker,marker+`
      if(!boostStep&&!same(before[i],car)&&!severe.has(i)&&intent(before[i],next.tick,true).facing!==before[i].facing){
        car.roundTurns=(car.roundTurns||0)+1;
        if(car.roundTurns>1&&car.gear>1){car.gear--;next.audit.push({type:'cornerDownshift',round:next.round,step:next.tick+1,car:car.id,gear:car.gear});${gearOneReset?'if(car.gear===1)car.heat=0;':''}}
      }
`);
    s=s.replace('car.plan = []; car.action', 'car.roundTurns=0; car.plan = []; car.action');
    if(cornerSlowdown==='immediate')s=s.replace('tick < car.plan.length;', 'tick < Math.min(car.plan.length,car.gear);');
  }
  if(gearOneReset){
    s=s.replace('  car.heat += amount;', '  if(car.gear===1){car.heat=0;return;}\n  car.heat += amount;');
    s=s.replace('    car.stalled = false; car.wrecked = false;', '    if(car.gear===1)car.heat=0;\n    car.stalled = false; car.wrecked = false;');
    // Candidate inserts severeCrash before this line, preserving the replacement.
    s=s.replace('car.severeCrash = false; car.stalled = false;', 'if(car.gear===1)car.heat=0; car.severeCrash = false; car.stalled = false;');
  }
  if(rollingWindows){
    s=s.replace('export function resolveTick(race) {', 'export function resolveTick(race,{movementOnly=false,actionsOnly=false}={}) {');
    s=s.replace("race.phase !== 'actions' || !hasMoves(race)", "race.phase !== 'actions' || (!actionsOnly&&!hasMoves(race))");
    s=s.replace('  next.crossings = [];\n  const boosts', '  next.crossings = []; next.actionWindowOnly=actionsOnly;\n  const boosts');
    s=s.replace('    if (!actionAllowed(car, next.tick, car.action)', "    if(movementOnly)car.action='pass';\n    if (!actionAllowed(car, next.tick, car.action)");
    s=s.replace('    heat(next, car, RULES.costs[action]);', `    heat(next, car, RULES.costs[action]);
    if(actionsOnly&&!car.wrecked){if(action==='left'||action==='right')car.facing=wrap(car.facing+(action==='left'?-1:1));if(action==='brake')car.brakeNext=true;}
`);
    s=s.replace('  moveSubstep(false);', '  if(!actionsOnly)moveSubstep(false);');
    s=s.replace("const base=intent(car,race.tick),t=destination(base,side);", "const base=race.actionWindowOnly?car:intent(car,race.tick),t=destination(base,side);");
    s=s.replace('let c={...car,...intent(car,race.tick)};', 'let c=race.actionWindowOnly?{...car}:{...car,...intent(car,race.tick)};');
    // Telemetry does not alter heat or damage resolution.
    s=s.replace('    car.heat = RULES.heatCap;', "    race.audit?.push({type:'overheat',round:race.round,car:car.id});\n    car.heat = RULES.heatCap;");
  }
  if(maxStraight){
    s=s.replace("if (action === 'pass') return true;", "if (action === 'pass') return true;\n  if(car.gear===RULES.maxGear&&['left','right','straight'].includes(action))return false;");
    s=s.replace("if(gap===1){const base=", "if(gap===1&&car.gear===RULES.maxGear)return null;\n      if(gap===1){const base=");
  }
  if(doubleDownshift){
    s=s.replace('    if (car.wrecked) {\n      car.hull', "    if(!car.wrecked&&!car.forcedDownshift&&Number(shifts[car.id])===-2&&car.gear>=3)heat(next,car,2);\n    if (car.wrecked) {\n      car.hull");
    s=s.replace('![-1, 0, 1].includes(shift)', '![-2, -1, 0, 1].includes(shift)');
    s=s.replace('if (shift === -1 && car.gear > 1) { car.gear -= 1;', 'if ((shift === -1 || shift === -2) && car.gear > 1) { car.gear = Math.max(1,car.gear+(shift===-2?-2:-1));');
    s=s.replace('    if(!car.wrecked&&!car.forcedDownshift&&Number(shifts[car.id])===-2&&car.gear>=3)', "    if(!car.wrecked&&!car.forcedDownshift&&Number(shifts[car.id])===-2&&car.gear<3)throw new Error('Double downshift requires gear 3 or higher.');\n    if(!car.wrecked&&!car.forcedDownshift&&Number(shifts[car.id])===-2&&car.gear>=3)");
  }
  if(fullRace){const a=s.indexOf('    const finishers = next.cars.filter'),b=s.indexOf('    frames.push(clone(next));',a);assert.ok(a>=0&&b>a);s=s.slice(0,a)+`    for(const car of next.cars.filter(c=>c.lap>=next.laps&&!c.finishStamp)){car.finishStamp={round:next.round,step:next.tick+1,extraIndex:boostStep?extraIndex:0,boostStep};car.stalled=true;car.q=100+car.id;car.r=0;}\n`.replace('boostStep?extraIndex:0',redesignedDraft?'boostStep?extraIndex:0':'boostStep?1:0')+s.slice(b);}
  if(transformSource)s=transformSource(s);
  return import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'));
}

export {build};
