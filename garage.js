import {visitors} from './visitors.js';
import {profiles,defaults,botReaction} from './bots.js';
import {rig} from './tabletop.js';
import {inspectBuild,fields,aerieField,brineField,cinderField,bloomField,vesperField,wyrmField,nexusField,rivieraField,aurumField,marrowField,lagunaField,veilField,mireField,axiomField} from './garage-stats.js';
import {library} from './prototype-data.js';
import {canArm,targets} from './prototype-engine.js';
const {parts,signatures}=library;
const presets={...library.presets,...Object.fromEntries(visitors.map(b=>[b.name,b]))};
const $=id=>document.getElementById(id);
const option=(value,label,current)=>`<option value="${value}" ${value===current?'selected':''}>${label}</option>`;
const slots=['Driver','Frame','Engine','Tires','Body','Utility'];
const initial=['Speed','Handling','Hunter','Express','Tank','Ace','Sniper','Decoy'];
const points=b=>b.ids.reduce((n,id)=>n+parts[id].points,0);
function preset(name,tuning){return {...structuredClone(presets[name]),name,tuning};}
const artwork = {
 D01:'mara-voss',D02:'iri-vale',D03:'dax-rook',D04:'sol-renn',D05:'iri-vale',D06:'sol-renn',
 D08:'iri-vale',D10:'juno',D11:'kit',D12:'vera',D13:'ash',D14:'zed',
 F01:'afterburn',F02:'needle',F03:'shiftbreaker',F04:'longlight'
};
export function cardArt(ids){
 const illustrated=ids.slice(0,2).filter(id=>artwork[id]||/^(D[2-9]\d|F[1-9]\d)$/.test(id));
 if(!illustrated.length)return '';
 return '<div class="card-art">'+illustrated.map(id=>{
  const name=parts[id].name;
  if(!artwork[id])return `<button type="button" data-face="${id}" aria-label="Inspect ${name}" title="${name}"><img src="art/table/${id}.png" alt="${name}"></button>`;
  return `<button type="button" data-art="${id}" aria-label="View ${name} artwork" title="${name}"><img src="art/furnace-run/${artwork[id]}.png" alt="${name}"></button>`;
 }).join('')+'</div>';
}
const viewer=$('art-view');
document.addEventListener('click',e=>{
 const id=e.target.closest('button[data-art]')?.dataset.art;
 if(!id)return;
 const image=viewer.querySelector('img');
 viewer.querySelector('h2').textContent=image.alt=parts[id].name;
 image.src='art/furnace-run/'+artwork[id]+'.png';
 viewer.showModal();
});
document.addEventListener('error',e=>{
 if(e.target instanceof HTMLImageElement)e.target.closest('[data-art]')?.remove();
},true);
function info(b){
 return b.ids.map(id=>`<p><b>${parts[id].name}</b> · ${parts[id].text}</p>`).join('');
}
function panel(b){
 const s=inspectBuild(b);
 const active=$('circuit').value;
 const abilities=[
  ['aerie',s.bank,'Bank','Swerve on landing'],['aerie',s.freeLaunch,'Launch','no heat'],
  ['brine',s.grip,'Grip','Rough +1 heat in gears 3–5'],['cinder',s.plated,'Plated','Ignore Exposed'],
  ['bloom',s.graft,'Graft','Repair 1 with Nectar'],['vesper',s.studs,'Studs','Normal turns on ice'],
  ['wyrm',s.spellbound,'Spellbound','Runes also ready Boost'],['nexus',s.sync,'Sync','Cool 1 per transit'],
  ['riviera',s.heelToe,'Heel-toe','Ignore hairpins in gear 4'],['aurum',s.fanFavorite,'Fan Favorite','Roar cools 2'],
  ['laguna',s.carve,'Carve','Surf on Left or Right with Pass'],
  ['veil',s.lantern,'Lantern','Cool 1 each time you enter Mist and survive contact'],
  ['mire',s.paddle,'Paddle','Ignore Bog']
 ].filter(([,has])=>has);
 const asleep=abilities.filter(([id])=>id!==active).map(([id,,key])=>key+' ('+id[0].toUpperCase()+id.slice(1)+')');
 const terrain=(s.regulator?'<br><b>Regulator</b> · Hold cools 1, or 3 on a Pad.':'')+
  (s.regrow?'<br><b>Regrow</b> · At 1–3 hull, Repair 1 at a required checkpoint.':'')+
  abilities.filter(([id])=>id===active).map(([,,k,v])=>'<br><b>'+k+'</b> · '+v).join('')+
  (asleep.length?'<br><span class="micro">Inactive here · '+asleep.join(' · ')+'</span>':'');
 const warning=s.warnings.map(w=>'<div class="hurt">'+w+'</div>').join('');
 if(s.points>10)return warning;
 return '<div class="build-stats">'+s.hull+' hull · '+s.heat+' heat cap · '+(s.ammo?'2 shots':'No weapon')+
 '<br>Moves '+s.moves.join('/')+' · Turns '+s.turns.join('/')+
 '<br>Gear 2+ · Boost +'+s.boost+' · Swerve +'+s.swerve+' · Up +'+s.up+terrain+'</div>'+warning;
}
export function equipment(c){
 if(!c.buildIds.length)return '';
 const flags=[c.draftShift&&'Free Up',c.forcedDownshift&&'Forced Down',c.prize&&'Free Boost',c.mods.shield&&(c.shieldSpent?'Shield spent':'Shield ready'),c.jamming&&'Countermeasures',c.bumperUsed&&'Bumper spent',c.wallSaved&&'Wall guard spent',c.rewarded&&(c.mods.salvage||c.mods.predator)&&'Body spent'].filter(Boolean);
 return `<details class="equipment"><summary>${parts[c.pilot].name} · ${parts[c.buildIds[1]].name}</summary>${info({ids:c.buildIds})}</details>
 ${flags.length?'<div class="flags">'+flags.join(' · ')+'</div>':''}`;
}
const controllers=[...defaults];
export const seats=()=>controllers.slice();
function controller(i,value){
 return '<label>Car '+(i+1)+' control<select data-field="controller">'+option('','Human',value)+profiles.map(p=>option(p,'AI · '+p,value)).join('')+'</select></label>';
}
export function garage(start,grid=[],exchange=[]){
 // A shared four-car grid carries preset names only. Reject the whole grid on a stale name.
 let data=grid.length===4&&grid.every(n=>Object.hasOwn(library.presets,n))?grid.map(n=>preset(n,'burst')):exchange;
 let draft=[];
 const count=()=>Number($('player-count').value);
 function showSeats(values){
  $('seats').innerHTML=Array.from({length:count()},(_,i)=>controller(i,values[i]||'')).join('');
 }
 $('drivers').onclick=()=>{showSeats(controllers);$('drivers-modal').showModal();};
 $('manual').onclick=()=>showSeats([]);
 $('solo').onclick=()=>showSeats(defaults);
 $('cancel-drivers').onclick=()=>$('drivers-modal').close();
 $('start-drivers').onclick=()=>{
  $('seats').querySelectorAll('select').forEach((el,i)=>controllers[i]=el.value);
  $('drivers-modal').close();start();
 };
 function fill(){
  while(data.length<count())data.push(preset(initial[data.length],$('tuning').value));
  return data.slice(0,count());
 }
 function show(){
  $('loadouts').innerHTML=draft.map((b,i)=>`<section data-index="${i}">
   <div class="dialog-heading"><strong>Car ${i+1}</strong><span class="${points(b)>10?'hurt':''}">${points(b)} / 10 pt</span></div>
   ${rig({buildIds:b.ids,card:b.signature})}
   ${panel(b)}
   ${controller(i,b.controller)}
   <label>Preset<select data-field="name">${b.name==='Custom'?'<option>Custom</option>':''}${Object.keys(presets).map(n=>option(n,n,b.name)).join('')}</select></label>
   ${b.ids.map((id,j)=>`<label>${slots[j]}<select data-field="${j}">${Object.keys(parts).sort().filter(k=>k[0]===id[0]).map(k=>option(k,parts[k].name+' · '+parts[k].points,id)).join('')}</select></label>`).join('')}
   <label>Reserve<select data-field="tuning">${option('burst','Burst',b.tuning)+option('coolant','Coolant',b.tuning)}</select></label>
   <label>Signature<select data-field="signature">${option('','None',b.signature)+Object.keys(signatures).map(n=>option(n,n,b.signature)).join('')}</select></label>
   <p>${signatures[b.signature]?.text??'No Signature'}</p>
   <details><summary>Card text</summary>${info(b)}</details>
  </section>`).join('');
  const invalid=draft.some(b=>points(b)>10);
  $('warning').textContent=invalid?'Reduce each build to 10 points.':'';
  $('start-built').disabled=invalid;
 }
 $('garage').onclick=()=>{draft=structuredClone(fill()).map((b,i)=>({...b,controller:controllers[i]}));show();$('garage-modal').showModal();};
 $('visitors').onclick=()=>{
  draft=draft.map((b,i)=>({...structuredClone(visitors[i%4]),controller:b.controller}));
  show();
 };
 const lineups={axiom:[axiomField,mireField],mire:[mireField,veilField],veil:[veilField,lagunaField],laguna:[lagunaField,marrowField],marrow:[marrowField,aurumField],aurum:[aurumField,rivieraField],riviera:[rivieraField,nexusField],nexus:[nexusField,wyrmField],wyrm:[wyrmField,vesperField],vesper:[vesperField,bloomField],bloom:[bloomField,cinderField],cinder:[cinderField,brineField],overpass:fields,alternates:[fields[1],fields[0]],aerie:[aerieField,fields[1]],brine:[brineField,aerieField]};
 for(const [id,pair] of Object.entries(lineups))$(id).onclick=()=>{
  draft=draft.map((b,i)=>({...preset(pair[Math.floor(i/4)][i%4],b.tuning),controller:b.controller}));
  show();
 };
 $('loadouts').onchange=e=>{
  const i=+e.target.closest('section').dataset.index,k=e.target.dataset.field,b=draft[i],v=e.target.value;
  if(k==='name')draft[i]={...preset(v,b.tuning),controller:b.controller};
  else if(k==='controller')b.controller=v;
  else if(k==='signature'||k==='tuning')b[k]=v;
  else{b.ids[+k]=v;b.name='Custom';}
  show();
  $('loadouts').querySelector(`[data-index="${i}"] [data-field="${k}"]`).focus({preventScroll:true});
 };
 $('cancel-build').onclick=()=>$('garage-modal').close();
 $('start-built').onclick=()=>{data=draft;draft.forEach((b,i)=>controllers[i]=b.controller);$('build-mode').value='garage';$('garage-modal').close();start();};
 $('build-mode').onchange=()=>{if($('build-mode').value==='garage')$('garage').click();};
 return fill;
}
export function powerControls(c,r){
 const acting=r.phase==='actions'&&!c.stalled&&!c.wrecked&&!c.serviceThisCycle;
 let html='';
 if(c.action==='fire'||c.action==='chargePulse'){
  html+=`<label class="power">Target<select data-target>${targets(c,r,c.action).map(t=>option(t.id,t.name,c.pulseTarget)).join('')}</select></label>`;
 }
 const powers=parts[c.pilot]?.powers;
 if(acting&&powers&&['D10','D11','D12'].includes(c.pilot)){
  const eligible=c.pilot==='D12'?['left','right'].includes(c.action):c.action==='boost';
  const canPay=eligible&&!(c.activate&&['Hairpin','Afterburner'].includes(c.card))&&!(c.action==='boost'&&c.prize);
  if(c.focus&&((c.pilot==='D10')||canPay)){
   html+='<div class="power">'+powers.map((txt,i)=>{
    const guard=!i&&c.pilot==='D10';
    if((!guard&&!canPay)||c.focus<i+1)return '';
    const active=guard?c.guard:c.spend===i+1;
    return `<button data-cost="${i+1}" class="${active?'active':''}">−${i+1} · ${txt}</button>`;
   }).join('')+'</div>';
  }
 }
 if(c.card){
  const sig=signatures[c.card],active=c.activeRule&&r.phase!=='cleanup';
  html+=`<div class="power">${acting&&!c.spentCard&&c.card!=='Perfect Line'?`<button data-sig class="${c.activate?'active':''}" aria-pressed="${!!c.activate}" ${canArm(c)?'':'disabled'}>${c.activate?'✓ ':''}${c.card}</button>`:`<b>${c.card} · ${active?'active':c.spentCard?'spent':'ready'}</b>`}</div>${!c.spentCard||active?`<p class="micro">${sig.text} ${sig.note??''}</p>`:''}`;
 }
 return html;
}
const dialog=$('decision');
dialog.oncancel=e=>e.preventDefault();
function ask(title,detail,options){
 return new Promise(resolve=>{
  dialog.querySelector('h2').textContent=title;
  $('decision-body').innerHTML='<p>'+detail+'</p>';
  options.forEach(([key,text])=>{
   const btn=document.createElement('button');btn.textContent=text;btn.className='secondary';
   btn.onclick=()=>{dialog.close();resolve(key);};$('decision-body').append(btn);
  });
  dialog.showModal();
 });
}
const labels={brace:'−1 · Prevent 1',unstoppable:'−2 · Keep heading and prevent 2',patch:'−2 · Repair 2',magazine:'−2 · Reload 1',purge:'−1 · Cool 2'};
// Replay the deterministic step with each decision, without mutating the live board.
export async function reactions(r,resolve){
 const answers=[];
 for(;;){
  let i=0;
  try{return resolve(r,(c,options,why)=>{
   if(c.profile)return botReaction(c,options,why);
   if(i<answers.length)return answers[i++];
   throw {prompt:true,c,options,why};
  });}catch(e){
   if(!e.prompt)throw e;
   const {c,options,why}=e;
   answers.push(await ask(c.name,why+' · Hull '+c.hull+'/'+c.maxHull+' · Heat '+c.heat+'/'+c.heatCap+' · Focus '+c.focus+'/2'+(c.ammo!=null?' · Ammo '+c.ammo+'/2':'')+' · Heading '+['→','↘','↙','←','↖','↗'][c.facing]+' · '+(parts[c.pilot]?.text||'')+(options.includes('unstoppable')?' '+parts.U06.text:''), [...options.map(k=>[k,labels[k]]),['','Keep Focus']]));
  }
 }
}
export async function reorderPrompt(c,r){
 const original=c.plan.slice(r.tick),left=[...original],chosen=[];
 if(!await ask(c.name+' · Perfect Line','Remaining cards · '+left.map(m=>({F:'Forward',L:'Left',R:'Right'})[m]).join(' → '),[[false,'Keep stack'],[true,'Rearrange']]))return;
 while(left.length){
  const cmd=await ask('Perfect Line','New order · '+chosen.join('  '),[...new Set(left)].map(k=>[k,{F:'Forward',L:'Left',R:'Right'}[k]]).concat([['','Cancel']]));
  if(!cmd)return;
  chosen.push(...left.splice(left.indexOf(cmd),1));
 }
 if(chosen.join()!==original.join())return chosen;
}
