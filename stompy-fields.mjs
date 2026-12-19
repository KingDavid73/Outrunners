import {stompyEngine,garage,install,decide,length as stompyLength} from './stompy-engine.mjs';
E=await stompyEngine();trial='boost';
for(const name of Object.keys(garage))styles[name]=styles.Opportunist;
for(const track of ['road','figure8','ring']){
 for(const heavy of ['Express','Tank'])for(let order=0;order<3;order++)for(let seat=0;seat<4;seat++){
  const rivals=['Speed','Handling','Hunter'];
  const field=[heavy,...rivals.slice(order),...rivals.slice(0,order)];
  const lineup=field.map((_,i)=>field[(i+seat)%4]);
  for(const mode of (process.argv.includes('--extra')?['wait',heavy==='Express'?'normalFrame':'bank']:['race','seek','blank','early','late'])){
   tally={windows:0,allPass:0,cleanAction:0,actions:0,changes:0,freeChanges:0,afterStack:0,maxShared:0};
   await run({kind:'mixed',name:heavy,mode,balanced:true,tuning:'burst',laps:1,lineup},track,4,978000+order*4+seat,seat);
   const r=results.at(-1),fsorted=r.finishes;
   assert.ok(fsorted.length>=3);
   const stamp=f=>[f.round,f.stage,f.step,f.extraIndex].join('/');
   const cars=r.stats.map(d=>{
    const f=fsorted.find(x=>x.id===d.id);
    const first=f?fsorted.findIndex(x=>stamp(x)===stamp(f)):3;
    const count=f?fsorted.filter(x=>stamp(x)===stamp(f)).length:1;
    if(d.profile===heavy){assert.equal(d.shots,0);if(heavy==='Tank')assert.equal(d.gear5,0);if(mode==='wait')assert.notEqual(d.burst,1);if(mode==='late')assert.ok(!d.burst||d.burst>=5);}
    return {name:d.profile,place:first+1+(count-1)/2,win:first===0?1/count:0,wrecks:d.wrecks,burst:d.burst??null,shots:d.shots,...d.effects};
   });
   assert.ok(Math.abs(cars.reduce((n,d)=>n+d.win,0)-1)<1e-8);
   rows.push({track,seed:r.seed,heavy,mode,cycles:r.winnerCycles,gap:r.podiumGap,cars});
  }
 }
 console.log(track,rows.length);
}
assert.equal(invalid.length,0);
await fs.writeFile(process.argv.includes('--extra')?'stompy-extra.json':'stompy-results.json',JSON.stringify(rows));
