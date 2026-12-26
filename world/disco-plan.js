// The House of Culture on a Friday night in numbers: the square, the steps, the foyer and the hall, and who is where. No page or renderer here.
// It is a place of its own, where the trolleybus goes (../ride.js) and which has a page (../discoteca.html). It lies beyond the road of the trolleybus and east of the bazaar, where nothing else is, so all of them can be in one world.
import { credible,stranger } from '../people.js';
import { BENCH, TOP } from './seats.js';

// Everything below is in metres as one sees the house from the square: x goes along its front, z comes out of it towards the square, and the front wall is at z = 0. `PLACE` puts that into the world.
export const PLACE = { x:86,z:71,turn:-Math.PI/2 };
const C = Math.cos(PLACE.turn), S = Math.sin(PLACE.turn);
export const toWorld = (x,z) => ({ x:PLACE.x+C*x+S*z,z:PLACE.z-S*x+C*z });
export const toLocal = (x,z) => ({ x:C*(x-PLACE.x)-S*(z-PLACE.z),z:S*(x-PLACE.x)+C*(z-PLACE.z) });

// The floor inside lies `FLOOR` above the square, five steps up.
export const FLOOR = 0.75, STEPS = { count:5,run:0.36,from:3.2,half:9 }, PORCH = { half:10.2,deep:3.2 };
// These treads face along the local Z axis of the hall.
export function steps({ x,z,height,heading }) {
  const at = toLocal(x,z), out = at.z-STEPS.from;
  if (Math.abs(at.x)>STEPS.half || out < -0.9 || out>STEPS.run*STEPS.count+0.9) return;
  const c = Math.cos(heading-PLACE.turn), s = Math.sin(heading-PLACE.turn);
  return (across,behind) => {
    const d = (out+c*behind-s*across)/STEPS.run, edge = Math.round(d);
    const t = Math.max(0,Math.min(1,0.5+(d-edge)*STEPS.run/0.10));
    const n = Math.max(0,Math.min(STEPS.count,edge+t*t*(3-2*t)));
    return FLOOR*(1-n/STEPS.count)-height;
  };
}
export const HOUSE = { half:11,back:-28.2,tall:8.1,wall:0.4 };
export const FOYER = { half:9.6,near:-0.4,far:-6.4,tall:4.8 };
export const HALL = { half:9.6,near:-6.8,far:-22.8,tall:6.7 };
export const STAGE = { half:7,far:-27.6,high:0.95,tall:5.2 };
// The way in, and the two ways from the foyer into the hall.
export const DOOR = { x:0,half:0.95,tall:2.5 }, PASSAGES = [-5.6,5.6].map(x=>({ x,half:0.9,tall:2.4 }));
export const COLUMNS = [-8.3,-5,-1.85,1.85,5,8.3].map(x=>({ x,z:2.5,r:0.4 }));
// Lenin left in 1991. What he stood on is still here, and its lower step is as wide and as high as a bench: `ledge` is how deep.
export const PLINTH = { x:0,z:15.5,step:3.4,half:0.85,tall:2.1,seat:TOP,ledge:0.475 };
export const POSTS = [[-9.5,9.5],[9.5,9.5],[-9.5,22.5],[9.5,22.5]].map(([x,z])=>({ x,z }));
export const BOARD = { x:6.6,z:8.4,turn:-0.35,w:2.4 }, BENCHES = [[-6.4,20.5,0.12],[6.2,20.8,-0.1]].map(([x,z,turn])=>({ x,z,turn:Math.PI+turn }));
export const PARKED = [{ x:-13.4,z:7.5,turn:Math.PI/2-0.06,colour:'#7b2119' },{ x:-13.5,z:13.4,turn:Math.PI/2+0.04,colour:'#c9c4a6' }];
// In the hall: the ball, the speakers beside the stage, the desk on it, the bar, and the folding seats that were pushed to the wall.
export const BALL = { x:0,y:FLOOR+5.1,z:-14.6,r:0.34 };
export const SPEAKERS = [-7.6,7.6].map(x=>({ x,z:-22.1,w:1.3,d:1 }));
export const DESK = { x:0,z:-24.1,w:2.5,d:0.75 };
export const BAR = { x:-7.7,z:-11.4,w:0.75,d:4.4 };
// They are in fours, and only those that are `down` stay down: the springs of the others still hold.
export const SEATS = [-9.4,-12,-14.6,-17.2].map((z,n)=>({ x:9.15,z,w:2.2,down:[0,1,2,3].filter(i=>n===1 || (i+n)%3===0) }));
export const CLOAKS = { x:6.1,near:-0.9,far:-5,d:0.6 };
export const TRUSS = [-10.4,-19.4].map(z=>({ z,y:FLOOR+5.7,half:6.5 }));

export const ARRIVE = { ...toWorld(-3.4,26),heading:PLACE.turn,speed:0,height:0 };

const wall = (x0,x1,z0,z1,more = {}) => ({ x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0,turn:0,tall:true,...more });
// A wall along x between two depths, with doors in it.
const pierced = (x0,x1,z0,z1,doors) => { const all = []; let from = x0; for (const { x,half } of doors) { all.push(wall(from,x-half,z0,z1)); from = x+half; } return [...all,wall(from,x1,z0,z1)]; };
// The upper step and the block, and the ledge around them on each side.
const plinth = () => { const { x,z,step,ledge } = PLINTH, out = (step-ledge)/2; return [{ x,z,w:step-2*ledge,d:step-2*ledge,turn:0 },...[0,1,2,3].map(k=>({ x:x+out*Math.sin(k*Math.PI/2),z:z+out*Math.cos(k*Math.PI/2),w:k%2 ? step-2*ledge : step,d:ledge,turn:k*Math.PI/2,seat:{ high:TOP,back:0.03,long:k%2 ? 0.9 : 1.2,does:'așază-te pe soclu' } }))]; };
const { half:W,back,wall:T } = HOUSE;
const blocks = [
  ...pierced(-W,W,-T,0,[DOOR]),...pierced(-W+T,W-T,HALL.near,FOYER.far,PASSAGES),
  wall(-W,-FOYER.half,back,-T),wall(FOYER.half,W,back,-T),wall(-W,W,back-T,HALL.far),
  // What closes the sides of the porch, and the fence from the house to the end of the ground on both sides.
  ...[-1,1].flatMap(s=>[wall(Math.min(s*STEPS.half,s*PORCH.half),Math.max(s*STEPS.half,s*PORCH.half),0,5,{ tall:false }),wall(Math.min(s*W,s*17),Math.max(s*W,s*17),-0.1,0,{ tall:false })]),
  ...COLUMNS,...plinth(),...POSTS.map(p=>({ ...p,r:0.16 })),
  { x:BOARD.x,z:BOARD.z,w:BOARD.w+0.2,d:0.24,turn:BOARD.turn,tall:true },...BENCHES.map(b=>({ ...b,w:1.9,d:0.6,seat:BENCH })),...PARKED.map(({ x,z,turn })=>({ x,z,turn,w:4.2,d:1.7 })),
  ...SPEAKERS.map(s=>({ ...s,turn:0,tall:true })),{ x:BAR.x,z:BAR.z,w:BAR.w,d:BAR.d,turn:0 },{ x:-9.2,z:BAR.z-BAR.d/2-0.1,w:2.4,d:0.1,turn:0 },
  ...SEATS.map(({ x,z,w,down })=>({ x,z,w,d:0.6,turn:-Math.PI/2,seat:{ high:TOP,back:0.06,spots:down.map(i=>w*((i+0.5)/4-0.5)),apart:0.4,does:'așază-te pe scaun' } })),{ x:CLOAKS.x,z:(CLOAKS.near+CLOAKS.far)/2,w:CLOAKS.d,d:CLOAKS.near-CLOAKS.far+0.9,turn:0 },{ x:8,z:CLOAKS.far-0.4,w:3.4,d:0.1,turn:0,tall:true }
];
// Seen from above in the world, as walk.js wants them.
export const solids = blocks.map(s=>({ ...s,...toWorld(s.x,s.z),...(s.r===undefined && { turn:(s.turn ?? 0)+PLACE.turn }) }));

const smooth = v => { const t = Math.min(1,Math.max(0,v)); return t*t*(3-2*t); };
export const within = ({ x,z },room) => Math.abs(x)<room.half && z<=room.near+0.4 && z>=room.far-0.4;
// How high the ground is: the square, the steps, and the floor behind them.
export function floorAt(x,z) {
  const at = toLocal(x,z), out = at.z-STEPS.from; if (Math.abs(at.x)>(at.z>0 ? PORCH.half : W)) return { height:0 };
  return { height:FLOOR*Math.min(1,Math.max(0,1-out/(STEPS.count*STEPS.run))) };
}
// How far one is inside: 0 on the square, 0.5 in the foyer, 1 in the hall. The light and the sound go by this.
export function depth(x,z) { const at = toLocal(x,z); return Math.abs(at.x)>W || at.z<back ? 0 : 0.5*smooth((0.9-at.z)/1.8)+0.5*smooth((FOYER.far+0.5-at.z)/1.4); }
const corners = [toWorld(-15.8,back),toWorld(15,29)];
export const BOUNDS = { left:Math.min(...corners.map(c=>c.x)),right:Math.max(...corners.map(c=>c.x)),far:Math.min(...corners.map(c=>c.z)),near:Math.max(...corners.map(c=>c.z)),floorAt };

// What really lights something: [x, height, z], colour, how strong, how far, and the depth at which it does. Four of them burn at once, those that matter most where one stands. The sign counts from afar too, because it is what lies in the puddles.
export const LAMPS = [
  ...POSTS.map(p=>({ at:[p.x,6.7,p.z-1.2],colour:'#ffb468',power:34,reach:24,from:-1,to:0.4 })),
  { at:[0,5.6,4.6],colour:'#ff4a86',power:15,reach:42,from:-1,to:0.45,pull:3 },{ at:[-6.5,3.9,1.2],colour:'#ffb872',power:9,reach:9,from:-1,to:0.7 },{ at:[6.5,3.9,1.2],colour:'#ffb872',power:9,reach:9,from:-1,to:0.7 },
  { at:[0,FLOOR+3.9,-3.4],colour:'#ffcf96',power:24,reach:14,from:0.02,to:0.93 },{ at:[7.6,FLOOR+2.6,-3],colour:'#ffc27e',power:6,reach:7,from:0.02,to:0.93 },
  { at:[-8.2,FLOOR+2.5,-11.4],colour:'#ff9a4a',power:7,reach:8,from:0.5,to:2 },{ at:[0,FLOOR+3.6,-24.6],colour:'#6a5cff',power:20,reach:13,from:0.5,to:2,show:'mid' },
  { at:[-6.4,FLOOR+2.1,-20.6],colour:'#ff2f3f',power:16,reach:14,from:0.5,to:2,show:'bass' },{ at:[6.4,FLOOR+2.1,-20.6],colour:'#ff2f3f',power:16,reach:14,from:0.5,to:2,show:'bass' }
];

const seeded = n => () => (n = (n*16807)%2147483647)/2147483647;
const BRIGHT = ['#d8d3c6','#b5304a','#2f6fb0','#d9a52c','#3f8f6a','#7a3f9a','#d8769a','#1c1b1e','#e2e0da','#e0662c'];
// The same people as everywhere, only dressed for a Friday night: the coats hang in the foyer.
function dressed(seed,her,age,more = {}) {
  const chance = seeded(seed); chance(); chance(); const look = stranger(chance,her), any = list => list[Math.floor(chance()*list.length)];
  const bottom = her ? any(['skirt','skirt','jeans','trousers','plaid skirt']) : any(['jeans','jeans','trousers','track pants']);
  return credible({ ...look,hat:'none',jacket:any(['none','none','none','none','denim',her ? 'cardigan' : 'leather']),jacketColour:any(['#4d6076','#26282e','#1c1816','#7d8790']),top:any(her ? ['tee','tee','turtleneck','striped shirt'] : ['tee','tee','shirt','striped shirt','checked shirt']),shirt:any(BRIGHT),
    bottom,trousers:bottom==='track pants' ? '#1c2b45' : any(['#23262d','#37424f','#566473','#1d1a1c','#4a2c1a']),footwear:her ? any(['shoes','boots','sneakers']) : any(['sneakers','sneakers','shoes']),shoes:any(['#141111','#cfc9ba','#d8d3c6','#2a1c14']),...more,face:{ ...look.face,age } });
}
const person = (id,seed,her,age,at,more) => ({ id:'disco-'+id,name:'disco-'+id,her,seed,look:dressed(seed,her,age,more),...at });
// Friends dance in a ring and look at each other. The girls have put their bags down in the middle.
export const RINGS = [{ id:'class',x:-5.5,z:-18.9,r:1.2,who:[[8513,true,18],[8609,false,18],[8707,true,19],[8803,false,19]] },{ id:'bags',x:-2.9,z:-11.4,r:1.2,who:[[7001,true,19],[7103,true,21],[7207,true,18],[7309,true,20]] },{ id:'lads',x:3.2,z:-18.3,r:1.25,who:[[7411,false,20],[7507,false,23],[7603,false,19]] },{ id:'mixed',x:3.6,z:-11.2,r:1.15,who:[[7703,true,22],[7817,false,24],[7919,true,23]] }];
const inRing = ({ id,x,z,r,who }) => who.map(([seed,her,age],i)=>{ const a = 2*Math.PI*(i+0.15*((seed>>3)%3-1))/who.length+0.5; return person(`${id}-${i+1}`,seed,her,age,{ ring:id,x:x+r*Math.sin(a),z:z+r*Math.cos(a),turn:a }); });
// Two who dance with each other. While the song is one for couples they hold each other and go round on a small circle.
export const PAIRS = [{ id:'pair-a',x:-1.7,z:-18.1,he:[8009,false,24],she:[8101,true,22] },{ id:'pair-b',x:-2.7,z:-21,he:[8209,false,27],she:[8311,true,25] },{ id:'pair-c',x:6.2,z:-14.7,he:[8419,false,23],she:[8429,true,21] }];
export const DANCERS = [...RINGS.flatMap(inRing),...PAIRS.flatMap(({ id,x,z,he,she })=>[he,she].map((who,i)=>person(`${id}-${i ? 'she' : 'he'}`,...who,{ pair:id,led:!!i,x,z:z+(i ? 0.42 : -0.42),turn:i ? 0 : Math.PI })))];
export const DJ = person('dj',9001,false,26,{ x:0,z:-24.85,turn:Math.PI,up:STAGE.high,plays:true },{ hairStyle:'mullet',jacket:'denim',jacketColour:'#26282e',top:'tee',shirt:'#e2e0da',beard:'stubble' });
export const OTHERS = [
  DJ,
  person('barman',9103,false,38,{ x:-8.75,z:-11.2,turn:-Math.PI/2,act:'hips' },{ jacket:'none',top:'shirt',shirt:'#e2e0da',beard:'moustache',bottom:'trousers' }),
  person('at-bar',9203,false,25,{ x:-6.95,z:-10.4,turn:Math.PI/2+0.5,act:'drink' },{ jacket:'leather' }),person('at-bar-2',9311,true,24,{ x:-6.75,z:-11.7,turn:Math.PI/2-0.3,act:'talk' }),
  person('sits',9403,true,20,{ x:9.21,z:-12.275,turn:Math.PI/2,act:'sit',sway:0.4 }),person('sits-2',9511,true,21,{ x:9.21,z:-11.725,turn:Math.PI/2,act:'sit talk' }),person('leans',9601,false,18,{ x:8.55,z:-19.2,turn:Math.PI/2+0.3,act:'pockets' }),
  person('cloaks',9709,true,63,{ x:7.1,z:-3.1,turn:Math.PI/2,act:'cross' },{ jacket:'housecoat',jacketColour:'#3a4a7a',bottom:'skirt',build:'classic',shape:{ weight:60 },hairStyle:'bun',hair:'#8d8a86' }),
  person('smokes',9803,false,22,{ x:-3.4,z:1.05,turn:Math.PI,act:'smoke' },{ jacket:'leather',jacketColour:'#1c1816' }),person('smokes-2',9907,true,21,{ x:-4.1,z:1.85,turn:-1.05,act:'talk' },{ jacket:'padded',jacketColour:'#6e1f2c' }),person('smokes-3',10007,false,23,{ x:-2.8,z:1.95,turn:0.88,act:'pockets' },{ jacket:'denim',jacketColour:'#4d6076' }),
  person('plinth',10103,true,19,{ x:-0.45,z:PLINTH.z+PLINTH.step/2-0.27,turn:Math.PI,act:'sit talk' },{ jacket:'padded',jacketColour:'#26407c',bottom:'jeans' }),person('plinth-2',10211,false,20,{ x:0.4,z:PLINTH.z+PLINTH.step/2-0.27,turn:Math.PI-0.25,act:'sit' },{ jacket:'padded',jacketColour:'#33343c',hat:'beanie' })
];
export const PEOPLE = [...DANCERS,...OTHERS];
// Where somebody's feet are in the world, with the height of what they stand on.
export const stands = ({ x,z,turn,up = 0 }) => { const at = toWorld(x,z); return { ...at,heading:turn+PLACE.turn,height:floorAt(at.x,at.z).height+up }; };
