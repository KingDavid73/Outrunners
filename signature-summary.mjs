import fs from 'node:fs';
import assert from 'node:assert/strict';
const rows=JSON.parse(fs.readFileSync('signature-results.json')).concat(JSON.parse(fs.readFileSync('signature-runway.json')));
for(const name of ['Speed','Handling','Hunter','Express','Tank']){
 const data=rows.filter(r=>r.test===name);
 const get=mode=>data.filter(r=>r.mode===mode).map(r=>r.cars.find(c=>c.name===name));
 const base=get('off');
 console.log(name,'wins meanPlace used avgCycle better same worse wrecks hits');
 for(const mode of ['off','first','read','late',...(name==='Speed'?['runway']:[])]){
  const a=get(mode);assert.equal(a.length,24);
  const sum=k=>a.reduce((n,c)=>n+(c[k]??0),0);
  const use=a.filter(c=>c.used).length;
  console.log(mode,sum('win'),(sum('place')/24).toFixed(2),use,use?(sum('used')/use).toFixed(2):'-',...[-1,0,1].map(n=>a.filter((c,i)=>Math.sign(c.place-base[i].place)===n).length),sum('wrecks'),sum('heavyHit')+sum('smash'));
 }
}
