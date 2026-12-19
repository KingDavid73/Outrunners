import {expansionRunner} from './expansion-suite.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
let s=await expansionRunner();
const old="const ids=rigs[cohort.lineup[i]].split(' ');";
assert.ok(s.includes(old));
s=s.replace(old,"const ids=[cohort.on?drivers[cohort.lineup[i]][0]:'off',...focusBuilds[cohort.rigs[i]].split(' ')];");
s=s.replace('install(race.cars[i],ids);','install(race.cars[i],ids,cohort.mode);')
 .replace('const counts=stats[e.car].effects', 'if(["focus","held","immediate","guard","surge","tow","launch","pivot","drift","brace","patch","purge","magazine"].includes(e.type))(stats[e.car].history??=[]).push(e.type);const counts=stats[e.car].effects');
s+=await fs.readFile(new URL('./dual-fields.mjs',import.meta.url),'utf8');
await import('data:text/javascript;base64,'+Buffer.from(s.replaceAll(/from '(\.\/[^']+)'/g,(_,p)=>"from '"+new URL(p,import.meta.url).href+"'")).toString('base64'));

