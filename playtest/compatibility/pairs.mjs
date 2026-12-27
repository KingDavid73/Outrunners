// Every two cards that can occupy different slots, with a low-cost legal
// fill in the other four slots. Compare the equipped stats to printed copy.
import assert from 'node:assert/strict';
import {library,tracks} from '../../prototype-data.js';
import {inspectBuild} from '../../garage-stats.js';
import * as E from '../../prototype-engine.js';
import {writeFileSync,readFileSync} from 'node:fs';

const parts=library.parts, keys=Object.keys(parts).sort(),boards=Object.keys(tracks).sort();
const slots='DFETAU', all=Array.from(slots,k=>keys.filter(x=>x[0]===k));
const fill=all.map(xs=>xs.reduce((a,b)=>parts[a].points<=parts[b].points?a:b));
let n=0;
const records={},tally={};
const check=ids=>{
 const b={ids,name:'Mixed',signature:'',tuning:n%2?'burst':'coolant'};
 const s=inspectBuild(b);
 const race=E.createRace(1,1,boards[n%boards.length],'garage',b.tuning,false,[b]);
 const c=race.cars[0],txt=ids.map(k=>parts[k].text);
 const sum=re=>txt.reduce((a,t)=>a+Number(t.match(re)?.[1]??0),0);
 const hull=Math.min(10,sum(/(\d+) hull ·/)+sum(/Add (\d+) to maximum hull/));
 const heat=Math.min(7,sum(/hull · (\d+) heat/)+sum(/Raise heat capacity by (\d+)/)-sum(/Reduce heat capacity by (\d+)/));
 const boost=Math.max(0,3-sum(/Boost and Burst cost (\d+) less/));
 const swerve=Math.max(0,2-sum(/Swerve costs (\d+) less/));
 const key=ids.join(' ');
 assert.deepEqual([s.hull,c.hull,c.maxHull,s.heat,c.heatCap,s.boost,s.swerve],[hull,hull,hull,heat,heat,boost,swerve],key);
 assert.ok(s.points<=10&&s.points>=0&&c.buildIds.join(' ')===key,key);
 assert.equal(c.ammo??0,['U03','U04','U05'].includes(ids[5])?2:0,key);
 assert.equal(s.up,txt.some(t=>/Up costs 0 heat/.test(t))?0:1,key);
 const chars=txt.join(' ');
 const flags={regulator:/\bRegulator\./,paddle:/\bPaddle\./,lantern:/\bLantern\./,carve:/\bCarve\./,fanFavorite:/\bFan Favorite\./,regrow:/\bRegrow\./,grip:/\bGrip\./,bank:/\bBank\./,plated:/\bPlated\./,graft:/\bGraft\./,studs:/\bStuds\./,spellbound:/\bSpellbound\./,sync:/\bSync\./,heelToe:/\bHeel-toe\./};
 for(const [flag,re] of Object.entries(flags))assert.equal(!!c.mods[flag],re.test(chars),key+' '+flag);
 for(let i=0;i<s.moves.length;i++){
  const g=i+1;
  c.gear=g;
  const plus=(g===4&&ids.includes('E03'))||(g===5&&/fifth gear add one Forward|gear 5, add one Forward/i.test(chars));
  assert.equal(E.stackLength(c),g+2+Number(plus),key+' gear '+g);
  assert.ok(s.turns[i]>=0&&s.turns[i]<=3);
  assert.equal(s.turns[i],E.turnCap(c));
  assert.ok(8>=s.moves[i]&&s.moves[i]>=s.turns[i]);
  c.plan=Array(s.turns[i]).fill('L').concat(Array(s.moves[i]-s.turns[i]).fill('F'));
  assert.ok(E.planReady(race),key);
  c.plan[s.turns[i]]='R';
  assert.ok(!E.planReady(race),key);
 }
 for(const id of ids)tally[id]=(tally[id]??0)+1;
};
for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
 const name=slots[i]+' + '+slots[j];
 records[name]=0;
 for(const a of all[i])for(const b of all[j]){
  const ids=fill.slice();ids[i]=a;ids[j]=b;
  check(ids);
  n++;records[name]++;
 }
}
assert.equal(Object.keys(tally).length,keys.length);
const report={cards:keys.length,slotPairs:records,checkedPairs:n,lowCostFill:fill};
console.log(report);
const path=new URL('pairs.json',import.meta.url);
if(process.argv.includes('--save'))writeFileSync(path,JSON.stringify(report,null,2)+'\n');
else assert.deepEqual(JSON.parse(readFileSync(path,'utf8')),report);

