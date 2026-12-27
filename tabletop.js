import {boards,faces} from './table-assets.js';
import {tracks,actionCost} from './prototype-data.js';
import {stackLength,turnCap,canMove,draftSelection,effective,responseAllowed,same,nextRound,road,destination,hexDistance} from './prototype-engine.js';

const move={F:0,L:1,R:2};
const actions={pass:3,brake:4,left:5,right:6,boost:7,draft:8,vent:10,fire:10,chargePulse:10,pit:12,burst:13,coolant:14};
const name=k=>faces['hand'+k].at(-2);
const dirs=['→','↘','↙','←','↖','↗'];
const src=id=>'art/table/'+id+'.png';
const image=id=>`<img src="${src(id)}" alt="${faces[id].at(-1)=='OUTRUNNERS'?faces[id][2]:faces[id].at(-2)}">`;
const icon=i=>`<i class="badge" style="background-position:${i%5*25}% ${Math.floor(i/5)*25}%"></i>`;
const inspect=(id,content,cls='')=>`<button type="button" class="inspect ${cls}" data-face="${id}" aria-label="Inspect ${id.startsWith('hand')?faces[id].at(-2):faces[id][2]}">${content}</button>`;
export function boardGeometry(id){
 const [w,h,x,y]=boards[id],scale=880/w;
 return {height:h*scale,x:x*scale,y:y*scale,size:25*scale/Math.sqrt(3)};
}
export function boardMarkup(r){
 const {height}=boardGeometry(r.circuit);
 const cars=r.cars.map(c=>{
  const k=c.id>4?c.id-1:({'#54c7ff':0,'#ff8667':1,'#c4a0ff':2,'#f6d570':3})[c.color]??c.id-1;
  return `<g class="car" id="car-token-${c.id}" data-car="${c.id}" tabindex="0" role="button">
   <circle class="selection-ring" r="20" stroke="${c.color}"/>
   <g class="vehicle"><rect x="-16" y="-10" width="32" height="20" fill="#101518" stroke="${c.color}" stroke-width="1.5"/>
   <g transform="rotate(${k===0?90:-90})"><svg x="-9" y="-13" width="18" height="26" viewBox="${k%4*384} ${Math.floor(k/4)*512} 384 512" overflow="hidden"><image href="art/pieces/cars.png" width="1536" height="1024"/></svg></g>
   <path d="M10 -9L20 0L10 9Z" fill="${c.color}" stroke="#091721"/></g>
   <circle r="7" fill="${c.color}"/><text class="car-label" y=".5">${c.id}</text></g>`;
 }).join('');
 return `<image href="${src(r.circuit)}" width="880" height="${height}" preserveAspectRatio="none"/><g id="paths-layer"></g><g id="cars-layer">${cars}</g>`;
}
export function progress(c,r){
 const def=tracks[r.circuit],count=def.checkpoints?.length??3;
 if(r.circuit==='city')return [1,2,3].map(i=>c.routeState&(1<<(i-1))?'✓'+i:String(i)).join(' ') + (c.routeState===7?' → F':' · any order');
 const n=def.checkpoints?(c.routeState??0)+1:c.checkpoint;
 return !c.started?'Start':!n||n>count?'Finish':'Gate '+n;
}
function flagList(c){
 return [[10,c.draftShift,'Free Up'],[11,c.forcedDownshift,'Forced Down'],[17,c.stalled&&!c.wrecked,'Stopped'],[18,c.wrecked,'Wreck'],[15,c.serviceThisCycle||c.pitIntent||c.pitDue,c.serviceThisCycle?'Servicing':'Pit requested'],[12,c.prize,'Free Boost'],[21,c.mods.shield,c.shieldSpent?'Shield spent':'Shield ready'],[16,c.bumperUsed,'Bumper spent'],[13,c.wallSaved,'Tires spent'],[16,c.jamming,'Countermeasures'],[20,c.rewarded&&(c.mods.salvage||c.mods.predator),'Body spent']].filter(a=>a[1]).map(([i,,v])=>icon(i)+v).join(' ');
}
export function rig(c){
 const ids=[...c.buildIds];
 if(c.card)ids.push(Object.keys(faces).find(k=>k.startsWith('S')&&faces[k][2]===c.card));
 return ids.length?`<div class="rig-cards">${ids.map(id=>inspect(id,image(id))).join('')}</div>`:'';
}
export function dash(c,r){
 const nums=(n,v)=>Array.from({length:n+1},(_,i)=>`<b class="${i===v?'marked':''}">${i}</b>`).join('');
 const stats=[[0,'Gear',c.gear,c.mods.fort?4:5],[1,'Heat',c.heat,c.heatCap],[2,'Hull',c.hull,c.maxHull]];
 const line=stats.map(([ic,label,v,max])=>`<div class="meter">${icon(ic)}<span>${label} ${v}/${max}</span>${ic===0?nums(max,v).replace('<b class="">0</b>',''):nums(max,v)}</div>`).join('');
 const resources=[c.ammo!=null&&icon(6)+'Ammo '+c.ammo+'/2',/^D1/.test(c.pilot)&&icon(5)+'Focus '+c.focus+'/2',c.mods.engineSpecial&&icon(24)+(c.profile&&!c.specialSpent?'Reserve hidden':name(actions[c.tuning])+(c.specialSpent?' spent':c.tuning==='burst'&&c.boostUsed?' blocked':' ready')),c.card&&c.card+' '+(c.activeRule&&r.phase!=='cleanup'?'active':c.spentCard?'spent':'ready')].filter(Boolean);
 const groups=[['Boost',12,c.boostUsed],['Swerve',13,c.swerveUsed],['Draft',14,c.draftUsed]];
 return `<div class="instruments">${line}<div class="meter">${icon(3)}${progress(c,r)} <span class="lap">${icon(4)} Laps done ${c.lap}/${r.laps}</span></div></div>
 <div class="limited">${groups.map(([v,i,used])=>`<span class="${used?'spent':''}">${icon(i)}${v} ${used?'spent':'ready'}</span>`).join('')}</div>
 <div class="supply">${resources.join(' · ')}</div><div class="supply alert">${flagList(c)}</div>`;
}
function choice(k,attr,active,detail,blocked){
 const id='hand'+k;
 return `<div class="choice"><button class="play ${active?'active':''}" ${attr} aria-pressed="${active}" ${blocked?'disabled':''}>${image(id)}${k>=3?'<b>'+name(k)+'</b>':''}<span>${detail}</span></button>${inspect(id,'+','zoom')}</div>`;
}
export function moves(c,r){
 const left=turnCap(c)-c.plan.filter(k=>k!=='F').length,room=stackLength(c)-c.plan.length;
 if(c.serviceThisCycle)return '<p>Servicing this cycle. Skip planning and responses.</p>';
 const end=c.plan.reduce((p,m)=>destination(p,m),c);
 let at=c;
 const hit=c.plan.findIndex(m=>{at=destination(at,m);return !road(at.q,at.r,r.circuit)});
 return `<div class="hand">${['L','F','R'].map(m=>choice(move[m],`data-command="${m}" aria-label="${c.name} ${name(move[m])}"`,false,!room?'Full stack':m!=='F'&&!left?'Turn limit':!road(destination(end,m).q,destination(end,m).r,r.circuit)?'Wall ahead':name(move[m]),!room||m!=='F'&&!left)).join('')}</div>
 <p class="supply">${room} slots left · ${left} of ${turnCap(c)} turns left${hit>=0?' · Wall on card '+(hit+1):''}</p>
 <div class="plan-tools"><button data-edit="back" ${!c.plan.length?'disabled':''}>↶ Undo card</button><button data-edit="fill" ${!room?'disabled':''}>Fill with forward</button><button data-edit="clear" ${!c.plan.length?'disabled':''}>Clear</button></div>`;
}
export function cost(c,a){
 if(c.gear===1||a==='boost'&&c.prize||c.action===a&&c.spend||c.activate&&c.card==='Hairpin'&&['left','right'].includes(a))return 0;
 return a==='fire'?(c.weapon==='U04'?1:2):a==='chargePulse'?1:actionCost(c,a);
}
export function responses(c,r,list){
 if(c.wrecked||c.stalled||c.serviceThisCycle)return '<p>Out until cleanup.</p>';
 const entries=list.flatMap(([a,label])=>{
  const base=effective(c);
  if(a==='draft')return ['L','R'].map(side=>{
   const d=draftSelection({...base,draftSide:side},r);
   return choice(side==='L'?8:9,`data-action="draft" data-draft-side="${side}"`,c.action===a&&c.draftSide===side,d?'Car '+d.id+' · gap '+d.gap:base.draftUsed?'Spent':'No legal draft',!d);
  });
  const ok=responseAllowed(c,r,a),h=cost(c,a);
  let why='';
  if(!ok){
   if(a==='pit')why=c.pitIntent?'Requested':'Outside pits';
   else if(a==='vent')why='No heat';
   else if(['burst','coolant'].includes(a)&&c.specialSpent)why='Spent';
   else if(['fire','chargePulse'].includes(a))why=c.ammo?'No target':'Empty';
   else if(['boost','burst'].includes(a))why='Boost spent';
   else if(!canMove(c,r.tick))why='No move';
   else why=c.gear===5?'Top gear':c.swerveUsed?'Spent':'Same move';
  }
  const utility=actions[a]===10?label.replace('Capacitor Pulse','Pulse').replace('Breach Cannon','Cannon')+' · ':'';
  return [choice(actions[a],`data-action="${a}"`,c.action===a,why||utility+(h+c.heat>c.heatCap?'⚠ ':'')+'+'+h+' heat',!ok)];
 });
 const d=c.action==='draft'&&draftSelection(effective(c),r);
 const summary=actions[c.action]===10?faces[c.buildIds[5]][3]:d?['','One diagonal, keep facing.','One straight. Free Up if still directly behind and aligned.','Up to two straight.'][d.gap]:faces['hand'+actions[c.action]].at(-1);
 return `<div class="supply">${c.gear===1?'Gear 1 clears heat. ':''}Live costs below cards. + enlarges.</div><div class="hand response">${entries.join('')}</div>
 <div class="supply"><b>${responseName(c)}</b> · ${summary} ${c.heat+cost(c,c.action)>c.heatCap?'Overflow! Lose 1 hull and mark Forced Down.':''}</div>`;
}
export function responseName(c){
 const a=c.action;
 return (a==='draft'?'Draft '+c.draftSide:actions[a]===10?faces[c.buildIds[5]][2]:name(actions[a]))+(c.pulseTarget&&['chargePulse','fire'].includes(a)?' → #'+c.pulseTarget:'')+(c.activate?' + '+c.card:'')+(c.guard?' + Guard':c.spend?' · −'+c.spend+' Focus':'');
}
export function shiftInfo(c,r,shift=0){
 const n=nextRound(r,{[c.id]:shift}).cars.find(o=>o.id===c.id);
 const share=r.cars.some(o=>o.id!==c.id&&same(o,c));
 return `<div class="supply">Next · gear ${n.gear} · heat ${n.heat} · hull ${n.hull} · ${stackLength(n)} moves · ${n.serviceThisCycle?0:turnCap(n)} turn${!n.serviceThisCycle&&turnCap(n)===1?'':'s'}${share?' · Sharing blocks Up':''}${c.gear>=3&&c.heat+2>c.heatCap?' · No room for Double Down':''}</div>`;
}
export function stack(c,r){
 const active=r.phase==='actions'&&canMove(c,r.tick);
 return Array.from({length:stackLength(c)},(_,i)=>{
  const done=r.phase!=='planning'&&i<r.tick;
  const visible=c.plan[i]&&((r.phase==='planning'&&!c.profile)||active&&i===r.tick||done&&!c.profile);
  return visible?inspect('hand'+move[c.plan[i]],image('hand'+move[c.plan[i]]),done?'past':active?'shown':''):`<span class="slot">${c.plan[i]?'<img src="art/pieces/back.png" alt="Face down">':i+1}</span>`;
 }).join('');
}
export function field(r,selected){
 return r.cars.map(c=>{
  const moveShown=r.phase==='actions'&&canMove(c,r.tick);
  const message=c.wrecked?'Wreck':c.stalled?'Stopped':c.serviceThisCycle?'Service':moveShown?name(move[c.plan[r.tick]]):r.phase==='planning'?(c.profile?'Locked':c.plan.length+'/'+stackLength(c)+' set'):r.phase==='actions'?'Stack empty':'Shift';
  return `<button data-seat="${c.id}" style="--car:${c.color}" class="${c.id===selected?'watching':''}"><b>#${c.id} ${dirs[c.facing]} ${message}</b><span>G${c.gear} · Heat ${c.heat} · Hull ${c.hull}</span><span>${progress(c,r)} · ${c.lap}/${r.laps}</span></button>`;
 }).join('');
}
export function review(step,n){
 return `<b>Cycle ${step.round} · Step ${step.tick+1}</b>`+step.cars.map(c=>{
  const after=[...n.cars,...n.finishedCars].find(o=>o.id===c.id);
  const diff=['gear','heat','hull','ammo','focus','lap'].filter(k=>c[k]!==after[k]).map(k=>k+' '+c[k]+'→'+after[k]);
  if(progress(c,step)!==progress(after,n))diff.push(progress(after,n));
  if(after.finishStamp)diff.push('Finished');
  else if(!after.assignedLast)diff.push('('+after.q+', '+after.r+') '+dirs[after.facing]);
  for(const e of n.audit.slice(step.audit.length).filter(e=>e.car===c.id)){
   const why={pulseHit:'Pulse hit',pulseMiss:'Pulse missed',landed:'Hit',missed:'Miss',draftShiftEarned:'Free Up',brace:'Brace',jammed:'Jammed',guard:'Guard',patch:'Repair',wallSaved:'Tires',saved:'Last Stand',unstoppable:'Unstoppable',dodged:'Evaded',magazine:'Reload',purge:'Purge'}[e.type];
   if(why)diff.push(why);
  }
  if(!after.finishStamp&&after.wrecked)diff.push('Wreck');else if(!after.finishStamp&&after.stalled)diff.push(after.severeCrash?'Crash stop':'Wall stop');
  const a=c.wrecked||c.stalled||c.serviceThisCycle?'Out':responseName(c);
  return `<div><b style="color:${c.color}">#${c.id} ${canMove(c,step.tick)?name(move[c.plan[step.tick]]):'—'}</b> · ${a} ${diff.length?' / '+diff.join(' · '):''}</div>`;
 }).join('');
}
export function place(all,i){
 const c=all[i],s=c.finishStamp;
 return c.sharedPlace??(!s?i+1:1+all.findIndex(o=>o.finishStamp&&['round','step','extraIndex'].every(k=>s[k]===o.finishStamp[k])));
}
export function shiftReview(old,r){
 return '<b>Cycle '+old.round+' · Shift</b>'+r.cars.map(c=>{
  const b=old.cars.find(o=>o.id===c.id);
  return `<div><b style="color:${c.color}">#${c.id}</b> · Gear ${b.gear}→${c.gear} · Heat ${b.heat}→${c.heat} · Hull ${b.hull}→${c.hull} · ${stackLength(c)} moves</div>`;
 }).join('');
}
export function revealed(step){
 return step.cars.map(c=>{
  const a=c.stalled||c.wrecked||c.serviceThisCycle;
  const m=canMove(c,step.tick)?inspect('hand'+move[c.plan[step.tick]],image('hand'+move[c.plan[step.tick]])):'';
  const k=actions[c.action]+Number(c.action==='draft'&&c.draftSide==='R');
  const face=a?'':inspect('hand'+k,image('hand'+k));
  return `<div class="pair">${m}${face}<span><b style="color:${c.color}">#${c.id} · ${m?name(move[c.plan[step.tick]]):'No move'}</b><br>${a?'Out':responseName(c)+' · +'+cost(c,c.action)+' heat'}</span></div>`;
 }).join('');
}
export function reference(c,r){
 const gears=Array.from({length:c.mods.fort?4:5},(_,i)=>({...c,gear:i+1,serviceThisCycle:false}));
 const rows=[['Gear',g=>g.gear],['Moves',stackLength],['Turns',turnCap]];
 const neighbors=r.cars.filter(o=>o.id!==c.id).map(o=>`#${o.id} ${dirs[o.facing]} · ${hexDistance(o.q-c.q,o.r-c.r)} hex`).join(' / ');
 return `<details class="reference"><summary>Gear chart · contact · draft · shifts</summary>
 <table>${rows.map(([key,fn])=>'<tr><th>'+key+'</th>'+gears.map(g=>'<td class="'+(g.gear===c.gear?'here':'')+'">'+fn(g)+'</td>').join('')+'</tr>').join('')}</table>
 <p>${neighbors}</p><p>Check walls, swaps, then landings. First gear for everyone means harmless contact. Rub swaps headings and costs 1 hull. Head-on or 3+ costs 2 and stops the stack. Walls cost 1 hull and add 1 heat above first gear. Damaging contact cancels bonuses.</p>
 <p>Draft the first occupied hex ahead with matching heading. Gap 1 moves diagonally into an empty hex, keeping facing. Gap 2 adds one straight and grants Free Up if still directly behind and aligned. Gap 3 adds up to two. Stop short of the leader.</p>
 <p>Up adds ${c.draftShift||c.mods.efficient?0:1} heat. Sharing blocks Up. Down cools ${c.mods.cooling?3:2}. Double Down requires gear 3+ and room to pay 2 heat first. Gear 1 clears all heat. Top gear 5 blocks turns and sideways Draft.</p>
 <a href="TABLETOP.html" target="_blank">Full rules ↗</a></details>`;
}
