import {focusEngine,drivers,builds as focusBuilds,install,decide} from './focus-engine.mjs';
const engines=[await focusEngine(false),await focusEngine(true)];trial='boost';
const roster=Object.keys(drivers),garage=Object.keys(focusBuilds);
for(const name of roster)styles[name]=styles.Opportunist;
function rotate(a,n){return a.map((_,i)=>a[(i+n)%a.length]);}
for(const track of ['road','figure8']){
 for(let omit=0;omit<5;omit++)for(let seat=0;seat<4;seat++)for(let offset=0;offset<4;offset++){
  const lineup=rotate(roster.filter((_,i)=>i!==omit),seat);
  const rigs=rotate(garage,offset);
  for(const mode of [0,1,2]){
   E=engines[+(mode===2)];const on=mode>0;
   tally={windows:0,allPass:0,cleanAction:0,actions:0,changes:0,freeChanges:0,afterStack:0,maxShared:0};
   await run({kind:'mixed',name:'Focus',on,rigs,balanced:true,tuning:'burst',laps:1,lineup},track,4,951000+omit*16+seat*4+offset,seat);
   const r=results.at(-1),fsorted=r.finishes;
   assert.ok(fsorted.length>=3);
   const stamp=f=>[f.round,f.stage,f.step,f.extraIndex].join('/');
   const cars=r.stats.map(d=>{
    const f=fsorted.find(x=>x.id===d.id);
    const first=f?fsorted.findIndex(x=>stamp(x)===stamp(f)):3;
    const count=f?fsorted.filter(x=>stamp(x)===stamp(f)).length:1;
    const {focus=0,brace=0,guard=0,surge=0,pivot=0,tow=0,magazine=0}=d.effects??{};
    const paid=brace+guard+pivot+tow+2*(surge+magazine);
    assert.ok(focus>=paid&&focus-paid<=2&&(on||!focus));
    return {driver:d.profile,rig:rigs[d.id-1],place:first+1+(count-1)/2,win:first===0?1/count:0,wrecks:d.wrecks,focus,paid,brace,guard,surge,pivot,tow,magazine,shots:d.shots};
   });
   assert.ok(Math.abs(cars.reduce((n,d)=>n+d.win,0)-1)<1e-8);
   rows.push({track,seed:r.seed,mode,on,cycles:r.winnerCycles,gap:r.podiumGap,cars});
  }
 }
 console.log(track,rows.length);
}
assert.equal(invalid.length,0);
await fs.writeFile('focus-results.json',JSON.stringify(rows));

