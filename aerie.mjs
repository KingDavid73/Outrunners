import {DIRECTIONS,wrap} from './engine.js';

// Shared geometry for route search and the live engine. The caller checks
// whether the response is available and whether the car can still move.
export function rampExitAt(c,ramps,command='F',action='pass'){
 if(c.rampsOff||command!=='F')return null;
 const turn=action==='left'?-1:action==='right'?1:0;
 if(action!=='pass'&&(!turn||!c.mods?.bank))return null;
 if(!ramps?.some(r=>r.q===c.q&&r.r===c.r&&r.facing===c.facing))return null;
 const [dq,dr]=DIRECTIONS[c.facing];
 return {q:c.q+3*dq,r:c.r+3*dr,facing:wrap(c.facing+turn)};
}
