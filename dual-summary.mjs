import fs from 'node:fs';
const rows=JSON.parse(fs.readFileSync('dual-results.json'));
for(const variant of ['early','adaptive','save','control']){
 const races=rows.filter(r=>r.variant===variant),cars=races.flatMap(r=>r.cars);
 console.log(variant,races.filter(r=>r.gap<=2).length,races.reduce((n,r)=>n+r.cycles,0)/80);
 console.log('name N win wreck low high now waits converted rubs kept pushed');
 for(const name of ['all','Juno','Kit','Vera','Ash','Zed','Mammoth','Bulwark']){
 const a=cars.filter(c=>[c.rig,c.driver,'all'].includes(name));
 if(!a.length)continue;
 console.log(name,a.length,...'win wrecks low high now waits converted rubs kept pushed'.split(' ').map(k=>a.reduce((n,c)=>n+c[k],0)));
 }
}
