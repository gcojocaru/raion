// The open-air bazaar in numbers: one street of stalls between two fences, from a gate to the hall at its end, and who stands where. No page or renderer here.
// It is a place of its own, where the trolleybus goes (../ride.js) and which has a page (../bazaar.html). It lies beyond the road of the trolleybus, where the yard, the stairs, the flat and the shop have nothing, so all of them can be in one world.
import { stranger } from '../people.js';
import { TALKS } from './bazaar-talk.js';

// The street runs along x. The counters of both rows are `ROW` from its middle, and customers walk between them.
export const STREET = { z:66.5,left:-32,right:29 }, ROW = 2.9, FENCE = { far:59.2,near:73.8 }, GATE = { x:-32,wide:5 }, HALL = { x:34,w:10,d:13 };
export const BOUNDS = { left:-38,right:STREET.right,far:FENCE.far+0.3,near:FENCE.near-0.3 };
// Heading 0 looks along -z. One comes in from the left.
export const ARRIVE = { x:-35.5,z:66.9,heading:-Math.PI/2,speed:0,height:0 };

// What stands in the way for each `kind` of stall, around the middle of its counter: customers come from +z, and the seller stands at -z. `w` is the width of the stall. `tall` things also stop the camera.
const KINDS = {
  frame:w=>[{ x:0,z:0,w,d:0.9 },{ x:0,z:-1.65,w,d:0.1,tall:true }],
  // With the crates and sacks that stand before it.
  counter:w=>[{ x:0,z:0.25,w,d:1.4 }],
  cot:w=>[{ x:0,z:0,w,d:0.7 }],
  ground:w=>[{ x:0,z:0,w,d:1 }],
  kiosk:w=>[{ x:0,z:-0.6,w,d:2.1,tall:true }],
  container:w=>[{ x:0,z:-1.6,w,d:4,tall:true },{ x:-0.2,z:0.7,w:2.1,d:0.54 }],
  car:w=>[{ x:0,z:-0.6,w,d:1.7 },{ x:0.6,z:0.73,w:2.7,d:0.62 }]
};
// Left to right in each row: -1 is the far side of the street and 1 the near one. `goods` are drawn by bazaar-goods.js and `sign` is what somebody has painted on cardboard.
// `seller` is [seed, whether it is a woman, age, what they do, more of their look], and `at` where they stand if it is not behind the middle of the counter.
export const STALLS = [
  { x:-27,side:-1,w:2.6,kind:'frame',goods:'socks',sign:'CIORAPI',cover:'#2f5f86',seller:[1201,false,57,'warm',{ hat:'flat cap',jacket:'coat',jacketColour:'#4a4036' }] },
  { x:-22.8,side:-1,w:3.2,kind:'frame',goods:'jeans',sign:'BLUGI',cover:'#a8392b',seller:[1303,true,33,'smoke',{ jacket:'denim',bottom:'jeans' }] },
  { x:-18.4,side:-1,w:1.9,kind:'cot',goods:'toys',sign:'JUCĂRII',seller:[1409,true,48,'cross',{ jacket:'padded',hat:'beanie' }] },
  { x:-14.4,side:-1,w:3.2,kind:'frame',goods:'leather',sign:'SCURTE DE PIELE',cover:'#4c7350',seller:[1511,false,36,'pockets',{ jacket:'leather',hat:'none',beard:'moustache' }] },
  { x:-9.4,side:-1,w:2.8,kind:'kiosk',goods:'packets',sign:'ȚIGĂRI · GUMĂ' },
  { x:-5.2,side:-1,w:2,kind:'ground',goods:'flowers',sign:'FLORI',seller:[1613,true,71,'sit',{ hat:'headscarf',jacket:'sheepskin vest',bottom:'skirt',build:'broad' }] },
  { x:0,side:-1,w:3.3,kind:'counter',goods:'apples',sign:'MERE',seller:[1709,false,63,'hips',{ hat:'cushma',jacket:'sheepskin vest' }] },
  { x:3.5,side:-1,w:3.3,kind:'counter',goods:'potatoes',sign:'BARABULE',seller:[1811,true,55,'stand',{ hat:'headscarf',jacket:'quilted',build:'broad' }] },
  { x:7,side:-1,w:3.3,kind:'counter',goods:'cabbage',sign:'VARZĂ',seller:[1907,false,49,'talk',{ hat:'beanie',jacket:'quilted' }] },
  { x:10.5,side:-1,w:3.3,kind:'counter',goods:'jars',sign:'MURĂTURI · BRÎNZĂ',seller:[2003,true,60,'cross',{ hat:'headscarf',jacket:'housecoat' }] },
  { x:15.6,side:-1,w:2.6,kind:'frame',goods:'sausages',sign:'CÎRNAȚI DE CASĂ',cover:'#a8392b',seller:[2111,false,44,'stand',{ hat:'none',jacket:'none',top:'checked shirt',build:'broad' }] },
  { x:20,side:-1,w:3,kind:'frame',goods:'kitchen',sign:'TERMOSURI · OALE',cover:'#c79a2e',seller:[2203,true,39,'warm',{ hat:'beret',jacket:'coat' }] },
  { x:25,side:-1,w:2.5,kind:'container',goods:'boxes',sign:'ANGRO · ОПТ',at:[1.75,0.2],seller:[2309,false,29,'note',{ jacket:'tracksuit',bottom:'track pants',footwear:'sneakers',hat:'none' }] },
  { x:-27.2,side:1,w:2.6,kind:'frame',goods:'cassettes',sign:'CASETE · КАССЕТЫ',cover:'#4c7350',seller:[2411,false,22,'pockets',{ jacket:'denim',hairStyle:'mullet',hat:'none' }] },
  { x:-22.8,side:1,w:3.2,kind:'frame',goods:'sneakers',sign:'ADIDAȘI',cover:'#2f5f86',seller:[2503,true,41,'seeds',{ jacket:'padded',hat:'none' }] },
  { x:-18.6,side:1,w:1.9,kind:'cot',goods:'galoshes',sign:'GALOȘI · КАЛОШИ',seller:[2609,false,52,'smoke',{ jacket:'quilted',hat:'ushanka' }] },
  { x:-14.4,side:1,w:3.2,kind:'frame',goods:'tracksuits',sign:'COSTUME SPORTIVE',cover:'#c79a2e',seller:[2707,true,30,'talk',{ jacket:'tracksuit',hat:'none' }] },
  { x:-10.2,side:1,w:1.9,kind:'cot',goods:'batteries',sign:'BATERII',seller:[2801,false,67,'behind',{ jacket:'blazer',hat:'flat cap' }] },
  { x:-6.2,side:1,w:1.7,kind:'kiosk',goods:'money',sign:'SCHIMB VALUTAR' },
  { x:-0.9,side:1,w:4.2,kind:'car',goods:'spares',sign:'PIESE',at:[-2.7,-0.3],seller:[2903,false,46,'pockets',{ jacket:'leather',hat:'flat cap' }] },
  { x:4.8,side:1,w:2.4,kind:'ground',goods:'tools',seller:[3011,false,69,'squat smoke',{ jacket:'padded',hat:'beanie' }] },
  { x:8.2,side:1,w:2.4,kind:'ground',goods:'attic',seller:[3109,true,66,'stand',{ jacket:'coat',hat:'beret' }] },
  { x:11.8,side:1,w:1.4,kind:'ground',goods:'seeds',sign:'RĂSĂRITĂ',seller:[3203,true,78,'sit seeds',{ hat:'headscarf',jacket:'sheepskin',bottom:'skirt',build:'broad' }] },
  { x:16,side:1,w:3.4,kind:'frame',goods:'carpets',sign:'COVOARE',cover:'#4c7350',seller:[3301,false,54,'hips',{ jacket:'sheepskin',hat:'none',beard:'moustache' }] },
  { x:20.6,side:1,w:3,kind:'frame',goods:'oilcloth',sign:'CLEIONCĂ LA METRU',cover:'#2f5f86',seller:[3407,true,50,'warm',{ jacket:'padded',hat:'beret' }] },
  { x:25.2,side:1,w:2.5,kind:'container',goods:'boxes',sign:'ZAHĂR · FĂINĂ · OREZ' }
].map(s=>({ ...s,z:STREET.z+s.side*ROW,turn:s.side<0 ? 0 : Math.PI }));

// A point of a stall in the coordinates of the world: the rows look at each other.
export const at = ({ x,z,side },dx,dz) => ({ x:x-side*dx,z:z-side*dz });
const wall = (x0,x1,z0,z1) => ({ x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,turn:0,tall:true });
// The roof over the four counters of the farmers stands on posts.
export const SHED = { left:-1.75,right:12.25,posts:[-1.75,1.75,5.25,8.75,12.25] };
export const LAMPS = [-20.6,-7.4,13.7,23].map((x,i)=>({ x,z:STREET.z+(i%2 ? 2.4 : -2.4) }));
export const solids = [
  ...STALLS.flatMap(s=>KINDS[s.kind](s.w).map(o=>({ ...o,...at(s,o.x,o.z),turn:0 }))),
  ...SHED.posts.map(x=>({ x,z:STREET.z-ROW+0.62,r:0.07 })),...LAMPS.map(p=>({ ...p,r:0.1 })),
  wall(-40,40,FENCE.far-0.2,FENCE.far),wall(-40,40,FENCE.near,FENCE.near+0.2),wall(HALL.x-HALL.w/2,HALL.x+HALL.w/2,STREET.z-HALL.d/2,STREET.z+HALL.d/2),
  ...[-1,1].map(s=>{ const edge = STREET.z+s*GATE.wide/2, out = s<0 ? FENCE.far : FENCE.near; return wall(GATE.x-0.1,GATE.x+0.1,Math.min(edge,out),Math.max(edge,out)); })
];

const seeded = n => () => (n = (n*16807)%2147483647)/2147483647;
function person(id,[seed,her,age,act,more],where) { const chance = seeded(seed); chance(); chance(); const look = stranger(chance,her); return { id:'bazaar-'+id,name:'bazaar-'+id,act,...where,look:{ ...look,...more,face:{ ...look.face,age } } }; }
// Whoever sits needs something to sit on, which bazaar.js puts there.
export const SELLERS = STALLS.filter(s=>s.seller).map(s=>({ ...person(s.goods,s.seller,{ ...at(s,...s.at ?? [0,s.kind==='frame' || s.kind==='counter' ? -0.95 : -0.85]),turn:s.turn+Math.PI }),...TALKS[s.goods] }));
const before = (goods,dx = 0) => { const s = STALLS.find(s=>s.goods===goods); return { ...at(s,dx,1.3),turn:s.turn }; };
export const CUSTOMERS = [
  person('buys-jeans',[4001,false,24,'scratch',{ jacket:'padded' }],before('jeans',0.4)),
  person('buys-apples',[4111,true,58,'point',{ jacket:'coat',hat:'beret' }],before('apples',-0.5)),
  person('buys-cassettes',[4211,true,19,'stand',{ jacket:'denim',bottom:'jeans' }],before('cassettes',0.3)),
  // These go from stall to stall and stay a while at each. They walk in straight lines, so from each stop they first step out to a line of their own in the middle of the street, or they would run into those who stand and buy.
  ...[['goes-1',[4303,true,45,'stand',{ jacket:'coat' }],'socks','cabbage','kitchen'],['goes-2',[4409,false,61,'behind',{ jacket:'sheepskin',hat:'cushma' }],'tools','sausages','attic'],['goes-3',[4507,true,28,'pockets',{ jacket:'leather' }],'tracksuits','sneakers','toys']]
    .map(([id,who,...stops],n)=>{
      const lane = ({ x,turn }) => ({ x,z:STREET.z+0.7*(n-1),turn,wait:0 }), all = stops.map((goods,i)=>({ ...before(goods,-0.6),wait:9+4*i })), [first,...rest] = all.flatMap((stop,i)=>[stop,lane(stop),lane(all[(i+1)%all.length])]);
      return person(id,who,{ ...first,walk:rest });
    })
];
