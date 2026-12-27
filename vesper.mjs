import {DIRECTIONS,wrap} from './engine.js';

// Shared by route search and live movement. Wall and edge collisions are
// resolved by the caller. Only the initial revealed move can slide.
export function iceExitAt(c,cmd,ice){
 if(c.iceOff||c.mods?.studs||(cmd!=='L'&&cmd!=='R'))return null;
 if(!ice?.some(h=>h.q===c.q&&h.r===c.r))return null;
 const [dq,dr]=DIRECTIONS[c.facing];
 return {q:c.q+dq,r:c.r+dr,facing:wrap(c.facing+(cmd==='L'?-1:1))};
}
