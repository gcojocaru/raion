// What came in on the lorry, and who takes it: „Cine-i primu’, alege”. The place one has in the queue at eight says what is sold already. How many things one takes is a matter of money: the prices are those of the flags in world/places.js. No page or renderer here.
import { LINE, PLACES } from './queue-plan.js';

// `until` is the last place that still gets it, because whoever stood there takes it. Only the carpet is for the first alone, and food is not sold for now. `id` is the flag of having bought it, and `home` is for the flat, where one sees it (flat.js).
export const GOODS = [
  { id:'carpet',name:'Covor',until:1,home:true,taker:'Tanti Valentina' },{ id:'tin_taken',name:'Zgușoncă',until:3 },{ id:'kilo',name:'Zahăr',until:4 },{ id:'thermos',name:'Termos',until:5,home:true },
  { id:'blanket',name:'Pled cu tigru',until:7,home:true },{ id:'cloth',name:'Cleioncă',until:8,home:true },{ id:'runner',name:'Dorojcă',until:8,home:true },{ id:'glasses',name:'Două pahare',until:10,home:true }
].map(g=>({ taker:LINE[PLACES-g.until],...g,left:'left_'+g.id.split('_')[0] }));
export const low = g => g.name[0].toLowerCase()+g.name.slice(1); // In the middle of a sentence.
export const leftAt = place => GOODS.filter(g=>place<=g.until);
// The flags eight o’clock may set, and those it does set for a place. `tin` is for whoever is first, `tin_lost` for everybody else.
export const STOCK = [...GOODS.map(g=>g.left),'tin','tin_lost'], stockFor = place => [...leftAt(place).map(g=>g.left),place<2 ? 'tin' : 'tin_lost'];
export const bought = has => GOODS.filter(g=>has(g.id));
