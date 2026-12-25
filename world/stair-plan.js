// Entrance 3 on the north block. Local z is zero on the facade, negative inside.
import { STAIRS } from './power.js';
import { inShop, ROOM } from './shop-plan.js';
import { inDepot, DEPOT } from './depot-plan.js';

export const ENTRY = { x:7.5,z:-24,line:STAIRS+2 };
export const BASE = 0.9, HALF = 2.25, BACK = 9.65, JAMB = 0.78;
// Depth of the upper window panel and half-width of the landing in front of it.
export const WINDOW = { depth:0.24,half:1.44 };
export const PORCH = { start:2.7,count:5,rise:0.18,run:0.3 };
export const LEVELS = 3, FLOOR = 2.8, RISE = FLOOR/2;
export const FLIGHT = { start:-4.25,count:9,rise:RISE/9,run:0.3,right:0.45 };
export const END = FLIGHT.start-FLIGHT.count*FLIGHT.run, TOP = (LEVELS-1)*FLOOR+RISE;
// Flat 79 is a place of its own behind the block, level with its landing. One goes there through the door (flat-plan.js).
export const HOME = { door:ENTRY.x+1.02,height:BASE+FLOOR+RISE,left:ENTRY.x-1.23,right:ENTRY.x+7.57,near:-38,far:-43.4,floorAt:stairAt };
// The rubbish chute, a pipe of radius r in the corner by the windows, and how wide and deep its locked room is on the ground floor.
export const CHUTE = { x:-1.99,z:-1.56,r:0.2,room:[0.62,0.6] };
const porchHeight = z => PORCH.rise*Math.min(PORCH.count,Math.max(0,(PORCH.start-z)/PORCH.run+0.5));
const smooth = v => { const t = Math.max(0,Math.min(1,v)); return t*t*(3-2*t); };

// The shop and the depot are rooms of their own: whoever is in one sees nothing of the yard, and nobody in the yard sees them.
export const roomAt = at => inShop(at) ? 'shop' : inDepot(at) ? 'depot' : undefined;

// Left flights climb inwards to the flats, right flights climb outwards to the windows.
// At the same x,z several treads overlap. Follow the one nearest the last footfall.
export function stairAt(x,z,previous = BASE) {
  if (x>=HOME.left && x<=HOME.right && z>=HOME.far && z<=HOME.near) return { height:HOME.height,inside:true,home:true,cover:1,close:1 };
  const room = roomAt({ x,z }); if (room) return { height:(room==='shop' ? ROOM : DEPOT).height,inside:true,room,cover:1,close:1 };
  const side = Math.abs(x-ENTRY.x), out = z-ENTRY.z;
  const inside = side<HALF && out<=0 && out>=-BACK;
  const porch = side<1.12 && out>0 && out<PORCH.start+PORCH.run/2;
  let height = porch ? porchHeight(out) : 0;
  if (inside) {
    const returning = x>ENTRY.x+FLIGHT.right && out<FLIGHT.start && out>END;
    const progress = Math.min(1,Math.max(0,(FLIGHT.start-out)/(FLIGHT.start-END)));
    const ramp = (returning ? -RISE : RISE)*progress;
    const level = Math.round((previous-BASE-ramp)/FLOOR);
    height = BASE+ramp+FLOOR*Math.max(returning ? 1 : 0,Math.min(LEVELS-1,level));
  }
  return { height,inside,cover:inside ? smooth(Math.max(-out,height-BASE)/1.6) : 0,
    close:inside ? 1 : porch ? smooth((PORCH.start-out)/1.7) : 0 };
}

// Keep a high chase camera below the canopy and lintel, easing down on approach.
export function porchCeiling(x,z) {
  const out = z-ENTRY.z, edge = Math.max(Math.abs(x-ENTRY.x)-1.7,out-2,-out-1.5);
  return BASE+2.04+Math.max(0,edge)*2;
}

// Whether the front wall stands between a camera on the stairs and somebody outside. One sees out by the door and by a window on every floor above. `wide` is how far from their middle somebody still shows.
export function behindWall(eye,at,wide = 1.1) {
  if (Math.abs(eye.x-ENTRY.x)>HALF || eye.z>ENTRY.z-WINDOW.depth || eye.z<ENTRY.z-BACK || at.z<ENTRY.z) return false;
  const t = (ENTRY.z-eye.z)/(at.z-eye.z), more = wide*t, side = Math.abs(eye.x+(at.x-eye.x)*t-ENTRY.x), y = eye.y+(at.y-eye.y)*t-BASE;
  const through = (half,low,high) => side<half+more && y>low-more && y<high+more;
  return !through(JAMB,0,2.25) && !Array.from({ length:LEVELS-1 },(_,i)=>(i+1)*FLOOR).some(up=>through(0.75,up+0.78,up+2.18));
}

// The wings and rails line up on every floor. Only the entrance, window wall and
// locked gate need to know which storey the walker is on.
export function stairWalls(left,east,rear) {
  const walls = [];
  function wall(x0,x1,z0,z1,options) {
    walls.push({ x:ENTRY.x+(x0+x1)/2,z:ENTRY.z+(z0+z1)/2,w:x1-x0,d:z1-z0,turn:0,tall:true,...options });
  }
  wall(left-ENTRY.x,-HALF,rear-ENTRY.z,0);
  wall(HALF,east-ENTRY.x,rear-ENTRY.z,0);
  wall(-HALF,HALF,rear-ENTRY.z,-BACK+0.18);
  for (const s of [-1,1]) {
    wall(s<0 ? -HALF : JAMB,s<0 ? -JAMB : HALF,-1.31,0,{ below:BASE+RISE });
    wall(s<0 ? -HALF : WINDOW.half,s<0 ? -WINDOW.half : HALF,-1.31,0,{ above:BASE+RISE,tall:false });
    wall(s*0.75-0.04,s*0.75+0.04,0,0.75);
    wall(s*1.12-0.06,s*1.12+0.06,0,2.74,{ tall:false });
  }
  // The chute, and its room downstairs.
  wall(-HALF,-HALF+CHUTE.room[0],-1.31-CHUTE.room[1],-1.31,{ below:BASE+RISE }); wall(-HALF,CHUTE.x+0.3,CHUTE.z-0.3,-1.31,{ above:BASE+RISE });
  const { right,start } = FLIGHT;
  // A continuous clearance down both sides keeps a walker hugging the wall
  // from catching on a pipe or door handle when changing flights.
  for (const s of [-1,1]) wall(s*HALF-0.2,s*HALF+0.2,-BACK,-1.31);
  wall(right-0.08,right+0.08,END,start); // central handrails
  wall(right,HALF,start-0.1,start+0.46,{ below:BASE+RISE }); // mailboxes
  wall(-HALF,HALF,-WINDOW.depth-0.32,0,{ above:BASE+RISE,tall:false }); // sill and radiator
  wall(right,HALF,END-0.06,END+0.1,{ above:BASE+TOP-RISE/2,tall:false });
  return walls;
}
