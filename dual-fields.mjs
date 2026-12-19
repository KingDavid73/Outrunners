import {dualEngine,drivers,builds as focusBuilds,install,decide} from './dual-engine.mjs';
E=await dualEngine();trial='boost';
const roster=Object.keys(drivers);
for(const name of roster)styles[name]=styles.Opportunist;
const big=['surge','launch','drift','patch','magazine'],small=['guard','tow','pivot','brace','purge'];
for(const track of ['road','figure8']){
 for(let omit=0;omit<5;omit++)for(let seat=0;seat<4;seat++)for(let offset=0;offset<2;offset++){
  const field=roster.filter((_,i)=>i!==omit);
  const lineup=field.map((_,i)=>field[(i+seat)%4]);
  const slots=['Speed','Handling','Hunter','Mammoth'];
  const rigs=slots.map((_,i)=>slots[(i+2*offset+omit+(track==='road'?0:1))%4]);
  for(const variant of ['early','adaptive','save','control']){
   const mode=variant==='control'?'adaptive':variant;
   const loadouts=rigs.map(k=>k==='Mammoth'&&variant==='control'?'Bulwark':k);
   tally={windows:0,allPass:0,cleanAction:0,actions:0,changes:0,freeChanges:0,afterStack:0,maxShared:0};
   await run({kind:'mixed',name:'Dual',on:true,mode,rigs:loadouts,balanced:true,tuning:'burst',laps:1,lineup},track,4,963000+omit*8+seat*2+offset,seat);
   const r=results.at(-1),fsorted=r.finishes;
   assert.ok(fsorted.length>=3);
   const stamp=f=>[f.round,f.stage,f.step,f.extraIndex].join('/');
   const cars=r.stats.map(d=>{
    const f=fsorted.find(x=>x.id===d.id);
    const first=f?fsorted.findIndex(x=>stamp(x)===stamp(f)):3;
    const count=f?fsorted.filter(x=>stamp(x)===stamp(f)).length:1;
    const history=d.history??[],effects=d.effects??{};
    const uses=list=>history.filter(x=>list.includes(x)).length;
    const low=uses(small),high=uses(big);
    let immediately=0,balance=0,held=false,waits=0,converted=0;
    for(const e of history){
      if(e==='focus')balance++;
      if(e==='immediate'&&!held)immediately++;
      if(e==='held'&&!held){held=true;waits++;}
      if(big.includes(e)){balance-=2;if(held)converted++;held=false;}
      if(small.includes(e)){balance--;held=false;}
      assert.ok(balance>=0&&balance<=2);
    }
    assert.ok(mode!=='early'||!high);assert.ok(mode!=='save'||!low);
    return {driver:d.profile,rig:loadouts[d.id-1],place:first+1+(count-1)/2,win:first===0?1/count:0,wrecks:d.wrecks,history,low,high,waits,converted,now:immediately,kept:effects.kept??0,rubs:effects.rubbed??0,pushed:effects.pushed??0};
   });
   assert.ok(Math.abs(cars.reduce((n,d)=>n+d.win,0)-1)<1e-8);
   rows.push({track,seed:r.seed,variant,cycles:r.winnerCycles,gap:r.podiumGap,cars});
  }
 }
 console.log(track,rows.length);
}
assert.equal(invalid.length,0);
await fs.writeFile('dual-results.json',JSON.stringify(rows));
