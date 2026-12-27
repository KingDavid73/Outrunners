import {tracks} from './prototype-data.js';
import {holdCooling,canSurf,intent,driveDestination,bonusDestination,hexDistance,road,same,draftSelection,effective} from './prototype-engine.js';
import {worldData} from './world-data.js';
export const planets=worldData;
export function markTerrain(id,layer,point,polygon,size){
 for(const [key,label,color,edge,icon] of planets[id].themes)for(const [index,c] of tracks[id][key].entries()){
  const {x,y}=point(c);
  const symbol=['in','out'].includes(icon)?'<text font-size="16" text-anchor="middle" stroke="none" y="1">'+(index+1)+'</text><text y="12" font-size="9" text-anchor="middle" stroke="none">'+label+'</text>':icon==='target'?'<circle r="8" fill="none"/><path d="M-12 0H-4M12 0H4M0 -12V-4M0 12V4"/>':
    key==='pads'?'<path stroke="none" d="M-6 -8h4v16h-4ZM2 -8h4v16H2Z"/>':
    icon==='crate'?'<rect x="-10" y="-7" width="20" height="14" fill="none"/><path d="M-5 -4V4M0 -4V4M5 -4V4"/>':
    '<text font-size="20" y="7" text-anchor="middle" stroke="none">'+icon+'</text>';
  layer.insertAdjacentHTML('beforebegin',polygon(c,'terrain-cell',color)+
   `<g transform="translate(${x} ${y}) scale(${size/20})" fill="white" stroke="${edge}" stroke-width="2"><title>${label}</title>${symbol}</g>`);
 }
}
// The first contact can stop or turn a surfer. Forecast the clear route only.
export function wavePlan(c){
 const route=[];
 let current=c;
 for(const [i,command] of c.plan.entries()){
  const riding=canSurf(current,i);
  for(let j=0;j<=(riding?1:0);j++){
   const next=j?bonusDestination(current):driveDestination(current,command);
   const wall=!road(next.q,next.r,c.course);
   route.push({...next,wall,card:i+1,surf:!!j});
   if(wall)return route;
   current={...current,...next};
  }
 }
 return route;
}
export function pathPreview(c,r){
 const moves=[];
 function add(next){
  const last=moves.at(-1)??c;
  if(!road(next.q,next.r,r.circuit))return false;
  if(!same(next,last))moves.push({...last,...next});
  return true;
 }
 if(r.phase==='planning'){
  if(r.circuit==='laguna')return wavePlan(c).filter(p=>!p.wall);
  for(const m of c.plan)if(!add(driveDestination(moves.at(-1)??c,m)))break;
 }else if(r.phase==='actions'&&!c.stalled&&!c.wrecked){
  const d=c.action==='draft'&&draftSelection(effective(c),r);
  const double=c.action==='burst'||c.action==='boost'&&(c.activate&&c.card==='Afterburner'||c.pilot==='D11'&&c.spend===2);
  const n=canSurf(c,r.tick,c.action)?1:double?2:c.action==='boost'?1:d?(d.gap===3?2:1):0;
  if(add(intent(effective(c),r.tick,true))){
   for(let i=0;i<n;i++){
    const prev=moves.at(-1)??c;
    if(moves.length&&r.circuit==='mire'&&!c.mods.paddle&&tracks.mire.bog.some(p=>same(p,prev)))break;
    const next=bonusDestination(prev,d?.gap===1?d.side:'F');
    if(!add(next))break;
   }
  }
 }
 return moves;
}
export function surfacePreview(c,r,locked){
 const hints=[];
 if(c.mods.regrow)hints.push('Regrow · Repair 1 at a required checkpoint with 1–3 hull');
 if(c.mods.regulator&&r.circuit!=='axiom'&&holdCooling(c,r))hints.push('Regulator · Cool 1 on Hold');
 const world=planets[r.circuit];if(!world)return hints.join(' · ');
 const def=tracks[r.circuit],at=(key,p)=>def[key].some(x=>same(x,p));
 const path=c.profile||locked?[]:pathPreview(c,r);
 const end=path.at(-1)??c;
 if(r.circuit==='riviera'){
  if(c.mods.heelToe)hints.push('Heel-toe');
  const entries=path.flatMap((p,i)=>at('hairpins',p)?[i+1]:[]);
  if(c.forcedDownshift)hints.push('Forced Down at cleanup');
  else if(entries.length){
   const slow=c.gear<4||c.gear===4&&c.mods.heelToe;
   hints.push('Hairpin'+(r.phase==='planning'?' on Pass · card '+entries.join(', '):'')+(slow?' · safe':' · Forced Down at cleanup'));
  }
 }
 if(r.circuit==='nexus'){
  if(c.mods.sync)hints.push('Sync');
  path.forEach((p,i)=>{
   const prev=path[i-1]??c;
   if(hexDistance(p.q-prev.q,p.r-prev.r)>1){
    const n=def.outlets.findIndex(o=>same(o,p))+1;
    hints.push((r.phase==='planning'?'Card '+(i+1)+' · ':'')+'IN '+n+' → OUT '+n+' ('+p.q+', '+p.r+')'+(c.mods.sync?' · Cool 1':''));
   }
  });
  if(path.length)hints.push('If clear · end ('+end.q+', '+end.r+') '+['→','↘','↙','←','↖','↗'][end.facing]);
 }
 if(r.circuit==='mire'){
  const entries=path.flatMap((p,i)=>at('bog',p)?[i+1]:[]);
  if(c.mods.paddle)hints.push('Paddle · ignore Bog');
  else if(entries.length){
   if(r.phase==='planning')hints.push('Bog on Pass · card '+entries.join(', ')+' · save bonuses');
   else hints.push('Bog · no more bonus hexes on entry · end ('+end.q+', '+end.r+') if clear');
  }else if(at('bog',c))hints.push('Leaving a Bog is free');
 }
 if(r.circuit==='veil'){
  if(c.mods.lantern)hints.push('Lantern');
  const entries=path.flatMap((p,i)=>at('mist',p)?[i+1]:[]);
  if(entries.length)hints.push('Mist'+(r.phase==='planning'?' on Pass · card '+entries.join(', '):'')+' · skip Rub only'+(c.mods.lantern?' · Cool 1 per entry':''));
  else if(at('mist',c))hints.push('On Mist · ignore Rubs');
 }
 if(r.circuit==='laguna'){
  if(c.mods.carve)hints.push('Carve');
  if(r.phase==='planning'&&!c.profile&&!locked){
   const route=wavePlan(c),cards=route.filter(p=>p.surf).map(p=>p.card);
   if(cards.length)hints.push('Surf on Pass · card '+cards.join(', '));
   if(route.at(-1)?.wall)hints.push('Wall on card '+route.at(-1).card);
  }else if(r.phase==='actions'&&!locked&&!c.profile&&canSurf(c,r.tick)){
   if(c.action!=='pass')hints.push('No Surf with this response');
   else hints.push(path.length===2?'Surf if clear · end ('+end.q+', '+end.r+')':'Surf toward wall · change response');
  }else if(at('waves',c))hints.push('On Wave');
 }
 if(r.circuit==='axiom'){
  if(r.phase==='cleanup'){
   const n=holdCooling(c,r);
   if(n)hints.push((at('pads',c)?'Pad':'')+(n===3?' + ':'')+(c.mods.regulator?'Regulator':'')+' · Hold to Cool '+n);
  }else{
   if(c.mods.regulator)hints.push('Regulator · Cool 1 on Hold');
   if(at('pads',end))hints.push((path.length?'Ends on Pad if clear':'On Pad')+' · Hold at cleanup to Cool '+(c.mods.regulator?3:2));
   else if(path.some(p=>at('pads',p)))hints.push('Passing a Pad gives no cooling');
  }
 }
 if(r.circuit==='marrow'){
  const entries=path.flatMap((p,i)=>at('maws',p)?[i+1]:[]);
  if(entries.length)hints.push('Maw'+(r.phase==='planning'?' on Pass · card '+entries.join(', '):'')+' · lose 1 hull per entry and clear heat'+(entries.length>=c.hull?' · wreck risk':''));
 }
 if(r.circuit==='aurum'){
  if(c.mods.fanFavorite)hints.push('Fan Favorite');
  const gold=path.flatMap((p,i)=>at('cheers',p)?[i+1]:[]);
  if(r.phase==='planning'?gold.length:path.length&&at('cheers',end))hints.push('Gold'+(r.phase==='planning'?' on Pass · card '+gold.join(', '):'')+' · end one hex from a rival for Free Up and Cool '+(c.mods.fanFavorite?2:1));
 }
 if(r.circuit==='wyrm'){
  if(c.mods.spellbound)hints.push('Spellbound');
  const runes=path.flatMap((p,i)=>at('runes',p)?[i+1]:[]);
  if(runes.length)hints.push((r.phase==='planning'?'Rune on Pass · card '+runes.join(', '):'If clear · Rune')+' · ready Swerve'+(c.mods.spellbound?' and Boost':''));
  else if(at('runes',c))hints.push('On Rune · requires a fresh entry');
 }
 if(r.circuit==='vesper'){
  if(c.mods.studs)hints.push('Studs · turn normally');
  else if(at('ice',c))hints.push('On ice · move straight before turning');
  if(path.length){
   const turns=path.flatMap((p,i)=>{
    const prev=path[i-1]??c;
    return !c.mods.studs&&prev.facing!==p.facing&&at('ice',prev)&&(!i||r.phase==='planning')?[i+1]:[];
   });
   if(turns.length)hints.push(r.phase==='planning'?'Slide on card '+turns.join(', '):'Slide on landing');
   hints.push('If clear · end ('+end.q+', '+end.r+') '+['→','↘','↙','←','↖','↗'][end.facing]);
  }
 }
 if(r.circuit==='bloom'){
  if(c.mods.graft)hints.push('Graft');
  if(at('flowers',c))hints.push('On flower · waiting pays nothing');
  if(r.phase==='planning'){
   const landings=path.flatMap((p,i)=>at('flowers',p)?[i+1]:[]);
   if(landings.length)hints.push('Nectar on Pass · card '+landings.join(', '));
  }else if(path.length&&at('flowers',end))hints.push('If clear · Cool 2'+(c.mods.graft?' and repair 1':'')+' before shots');
  else if(path.some(p=>at('flowers',p)))hints.push('Passing through · no Nectar');
 }
 if(r.circuit==='cinder'){
  if(c.mods.plated)hints.push('Plated');
  if(at('exposed',c))hints.push('On Exposed');
  if(at('depots',c))hints.push('On Depot');
  if(path.some(p=>at('depots',p))&&c.ammo!=null)hints.push('Depot on line · Reload 1 per entry, max 2');
  if(r.phase==='planning'){
   const exposed=path.flatMap((p,i)=>at('exposed',p)?[i+1]:[]);
   if(exposed.length)hints.push('Exposed on Pass · card '+exposed.join(', ')+(c.mods.plated?' · bonus blocked':' · +1 per hitting volley'));
  }else if(path.length&&at('exposed',end))hints.push(c.mods.plated?'Exposed bonus blocked':'Ends on Exposed · +1 per hitting volley');
 }
 return hints.join(' · ');
}
export function terrainChoice(r){
 if(!planets[r.circuit]||r.phase!=='actions')return false;
 return r.cars.some(c=>!c.profile&&!c.stalled&&!c.wrecked&&planets[r.circuit].themes.some(([key])=>tracks[r.circuit][key].some(p=>same(p,intent(c,r.tick))||(key==='ice'||key==='waves')&&same(p,c))));
}

