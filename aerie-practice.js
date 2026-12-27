import {createRace,submitPlans} from './prototype-engine.js';
import {tracks,library} from './prototype-data.js';

// Both the playable exercise and the printed guide example begin here.
export function thirdRamp(){
 const build={name:'Kestrel',...library.presets.Kestrel,tuning:'burst'};
 const r=createRace(1,1,'aerie','garage','burst',false,[build]);
 Object.assign(r.cars[0],tracks.aerie.ramps[2],{routeState:3,checkpoint:4,plan:['F','F','F']});
 return submitPlans(r);
}
