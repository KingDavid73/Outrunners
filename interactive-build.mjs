import assert from 'node:assert/strict';
import {signatureEngine,cards as second} from './exception-engine.mjs';
import {cards as first} from './signature-engine.mjs';
import {drivers} from './dual-engine.mjs';
import {rigs} from './expansion-engine.mjs';
import {garage} from './stompy-engine.mjs';
import {combat,expansion,heavy,crosswindParts,crosswindRigs} from './printed-parts.mjs';
import {starterCopy} from './print-copy.mjs';
export function cardData(kit){
 const parts={},presets={},signatures={};
 const add=(id,name,points,text)=>parts[id]={name,points,text};
 const starter=structuredClone(kit.cards);starterCopy(starter);
 for(const c of starter)add(c.id,c.name,c.points,[c.text,c.note].join(' '));
 for(const [id,name,slot,text] of combat)add(id,name,slot==='Body'?1:2,text);
 for(const [id,name,,points,text,note] of expansion)add(id,name,points,text+' '+note);
 for(const [id,,points,name,text,note] of heavy)add(id,name,points,text+' '+note);
 add('F05','Mammoth',3,'6 hull · 6 heat · gears 1–5. On a Rub, keep your heading and remaining bonus movement.');
 for(const [name,[id,title,gain,low,high]] of Object.entries(drivers)){
  add(id,name+' · '+title,2,'+1 '+gain+' −1 '+low+' −2 '+high);
  parts[id].powers=[low,high];
 }
 for(const [n,set] of [first,second].entries())for(const [key,[name,text,note]] of Object.entries(set))
  signatures[name]={name,key,exception:!!n,text:text+' '+note};
 for(const [name,line] of Object.entries({...garage,...Object.fromEntries(Object.entries(rigs).filter(([k])=>!garage[k]))}))
  presets[name]={ids:line.split(' '),signature:first[name]?.[0]??''};
 for(const b of kit.builds)presets[b.vehicleName]={ids:b.ids,signature:''};
 for(const part of crosswindParts)add(...part);
 for(const [name,[line,signature]] of Object.entries(crosswindRigs))presets[name]={ids:line.split(' '),signature};
 return {parts,presets,signatures};
}
// Keep the simulation rules, substituting player choices for bot decisions.
export async function interactiveSource(){
 let out;
 await signatureEngine(s=>{
  const rep=(a,b)=>{assert.ok(s.includes(a),String(a));s=s.replace(a,b)};
  rep('function resolveTick(race,{movementOnly=false,actionsOnly=false,reactive=false}={}) {',`function resolveTick(race,{movementOnly=false,actionsOnly=false,reactive=false,react=()=>''}={}) {`);
  rep(s.match(/const brace=[^;]+;/)[0], "const brace=c.reaction==='brace';");
  rep(s.match(/const cool=shooter[^;]+;/)[0], "const cool=shooter.heat>0&&shooter.reaction==='purge';");
  rep("shooter.policy!=='early'","shooter.reaction==='magazine'");
  rep("c.policy!=='early'&&c.hull<=c.maxHull-2","c.reaction==='patch'&&c.hull<c.maxHull");
  rep('c.focus=0;c.hull+=2;', 'c.focus=0;c.hull=Math.min(c.maxHull,c.hull+2);');
  rep('const frontal=new Set()', 'const asked=new Set(),frontal=new Set()');
  rep('if(!c.mods.unstoppable||c.focus<2||c.braced||c.wrecked||!(turn||amount>=2||c.hull<=2))return;',`
    if(c.braced||c.wrecked||asked.has(k)||amount<=0)return;
    asked.add(k);
    const options=[];
    if(c.mods.unstoppable&&c.focus>=2&&!c.guardReady&&!c.spentFocus)options.push('unstoppable');
    if(c.pilot==='D13'&&c.focus)options.push('brace');
    c.reaction=options.length?react(c,options,'Contact · '+amount+' damage'+(turn?' · heading change':'')):'';
    if(c.reaction!=='unstoppable')return;`);

  rep("const cool=shooter.heat",`const options=[];
    if(shooter.heat&&shooter.focus)options.push('purge');
    if(shooter.focus===2&&shooter.ammo<2)options.push('magazine');
    shooter.reaction=options.length?react(shooter,options,'After firing'):'';
    const cool=shooter.heat`);
  rep("c.reaction==='patch'&&c.hull<c.maxHull","c.hull<c.maxHull&&react(c,['patch'],'End of step')==='patch'");
  rep('car.spend=false;\n    car.evading=',"car.spentFocus=car.focus<selectionRace.cars.find(o=>o.id===car.id).focus;car.spend=false;\n    car.evading=");
  rep('if(car.jamming)next.audit','if(car.jamming&&car.action==="brake")next.audit');
  rep("if(car.pilot==='D11'&&car.focus&&car.spend)", "if(car.pilot==='D11'&&!car.prize&&car.focus&&car.spend)");
  rep('car.jamming=car.mods.decoy','car.jamming=car.jamming||car.mods.decoy');
  rep('const hunterHit=hits.some','if(amount>0)t.penetrated=true;const hunterHit=hits.some');
  rep('if(!target.wrecked||shooter.wrecked)continue;',`if(!target.penetrated||shooter.wrecked||shooter.rewarded)continue;
    shooter.rewarded=true;`);
  rep("car.evading=car.mods.evade&&['left','right'].includes(car.action)&&actionAllowed(car,next.tick,car.action);",
    "car.penetrated=false;car.evading=valid&&(car.mods.evade&&['left','right'].includes(car.action)||car.mods.jammer&&car.action==='brake');");
  rep('car.swerveUsed=false;', 'car.rewarded=false;car.jamming=false;car.swerveUsed=false;');
  rep('car.mods.ace&&car.focus>=2&&car.spend&&car.gear>1','car.mods.ace&&car.focus>=2&&car.spend');
  rep("record('rub');","record('rub');log(next,before[i].name+' and '+before[j].name+' rub.');");
  rep('function record(type){','function record(type){if(type==="headOn"||type==="pileup")log(next,type==="pileup"?"Pileup.":"Head-on collision.");');
  rep('const options = car.severeCrash ?', 'const options = car.severeCrash||!car.stalled ?');
  rep('car.mods?.chargedWeapon?2-', '(car.weapon||car.mods?.chargedWeapon)?2-');
  rep('if(car.mods?.chargedWeapon)car.ammo=2;', 'if(car.weapon||car.mods?.chargedWeapon)car.ammo=2;');
  // Damage prevention can stack. The excess can never become a repair.
  rep('car.hull -= amount; checkWreck', 'car.hull -= Math.max(0,amount); checkWreck');
  rep('t.shieldSpent=true;amount=Math.max(0,amount-2);','t.shieldSpent=true;amount=Math.max(0,amount-(t.mods.reactive?2:3));');
  // Read the whole landing before awarding gates. In particular, Juno cannot
  // use a new Focus from this hex to stop damage on the same landing.
  const landing=s.match(/    next\.cars\.forEach\(\(car, i\) => \{\s+Object\.assign\(car, destinations\[i\]\);[\s\S]+?\n    \}\);/)[0];
  rep(landing,'    next.cars.forEach((car,i)=>Object.assign(car,destinations[i]));');
  rep('    next.contacts = newContacts;',landing.replace(/\s+Object\.assign\(car, destinations\[i\]\);/,'').replace(/\{\s+const crossings=/,'{\n        const crossings=')+'\n    next.contacts = newContacts;');
  // Component values are computed when the rig is built. Use the same
  // checkpoint and shift effects on legacy circuits and zone-based tracks.
  for(let i=0;i<2;i++)rep('Math.min(car.balanced?2:1,car.heat)','Math.min(car.mods.checkpointCooling??2,car.heat)');
  rep('if(car.mods?.sol)car.heat=Math.max(0,car.heat-1);','if(car.mods?.sol)car.heat=Math.max(0,car.heat-(car.mods.draftCooling??1));');
  rep("car.ammo++;next.audit.push({type:'reload'", "car.ammo=Math.min(2,car.ammo+(car.mods.reloadAmount??1));next.audit.push({type:'reload'");
  rep('shooter.ammo<selectionRace.cars.find(o=>o.id===shooter.id).ammo',
    "pending.some(p=>p.shooter===shooter.id&&(p.kind==='fire'||p.kind==='pulse'))");
  // Cars in service occupy their hex, but are not running Draft leaders.
  rep('!c.wrecked&&!c.stalled);if(!lead)', '!c.wrecked&&!c.stalled&&!c.serviceThisCycle);if(!lead)');
  rep('!o.stalled&&!o.wrecked).map(o=>o.id)', '!o.stalled&&!o.wrecked&&!o.serviceThisCycle).map(o=>o.id)');
  // An unavailable shift becomes Hold, including a Double Down in second.
  rep('if(shifts[car.id]===-2&&car.heat+2>car.heatCap)shifts[car.id]=0;', 'if(Number(shifts[car.id])===-2&&(car.gear<3||car.heat+2>car.heatCap))shifts[car.id]=0;');
  rep("    if(!car.wrecked&&!car.forcedDownshift&&Number(shifts[car.id])===-2&&car.gear<3)throw new Error('Double downshift requires gear 3 or higher.');\n",'');
  out=s+'\nexport {arc};\n';return out;
 });
 return out;
}
