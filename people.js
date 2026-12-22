// Ready-made looks for the creation screen and for the residents of the yard.
import { HAIR, SKIN, IRIS, BUILDS } from './character/character.js';

export const FIRST = { hairStyle:'mullet',hair:'#7a5a3a',skin:'#e3b08c',iris:'grey',build:'lean',height:181,face:{ length:18,cheeks:14,jaw:-20,chin:12,brow:-34,size:-12,tilt:-10,noseWidth:-12,noseDepth:22,mouth:6,lips:8 },jacket:'denim',jacketColour:'#4d6076',top:'striped shirt',shirt:'#6f5f49',bottom:'jeans',trousers:'#37424f',footwear:'sneakers',shoes:'#cfc9ba',bodyHair:'light' };
const woman = { body:'female',bodyHair:'smooth',skin:'#e3b08c' };
// Each one stands somewhere, looking along `turn`.
export const RESIDENTS = [
  { x:34.9,z:18.6,turn:1.15,look:{ ...woman,hairStyle:'long',hair:'#c39a5c',iris:'grey',height:170,face:{ length:24,cheeks:30,jaw:-34,chin:10,spacing:-8,size:10,tilt:22,brow:14,noseWidth:-24,noseDepth:12,mouth:10,lips:26 },jacket:'leather',jacketColour:'#9a6526',top:'sweater',shirt:'#3a3f4a',bottom:'plaid skirt',trousers:'#7a2a22',footwear:'sneakers',shoes:'#d8d3c6' } },
  { x:34.2,z:19.6,turn:0.1,look:{ ...woman,hairStyle:'bob',hair:'#281f20',iris:'brown',height:166,face:{ length:-40,cheeks:46,jaw:6,chin:-20,spacing:22,size:20,tilt:-14,brow:20,noseWidth:18,noseDepth:-30,mouth:-8,lips:34 },jacket:'leather',jacketColour:'#1a1718',top:'tee',shirt:'#6b1f24',bottom:'skirt',trousers:'#1d1a1c',footwear:'shoes',shoes:'#141111' } },
  { x:33.6,z:18.3,turn:-1.4,look:{ ...woman,hairStyle:'fringe',hair:'#5a3a24',height:173,face:{ length:36,cheeks:-18,jaw:14,chin:26,spacing:-18,size:-10,tilt:6,brow:-10,noseWidth:-6,noseDepth:44,mouth:20,lips:-22 },jacket:'leather',jacketColour:'#4a2c1a',top:'shirt',shirt:'#b9b19c',bottom:'jeans',trousers:'#38506e',footwear:'shoes',shoes:'#2a1c14' } },
  { x:-7.2,z:-19.4,turn:2.5,look:{ hairStyle:'short',hair:'#b9b3ab',beard:'moustache',skin:'#c98d64',build:'broad',height:174,face:{ length:-12,cheeks:38,jaw:52,chin:18,spacing:8,size:-46,tilt:-34,brow:-48,noseWidth:58,noseDepth:40,mouth:18,lips:-40 },shape:{ waist:12 },complexion:{ texture:80,lines:90 },jacket:'none',top:'sweater',shirt:'#46503a',bottom:'track pants',trousers:'#1c2b45',footwear:'shoes',shoes:'#1c1815' } }
];

const JACKET = { denim:['#4d6076','#36465a','#7d8790','#26282e'],leather:['#1c1816','#4a2c1a','#9a6526','#5c1c1a'],tracksuit:['#0f5f66','#26407c','#6e1f2c','#2d5a3c'],none:['#42648c'] };
const SHIRT = ['#6f5f49','#4e5a66','#7a3b30','#46503a','#b9b19c','#8a6a2e','#33343c'], TROUSERS = { jeans:['#37424f','#566473','#23262d'],'track pants':['#1c2b45','#22252a','#5a1f26'],skirt:['#1d1a1c','#4a2c1a'],'plaid skirt':['#7a2a22','#31513f','#8a6a2e'] };

// Someone new from the same decade.
export function stranger(random = Math.random) {
  const any = list => list[Math.floor(random()*list.length)], her = random()<0.5, jacket = any(['denim','denim','leather','leather','tracksuit','none']);
  const bottom = any(her ? ['jeans','skirt','plaid skirt','plaid skirt'] : jacket==='tracksuit' ? ['track pants','track pants','jeans'] : ['jeans','jeans','jeans','track pants']);
  const footwear = any(/skirt/.test(bottom) ? ['shoes','shoes','sneakers'] : ['sneakers','sneakers','shoes']), slide = most => Math.round((random()+random()-1)*most);
  const face = {}; for (const key of ['length','cheeks','jaw','chin','spacing','size','tilt','brow','noseWidth','noseDepth','mouth','lips']) face[key] = slide(45);
  return { body:her ? 'female' : 'male',build:any(BUILDS),height:Math.round((her ? 167 : 179)+slide(12)),skin:any(SKIN.slice(0,4)),iris:any(Object.keys(IRIS)),face,
    hair:any(HAIR),hairStyle:any(her ? ['fringe','bob','long','wavy','ponytail','braid','bun'] : ['mullet','mullet','short','side part','crew cut','buzz','curls']),beard:her ? 'clean' : any(['clean','clean','shadow','stubble','moustache']),bodyHair:her ? 'smooth' : 'natural',
    jacket,jacketColour:any(JACKET[jacket]),top:any(['striped shirt','shirt','sweater','tee']),shirt:any(SHIRT),bottom,trousers:any(TROUSERS[bottom]),footwear,shoes:any(footwear==='shoes' ? ['#141111','#2a1c14'] : ['#cfc9ba','#d8d3c6','#3d4148']) };
}
