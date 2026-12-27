import * as E from './prototype-engine.js';
import {tracks} from './prototype-data.js';
import {styles,advance,pace,distance,chooseResponse,decide,reorder,rng} from './browser-policy.js';

export const profiles=Object.keys(styles);
export const defaults=['', 'Reckless','Planner','Opportunist','Conservative','Planner','Reckless','Opportunist'];
export function assignDrivers(r,seats=defaults,seed=Math.floor(Math.random()*2**32)){
 r.seed=seed;
 for(const c of r.cars)c.profile=seats[c.id-1]||'';
 return planBots(r);
}

// Same two-stack search as handling-suite, with a per-round cache and the
// actual finish lap instead of treating the first lap as terminal.
function planner(r){
 const cache=new Map();
 const rampCourse=r.circuit==='aerie';
 const salt=r.circuit==='brine';
 const yard=r.circuit==='cinder'&&!r.cinderOff;
 const canopy=r.circuit==='bloom'&&!r.bloomOff;
 const mirror=r.circuit==='vesper';
 const toll=r.circuit==='wyrm'&&!r.wyrmOff;
 const nexus=r.circuit==='nexus';
 const coast=r.circuit==='riviera'&&!r.rivieraOff;
 const circus=r.circuit==='aurum'&&!r.aurumOff;
 const marrow=r.circuit==='marrow';
 const lagoon=r.circuit==='laguna';
 const vigil=r.circuit==='veil'&&!r.veilOff;
 const bayou=r.circuit==='mire'&&!r.mireOff;
 // Project salt heat while programming the stack. Overflow can charge once
 // per hex, so a safe first step need not imply a safe crossing.
 function segment(c,p,cmd){
  const end=advance(c,p);
  // Prefer a lane that leaves room to Boost if the gap is small.
  // Crossing Bog on an ordinary move costs no distance on its own.
  if(bayou&&!c.mods.paddle&&E.onBog(end))return {end,penalty:.13};
  if(vigil&&c.mods.lantern&&c.heat&&E.onMist(end)){
   end.heat--;
   return {end,penalty:-.45*styles[c.profile].heat};
  }
  // Surf is ordinary movement plus one extra hex. Stop at a finish
  // crossed on the first hex. Do not launch again on a second Wave.
  if(lagoon&&end.lap<r.laps&&E.canSurf({...c,plan:[cmd]},0)){
   const t=E.destination(end,'F');
   if(!E.road(t.q,t.r,r.circuit))return {end,penalty:0,surfWall:true};
   return {end:advance(end,t),penalty:0};
  }
  if(marrow){
   if(!r.marrowOff&&E.onMaw(end)){
    const style=styles[c.profile];
    const cost=c.hull<=1?14:c.hull<=3?2.15:1.1;
    const cooling=Math.min(1.6,c.heat*style.heat*.65);
    end.hull=Math.max(0,c.hull-1);
    end.heat=0;
    return {end,penalty:cost*(.7+.3*style.contact)-cooling};
   }
   if(end.routeState>c.routeState){
    if(c.mods.checkpointCool)end.heat=Math.max(0,c.heat-(c.mods.checkpointCooling??2));
    if(c.mods.regrow&&c.hull>0&&c.hull<=3)end.hull=Math.min(c.hull+1,c.maxHull);
   }
   return {end,penalty:0};
  }
  // A stack can be forced down once. Keep scoring the remaining moves
  // in the current gear, then lock the following stack to one gear lower.
  if(coast&&!c.forcedDownshift&&(c.gear===5||c.gear===4&&!c.mods.heelToe)&&E.onHairpin(end)){
   end.forcedDownshift=true;
   return {end,penalty:.7*styles[c.profile].heat};
  }
  // Only a true transit grants cooling, not a normal move onto OUT.
  if(nexus&&c.mods.sync&&c.heat&&E.hexDistance(c.q-p.q,c.r-p.r)>1){
   end.heat--;
   return {end,penalty:-.4*styles[c.profile].heat};
  }
  // In a field of otherwise equal routes, keep a way to regain a spent
  // Swerve or Boost. Never assume the driver already spent either one.
  if(toll&&E.onRune(end))return {end,penalty:c.mods.spellbound?-.18:-.07};
  // A planned card projects a single landing. The response policy
  // rechecks the actual destination if the driver adds bonus moves.
  if(canopy&&E.onFlower(end)){
   const cooled=Math.min(2,c.heat),repair=c.mods.graft&&c.hull<c.maxHull;
   end.heat-=cooled;
   if(repair)end.hull++;
   return {end,penalty:-cooled*styles[c.profile].heat*.65-(repair?(c.hull<=2?1.6:.85):0)};
  }
  if(yard){
   let penalty=!c.mods.plated&&E.onExposed(end) ? .12*styles[c.profile].contact : 0;
   if((c.weapon||c.mods.chargedWeapon)&&c.ammo<2&&E.onDepot(end)){
    penalty-=c.ammo===0?1.6:.9;
    end.ammo++;
   }
   return {end,penalty};
  }
  if(!salt)return {end,penalty:0};
  const cost=E.terrainCost(c,p),style=styles[c.profile];
  const hot=c.heat+cost>c.heatCap;
  end.heat=Math.min(c.heatCap,c.heat+cost);
  if(end.routeState!==c.routeState&&c.mods.checkpointCool)end.heat=Math.max(0,end.heat-(c.mods.checkpointCooling??2));
  return {end,penalty:cost*style.heat*.65+(hot?(style.overflow??5)*.8:0)};
 }
 const plot=(c,cmd)=>rampCourse&&E.rampExit(c,cmd)||(mirror||nexus)&&E.driveDestination(c,cmd)||E.destination(c,cmd);
 function future(c,n,k){
  if(c.lap>=r.laps)return 1000+n;
  if(marrow&&!c.hull)return pace(c);
  if(!n)return pace(c);
  const state=[c.q,c.r,c.facing,c.lap,c.checkpoint,c.routeState,c.started,c.pitGoal,n,k];
  if(salt)state.push(c.profile,c.gear,c.heat,c.heatCap,c.mods.grip,c.mods.checkpointCool,c.mods.checkpointCooling,c.roughOff);
  if(yard)state.push(c.profile,c.mods.plated,c.weapon,c.mods.chargedWeapon,c.ammo);
  if(canopy)state.push(c.profile,c.heat,c.mods.graft,c.hull,c.maxHull);
  if(mirror)state.push(c.mods.studs,c.iceOff);
  if(toll)state.push(c.mods.spellbound);
  if(nexus)state.push(c.portalsOff,c.mods.sync,c.heat,c.profile);
  if(coast)state.push(c.profile,c.gear,c.mods.heelToe,c.forcedDownshift);
  if(marrow)state.push(c.profile,c.hull,c.maxHull,c.heat,c.mods.regrow,c.mods.checkpointCool,c.mods.checkpointCooling);
  if(lagoon)state.push(c.mods.carve,c.wavesOff);
  if(vigil)state.push(c.mods.lantern,c.heat,c.profile);
  if(bayou)state.push(c.mods.paddle);
  const key=state.join('/');
  if(cache.has(key))return cache.get(key);
  let best=pace(c)-5;
  for(const cmd of k?E.COMMANDS:['F']){
   const p=plot(c,cmd);
   if(E.road(p.q,p.r,r.circuit)){
    const {end,penalty,surfWall}=segment(c,p,cmd);
    if(surfWall)continue;
    const score=future(end,n-1,k-(cmd!=='F'));
    best=Math.max(best,score-((coast||marrow)&&score>=1000?0:penalty));
   }
  }
  cache.set(key,best);
  return best;
 }
 function next(c,shared=false){
  if(coast&&c.forcedDownshift){
   const car={...c,gear:Math.max(1,c.gear-1),forcedDownshift:false},n=E.movementLength(car);
   const score=future(car,n,E.turnCap(car));
   return {best:(score>=1000?400-(n-(score-1000)):score)-.24*car.heat,shift:0};
  }
  let best=-Infinity,shift=0;
  // Project a deliberate Hold at the destination of this stack.
  // Holding is never a forced shift and cannot grant cooling on Up.
  const hold=c.heat&&(r.circuit==='axiom'||c.mods.regulator)?E.holdCooling(c,r):0;
  for(const delta of [0,1,-1,-2]){
   const gear=c.gear+delta;
   if(gear<1||gear>(c.mods.fort?4:5)||delta===1&&shared||delta===-2&&c.heat+2>c.heatCap)continue;
   let heat=gear===1?0:delta===1?c.heat+Number(!c.mods.efficient&&!c.draftShift):delta===-1?Math.max(0,c.heat-2):c.heat;
   if(salt&&gear>1){
    if(delta<0)heat=Math.max(0,c.heat+Number(delta===-2)*2-(c.mods.cooling?3:2));
    if(delta===1&&c.draftShift&&c.mods.sol)heat=Math.max(0,heat-(c.mods.draftCooling??1));
   }
   if(heat>c.heatCap)continue;
   if(!delta&&hold)heat=Math.max(0,heat-hold);
   const car={...c,gear,heat},n=E.movementLength(car);
   const end=future(car,n,E.turnCap(car));
   const score=(end>=1000?400-(n-(end-1000)):end)-.24*heat;
   if(score>best){best=score;shift=delta;}
  }
  return {best,shift};
 }
 function stack(car,random){
  const budget=E.stackLength(car),cap=E.turnCap(car);
  // On Aurum, prefer a laurel near traffic on otherwise equal lines.
  // Estimate neighboring cars from headings alone, never hidden stacks.
  const pack=circus?r.cars.filter(o=>o.id!==car.id&&!o.wrecked).map(o=>{
   const path=[];let p=o;
   for(let i=0;i<budget;i++){
    const t=E.destination(p,'F');
    if(!E.road(t.q,t.r,r.circuit))break;
    path.push(t);p=t;
   }
   return path;
  }):[];
  let best=-Infinity,chosen=[];
  function visit(c,line,turns,walls,avoid,banked=false){
   if(marrow&&!c.hull)walls++;
   if(line.length===budget){
    const now=pace(c);
    const score=(c.lap>=r.laps?600:walls?now-1000:.4*now+.6*next(c).best)-30*walls-.06*turns-avoid-.1*banked+random()*.3;
    if(score>best){best=score;chosen=line;}
    return;
   }
   for(const cmd of turns<cap?E.COMMANDS:['F']){
    const p=plot(c,cmd),ok=E.road(p.q,p.r,r.circuit);
    const headOn=!line.length&&r.cars.some(o=>o.id!==car.id&&E.same(o,p)&&E.wrap(p.facing-o.facing)===3);
    const {end,penalty,surfWall}=ok?segment(c,p,cmd):{end:c,penalty:0};
    const laurel=circus&&ok&&E.onCheers(end)&&pack.some(lineup=>{
     const other=lineup[line.length];
     return other&&E.hexDistance(end.q-other.q,end.r-other.r)===1;
    });
    const nextRisk=(headOn?styles[car.profile].avoid:avoid)+penalty-(laurel ? .2 : 0);
    visit(end,[...line,cmd],turns+(cmd!=='F'),walls+Number(!ok||!!surfWall),nextRisk,banked);
    // A Bank keeps the Forward in the programmed stack. Budget the one
    // Swerve, then decide whether to spend it against the actual reveal.
    if(rampCourse&&!banked&&c.mods.bank&&c.gear<5&&E.rampExit(c,cmd)){
     for(const a of ['left','right'])visit(advance(c,E.rampExit(c,cmd,a)),[...line,cmd],turns,walls,nextRisk,true);
    }
   }
  }
  if(budget)visit(car,[],0,0,0);
  return chosen;
 }
 return {stack,next};
}

export function planBots(r){
 const {stack}=planner(r);
 const random=rng(r.seed+r.round*100);
 for(const c of r.cars)if(c.profile){
  c.pitGoal=r.pitsEnabled&&!c.serviceThisCycle&&c.started&&c.checkpoint===0&&c.lap<r.laps-1&&(c.ammo===0||c.hull<=c.maxHull/2);
  c.plan=stack(c,random);
 }
 return r;
}
export function shiftBots(r,shifts={},facings={}){
 const {next}=planner(r);
 const gears={...shifts},headings={...facings};
 for(const c of r.cars)if(c.profile){
  if(c.stalled&&!c.severeCrash){
   headings[c.id]=E.legalFacings(c,r.circuit).sort((a,b)=>distance({...c,facing:a})-distance({...c,facing:b}))[0];
  }
  const shared=r.cars.some(o=>o.id!==c.id&&E.same(c,o));
  gears[c.id]=c.wrecked||c.forcedDownshift?0:next({...c,facing:headings[c.id]??c.facing},shared).shift;
 }
 return planBots(E.nextRound(r,gears,headings));
}
export function reorderBot(c,r){
 // Perfect Line must use the same jumps and slides as a Pass.
 const tools=r.circuit==='aerie'?{...E,destination:(p,cmd)=>E.rampExit(p,cmd)??E.destination(p,cmd)}:
  ['vesper','nexus'].includes(r.circuit)?{...E,destination:E.driveDestination}:E;
 const line=reorder(tools,c,r);
 if(line)E.changeLine(c,r,line);
}

// No live references, history, planned responses or future cards in this view.
export function publicView(r){
 const {round,tick,circuit,laps,pitsEnabled}=r;
 const cars=r.cars.map(c=>({...c,tuning:c.specialSpent?c.tuning:null,plan:c.plan.slice(0,tick+1),action:'pass',
  draftSide:null,pulseTarget:null,activate:false,guard:false,spend:0,reaction:null}));
 const control={};
 for(const key of ['cinderOff','bloomOff','wyrmOff','rivieraOff','aurumOff','marrowOff','veilOff','mireOff','axiomOff'])if(r[key])control[key]=true;
 return structuredClone({round,tick,circuit,laps,pitsEnabled,cars,...control});
}
export function respondBots(r){
 const view=publicView(r);
 const random=rng(r.seed+r.round*100+r.tick+1);
 for(const c of view.cars){
  if(!c.profile||c.stalled||c.wrecked||c.serviceThisCycle)continue;
  const live=r.cars.find(t=>t.id===c.id);
  const driver={...c,tuning:live.tuning,heavy:c.mods.train,timing:'read',policy:'read'};
  // Only the driver knows their remaining cards. Test whether the chosen
  // landing angle will carry the next movements into a wall.
  if(['aerie','vesper','wyrm','nexus','riviera','marrow','laguna','veil','mire','axiom'].includes(r.circuit))driver.plan=live.plan.slice();
  const pulse=E.targets(c,view,'chargePulse');
  // A wreck blocks movement but isn't a legal lock. A Pit card already on
  // the dashboard cannot be played again this cycle.
  if(!pulse.length)driver.mods={...c.mods,chargedWeapon:false};
  const board=c.pitIntent?{...view,pitsEnabled:false}:view;
  const style={...styles[c.profile],stackSize:E.stackLength(c)};
  let o=decide(E,driver,board,chooseResponse,style,random);
  if(o.action==='chargePulse')o.target=pulse[0].id;
  // Check the opportunity cost of a speculative shot. Take a clean extra
  // move instead of holding for a lock, unless the hit could wreck a rival.
  if(c.weapon&&(o.action==='fire'||o.action==='brake')){
   const target=view.cars.find(t=>t.id===o.target);
   const exposed=target&&r.circuit==='cinder'&&!r.cinderOff&&!target.mods.plated&&E.onExposed(target,E.intent(target,r.tick,false));
   const lethal=target&&target.hull<=(c.weapon==='U05'?3:o.activate&&c.card==='Heavy Round'?4:2)+Number(exposed);
   const drive=decide(E,{...driver,weapon:null},board,chooseResponse,style,()=>.5);
   if(['draft','boost','burst'].includes(drive.action)&&!lethal&&!exposed)o=drive;
  }
  // At the end of the pit lane a car can face a wall in all three
  // directions. Brake keeps that heading forever. Let the move hit the
  // wall and pay the usual cost so cleanup can turn the car back out.
  if(o.action==='brake'&&r.circuit==='road'&&E.canMove(c,r.tick)&&
   tracks.road.pit.some(p=>E.same(c,p))&&E.COMMANDS.every(cmd=>{
    const t=E.destination(c,cmd);
    return !E.road(t.q,t.r,r.circuit);
   }))o={action:'pass'};
  // Save the second Focus or Afterburner if the first bonus lands
  // in the mud. Kit can still use her ordinary one-Focus discount.
  if(r.circuit==='mire'&&!r.mireOff&&!c.mods.paddle&&o.action==='boost'){
   const landing=E.intent(c,r.tick,false);
   if(E.onBog(c,E.destination(landing,'F'))){
    if(c.pilot==='D11'&&o.spend===2)o.spend=1;
    if(c.card==='Afterburner')o.activate=false;
   }
  }
  live.action=o.action;
  live.draftSide=o.side??'L';
  live.pulseTarget=o.target;
  live.activate=!!o.activate&&E.canArm(live);
  live.guard=!!o.guard;
  live.spend=o.spend&&c.mods.ace?2:Number(o.spend||0);
  if(live.activate&&['Hairpin','Afterburner'].includes(c.card)||c.prize&&o.action==='boost')live.spend=0;
  if(!E.responseAllowed(live,r,o.action))throw Error('Illegal AI response '+o.action);
 }
}
export function botReaction(c,options,why){
 const damage=Number(why.match(/(\d+) damage/)?.[1]);
 if(options.includes('unstoppable')&&(damage>=2||why.includes('heading')||c.hull<=2))return 'unstoppable';
 if(options.includes('brace')&&(c.hull<=damage+1||damage===1&&c.hull>=c.maxHull-1))return 'brace';
 if(options.includes('purge')&&c.heat>=3&&c.ammo>0)return 'purge';
 if(options.includes('magazine'))return 'magazine';
 if(options.includes('patch')&&c.hull<=c.maxHull-2)return 'patch';
 return '';
}
