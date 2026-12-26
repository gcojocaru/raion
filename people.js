// Ready-made looks for the creation screen and for new residents. Those who already live here are in world/places.js.
import { HAIR, SKIN, IRIS, BUILDS } from './character/character.js';
import { BASIC } from './closet.js';

export const FIRST = { hairStyle:'mullet',hair:'#7a5a3a',skin:'#e3b08c',iris:'grey',build:'lean',height:181,face:{ length:18,cheeks:14,jaw:-20,chin:12,brow:-34,size:-12,tilt:-10,noseWidth:-12,noseDepth:22,mouth:6,lips:8,own:20 },bodyHair:'light',...BASIC };
const JACKET = { denim:['#4d6076','#36465a','#7d8790','#26282e'],leather:['#1c1816','#4a2c1a','#9a6526','#5c1c1a'],tracksuit:['#0f5f66','#26407c','#6e1f2c','#2d5a3c'],padded:['#26407c','#6e1f2c','#0f5f66','#5a3f6b','#33343c'],quilted:['#4c5238','#3b4350','#4a4036'],sheepskin:['#7a4a28','#5a3a24'],'sheepskin vest':['#6a4428','#4a3020'],coat:['#33363d','#4a3b30','#5a2230','#3a4636','#6b6257'],blazer:['#5e4a35','#3b4350','#4b4a45'],housecoat:['#3a4a7a','#6e2f3a','#2f5a52'],none:['#42648c'] };
const SHIRT = ['#6f5f49','#4e5a66','#7a3b30','#46503a','#b9b19c','#8a6a2e','#33343c'], HAT = ['#33343c','#4e4a3f','#5a2230','#26407c','#6b5f4c','#8a3a2e'];
const TROUSERS = { jeans:['#37424f','#566473','#23262d'],trousers:['#23262d','#4a4036','#3b4350'],'track pants':['#1c2b45','#22252a','#5a1f26'],camouflage:['#4c5238','#3b4350'],skirt:['#1d1a1c','#4a2c1a','#3b4350'],'plaid skirt':['#7a2a22','#31513f','#8a6a2e'] };
const SHOES = { sneakers:['#cfc9ba','#d8d3c6','#3d4148'],shoes:['#141111','#2a1c14'],boots:['#141111','#2a1c14','#5a3420'] };
const HERS = ['denim','leather','leather','tracksuit','padded','padded','sheepskin','sheepskin vest','coat','coat','coat','blazer','housecoat','none'], HIS = ['denim','denim','leather','leather','tracksuit','tracksuit','padded','padded','quilted','sheepskin','sheepskin vest','coat','blazer','none'];

// Grey hair goes with the years, dark skin with dark hair, and only women dye theirs red. A colour that is not one of `HAIR` was chosen for somebody and stays.
const [,BROWN,AUBURN,FAIR,GREY,RED] = HAIR;
export function credible(look) {
  const { skin,face } = look, man = look.body==='male', age = face.age ?? (look.hair===GREY ? 62 : 0), tan = SKIN.indexOf(skin); let { hair } = look;
  if (hair===GREY && age<45) hair = BROWN; else if (man && age>=60 && HAIR.includes(hair)) hair = GREY; else if (man && hair===RED) hair = AUBURN;
  return { ...look,hair,skin:tan>1 && [AUBURN,FAIR,GREY,RED].includes(hair) ? SKIN[tan%2] : skin,face:age ? { ...face,age } : face };
}
// Someone new from the same decade.
export function stranger(random = Math.random,her = random()<0.5) {
  const any = list => list[Math.floor(random()*list.length)], jacket = any(her ? HERS : HIS), village = ['coat','sheepskin vest','quilted','housecoat'].includes(jacket);
  const bottom = any(jacket==='tracksuit' ? ['track pants','track pants','jeans'] : her ? ['jeans','jeans','trousers','skirt','skirt','plaid skirt','plaid skirt'] : ['jeans','jeans','jeans','trousers','trousers','track pants','camouflage']);
  const footwear = any(bottom==='track pants' ? ['sneakers'] : her || village ? ['shoes','boots','boots','sneakers'] : ['sneakers','sneakers','shoes','boots']), slide = most => Math.round((random()+random()-1)*most);
  const hat = any(['none','none','none','beanie',her ? 'beret' : 'flat cap',!village ? 'none' : her ? 'headscarf' : 'cushma',her ? 'none' : 'ushanka']);
  const face = {}; for (const key of ['length','cheeks','jaw','chin','spacing','size','tilt','brow','noseWidth','noseDepth','mouth','lips']) face[key] = slide(45);
  face.own = Math.abs(7*face.length+13*face.jaw+5*face.brow+3*face.lips)%201-100; // from the rest, so that everybody else stays who they were
  return credible({ body:her ? 'female' : 'male',build:any(BUILDS),height:Math.round((her ? 167 : 179)+slide(12)),skin:any(SKIN.slice(0,4)),iris:any(Object.keys(IRIS)),face,
    hair:any(HAIR),hairStyle:any(her ? ['fringe','bob','long','wavy','ponytail','braid','bun'] : ['mullet','mullet','short','side part','crew cut','buzz','curls']),beard:her ? 'clean' : any(['clean','clean','shadow','stubble','moustache']),bodyHair:her ? 'smooth' : 'natural',
    hat,hatColour:any(HAT),jacket,jacketColour:any(JACKET[jacket]),top:any(['striped shirt','shirt','checked shirt','sweater','sweater','cable sweater','turtleneck','tee',her ? 'turtleneck' : 'sailor']),shirt:any(SHIRT),
    bottom,trousers:any(TROUSERS[bottom]),footwear,shoes:any(SHOES[footwear]) });
}
