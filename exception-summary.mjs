import fs from 'node:fs';
import assert from 'node:assert/strict';
const rows=JSON.parse(fs.readFileSync('exception-results.json'));
const prior=JSON.parse(fs.readFileSync('signature-results.json'));
const effects=['redSaved','extraBoost','extraDraft','saved','rerouted','stopIgnored','bonusKept'];
for(const name of ['Speed','Handling','Hunter','Express','Tank','all']){
 const data=rows.filter(r=>r.test===name||name==='all');
 const get=mode=>data.filter(r=>r.mode===mode).map(r=>{
  const c=r.cars.find(c=>c.name===r.test);
  if(['off','read'].includes(mode)){
   const prev=prior.find(p=>p.track===r.track&&p.seed===r.seed&&p.mode===mode&&p.test===r.test);
   assert.deepEqual(r.cars,prev.cars);
  }
  return c;
 });
 const base=get('off');
 console.log(name,'wins meanPlace used better same worse wrecks active',...effects);
 for(const mode of ['off','read','new','delay',...(name==='Tank'?['cross']:[])]){
  const a=get(mode);
  const sum=k=>a.reduce((n,c)=>n+(c[k]??0),0);
  console.log(mode,sum('win'),(sum('place')/a.length).toFixed(3),a.filter(c=>c.used).length,...[-1,0,1].map(n=>a.filter((c,i)=>Math.sign(c.place-base[i].place)===n).length),sum('wrecks'),a.filter(c=>effects.some(k=>c[k])).length,...effects.map(sum));
 }
 console.log('delay changed',get('new').filter((c,i)=>c.place!==get('delay')[i].place).length);
}
