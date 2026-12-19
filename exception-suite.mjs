import {expansionRunner} from './expansion-suite.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
let s=await expansionRunner();
function rep(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
rep("const ids=rigs[cohort.lineup[i]].split(' ');","const ids=garage[cohort.lineup[i]].split(' ');");
rep('install(race.cars[i],ids);','install(race.cars[i],ids,cohort.lineup[i]===cohort.name?cohort.mode:"read");');
rep('gear>5||','gear>(c.mods.fort?4:5)||');
rep('const counts=stats[e.car].effects',"if(e.type==='specialBurst')stats[e.car].burst=e.round;const counts=stats[e.car].effects");
rep('c.guard=o.guard;', 'c.activate=o.activate;c.guard=o.guard;');
rep('const counts=stats[e.car].effects',"if(e.type==='signature')stats[e.car].used=e.round;const counts=stats[e.car].effects");
rep('const view=structuredClone(race);','prepare(E,race);const view=structuredClone(race);');
s=s.replaceAll('movementLength(','stompyLength(');
s+=await fs.readFile(new URL('./exception-fields.mjs',import.meta.url),'utf8');
await import('data:text/javascript;base64,'+Buffer.from(s.replaceAll(/from '(\.\/[^']+)'/g,(_,p)=>"from '"+new URL(p,import.meta.url).href+"'")).toString('base64'));

