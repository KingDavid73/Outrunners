import {podiumRunner} from './tabletop-audit.mjs';
import assert from 'node:assert/strict';

// Preferences affect decisions only. None changes equipment or permissions.
export const styles={
 Reckless:{contact:.22,heat:.24,overflow:1.3,up:4,down:0,avoid:1,bias:{boost:.45,burst:.5,brake:-1.15,chargePulse:.45}},
 Conservative:{contact:1.7,heat:.9,overflow:8,up:1,down:3,avoid:7,bias:{brake:.14,vent:.3,boost:-.25}},
 Planner:{contact:1,heat:.6,up:2,down:2,avoid:4,reserve:.95,bias:{pass:.26,brake:-.25}},
 Opportunist:{contact:.74,heat:.55,up:3,down:2,avoid:3,bias:{draft:1.25,chargePulse:.95,brake:-.45,boost:-.18}}
};
export async function profileRunner(){
let s=await podiumRunner();
function change(a,b){assert.ok(s.includes(a),a);s=s.replace(a,b);}
change('const E=await reactiveEngine(),', "import {physicalEngine} from './physical-engine.mjs';const E=await physicalEngine('physical'),");
change('?4:0;const s=pace','?(styles[car.profile]?.avoid??4):0;const s=pace');
change('stats[i+1]={id:i+1',`
 const profile=cohort.lineup[i];race.cars[i].profile=profile;
 stats[i+1]={profile,brakes:0,swerves:0,after:0,drafts:0,boosts:0,shots:0,vents:0,gear:0,cards:0,overheats:0,id:i+1`);
change('s.samples++;','s.samples++;s.gear+=c.gear;');
change('chooseResponse(E,c,view,random)',"chooseResponse(E,c,view,random,{...styles[c.profile],stackSize:movementLength(c)})");
change('const o=choices[i];',`
    const o=choices[i],d=stats[c.id];
    d.cards+=Number(E.canMove(c,race.tick));
    if(o.action==='brake'){d.brakes++;if(c.swerveUsed)d.after++;}
    if(['left','right'].includes(o.action)){assert.ok(!c.swerveUsed);d.swerves++;}
    if(o.action==='draft')d.drafts++;
    if(['boost','burst'].includes(o.action))d.boosts++;
    if(o.action==='chargePulse')d.shots++;
    if(o.action==='vent')d.vents++;`);
change('let shift=sharing','const style=styles[c.profile];let shift=sharing');
change('c.heat>=c.heatCap-2&&c.gear>1?-1:c.heat<=2','c.heat>=c.heatCap-(style?.down??2)&&c.gear>1?-1:c.heat<=(style?.up??2)');
change('finishes.sort(', "for(const e of race.audit)if(e.type==='overheat')stats[e.car].overheats++;finishes.sort(");
return s+`
const styles=${JSON.stringify(styles)},names=Object.keys(styles),rows=[];
let tally;
for(const track of ['sprint','road','figure8','rally']){
 for(const kind of ['baseline','mixed']){
  for(let seed=0;seed<2;seed++){
   const order=seed?[2,0,3,1]:[0,1,2,3];
   for(let rotation=0;rotation<(kind==='mixed'?4:1);rotation++){
    // Each profile gets each seat on each build rotation. Controls replay the
    // same seed and build order once, without repeating identical controls.
    for(const offset of (process.argv.includes('--reckless')?[-2]:[-1,0,1,2,3])){
     const lineup=order.map((_,i)=>offset===-2?'Reckless':offset<0?'Control':names[order[(i+offset)%4]]);
     tally={windows:0,allPass:0,cleanAction:0,actions:0,changes:0,freeChanges:0,afterStack:0,maxShared:0};
     await run({kind,name:kind==='mixed'?'reactive-mixed-1lap':'reactive-baseline-1lap',balanced:true,tuning:'burst',laps:1,lineup},track,4,605000+seed,rotation);
     const r=results.at(-1);
     const stamp=f=>[f.round,f.step,f.extraIndex].join('/');
     if(r.finishes.length>=3)for(const d of r.stats){
      const f=r.finishes.find(x=>x.id===d.id);
      const first=f?r.finishes.findIndex(x=>stamp(x)===stamp(f)):3;
      const count=f?r.finishes.filter(x=>stamp(x)===stamp(f)).length:1;
      d.place=first+1+(count-1)/2;d.win=first===0?1/count:0;
     }
     rows.push({offset,...r});
    }
   }
  }
 }
 console.log(track,rows.length);
}
assert.equal(invalid.length,0);
const controls=JSON.parse(await fs.readFile('physical-results.json','utf8')).filter(r=>r.version==='physical');
for(const r of rows.filter(r=>r.offset===-1)){
 const ref=controls.find(x=>x.track===r.track&&x.seed===r.seed&&x.rotation===r.rotation&&r.cohort.includes(x.kind));
 assert.equal(r.microSteps,ref.windows);assert.equal(r.podiumGap,ref.gap);
}
await fs.writeFile(process.argv.includes('--reckless')?'reckless-results.json':'profile-results.json',JSON.stringify(rows,null,2));
`;
}
if(process.argv[1]?.endsWith('profile-suite.mjs')){
const s=await profileRunner();
await import('data:text/javascript;base64,'+Buffer.from(s.replaceAll(/from '(\.\/[^']+)'/g,(_,p)=>"from '"+new URL(p,import.meta.url).href+"'")).toString('base64'));
}
