import assert from 'node:assert/strict';
import {roadEngine} from './road-engine.mjs';
import {catalog,routeAdvance,zone} from './track-catalog.mjs';
export async function trackEngine({transformSource}={}){return roadEngine({transformSource:s=>{
 const rep=(a,b)=>{assert.ok(s.includes(a),'Track hook missing '+a);s=s.replace(a,b);};
 s+='\nconst COURSE_DEFS='+JSON.stringify(Object.fromEntries(Object.entries(catalog).filter(([,c])=>!c.legacy)))+';\nconst zone='+zone.toString()+';\nconst routeAdvance='+routeAdvance.toString()+';\n';
 const courses=Object.entries(catalog).filter(([,c])=>!c.legacy).map(([id,c])=>JSON.stringify(id)+':{name:'+JSON.stringify(c.name)+'},').join('');
 rep("export const CIRCUITS = { road:","export const CIRCUITS = { "+courses+"road:");
 rep("  if (!CIRCUITS[circuit]) throw new Error('Unknown circuit.');", "  if (!CIRCUITS[circuit]) throw new Error('Unknown circuit.');if(['city','rally'].includes(circuit)&&laps!==1)throw new Error('City and rally use a single route, not laps.');");
 rep("if(circuit==='road')return", "if(COURSE_DEFS[circuit])return COURSE_DEFS[circuit].road.some(c=>c.q===q&&c.r===r);if(circuit==='road')return");
 rep('function progress(race, car, from) {',`function progress(race,car,from){
 if(COURSE_DEFS[race.circuit]){
   const def=COURSE_DEFS[race.circuit],oldState=from.routeState??0,n=routeAdvance(from,car,def),newLap=n.lap>from.lap;
   Object.assign(car,{routeState:n.routeState,started:n.started,checkpoint:n.checkpoint,lap:n.lap});
   if(!newLap&&n.routeState!==oldState){const removed=car.mods?.checkpointCool?Math.min(car.balanced?2:1,car.heat):0;car.heat-=removed;
     race.crossings.push({carId:car.id,kind:'checkpoint',gate:n.routeState,round:race.round,step:race.tick+1});
     if(car.mods?.checkpointCool)race.audit.push({type:'checkpointCool',car:car.id,removed,round:race.round});
   }
   if(newLap){race.crossings.push({carId:car.id,kind:'lap',gate:0,round:race.round,step:race.tick+1});
     if(car.mods?.lapRefresh&&car.lap<race.laps&&def.format==='circuit'){if(car.specialSpent){car.specialSpent=false;race.audit.push({type:'lapRefresh',car:car.id,round:race.round});}if(car.balanced){const removed=Math.min(2,car.heat);car.heat-=removed;race.audit.push({type:'lapCool',car:car.id,removed,round:race.round});}}
   }return;
 }
`);
 rep('Math.min(1,car.heat);car.heat-=removed;', 'Math.min(car.balanced?2:1,car.heat);car.heat-=removed;');
 rep("if(gate===0&&car.started&&car.mods?.lapRefresh&&car.lap+1<race.laps){", "if(gate===0&&car.started&&car.mods?.lapRefresh&&car.lap+1<race.laps){if(car.balanced){const removed=Math.min(2,car.heat);car.heat-=removed;race.audit.push({type:'lapCool',car:car.id,removed,round:race.round});}");
 rep('Math.min(2,car.maxHull-car.hull)', 'Math.min(car.balanced?3:2,car.maxHull-car.hull)');
 for(const index of ['i','j'])rep(`if(before[${index}].mods?.dax)`,`if(before[${index}].mods?.dax&&(!before[${index}].balanced||before[${index}].gear<=3))`);
 // Enforce the stationary service cost in the engine, not only the bot planner.
 rep('const action = useAction && actionAllowed', "if(car.serviceThisCycle)return {q:car.q,r:car.r,facing:car.facing};const action = useAction && actionAllowed");
 rep("car.heavyShot=false;", "if(car.serviceThisCycle){car.plan=[];car.action='pass';}car.heavyShot=false;");
 s+='\nexport const testProgress=progress;\n';return transformSource?transformSource(s):s;
}});}
