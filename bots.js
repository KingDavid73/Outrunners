import * as E from './prototype-engine.js';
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
 function future(c,n,k){
  if(c.lap>=r.laps)return 1000+n;
  if(!n)return pace(c);
  const key=[c.q,c.r,c.facing,c.lap,c.checkpoint,c.routeState,c.started,c.pitGoal,n,k].join('/');
  if(cache.has(key))return cache.get(key);
  let best=pace(c)-5;
  for(const cmd of k?E.COMMANDS:['F']){
   const p=E.destination(c,cmd);
   if(E.road(p.q,p.r,r.circuit))best=Math.max(best,future(advance(c,p),n-1,k-(cmd!=='F')));
  }
  cache.set(key,best);
  return best;
 }
 function next(c,shared=false){
  let best=-Infinity,shift=0;
  for(const delta of [0,1,-1,-2]){
   const gear=c.gear+delta;
   if(gear<1||gear>(c.mods.fort?4:5)||delta===1&&shared||delta===-2&&c.heat+2>c.heatCap)continue;
   const heat=gear===1?0:delta===1?c.heat+Number(!c.mods.efficient&&!c.draftShift):delta===-1?Math.max(0,c.heat-2):c.heat;
   if(heat>c.heatCap)continue;
   const car={...c,gear},n=E.movementLength(car);
   const end=future(car,n,E.turnCap(car));
   const score=(end>=1000?400-(n-(end-1000)):end)-.24*heat;
   if(score>best){best=score;shift=delta;}
  }
  return {best,shift};
 }
 function stack(car,random){
  const budget=E.stackLength(car),cap=E.turnCap(car);
  let best=-Infinity,chosen=[];
  function visit(c,line,turns,walls,avoid){
   if(line.length===budget){
    const now=pace(c);
    const score=(c.lap>=r.laps?600:walls?now-1000:.4*now+.6*next(c).best)-30*walls-.06*turns-avoid+random()*.3;
    if(score>best){best=score;chosen=line;}
    return;
   }
   for(const cmd of turns<cap?E.COMMANDS:['F']){
    const p=E.destination(c,cmd),ok=E.road(p.q,p.r,r.circuit);
    const headOn=!line.length&&r.cars.some(o=>o.id!==car.id&&E.same(o,p)&&E.wrap(p.facing-o.facing)===3);
    visit(ok?advance(c,p):c,[...line,cmd],turns+(cmd!=='F'),walls+!ok,headOn?styles[car.profile].avoid:avoid);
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
 const line=reorder(E,c,r);
 if(line)E.changeLine(c,r,line);
}

// No live references, history, planned responses or future cards in this view.
export function publicView(r){
 const {round,tick,circuit,laps,pitsEnabled}=r;
 const cars=r.cars.map(c=>({...c,tuning:c.specialSpent?c.tuning:null,plan:c.plan.slice(0,tick+1),action:'pass',
  draftSide:null,pulseTarget:null,activate:false,guard:false,spend:0,reaction:null}));
 return structuredClone({round,tick,circuit,laps,pitsEnabled,cars});
}
export function respondBots(r){
 const view=publicView(r);
 const random=rng(r.seed+r.round*100+r.tick+1);
 for(const c of view.cars){
  if(!c.profile||c.stalled||c.wrecked||c.serviceThisCycle)continue;
  const live=r.cars.find(t=>t.id===c.id);
  const driver={...c,tuning:live.tuning,heavy:c.mods.train,timing:'read',policy:'read'};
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
   const lethal=target&&target.hull<=(c.weapon==='U05'?3:o.activate&&c.card==='Heavy Round'?4:2);
   const drive=decide(E,{...driver,weapon:null},board,chooseResponse,style,()=>.5);
   if(['draft','boost','burst'].includes(drive.action)&&!lethal)o=drive;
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
