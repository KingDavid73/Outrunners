import assert from 'node:assert/strict';
import {reactiveEngine} from './reactive-engine.mjs';

export async function physicalEngine(version,trial='base',transform=s=>s){
 let source;
 const old=await reactiveEngine({onSource:s=>source=s});
 if(version==='old')return old;
 const rep=(a,b)=>{assert.ok(source.includes(a),a);source=source.replace(a,b)};
 rep("if (!ACTIONS.includes(action))", "if(car.swerveUsed && ['left','right'].includes(action))return false; if (!ACTIONS.includes(action))");
 rep("next.cars.forEach(c => { c.action = 'pass'; });\n  if (next.phase", "next.cars.forEach(c => { if(['left','right'].includes(c.action))c.swerveUsed=true;c.action='pass'; });\n  if (next.phase");
 rep('car.draftUsed=false;', 'car.swerveUsed=false;car.draftUsed=false;');
 if(version==='physical'){
 rep('const next = clone(race);\n  next.cars.forEach(car => {\n    if(!car.wrecked&&!car.forcedDownshift&&Number(shifts',`const next = clone(race);
  shifts={...shifts};
  next.cars.forEach(car => {
    if(shifts[car.id]===-2&&car.heat+2>car.heatCap)shifts[car.id]=0;
    if(!car.wrecked&&!car.forcedDownshift&&Number(shifts`);
 rep('return {id:lead.id,gap,side}', 'return {id:lead.id,ids:occupants.filter(o=>o.facing===car.facing&&!o.stalled&&!o.wrecked).map(o=>o.id),gap,side}');
 rep('target&&same(target,t)?still:t','before.some(o=>selected.ids.includes(o.id)&&same(o,t))?still:t');
 rep('lead&&same(lead,ahead)&&lead.facing===car.facing&&!lead.wrecked','next.cars.some(o=>selected.ids.includes(o.id)&&same(o,ahead)&&o.facing===car.facing&&!o.wrecked)');
 const a=source.indexOf('    let newContacts = []'), b=source.indexOf('    newContacts = [];',a);
 assert.ok(a>0&&b>a);
 source=source.slice(0,a)+`
    let newContacts;
    const encounters=[], severe=new Set(), involved=new Set(),edges=new Map(),landings=new Map();
    function stop(i){severe.add(i);next.cars[i].stalled=true;next.cars[i].severeCrash=true;}
    function contact(i){involved.add(i);collided.add(before[i].id);}
    function record(type){next.audit.push({type,round:next.round,step:next.tick+1,boostStep});}
    before.forEach((c,i)=>{
      if(same(c,destinations[i]))return;
      const edge=[key(c),key(destinations[i])].sort().join('/');
      if(!edges.has(edge))edges.set(edge,[]);
      edges.get(edge).push(i);
    });
    for(const group of edges.values()){
      if(group.every(i=>same(before[i],before[group[0]])))continue;
      if(group.every(i=>before[i].gear===1)){record('lowSpeedContact');continue;}
      record('headOn');
      for(const i of group){
        contact(i);stop(i);
        destinations[i]={q:before[i].q,r:before[i].r,facing:destinations[i].facing};
      }
    }
    destinations.forEach((p,i)=>{
      if(!landings.has(key(p)))landings.set(key(p),[]);
      landings.get(key(p)).push(i);
    });
    for(const group of landings.values()){
      const [i,j]=group;
      if(group.every(k=>same(before[k],before[i])))continue;
      if(group.every(k=>before[k].gear===1)){record('lowSpeedContact');continue;}
      group.forEach(contact);
      const f=destinations[i].facing,g=destinations[j].facing;
      if(group.length>=3||wrap(f-g)===3){
        record(group.length>=3?'pileup':'headOn');group.forEach(stop);
      }else{
        record('rub');
        for(const k of group)if(!next.cars[k].stalled&&!(before[k].mods?.dax&&before[k].gear<=3))destinations[k].facing=k===i?g:f;
      }
    }
`+source.slice(b);
 }
 if(trial==='boost')rep('boost: 2, draft:', 'boost: 3, draft:');
 if(trial==='brake')rep('brake: 1, left:', 'brake: 0, left:');
 if(trial==='repair'){
   assert.equal(source.split('car.hull = car.maxHull??RULES.hull').length,3);
   source=source.replaceAll('car.hull = car.maxHull??RULES.hull','car.hull = Math.ceil((car.maxHull??RULES.hull)/2)');
 }
 return import('data:text/javascript;base64,'+Buffer.from(transform(source)).toString('base64'));
}

