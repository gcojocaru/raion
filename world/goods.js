// What came in on the lorry, and who takes it: „Cine-i primu’, alege”. The place one has in the queue at eight says what is sold already and how many things one may take. No page or renderer here.
import { LINE, PLACES } from './queue-plan.js';

// `until` is the last place that still gets it, because whoever stood there takes it. `id` is the flag of having bought it, and `home` is for the flat, where one sees it (flat.js).
export const GOODS = [
  { id:'carpet',name:'Covor',until:2,home:true },{ id:'tin_taken',name:'Zgușoncă',until:3 },{ id:'kilo',name:'Zahăr',until:4 },{ id:'coffee',name:'Cofe',until:5 },{ id:'thermos',name:'Termos',until:5,home:true },
  { id:'legs',name:'Picioarele lu’ Bush',until:6 },{ id:'blanket',name:'Pled cu tigru',until:7,home:true },{ id:'cloth',name:'Cleioncă',until:8,home:true },{ id:'runner',name:'Dorojcă',until:8,home:true },{ id:'oil',name:'Oloi',until:9 },{ id:'pasta',name:'Macaroane',until:10 }
].map(g=>({ ...g,left:'left_'+g.id.split('_')[0],taker:LINE[PLACES-g.until] }));
export const low = g => g.name[0].toLowerCase()+g.name.slice(1); // In the middle of a sentence.
export const allowed = place => place<2 ? 5 : place<4 ? 4 : place<7 ? 3 : place<9 ? 2 : place<11 ? 1 : 0;
export const leftAt = place => GOODS.filter(g=>place<=g.until);
// The flags eight o’clock may set, and those it does set for a place. `tin` is for whoever is first, `tin_lost` for everybody else.
export const STOCK = [...GOODS.map(g=>g.left),'tin','tin_lost'], stockFor = place => [...leftAt(place).map(g=>g.left),place<2 ? 'tin' : 'tin_lost'];
export const bought = has => GOODS.filter(g=>has(g.id));
// Whether one has taken all that one may. The flags say which place it was: the best thing that was left. Without anything to choose from there is nothing to be full of.
export const full = has => { const best = GOODS.find(g=>has(g.left)); return !!best && bought(has).length>=allowed(has('tin') ? 1 : best.until); };
