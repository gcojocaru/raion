// Where feet leave traces in a chapter with `mud`, without drawing them (footprints.js): every step in the soaked yard, and after it on asphalt, slabs and stairs, until nothing is left on the shoes. No page and no THREE.
import { strideRate } from '../character/cadence.js';
import { BASE, END, ENTRY, FLIGHT, HALF, PORCH, RISE, stairAt } from './stair-plan.js';
import { seeded } from './geom.js';

// What stays on a shoe from one step to the next on hard ground, when it no longer shows, and how far to the side of the middle a foot comes down.
export const KEEPS = 0.965, LEAST = 0.05, WIDE = 0.075;

// The tread under a foot, whose top is flat, while `stairAt` climbs evenly. `z` is its middle where a foot has to stand in it.
export function treadAt(x,z,height) {
  const out = z-ENTRY.z, side = x-ENTRY.x, { rise,run,start,count,right } = FLIGHT;
  if (out>0 && out<PORCH.start && Math.abs(side)<1.15) { const i = Math.min(PORCH.count-1,Math.floor((PORCH.start-out)/PORCH.run)); return { y:(i+1)*PORCH.rise,z:i<PORCH.count-1 ? ENTRY.z+PORCH.start-(i+0.5)*PORCH.run : z }; }
  if (Math.abs(side)>HALF || out>=start || out<=END) return { y:height,z };
  const climbed = RISE*(start-out)/(start-END), back = side>right, i = Math.min(count-1,Math.floor((back ? out-END : start-out)/run)), foot = back ? height+climbed-RISE : height-climbed;
  return { y:foot+(i+1)*rise,z:ENTRY.z+(back ? END+(i+0.5)*run : start-(i+0.5)*run) };
}

// How far ahead of the body a foot comes down.
export const reach = speed => speed>0.05 ? Math.min(0.42,0.27*speed/strideRate(speed)) : 0;
// `muddy(x,z)` says where the ground is soaked. `put` gets each print: { x, y, z, heading, side: -1 left or 1 right, strength 0 to 1, soft: in the mud itself, stairs }.
export function createTracks(muddy,put) {
  const shoes = new Map();
  return {
    // Straight out of the mud, and with clean shoes, as after a doormat. Without `who` everybody has clean ones.
    soil(who) { shoes.set(who,1); },wipe(who) { if (who===undefined) shoes.clear(); else shoes.delete(who); },
    // One foot of `who` comes down. `at` is where they are and how fast they walk, `height` what they stand on.
    step(who,{ x,z,heading,height = 0,speed = 1.3 },side) {
      let mud = shoes.get(who) ?? 0;
      const s = Math.sin(heading), c = Math.cos(heading), far = reach(speed), px = x-s*far+side*WIDE*c, pz = z-c*far-side*WIDE*s, soft = height<0.01 && muddy(px,pz);
      if (soft) mud = 1; else if (mud<LEAST) return void shoes.set(who,0);
      const stairs = Math.abs(px-ENTRY.x)<HALF && pz<ENTRY.z+0.02, at = height>0.02 && Math.abs(px-ENTRY.x)<HALF && pz<ENTRY.z+PORCH.start ? stairAt(px,pz,height) : null, tread = at ? treadAt(px,pz,at.height) : { y:height,z:pz };
      put({ x:px,y:tread.y,z:tread.z,heading,side,strength:soft ? 1 : 0.85*mud,soft,stairs });
      shoes.set(who,soft ? 1 : mud*KEEPS);
    }
  };
}

// The ways worn into the yard (district.js), as the four points of each bow, and how many have come along it since it began to rain. And the ways up and down the stairs of entrance 3, in metres from its middle and its front.
const WAYS = [[[-24,-12],[-10,-4],[14,-2],[27,13],3],[[-2,-12],[-6,6],[-22,18],[-44,24],2],[[10,-12],[8,8],[4,26],[14,46],3],[[27,17],[10,20],[-18,10],[-44,2],2]];
const UP = [[0.1,5.5],[0.05,2.7],[0,-3.2],[-0.9,-4],[-0.95,-7],[-0.7,-7.8],[1,-7.9],[1.3,-6.9],[1.3,-4.2],[1.1,-3],[-0.7,-3],[-0.95,-4.2],[-0.95,-7],[-0.6,-7.9],[1,-8.6]];
const along = ([a,b,c,d],t) => { const v = 1-t; return a.map((p,i)=>v*v*v*p+3*v*v*t*b[i]+3*v*t*t*c[i]+t*t*t*d[i]); };
// Lays what others have left before the player comes.
export function earlier(muddy,put) {
  const pick = seeded(119), tracks = createTracks(muddy,put);
  const walk = (who,points,wide,pace) => {
    let height = 0, left = pace*pick(), side = 1; const shift = wide*(pick()-0.5);
    for (let i=1;i<points.length;i++) {
      const [ax,az] = points[i-1], [bx,bz] = points[i], long = Math.hypot(bx-ax,bz-az), heading = Math.atan2(ax-bx,az-bz);
      for (;left<long;left+=pace*(0.94+0.12*pick())) { const t = left/long, x = ax+(bx-ax)*t+shift*Math.cos(heading), z = az+(bz-az)*t-shift*Math.sin(heading); height = stairAt(x,z,height || BASE).height; tracks.step(who,{ x,z,heading:heading+0.08*(pick()-0.5),height,speed:0.1 },side = -side); }
      left -= long;
    }
  };
  for (const [n,[a,b,c,d,count]] of WAYS.entries()) for (let k=0;k<count;k++) { const line = Array.from({ length:41 },(_,i)=>along([a,b,c,d],i/40)); walk(`way ${n} ${k}`,(k+n)%2 ? line.reverse() : line,1.3,0.6+0.12*pick()); }
  // Some came home over the grass, to the first floor, to the second and all the way up.
  const stairs = UP.map(([x,z])=>[ENTRY.x+x,ENTRY.z+z]); for (const [k,points] of [stairs,stairs.slice(0,9),stairs.slice(0,6),stairs,stairs.slice(0,11)].entries()) { tracks.soil('up '+k); walk('up '+k,points,0.75,0.5+0.03*k); }
}
