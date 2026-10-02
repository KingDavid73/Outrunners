// Preserve old comparison timing unless the caller explicitly opens a reactive window.
import assert from 'node:assert/strict';
import {trackEngine} from './track-engine.mjs';
export async function reactiveEngine({onSource}={}){return trackEngine({transformSource:s=>{
 const rep=(a,b)=>{assert.ok(s.includes(a),'Reactive hook missing '+a);s=s.replace(a,b);};
 rep('export function resolveTick(race,{movementOnly=false,actionsOnly=false}={}) {','export function resolveTick(race,{movementOnly=false,actionsOnly=false,reactive=false}={}) {\n  const reactiveWindow=reactive;');
 rep("if(actionsOnly&&['vent','coolant','pulse','burst'].includes(car.action))", "if((actionsOnly||reactiveWindow)&&['vent','coolant','pulse','burst'].includes(car.action))");
 rep("if(actionsOnly&&car.action==='chargePulse')", "if((actionsOnly||reactiveWindow)&&car.action==='chargePulse')");
 rep("if(actionsOnly&&car.action==='pit')", "if((actionsOnly||reactiveWindow)&&car.action==='pit')");
 rep("else if(actionsOnly&&car.action==='pulse'&&car.mods?.chargedWeapon)", "else if((actionsOnly||reactiveWindow)&&car.action==='pulse'&&car.mods?.chargedWeapon)");
 // A reactive response modifies the current intent. The historical actionsOnly
 // branch remains isolated: no brakeNext flag or in-place rotation is used here.
 rep("    const action = car.action;", "    const action = car.action;\n    if(reactiveWindow&&action!=='pass')next.audit.push({type:'response',action,car:car.id,round:next.round,step:next.tick+1});");
 onSource?.(s);return s;
}});}
