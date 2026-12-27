import * as E from './prototype-engine.js';
import * as B from './bots.js';
import {library} from './prototype-data.js';
import {fields,inspectBuild} from './garage-stats.js';
import {faces} from './table-assets.js';
import {writeFileSync} from 'node:fs';
const rigs=fields.flat().map((name,i)=>{
 const b={name,...library.presets[name],tuning:'burst'};
 return {...b,...inspectBuild(b),pilot:library.parts[b.ids[0]].name,signatureId:Object.keys(faces).find(k=>faces[k][2]===b.signature)};
});
function snap(r){
 return r.cars.map(c=>{
 const {id,q,r:y,facing,heat,hull,gear,routeState,focus,ammo,boostUsed,draftUsed,swerveUsed,specialSpent,spentCard,activeRule,draftShift,forcedDownshift,stalled,wrecked,shieldSpent,wallSaved}=c;
 return {id,q,r:y,facing,heat,hull,gear,routeState,focus,ammo,boostUsed,draftUsed,swerveUsed,specialSpent,spentCard,activeRule,draftShift,forcedDownshift,stalled,wrecked,shieldSpent,wallSaved};
 });
}
let example;
{
 const seed=2;
 const profiles=['Opportunist','Reckless','Planner','Reckless'];
 let r=B.assignDrivers(E.createRace(4,1,'figure8','garage','burst',false,rigs),profiles,seed);

 while(r.phase!=='finished'&&r.round<22){
  r=E.submitPlans(r);
  while(r.phase==='actions'){
   for(const c of r.cars)if(E.canReorder(c,r))B.reorderBot(c,r);
   B.respondBots(r);
   const prev=r;
   r=E.resolveTick(prev,B.botReaction).race;
   if(prev.round!==3||prev.tick!==0)continue;
   const before=snap(prev),after=snap(r);
   const alternate=E.clone(prev);
   const target=alternate.cars[2];
   if(!E.responseAllowed(target,alternate,'brake'))throw Error('Expected a legal Brake');
   target.action='brake';
   const changed=E.resolveTick(alternate,B.botReaction).race;
   const brake=snap(changed);
   const plays=prev.cars.map(c=>({move:c.plan[prev.tick],left:c.plan.length-prev.tick-1,action:c.action,side:c.draftSide,target:c.pulseTarget}));
   const events=r.audit.slice(prev.audit.length);
   example={seed,cycle:prev.round,step:prev.tick+1,plays,before,after,brake,events,alternateEvents:changed.audit.slice(prev.audit.length)};
  }
  if(r.phase==='cleanup')r=B.shiftBots(r);
 }
 if(!example||example.plays[3].target!==3||example.after[2].hull!==4||example.brake[2].hull!==5||example.brake[3].hull!==4||!E.same(example.brake[2],example.brake[3])||r.phase!=='finished')throw Error('Review the recorded race before changing the example.');
 example.finish=r.finishedCars.map(c=>({id:c.id,finish:c.finishStamp}));
}
console.log(JSON.stringify(example));
writeFileSync('replay-data.js','export const replay='+JSON.stringify({rigs,example},null,1)+';\n');
