import assert from 'node:assert/strict';
import {profileRunner} from './profile-suite.mjs';
export async function handlingRunner(){
let s=await profileRunner();
const stress=process.argv.includes('--stress');
const validation=process.argv.includes('--validate');
assert.ok(!(stress&&validation));
function edit(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
edit("const E=await physicalEngine('physical'),","let E,trial;const ");
edit('function path(car,race,budget,random){',`
const cache=new Map();
// Best reachable endpoint for the following stack, assuming open road.
// Memoize only public geometry, progress, remaining moves and turn allowance.
function future(c,n,k){
 if(c.lap>=1)return 1000+n;
 if(!n)return pace(c,c.course);
 const key=[c.course,c.q,c.r,c.facing,c.checkpoint,c.routeState,c.started,n,k].join('/');
 if(cache.has(key))return cache.get(key);
 let best=pace(c,c.course)-5;
 for(const cmd of k?E.COMMANDS:['F']){
   const p=E.destination(c,cmd);
   if(!E.road(p.q,p.r,c.course))continue;
   best=Math.max(best,future(advance(c,p),n-1,k-(cmd!=='F')));
 }
 cache.set(key,best);
 return best;
}
function nextChoice(c){
 let best=-Infinity,shift=0;
 for(const delta of [0,1,-1,-2]){
  const gear=c.gear+delta;
  if(gear<1||gear>5||delta===-2&&c.heat+2>c.heatCap)continue;
  const heat=gear===1?0:delta===1?c.heat+(!c.mods.efficient&&!c.draftShift):delta===-1?Math.max(0,c.heat-2):c.heat;
  if(heat>c.heatCap)continue;
  const car={...c,gear},n=movementLength(car);
  const end=future(car,n,turnCap(car));
  const score=(end>=1000?400-(n-(end-1000)):end)-.24*heat;
  if(score>best){best=score;shift=delta;}
 }
 return {best,shift};
}
function path(car,race,budget,random){`);
edit('const s=pace(c,race.circuit)-30*walls',`const planning=(trial==='planner'?car.profile==='Planner':trial!=='original');
 const now=pace(c,race.circuit);
 const score=!planning?now:c.lap>=race.laps?600:walls?now-1000:.4*now+.6*nextChoice(c).best;
 const s=score-30*walls`);
edit('shifts[c.id]=shift;',`if((trial==='planner'?c.profile==='Planner':trial!=='original')&&!c.wrecked&&!c.forcedDownshift&&!sharing)shift=nextChoice(c).shift;
 shifts[c.id]=shift;`);
edit("for(const track of ['sprint','road','figure8','rally']){",`
const saved=JSON.parse(await fs.readFile('profile-results.json','utf8'));
for(trial of ['original','planner','base','boost','brake','repair']){
 E=await physicalEngine('physical',trial);
 for(const track of ['road','figure8']){`);
edit("for(const kind of ['baseline','mixed'])","for(const kind of ['mixed'])");
edit('seed<2','seed<1');
edit("for(const offset of (process.argv.includes('--reckless')?[-2]:[-1,0,1,2,3]))", "for(const offset of [0,1,2,3])");
edit('rows.push({offset,...r});',`
 if(trial==='original'){
   const ref=saved.find(x=>x.cohort===r.cohort&&x.track===track&&x.rotation===rotation&&x.offset===offset&&x.seed===r.seed);
   assert.deepEqual(r.finishes,ref.finishes);assert.equal(r.microSteps,ref.microSteps);
 }
 rows.push({trial,offset,...r});`);
if(validation){
 edit("['original','planner','base','boost','brake','repair']","['base','boost']");
 edit("['road','figure8']","['road','figure8','rally','ring']");
 edit('seed<1','seed<2');
 edit('605000+seed','905000+seed');
 edit('const order=seed?[2,0,3,1]:[0,1,2,3]', 'const order=seed?[3,1,0,2]:[0,2,1,3]');
 // Freeze prior wrecks before the winning window. Later wrecks cannot explain a win.
 edit('resolve({reactive:true});',`
   if(!finishes.length)tally.prior=Object.values(stats).filter(d=>d.wrecks).map(d=>d.profile);
   resolve({reactive:true});`);
 edit('rows.push({trial,offset,...r});',`
   if(r.finishes.length>=3)assert.ok(Math.abs(r.stats.reduce((n,d)=>n+d.win,0)-1)<1e-8);
   rows.push({trial,offset,prior:tally.prior,...r});`);
}
if(stress){
 edit("['original','planner','base','boost','brake','repair']","['base','repair']");
 edit('for(const offset of [0,1,2,3])','for(const offset of [-2])');
 edit('seed<1','seed<3');
}
s=s.slice(0,s.indexOf('const controls='))+`
}
await fs.writeFile(process.argv.includes('--validate')?'boost-validation.json':process.argv.includes('--stress')?'repair-stress.json':'handling-results.json',JSON.stringify(rows,null,2));
`;
return s;
}
if(process.argv[1]?.endsWith('handling-suite.mjs')){
const s=await handlingRunner();
await import('data:text/javascript;base64,'+Buffer.from(s.replaceAll(/from '(\.\/[^']+)'/g,(_,p)=>"from '"+new URL(p,import.meta.url).href+"'")).toString('base64'));
}



