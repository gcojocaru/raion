// Who boxes in the raions of Subsol (fight-plan.js), and who stands around the ring: what they look like and what they do there. The first four live in the yard, and so do some of those who watch. No page or renderer here.
import places from './places.js';
import { credible,stranger } from '../people.js';
import { SELLERS } from './bazaar-plan.js';
import { DANCERS,OTHERS } from './disco-plan.js';

// The same people every time.
const dice = seed => () => { seed = seed*1664525+1013904223>>>0; return seed/2**32; };
const from = (seed,her,age,more = {}) => { const look = stranger(dice(seed),her); return credible({ ...look,...more,face:{ ...look.face,age,...more.face } }); };
const neighbour = name => places.people.find(p=>p.name===name && p.look)?.look, seller = goods => SELLERS.find(p=>p.id==='bazaar-'+goods)?.look, dancer = id => [...DANCERS,...OTHERS].find(p=>p.id==='disco-'+id)?.look;

// How each of FOES looks, and the colour of his gloves.
export const BOXERS = {
  vadic:{ name:'Vadic',look:neighbour('Vadic'),gloves:'#1f4a86' },vitalik:{ name:'Vitalik',look:neighbour('Vitalik'),gloves:'#6b4a22' },sandu:{ name:'Sandu',look:neighbour('Sandu'),gloves:'#2c5a3a' },jora:{ name:'Jora',look:neighbour('Jora'),gloves:'#26262a' },
  grisa:{ gloves:'#8c877d',look:from(5101,false,41,{ build:'broad',height:183,shape:{ weight:45 },hat:'beanie',hatColour:'#4e4a3f',hairStyle:'buzz',beard:'stubble',jacket:'none',top:'sailor',shirt:'#33343c',bottom:'camouflage',trousers:'#4c5238',footwear:'boots',shoes:'#141111' }) },
  slavic:{ gloves:'#c79a2e',look:from(5209,false,26,{ build:'lean',height:196,hat:'none',hairStyle:'short',hair:'#7a5a3a',beard:'clean',jacket:'none',top:'striped shirt',shirt:'#46503a',bottom:'jeans',trousers:'#37424f',footwear:'boots',shoes:'#2a1c14' }) },
  prorab:{ gloves:'#c65f2a',look:from(5303,false,52,{ build:'broad',height:178,shape:{ weight:60 },hat:'none',hairStyle:'side part',hair:'#5a3a24',beard:'moustache',jacket:'blazer',jacketColour:'#4b4a45',top:'checked shirt',shirt:'#7a3b30',bottom:'trousers',trousers:'#23262d',footwear:'boots',shoes:'#141111' }) },
  costea:{ gloves:'#7a4a28',look:from(5407,false,47,{ build:'classic',height:175,shape:{ weight:35 },hat:'flat cap',hatColour:'#33343c',beard:'horseshoe',jacket:'sheepskin vest',jacketColour:'#6a4428',top:'sweater',shirt:'#8a6a2e',bottom:'trousers',trousers:'#4a4036',footwear:'shoes',shoes:'#2a1c14' }) },
  rudic:{ gloves:'#2f6b4a',look:from(5501,false,29,{ build:'lean',height:182,hat:'none',hairStyle:'crew cut',hair:'#2a201a',beard:'goatee',jacket:'leather',jacketColour:'#1c1816',top:'turtleneck',shirt:'#33343c',bottom:'track pants',trousers:'#22252a',footwear:'sneakers',shoes:'#d8d3c6' }) },
  petrica:{ gloves:'#4e5a66',look:from(5603,false,34,{ build:'broad',height:191,shape:{ weight:70 },hat:'beanie',hatColour:'#5a2230',hairStyle:'buzz',beard:'shadow',jacket:'none',top:'tee',shirt:'#b9b19c',bottom:'track pants',trousers:'#1c2b45',footwear:'sneakers',shoes:'#3d4148' }) },
  edik:{ gloves:'#7a3f9a',look:from(5701,false,23,{ build:'lean',height:180,hat:'none',hairStyle:'mullet',hair:'#dcb46e',beard:'clean',jacket:'denim',jacketColour:'#7d8790',top:'tee',shirt:'#7a3f9a',bottom:'jeans',trousers:'#566473',footwear:'sneakers',shoes:'#cfc9ba' }) },
  valera:{ gloves:'#141414',look:from(5807,false,36,{ build:'broad',height:193,shape:{ weight:50 },hat:'none',hairStyle:'crew cut',hair:'#2a201a',beard:'clean',jacket:'none',top:'turtleneck',shirt:'#1d1a1c',bottom:'trousers',trousers:'#23262d',footwear:'shoes',shoes:'#141111' }) },
  maestru:{ gloves:'#8a2a1c',look:from(5903,false,63,{ build:'classic',height:174,hat:'none',hairStyle:'short',beard:'moustache',jacket:'tracksuit',jacketColour:'#26407c',top:'tee',shirt:'#b9b19c',bottom:'track pants',trousers:'#1c2b45',footwear:'sneakers',shoes:'#cfc9ba' }) }
};

// Around the ring: what they do until something happens. Marcel holds the money everywhere, and some of the yard come along. `name` is there for whoever also boxes, because nobody watches himself.
const yard = (name,act) => ({ name,act,look:neighbour(name) }), one = (look,act) => ({ look,act }), local = (act,...who) => one(from(...who),act);
export const WATCH = {
  subsol:[yard('Marcel','point'),yard('Moș Grigore','behind'),yard('Andrei','cross'),yard('Lena','warm'),yard('Iurii','smoke'),yard('Bădia Vasile','hips'),yard('Ira','cross'),yard('Pavel Ivanovici','pockets'),yard('Vadic','smoke'),yard('Jora','pockets')],
  macara:[yard('Marcel','point'),local('cross',6101,false,38,{ jacket:'quilted',hat:'beanie' }),yard('Lena','warm'),local('smoke',6203,false,55,{ jacket:'padded',hat:'flat cap' }),yard('Andrei','cross'),local('hips',6301,true,44,{ jacket:'coat',hat:'headscarf' }),local('pockets',6421,false,17,{ jacket:'tracksuit',bottom:'track pants',footwear:'sneakers' }),local('warm',6529,true,19,{ jacket:'padded',hat:'beanie' }),yard('Jora','pockets'),local('smoke',6607,false,31,{ jacket:'quilted',hat:'none' })],
  bazar:[yard('Marcel','point'),one(seller('sausages'),'cross'),one(seller('jeans'),'smoke'),yard('Iurii','smoke'),one(seller('apples'),'hips'),one(seller('cassettes'),'pockets'),one(seller('toys'),'cross'),yard('Lena','warm'),one(seller('leather'),'pockets'),one(seller('potatoes'),'stand')],
  casa:[yard('Marcel','point'),one(dancer('class-1'),'warm'),one(dancer('lads-1'),'cross'),yard('Ira','cross'),one(dancer('bags-2'),'hips'),one(dancer('dj'),'pockets'),one(dancer('mixed-1'),'warm'),yard('Vitalik','smoke'),one(dancer('lads-2'),'pockets'),one(dancer('bags-1'),'cross')]
};
