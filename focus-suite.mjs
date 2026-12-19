import {expansionRunner} from './expansion-suite.mjs';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
let s=await expansionRunner();
const old="const ids=rigs[cohort.lineup[i]].split(' ');";
assert.ok(s.includes(old));
s=s.replace(old,"const ids=[cohort.on?drivers[cohort.lineup[i]][0]:'off',...focusBuilds[cohort.rigs[i]].split(' ')];");
s+=await fs.readFile(new URL('./focus-fields.mjs',import.meta.url),'utf8');
await import('data:text/javascript;base64,'+Buffer.from(s.replaceAll(/from '(\.\/[^']+)'/g,(_,p)=>"from '"+new URL(p,import.meta.url).href+"'")).toString('base64'));

