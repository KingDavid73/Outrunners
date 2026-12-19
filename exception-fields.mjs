import {prepare,signatureEngine,garage,install,decide,length as stompyLength} from './exception-engine.mjs';
E=await signatureEngine();trial='boost';
for(const name of Object.keys(garage))styles[name]=styles.Opportunist;

const follow=process.argv.includes('--follow');
for(const test of follow?['Speed','Tank']:Object.keys(garage)){
 for(const track of ['road','figure8','ring'])for(let order=0;order<2;order++)for(let seat=0;seat<4;seat++){
  const heavy=['Tank','Express'].includes(test)?test:['Tank','Express'][order];
  const field=[heavy,...(order?['Hunter','Handling','Speed']:['Speed','Handling','Hunter'])];
  const lineup=field.map((_,i)=>field[(i+seat)%4]);
  for(const mode of follow?[test==='Speed'?'fragile':'bonus']:['off','read','new','delay',...(test==='Tank'?['cross']:[])]){
   tally={windows:0,allPass:0,cleanAction:0,actions:0,changes:0,freeChanges:0,afterStack:0,maxShared:0};
   await run({kind:'mixed',name:test,mode,balanced:true,tuning:'burst',laps:1,lineup},track,4,989000+order*4+seat,seat);
   const r=results.at(-1),fsorted=r.finishes;
   assert.ok(fsorted.length>=3);
   const stamp=f=>[f.round,f.stage,f.step,f.extraIndex].join('/');
   const cars=r.stats.map(d=>{
    const f=fsorted.find(x=>x.id===d.id);
    const first=f?fsorted.findIndex(x=>stamp(x)===stamp(f)):3;
    const count=f?fsorted.filter(x=>stamp(x)===stamp(f)).length:1;
    assert.ok((d.effects?.signature??0)<=1);
    if(d.profile===test&&mode==='off')assert.ok(!d.used);
    if(d.profile===test&&mode==='delay')assert.ok(!d.used||d.used>=5);
    return {name:d.profile,place:first+1+(count-1)/2,win:first===0?1/count:0,wrecks:d.wrecks,used:d.used??null,burst:d.burst??null,...d.effects};
   });
   assert.ok(Math.abs(cars.reduce((n,d)=>n+d.win,0)-1)<1e-8);
   rows.push({track,seed:r.seed,test,mode,cycles:r.winnerCycles,gap:r.podiumGap,cars});
  }
 }
 console.log(test,rows.length);
}
assert.equal(invalid.length,0);
await fs.writeFile(follow?'exception-follow.json':'exception-results.json',JSON.stringify(rows));
