// The first and fourth drivers trade equipment of the same cost, at setup only.
import {library} from './prototype-data.js';
import {veilField,mireField,axiomField} from './garage-stats.js';

export const crews={axiom:axiomField,veil:veilField,mire:mireField};
export const exchanges={stock:[],frames:[1],tires:[3],both:[1,3]};
export function exchangeGrid(group,mode){
 if(!Object.hasOwn(crews,group)||!Object.hasOwn(exchanges,mode))return [];
 const grid=crews[group].map(name=>({name,...structuredClone(library.presets[name]),tuning:'burst'}));
 const [a,,,b]=grid;
 for(const i of exchanges[mode]){
  [a.ids[i],b.ids[i]]=[b.ids[i],a.ids[i]];
  a.name=b.name='Custom';
 }
 return grid;
}
