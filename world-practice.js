import {library} from './prototype-data.js';
import {createRace,submitPlans,resolveTick,nextRound} from './prototype-engine.js';

export const trials={
 axiom:{
  title:'The fifth card',
  shift:true,
  choices:['Plain road','Pad','Regulator','Both'],
  setup(i){
   const r=start('axiom',[preset(i>=2?'Index':'Piston')],[[-1,i%2?-4:-5]]);
   r.tick=4;
   r.cars[0].heat=4;
   return r;
  },
  explain:'One Forward remains in third gear. Pass, drive, then choose Hold at cleanup. Try changing the shift to compare the cooling.',
  result(r){
   const c=r.cars[0],e=r.audit.find(e=>e.type==='holdCool');
   return 'Gear '+c.gear+' · Heat '+c.heat+'/'+c.heatCap+' · Hold cooling '+(e?.cooled??0)+'.';
  }
 },
 mire:{
  title:'Burst across the mud',
  choices:['Bog on Forward','Bog on bonus','Paddle'],
  setup(i){
   const r=start('mire',[preset(i===2?'Grits':'Moonshine')],[[i===1?-2:-1,-4]]);
   r.cars[0].action='burst';
   return r;
  },
  explain:'Auntie Goo uses Burst. Move her back one hex to hit mud on the first bonus instead. Then try the same shortcut with Skeet’s Paddle.',
  result(r){
   const c=r.cars[0],e=r.audit.find(e=>e.type==='bog'&&e.blocked);
   return (e?e.remaining+' bonus '+(e.remaining===1?'hex':'hexes')+' lost':c.mods.paddle?'Paddle · no loss':'No bonus lost')+' · End ('+c.q+', '+c.r+') · Heat '+c.heat+'/'+c.heatCap+(c.specialSpent?' · Burst spent.':'.');
  }
 },
 veil:{
  players:2,
  title:'Two paths across the river',
  choices:['Clear road','Mist','Boost in Mist'],
  setup(i){
   const r=start('veil',[preset('Vigil'),preset('Requiem')],i?[[-1,-3],[0,-4]]:[[1,-3],[2,-4]]);
   Object.assign(r.cars[0],{heat:2,action:i===2?'boost':'pass'});
   r.cars[1].facing=1;
   return r;
  },
  explain:'Yune and Vell meet at an angle. Compare the same approach on clear road and in Mist. Then try Boost to see if Yune can get away.',
  result(r){
   const [c,b]=r.cars;
   return (r.audit.some(e=>e.type==='mist'&&e.active)?'Mist · no Rub':c.hull<c.maxHull?'Contact':'No Rub')+' · Yune '+c.hull+' hull, '+c.heat+' heat · Headings '+[c,b].map(x=>'→↘↙←↖↗'[x.facing]).join(' / ')+(c.q===1&&c.r===-3?' · Bonus moved.':'.');
  }
 },
 laguna:{
  title:'Two hexes of clear water',
  choices:['Forward + Pass','Right + Pass','Right with Carve','Brake'],
  setup(i){
   const r=start('laguna',[preset(i===2?'Splash':'Citrus')],[[0,-4]]);
   if(i===1||i===2)r.cars[0].plan[0]='R';
   if(i===3)r.cars[0].action='brake';
   return r;
  },
  explain:'Rio starts on a Wave. Pass with Forward, try a turn, then take the same turn with Mika. Brake lets you stay on the Wave.',
  result(r){
   const c=r.cars[0],surf=r.audit.some(e=>e.type==='surf'&&e.completed);
   return (surf?'Surf · two hexes':c.q===0&&c.r===-4?'Stayed on the Wave':'One hex')+' · End ('+c.q+', '+c.r+') · Heat '+c.heat+'/'+c.heatCap+'.';
  }
 },
 marrow:{
  title:'The cost of the inside line',
  choices:['Take the Maw','Swerve around','Regrow at gate 1'],
  setup(i){
   const r=start('marrow',[preset('Fang')],[i===2?[2,-2]:[-1,-3]]);
   Object.assign(r.cars[0],{hull:i===2?3:4,heat:i===2?0:3,action:i===1?'left':'pass'});
   return r;
  },
  explain:'Iva approaches a Maw at 4 hull and 3 heat. Drive through or turn away. The third example picks up at gate 1 with 3 hull.',
  result(r){
   const c=r.cars[0];
   return (r.audit.some(e=>e.type==='maw')?'Maw · ':r.audit.some(e=>e.type==='regrow'&&e.repaired)?'Regrow · ':'Bypass · ')+'Hull '+c.hull+'/'+c.maxHull+' · Heat '+c.heat+'/'+c.heatCap+'.';
  }
 },
 aurum:{
  players:2,
  title:'Side by side on the back straight',
  choices:['Side by side','Fan Favorite','Rival brakes'],
  setup(i){
   const r=start('aurum',[preset(i===1?'Triumph':'Trident'),preset('Wildfire')],[[-2,-4],[-2,-5]]);
   r.cars[0].heat=3;
   if(i===2)r.cars[1].action='brake';
   return r;
  },
  explain:'The first chariot enters a gold laurel at 3 heat. Compare a close finish with Fan Favorite, then have the second team Brake and fall two hexes behind.',
  result(r){
   const c=r.cars[0];
   return (c.draftShift?'Roar · Free Up':'No Roar')+' · Heat '+c.heat+'/'+c.heatCap+'.';
  }
 },
 riviera:{
  title:'Fourth gear at the red paint',
  choices:['Standard fourth','Heel-toe in fourth','Heel-toe in fifth'],
  setup(i){
   const r=start('riviera',[preset(i?'Scuderia':'Monarch')],[[-1,-5]]);
   Object.assign(r.cars[0],{gear:i===2?5:4,plan:Array(i===2?7:6).fill('F'),heat:2});
   return r;
  },
  explain:'Enter the red hex at 2 heat. Compare a standard fourth gear approach with Heel-toe in fourth and fifth. Look for the Force marker.',
  result(r){
   const c=r.cars[0];
   return 'Gear '+c.gear+' · '+c.heat+' heat · '+(c.forcedDownshift?'Forced Down to '+(c.gear-1)+' at cleanup.':'Free choice of shift at cleanup.');
  }
 },
 nexus:{
  title:'The first exit',
  choices:['Take IN 1','Boost through','Swerve left'],
  setup(i){
   const r=start('nexus',[preset('Flare')],[[-2,-4]]);
   Object.assign(r.cars[0],{action:['pass','boost','left'][i],heat:2});
   return r;
  },
  explain:'Flare faces IN 1 with 2 heat. Compare taking the portal, adding a Boost beyond OUT 1 and turning onto the bypass.',
  result(r){
   const c=r.cars[0],e=r.audit.find(x=>x.type==='portal');
   return (e?'OUT '+e.portal+' · Sync cooled '+e.cooled:'Stayed on the road')+' · End ('+c.q+', '+c.r+') · Heat '+c.heat+'/'+c.heatCap+'.';
  }
 },
 wyrm:{
  title:'A second Swerve',
  choices:['Swerve right','Spellbound','Brake short'],
  setup(i){
   const r=start('wyrm',[preset(i===1?'Coinshot':'Oathkeeper')],[[-3,-4]]);
   Object.assign(r.cars[0],{action:i===2?'brake':'right',boostUsed:true,heat:2});
   return r;
  },
  explain:'You already spent Boost. Swerve right onto a Rune, repeat with Spellbound, then see which cards stay sideways if you Brake instead.',
  result(r){
   const c=r.cars[0];
   return (r.audit.some(e=>e.type==='rune')?'Rune entered. ':'No Rune. ')+'Swerve '+(c.swerveUsed?'spent':'ready')+' · Boost '+(c.boostUsed?'spent':'ready')+' · Heat '+c.heat+'/'+c.heatCap+'.';
  }
 },
 vesper:{
  title:'Steering on the lake',
  choices:['Slide','Studs','Swerve left'],
  setup(i){
   const b=preset(i===1?'Frostbite':'Sunburst');
   const r=start('vesper',[b],[[0,-6]]);
   r.cars[0].plan[0]='R';
   if(i===2)r.cars[0].action='left';
   return r;
  },
  explain:'Face east on blue ice and reveal Right. Compare the hex you reach with Studs, then replace Right with a Swerve.',
  result(r){
   const c=r.cars[0];
   return 'Landed on ('+c.q+', '+c.r+'), facing '+['east','southeast','southwest','west','northwest','northeast'][c.facing]+' · '+c.heat+' heat.';
  }
 },
 cinder:{
  players:2,
  title:'The firing lane',
  choices:['Exposed','Plated','Swerve clear'],
  setup(i){
   const defender={name:i===1?'Blast Skirt':'Unarmored',ids:['D01','F04','E00','T00',i===1?'A14':'A00','U00']};
   const r=start('cinder',[preset('Broadside'),defender],[[-6,-1],[-4,-1]]);
   Object.assign(r.cars[0],{action:'fire',pulseTarget:2});
   r.cars[1].action=i===2?'left':'pass';
   return r;
  },
  explain:'Car 1 has locked Seeker on Car 2. Both revealed Forward. Compare the same hit with Plated, then Swerve out of the firing lane.',
  result(r){
   const c=r.cars[1];
   return 'Car 2 lost '+(c.maxHull-c.hull)+' hull. Car 1 has '+r.cars[0].ammo+(r.cars[0].ammo===1?' charge':' charges')+' left.';
  }
 },
 bloom:{
  title:'Two spaces to a flower',
  choices:['Pass','Boost','Burst'],
  setup(i){
   const r=start('bloom',[preset('Treehopper')],[[-4,-5]]);
   const c=r.cars[0];
   Object.assign(c,{action:['pass','boost','burst'][i],heat:2,hull:c.maxHull-1});
   return r;
  },
  explain:'Treehopper has 2 heat and 1 missing hull. Compare a single Forward, a Boost onto the flower and a Burst beyond it.',
  result(r){
   const c=r.cars[0];
   return (r.audit.some(e=>e.type==='nectar')?'Nectar collected. ':'No Nectar. ')+'Heat '+c.heat+'/'+c.heatCap+' · Hull '+c.hull+'/'+c.maxHull+'.';
  }
 }
};
function preset(name){return {name,...library.presets[name]};}
function start(id,builds,positions){
 const r=createRace(builds.length,1,id,'garage','burst',false,builds);
 r.cars.forEach((c,i)=>Object.assign(c,{q:positions[i][0],r:positions[i][1],facing:0,gear:3,plan:Array(5).fill('F')}));
 return submitPlans(r);
}
export function compare(id){
 const trial=trials[id];
 return trial.choices.map((label,i)=>{
  const r=trial.setup(i);
  const after=resolveTick(r).race;
  const result=trial.shift?nextRound(after,{1:0}):after;
  return {label,result:trial.result(result),cars:result.cars};
 });
}
