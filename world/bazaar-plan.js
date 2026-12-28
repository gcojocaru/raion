// The open-air bazaar in numbers: one street of stalls between two fences, from the small square behind the gate to the hall at its end, and who stands where. No page or renderer here.
// It is a place of its own, where the trolleybus goes (../ride.js) and which has a page (../bazaar.html). It lies beyond the road of the trolleybus, where the yard, the stairs, the flat and the shop have nothing, so all of them can be in one world.
import { credible,stranger } from '../people.js';
import { TALKS } from './bazaar-talk.js';

// The street runs along x. The counters of both rows are `ROW` from its middle, and customers walk between them.
// The far fence stands on the pavement of the road, right behind the shelter of the stop, and the gate is in it. So one gets off before the gate, and there is no ground outside that belongs to nobody. `left` of the fences is where the square behind the gate ends.
export const STREET = { z:63.2,left:-37.6,right:29 }, ROW = 2.9, FENCE = { far:55.9,near:70.5,left:-37.6 }, GATE = { x:-32.6,wide:5 }, HALL = { x:34,w:10,d:13 };
// The pavement from the road to the fence: from the newspapers to where it is dug up.
export const PAVEMENT = { left:-46.2,right:-28.2,far:51.5 };
export const BOUNDS = { left:PAVEMENT.left+0.3,right:STREET.right,far:PAVEMENT.far+0.4,near:FENCE.near-0.3 };
// Heading 0 looks along -z. One comes from the road, and the street of stalls is on the left behind the gate.
export const ARRIVE = { x:-33.6,z:53.7,heading:Math.PI+0.3,speed:0,height:0 };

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
// `near` is a counter that one gets right up to: only the barrels or crates before it stand in the way.
export const BARRELS = [-1.38,1.38].map(x=>({ x,z:0.74,w:0.46,d:0.46 })), APPLE_CRATES = [-1.36,1.36].map(x=>({ x,z:0.72,w:0.56,d:0.42 })), CABBAGE_BIN = [{ x:1.24,z:0.78,w:0.66,d:0.46 }];
// `seller` is [seed, whether it is a woman, age, what they do, more of their look], and `at` where they stand if it is not behind the middle of the counter.
export const STALLS = [
  { x:-27,side:-1,w:2.6,kind:'frame',goods:'socks',sign:'CIORAPI',cover:'#2f5f86',seller:[1201,false,57,'warm',{ hat:'flat cap',jacket:'coat',jacketColour:'#4a4036' }] },
  { x:-22.8,side:-1,w:3.2,kind:'frame',goods:'jeans',sign:'BLUGI',cover:'#a8392b',seller:[1303,true,33,'smoke',{ jacket:'denim',bottom:'jeans' }] },
  { x:-18.4,side:-1,w:1.9,kind:'cot',goods:'toys',sign:'JUCĂRII',seller:[1409,true,48,'cross',{ jacket:'padded',hat:'beanie' }] },
  { x:-14.4,side:-1,w:3.2,kind:'frame',goods:'leather',sign:'SCURTE DE PIELE',cover:'#4c7350',seller:[1511,false,36,'pockets',{ jacket:'leather',hat:'none',beard:'moustache' }] },
  { x:-9.4,side:-1,w:2.8,kind:'kiosk',goods:'packets',sign:'ȚIGĂRI · GUMĂ',tone:'#4f6b58',ink:'#a3271c',ads:['marlboro','cola'],notes:['debt','glass'],barred:true,seed:311 },
  { x:-5.2,side:-1,w:2,kind:'ground',goods:'flowers',sign:'FLORI',seller:[1613,true,71,'sit',{ hat:'headscarf',jacket:'sheepskin vest',bottom:'skirt',build:'classic',shape:{ weight:60 } }] },
  { x:0,side:-1,w:3.3,kind:'counter',goods:'apples',sign:'MERE',near:APPLE_CRATES,at:[0.98,-0.95],seller:[1709,false,63,'hips',{ hat:'cushma',jacket:'sheepskin vest' }] },
  { x:3.5,side:-1,w:3.3,kind:'counter',goods:'potatoes',sign:'BARABULE',seller:[1811,true,55,'stand',{ hat:'headscarf',jacket:'quilted',build:'classic',shape:{ weight:75 } }] },
  { x:7,side:-1,w:3.3,kind:'counter',goods:'cabbage',sign:'VARZĂ',near:CABBAGE_BIN,at:[-0.35,-0.95],seller:[1907,false,49,'talk',{ hat:'beanie',jacket:'quilted' }] },
  { x:10.5,side:-1,w:3.3,kind:'counter',goods:'jars',sign:'MURĂTURI · BRÎNZĂ',near:BARRELS,at:[0.95,-0.95],seller:[2003,true,60,'cross',{ hat:'headscarf',jacket:'housecoat' }] },
  { x:15.6,side:-1,w:2.6,kind:'frame',goods:'sausages',sign:'CÎRNAȚI DE CASĂ',cover:'#a8392b',at:[0.22,-0.75],seller:[2111,false,44,'stand',{ hat:'none',jacket:'none',top:'checked shirt',build:'broad',shape:{ weight:70 } }] },
  { x:20,side:-1,w:3,kind:'frame',goods:'kitchen',sign:'TERMOSURI · OALE',cover:'#c79a2e',at:[0.9,-0.8],seller:[2203,true,39,'warm',{ hat:'beret',jacket:'coat' }] },
  { x:25,side:-1,w:2.5,kind:'container',goods:'boxes',sign:'ANGRO · ОПТ',at:[1.75,0.2],seller:[2309,false,29,'note',{ jacket:'tracksuit',bottom:'track pants',footwear:'sneakers',hat:'none' }] },
  { x:-27.2,side:1,w:2.6,kind:'frame',goods:'cassettes',sign:'CASETE · КАССЕТЫ',cover:'#4c7350',seller:[2411,false,22,'pockets',{ jacket:'denim',hairStyle:'mullet',hat:'none' }] },
  { x:-22.8,side:1,w:3.2,kind:'frame',goods:'sneakers',sign:'ADIDAȘI',cover:'#2f5f86',seller:[2503,true,41,'seeds',{ jacket:'padded',hat:'none' }] },
  { x:-18.6,side:1,w:1.9,kind:'cot',goods:'galoshes',sign:'GALOȘI · КАЛОШИ',at:[-0.42,-0.85],seller:[2609,false,52,'smoke',{ jacket:'quilted',hat:'ushanka' }] },
  { x:-14.4,side:1,w:3.2,kind:'frame',goods:'tracksuits',sign:'COSTUME SPORTIVE',cover:'#c79a2e',seller:[2707,true,30,'talk',{ jacket:'tracksuit',bottom:'track pants',footwear:'sneakers',hat:'none' }] },
  { x:-10.2,side:1,w:1.9,kind:'cot',goods:'batteries',sign:'BATERII',seller:[2801,false,67,'behind',{ jacket:'blazer',hat:'flat cap' }] },
  { x:-6.2,side:1,w:1.7,kind:'kiosk',goods:'money',sign:'SCHIMB VALUTAR',tone:'#4d6a80',seed:317 },
  { x:-0.9,side:1,w:4.2,kind:'car',goods:'spares',sign:'PIESE',at:[-2.7,-0.3],seller:[2903,false,46,'pockets',{ jacket:'leather',hat:'flat cap' }] },
  { x:4.8,side:1,w:2.4,kind:'ground',goods:'tools',seller:[3011,false,69,'squat smoke',{ jacket:'padded',hat:'beanie' }] },
  { x:8.2,side:1,w:2.4,kind:'ground',goods:'attic',seller:[3109,true,66,'stand',{ jacket:'coat',hat:'beret' }] },
  { x:11.8,side:1,w:1.4,kind:'ground',goods:'seeds',sign:'RĂSĂRITĂ',seller:[3203,true,78,'sit seeds',{ hat:'headscarf',jacket:'sheepskin',bottom:'skirt',build:'classic',shape:{ weight:50 } }] },
  { x:16,side:1,w:3.4,kind:'frame',goods:'carpets',sign:'COVOARE',cover:'#4c7350',seller:[3301,false,54,'hips',{ jacket:'sheepskin',hat:'none',beard:'moustache' }] },
  { x:20.6,side:1,w:3,kind:'frame',goods:'oilcloth',sign:'CLEIONCĂ LA METRU',cover:'#2f5f86',seller:[3407,true,50,'warm',{ jacket:'padded',hat:'beret' }] },
  { x:25.2,side:1,w:2.5,kind:'container',goods:'boxes',sign:'ZAHĂR · FĂINĂ · OREZ' }
].map(s=>({ ...s,z:STREET.z+s.side*ROW,turn:s.side<0 ? 0 : Math.PI }));

// A point of a stall in the coordinates of the world: the rows look at each other.
export const at = ({ x,z,side },dx,dz) => ({ x:x-side*dx,z:z-side*dz });
// Out from behind a counter one goes around its end, the one that is nearer to the stall `to`.
export function roundCounter(id,to) { const s = STALLS.find(s=>'bazaar-'+s.goods===id); if (!s) return []; const way = Math.sign(to.x-s.x) || 1, x = s.x+way*(s.w/2+0.42); return [{ x,z:s.z+0.9*s.side },{ x,z:s.z-1.4*s.side }]; }
const wall = (x0,x1,z0,z1) => ({ x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,turn:0,tall:true });
// The roof over the four counters of the farmers stands on posts.
export const SHED = { left:-1.75,right:12.25,posts:[-1.75,1.75,5.25,8.75,12.25] };
// The posts, each with the side of the street it stands on. The first lights the square and has the loudspeaker.
export const LAMPS = [[-29.1,1],[-25.05,-1],[-7.4,1],[13.7,-1],[23,1]].map(([x,side])=>({ x,z:STREET.z+2.4*side }));
// A wire that hangs through by `sag` between two points, and where it is after `t` of the way, 0 to 1. The first runs from the gate to the first post.
export const hangs = (a,b,sag,t) => a.map((v,d)=>v+(b[d]-v)*t-(d===1 ? 4*sag*t*(1-t) : 0));
export const WIRES = [[GATE.x,3.75,FENCE.far],...LAMPS.map(({ x,z })=>[x,5.9,z]),[HALL.x-HALL.w/2,4.9,STREET.z]], SAG = 0.6;

// What else stands around: drawn by bazaar-things.js, each looking along +z before it is turned. The footprint of each kind is [across, deep] in metres, or the radius of something round. Without one it is in nobody's way.
const TAKES = { cart:[3.3,1.5],shafts:[1.9,1],weigh:[1.2,0.7],pump:0.3,bales:[1.5,0.8],boxes:[1.6,0.8],pallet:[1.3,1.1],rail:[1.7,0.6],bottles:[1.5,0.9],sacks:[1.6,0.8],barrels:[1.7,0.8],crates:[1.5,0.9],wood:[1.5,0.7],drum:0.32,fitting:[1.05,0.95],mirror:[0.55,0.3],high:0.36,handcart:[0.5,0.5],bin:0.22,carton:null,wc:[1.4,1.5],dumpster:[2,1.25],radiators:[1.5,0.6],furniture:[2.9,0.7],bicycle:[1.7,0.45],rolls:[1.4,0.6],dug:[3.2,3.5],notices:null,posters:null };
const F = FENCE.far, N = FENCE.near, W = FENCE.left, BACK = Math.PI;
export const THINGS = [
  // The square behind the gate. Right across from it a cart from a village, its shafts on the ground, because the horse is somewhere behind the hall.
  { kind:'cart',x:-32.4,z:67.9,turn:BACK-0.06,sign:'BOSTANI' },{ kind:'shafts',x:-35,z:67.75,turn:BACK-0.06 },
  { kind:'weigh',x:W+0.75,z:58.3,turn:Math.PI/2,sign:'CÎNTAR DE CONTROL' },{ kind:'notices',x:W+0.12,z:61.6,turn:Math.PI/2,sign:'ANUNȚURI · ОБЪЯВЛЕНИЯ' },{ kind:'pump',x:W+0.8,z:64.7,turn:Math.PI/2 },{ kind:'bin',x:W+0.45,z:66,turn:0 },{ kind:'sacks',x:W+1.3,z:N-0.7,turn:BACK },
  // Between the stalls: where one tries on jeans, sees oneself in leather, stands in new shoes, and eats standing.
  { kind:'fitting',x:-20.35,z:59.7,turn:0 },{ kind:'mirror',x:-16.75,z:60.1,turn:0.15 },{ kind:'carton',x:-23.95,z:64.75,turn:0 },{ kind:'high',x:17.75,z:60.7,turn:0 },
  { kind:'handcart',x:-24.2,z:61.45,turn:0.4 },{ kind:'handcart',x:-12.1,z:66,turn:BACK-0.3 },{ kind:'handcart',x:13.4,z:65.8,turn:BACK+0.4 },
  // Behind the far row, against the fence: what does not fit on a counter.
  { kind:'bales',x:-26.4,z:F+0.7,turn:0.05 },{ kind:'boxes',x:-23.4,z:F+0.65,turn:0 },{ kind:'pallet',x:-18.6,z:F+0.9,turn:0.08 },{ kind:'rail',x:-14.6,z:F+0.75,turn:0 },{ kind:'bales',x:-11.9,z:F+0.7,turn:-0.1 },{ kind:'bottles',x:-9.2,z:F+0.7,turn:0 },{ kind:'crates',x:-5.4,z:F+0.75,turn:0.06 },
  { kind:'sacks',x:-0.2,z:F+0.7,turn:0 },{ kind:'crates',x:3.2,z:F+0.7,turn:-0.05 },{ kind:'barrels',x:7.4,z:F+0.7,turn:0 },{ kind:'barrels',x:10.6,z:F+0.7,turn:0.1 },{ kind:'wood',x:15.2,z:F+0.6,turn:0 },{ kind:'boxes',x:19.4,z:F+0.65,turn:0.04 },{ kind:'wc',x:27.9,z:F+1,turn:0,sign:'WC' },
  // Behind the near row. Those who sell from the ground have their backs to the fence and a drum with a fire in it.
  { kind:'boxes',x:-27.2,z:N-0.65,turn:BACK },{ kind:'boxes',x:-22.4,z:N-0.65,turn:BACK+0.05 },{ kind:'pallet',x:-18.4,z:N-0.9,turn:BACK },{ kind:'bales',x:-14.2,z:N-0.7,turn:BACK },{ kind:'crates',x:-10.2,z:N-0.7,turn:BACK },{ kind:'bottles',x:-4.2,z:N-0.7,turn:BACK },
  { kind:'bicycle',x:1.9,z:N-0.4,turn:BACK },{ kind:'radiators',x:4.4,z:N-0.6,turn:BACK },{ kind:'drum',x:6.5,z:68.2,turn:0 },{ kind:'furniture',x:8.6,z:N-0.55,turn:BACK },{ kind:'sacks',x:12.4,z:N-0.7,turn:BACK },{ kind:'rolls',x:15.6,z:N-0.5,turn:BACK },{ kind:'bales',x:18.6,z:N-0.7,turn:BACK+0.1 },{ kind:'boxes',x:21.4,z:N-0.65,turn:BACK },{ kind:'dumpster',x:27.7,z:N-0.9,turn:BACK },{ kind:'bin',x:27.2,z:STREET.z-1.9,turn:0 },
  // On the pavement. Whoever dug it up has put a board before the hole and gone home.
  { kind:'posters',x:-28.85,z:F-0.32,turn:BACK },{ kind:'dug',x:PAVEMENT.right+1.6,z:53.85,turn:0 }
];
// The cardboard one stands on in new shoes: how wide and deep it is, and how high. Whoever steps on it stands that much higher, from a hand's width before its edge.
export const CARTON = [1.02,0.74,0.022];
const carton = THINGS.find(t=>t.kind==='carton'), EDGE = 0.14;
export function raised(x,z) {
  const c = Math.cos(carton.turn), s = Math.sin(carton.turn), dx = x-carton.x, dz = z-carton.z, off = Math.max(Math.abs(dx*c-dz*s)-CARTON[0]/2,Math.abs(dx*s+dz*c)-CARTON[1]/2,0);
  return CARTON[2]*Math.max(0,1-off/EDGE);
}
const takes = ({ kind,x,z,turn }) => { const size = TAKES[kind]; return size===null ? [] : [Array.isArray(size) ? { x,z,w:size[0],d:size[1],turn,...(['wc','fitting','furniture'].includes(kind) && { tall:true }) } : { x,z,r:size }]; };
// The kiosk with the newspapers closes the pavement on the other side. It looks at the stop.
export const PRESS = { x:PAVEMENT.left-0.42,z:53.65,w:3.3,turn:Math.PI/2,goods:'press',sign:'ZIARE · ГАЗЕТЫ',tone:'#7a3f34',ink:'#1f3f6a',ads:['novosti','makler'],notes:['read'],seed:313 };
export const solids = [
  ...STALLS.flatMap(s=>(s.near ? [{ x:0,z:0,w:s.w,d:0.9 },...s.near] : KINDS[s.kind](s.w)).map(o=>({ ...o,...at(s,o.x,o.z),turn:0 }))),
  // The crate with the pots, at the end of their stall (pot-plan.js).
  ...STALLS.filter(s=>s.goods==='kitchen').map(s=>({ ...at(s,1.98,0.12),w:0.64,d:0.95,turn:0 })),
  ...SHED.posts.map(x=>({ x,z:STREET.z-ROW+0.62,r:0.07 })),...LAMPS.map(p=>({ ...p,r:0.1 })),...THINGS.flatMap(takes),
  wall(PRESS.x-1.6,PRESS.x+0.42,PRESS.z-PRESS.w/2,PRESS.z+PRESS.w/2),
  wall(PRESS.x-2,GATE.x-GATE.wide/2,FENCE.far-0.2,FENCE.far),wall(GATE.x+GATE.wide/2,40,FENCE.far-0.2,FENCE.far),wall(FENCE.left,40,FENCE.near,FENCE.near+0.2),wall(FENCE.left-0.2,FENCE.left,FENCE.far-0.2,FENCE.near+0.2),
  wall(HALL.x-HALL.w/2,HALL.x+HALL.w/2,STREET.z-HALL.d/2,STREET.z+HALL.d/2)
];

const seeded = n => () => (n = (n*16807)%2147483647)/2147483647;
function person(id,[seed,her,age,act,more],where) { const chance = seeded(seed); chance(); chance(); const look = stranger(chance,her); return { id:'bazaar-'+id,name:'bazaar-'+id,act,...where,look:credible({ ...look,...more,face:{ ...look.face,age } }) }; }
// Whoever sits needs something to sit on, which bazaar.js puts there.
export const SELLERS = STALLS.filter(s=>s.seller).map(s=>({ ...person(s.goods,s.seller,{ ...at(s,...s.at ?? [0,s.kind==='frame' || s.kind==='counter' ? -0.95 : -0.85]),turn:s.turn+Math.PI }),...TALKS[s.goods] }));
const before = (goods,dx = 0) => { const s = STALLS.find(s=>s.goods===goods); return { ...at(s,dx,1.3),turn:s.turn }; };
export const CUSTOMERS = [
  person('buys-jeans',[4001,false,24,'scratch',{ jacket:'padded' }],before('jeans',1.25)),
  person('buys-apples',[4111,true,58,'point',{ jacket:'coat',hat:'beret' }],before('apples',-0.8)),
  person('buys-cassettes',[4211,true,19,'stand',{ jacket:'denim',bottom:'jeans' }],before('cassettes',0.3)),
  // The man with the cart, the old one who stands in the smoke of the grill with his own bread, and one who waits for the trolleybus.
  person('cart',[4603,false,64,'smoke',{ hat:'cushma',jacket:'sheepskin vest' }],{ x:-30.1,z:67.1,turn:Math.PI-0.4 }),
  { ...person('smoke',[4703,false,74,'plate',{ jacket:'coat',jacketColour:'#4b4a44',hat:'cushma',beard:'moustache',build:'classic',shape:{ weight:45 } }],{ x:17.3,z:61.2,turn:0.82 }),...TALKS.smoke },
  // They have bought a carpet and are not of one mind about its colour, until it is at the gate (carry-plan.js).
  { ...person('wife',[5003,true,49,'scold',{ jacket:'coat',jacketColour:'#7a3040',hat:'beret' }],{ ...at(STALLS.find(s=>s.goods==='carpets'),1.05,1.45),turn:Math.PI+0.35 }),line:TALKS.wife.all,until:'carpet_carried' },
  { ...person('husband',[5107,false,53,'hips',{ jacket:'padded',hat:'flat cap',beard:'moustache' }],{ ...at(STALLS.find(s=>s.goods==='carpets'),1.75,1.5),turn:Math.PI-0.5 }),line:TALKS.husband.all,until:'carpet_carried' },
  person('waits',[4801,true,52,'watch',{ jacket:'coat',hat:'headscarf' }],{ x:-41,z:52.9,turn:0.3 }),
  // These go from stall to stall and stay a while at each. They walk in straight lines, so from each stop they first step out to a line of their own in the middle of the street, or they would run into those who stand and buy.
  ...[['goes-1',[4303,true,45,'stand',{ jacket:'coat' }],'socks','potatoes','kitchen'],['goes-2',[4409,false,61,'behind',{ jacket:'sheepskin',hat:'cushma' }],'tools','sausages','attic'],['goes-3',[4507,true,28,'pockets',{ jacket:'leather' }],'tracksuits','sneakers','toys']]
    .map(([id,who,...stops],n)=>{
      const lane = ({ x,turn }) => ({ x,z:STREET.z+0.7*(n-1),turn,wait:0 }), all = stops.map((goods,i)=>({ ...before(goods,-0.6),wait:9+4*i })), [first,...rest] = all.flatMap((stop,i)=>[stop,lane(stop),lane(all[(i+1)%all.length])]);
      return person(id,who,{ ...first,walk:rest });
    })
];
