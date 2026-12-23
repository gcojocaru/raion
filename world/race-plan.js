// The race to the shop in numbers: the way round, the door, who runs which way, and what the place decides. No page or renderer here.
// In a chapter with `mud` (chapter.js) the grass and the earth slow and throw whoever runs over them, and the asphalt and the slabs do not.

export const LAMP = { x:-30,z:-10.6 }, FROM = { x:-28.6,z:-9,heading:-1.92 };
export const DOOR = { x:38.4,z:20.1 }, SILL = 0.18;
// The way round: along the drive between the parked cars, down the road and up to the door.
export const ROUND = [[-27.8,-11.6],[-25,-13.2],[6,-13.4],[9.5,-15.6],[15,-15.6],[25,-14.5],[30.5,-9],[31.2,4],[34.8,9],[35.4,14.5],[36.8,18.6],[38.4,19.2]];
// The straight way, through the mud.
export const DIRECT = [[-28.6,-9],[13.8,5.2],[33,16],[38.4,19.2]];
// How firm the ground is, 0 to 1, from the plan of it (district.js): asphalt and slabs.
export const firm = ([asphalt,,slabs]) => Math.max(asphalt,slabs);
// Along the nearer of the two ways: the point to run at, a few steps further on, and how many metres are left to the door.
const AHEAD = 5;
export function onward({ x,z },ahead = AHEAD) {
  let best = null;
  for (const way of [DIRECT,ROUND]) for (let i=1;i<way.length;i++) {
    const [ax,az] = way[i-1], dx = way[i][0]-ax, dz = way[i][1]-az, t = Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz))), at = [ax+t*dx,az+t*dz], off = Math.hypot(x-at[0],z-at[1]);
    if (!best || off<best.off) best = { off,at,rest:way.slice(i) };
  }
  let { at,off:left,rest } = best, go = ahead, aim = null;
  for (const to of rest) { const long = Math.hypot(to[0]-at[0],to[1]-at[1]); if (!aim && long>=go) aim = at.map((v,i)=>v+(to[i]-v)*go/long); go -= long; left += long; at = to; }
  return { aim:aim ?? at,left };
}
// Puddles across both ways, so many metres from the start. `heading` is the way one runs over them. One jumps from `TAKEOFF` before the edge.
const spot = ([way,d]) => { for (let i=1;;i++) { const [ax,az] = way[i-1], [bx,bz] = way[i], long = Math.hypot(bx-ax,bz-az); if (d<=long || i===way.length-1) return { x:ax+(bx-ax)*d/long,z:az+(bz-az)*d/long,heading:Math.atan2(ax-bx,az-bz) }; d -= long; } };
export const TAKEOFF = 1, PUDDLES = [[DIRECT,21],[DIRECT,39],[DIRECT,56],[ROUND,28],[ROUND,57]].map(at=>({ ...spot(at),wide:1.7,long:0.75 }));
export function inPuddle({ x,z },p,more = 0) {
  const dx = x-p.x, dz = z-p.z, c = Math.cos(p.heading), s = Math.sin(p.heading); return ((dx*c-dz*s)/p.wide)**2+((dx*s+dz*c)/(p.long+more))**2<1;
}
// The puddle somebody runs towards, unless it is the one already `done` with, and in how many seconds they have to jump.
export function puddleAhead({ x,z,heading,speed },done) {
  let best = null; for (const puddle of PUDDLES) {
    const dx = x-puddle.x, dz = z-puddle.z, c = Math.cos(puddle.heading), s = Math.sin(puddle.heading), along = dx*s+dz*c, left = (along-puddle.long-TAKEOFF)/Math.max(speed,1.7);
    if (puddle!==done && Math.abs(dx*c-dz*s)<puddle.wide && along>puddle.long && Math.cos(heading-puddle.heading)>0.5 && !(best?.left<left)) best = { puddle,left };
  }
  return best;
}
// The step before the door of the shop, as high as one stands on it.
export const sill = (x,z) => Math.abs(z-DOOR.z)<2 && x>36.8 && x<39 ? SILL*Math.min(1,(x-36.8)/0.5) : 0;

// `at` is where they wait, with the way they look: the backs to the shop. They set off `after` so many seconds and go by the points of each of the `legs`; at the end of one they do its `act`
// for `wait` seconds, but whoever `sees` the player run past goes on at once, and a leg may have a `pace` of its own. `grip` is how well they stand in mud (walk.js). Whoever has no legs stays where they are.
const PORTER = 1000, USED = 2.5, points = list => list.map(([x,z])=>({ x,z }));
export const RUNNERS = [
  { name:'Vitalik',at:[-26.8,-7.2,1.2],act:'pockets',after:0.1,pace:4.8,grip:USED,legs:[{ way:[{ x:1.5,z:4.1,turn:1.2 }],act:'talk',wait:8.5,sees:true },{ way:[...points([[13,4.9],[31,15.5],[36.4,16.8]]),{ x:38.5,z:17.4,turn:1.57 }],act:'pockets',pace:4.4 }] },
  { name:'Bădia Vasile',at:[-28.4,-6.4,1.9],act:'behind',after:0.9,pace:2.2,grip:PORTER,legs:[{ way:[...points([[13,4.6],[32,16.8],[36.4,21.9]]),{ x:38.5,z:21.9,turn:1.57 }],act:'hips' }] },
  { name:'Marcel',at:[-26.4,-9.4,2.4],act:'pockets',after:0,pace:4.6,grip:USED,legs:[{ way:[...ROUND.slice(1,7).map(([x,z])=>({ x,z:z+0.3 })),{ x:31.4,z:4.6,turn:-1.5 }],act:'point' }] },
  { name:'Tanti Valentina',at:[-30.6,-7.6,0.6],act:'stand',after:0.5,pace:2.5,grip:USED,bag:true,legs:[{ way:[...points(ROUND.slice(1,11)),{ x:36.4,z:22.9,turn:-1.57 }],act:'cross' }] },
  { name:'Sandu',at:[37.7,20.6,1.57],act:'squat' },
  // They stand before the door in chapter 1, and here only make room.
  { name:'Ira',at:[36.2,25.4,1.2],act:'warm' },{ name:'Natașa',at:[35.8,26.6,0.6],act:'smoke' },{ name:'Lena',at:[36.9,26.8,0.9],act:'seeds' }
];

// Valentina throws once anybody is this near the door. Even Vitalik needs longer for the rest than the bag.
export const THROW = { near:16,arm:0.55,fly:2.2 };
export const far = ({ x,z }) => Math.hypot(DOOR.x-x,DOOR.z-z);
export const atDoorstep = ({ x,z }) => x>38.1 && Math.abs(z-DOOR.z)<1.3;
// Whoever arrived, in order: names, 'bag' and 'me'. Only the first after the bag gets the tin, and if that is not the player, Vitalik does.
export const RIVAL = 'Vitalik', tinOf = order => order.indexOf('me')===1 ? 'tin' : 'tin_lost';
