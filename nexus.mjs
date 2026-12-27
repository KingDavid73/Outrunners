// One lookup per landing. The exit preserves the projected heading, even
// on a sideways Draft where the direction of travel differs from facing.
export function foldExitAt(c,t,portals){
 if(c.portalsOff||!portals||c.q===t.q&&c.r===t.r)return null;
 const portal=portals.find(p=>p.q===t.q&&p.r===t.r);
 return portal?{q:portal.exit.q,r:portal.exit.r,facing:t.facing??c.facing}:null;
}
