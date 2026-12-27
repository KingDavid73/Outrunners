// A Wave checks the revealed card and response at the start of the step.
// Reaching another Wave during movement never grants another bonus.
export function surfAt(car,command,action='pass',waves){
 if(car.wavesOff||car.stalled||car.wrecked||car.serviceThisCycle||action!=='pass')return false;
 if(command!=='F'&&!(car.mods?.carve&&(command==='L'||command==='R')))return false;
 return !!waves?.some(h=>h.q===car.q&&h.r===car.r);
}
