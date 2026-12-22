// Ready-made looks for the creation screen and for new residents. Those who already live here are in world/places.js.
import { HAIR, SKIN, IRIS, BUILDS } from './character/character.js';

export const FIRST = { hairStyle:'mullet',hair:'#7a5a3a',skin:'#e3b08c',iris:'grey',build:'lean',height:181,face:{ length:18,cheeks:14,jaw:-20,chin:12,brow:-34,size:-12,tilt:-10,noseWidth:-12,noseDepth:22,mouth:6,lips:8 },jacket:'denim',jacketColour:'#4d6076',top:'striped shirt',shirt:'#6f5f49',bottom:'jeans',trousers:'#37424f',footwear:'sneakers',shoes:'#cfc9ba',bodyHair:'light' };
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
