import fs from 'node:fs';
const rows=JSON.parse(fs.readFileSync('stompy-results.json')).concat(JSON.parse(fs.readFileSync('stompy-extra.json')));
for(const heavy of ['Express','Tank']){
 console.log(heavy,'wins meanPlace wrecks rubs rubDamage rubKO freight plate wallSaved unstoppable kept burst1 burst5+ unused');
 for(const mode of ['race','seek','blank','early','wait','late',heavy==='Express'?'normalFrame':'bank']){
 const races=rows.filter(r=>r.heavy===heavy&&r.mode===mode);
 const a=races.map(r=>r.cars.find(c=>c.name===heavy));
 const sum=k=>a.reduce((n,c)=>n+(c[k]??0),0);
 console.log(mode,sum('win'),(sum('place')/a.length).toFixed(2),...'wrecks pair rubDamage rubKO freight plate wallSaved unstoppable kept'.split(' ').map(sum),a.filter(c=>c.burst===1).length,a.filter(c=>c.burst>=5).length,a.filter(c=>!c.burst).length);
 if(mode==='seek')for(const t of ['road','ring','figure8'])console.log(t,...[heavy,'Speed','Handling','Hunter'].map(n=>races.filter(r=>r.track===t).reduce((x,r)=>x+r.cars.find(c=>c.name===n).win,0)));
 }
}
