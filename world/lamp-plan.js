// Holding the lamp for the man with the car parts, in numbers: what he takes off his car, with which spanner and where his hands are meanwhile, how the light wanders by itself, and when he stops. No page or renderer here: the job itself is ../hold-lamp.js, and the engine is drawn in engine.js.
import { STALLS, at } from './bazaar-plan.js';

export const STALL = STALLS.find(s=>s.goods==='spares');
// The car stands behind the edge of the stall, its nose along -x and its left side to the street (car-plan.js). A point of it as the stall has it, and in the world.
export const BEHIND = -0.6, onStall = ([x,y,z]) => [x,y,z+BEHIND], inWorld = p => { const [x,y,z] = onStall(p), w = at(STALL,x,z); return [w.x,y,w.z]; };

// What comes off, in this order: the size of its bolts, where each hand is, and the places his right one goes to in turn. The last one is what every carburettor has, a nut of 13.
export const PARTS = [
  { id:'battery',name:'Acumulatoru’',size:10,at:[-1.7,0.76,-0.4],spots:[[-1.61,0.8,-0.46],[-1.68,0.72,-0.3],[-1.61,0.8,-0.46]] },
  { id:'distributor',name:'Trambleru’',size:8,at:[-1.18,0.78,-0.25],spots:[[-1.2,0.8,-0.28],[-1.12,0.79,-0.2],[-1.24,0.8,-0.22]] },
  { id:'generator',name:'Generatoru’',size:17,at:[-1.62,0.7,-0.12],spots:[[-1.66,0.74,-0.16],[-1.56,0.74,-0.1],[-1.7,0.74,-0.08],[-1.6,0.74,-0.18]] },
  { id:'carburettor',name:'Carburatoru’',size:13,at:[-1.36,0.86,-0.12],spots:[[-1.42,0.84,-0.15],[-1.3,0.84,-0.09],[-1.42,0.84,-0.07],[-1.3,0.84,-0.17]] }
];
// What lies on the wing, from the left. Of the 13 there is only its place, as with everybody who ever lent one. A coin has got among them.
export const ROW = [8,10,12,13,14,17,'pliers','coin'], GONE = 13;
// What becomes of a bolt of `size` with `what`, when `held` is on it already: the coin beside the 14 makes it a 13, and pliers go with everything and spoil it.
export function tries(size,what,held) {
  if (what===GONE) return 'gone'; if (what==='pliers') return 'spoils'; if (what==='coin') return size===GONE && held===14 ? 'wedged' : 'money';
  return what===size ? 'fits' : what<size ? 'small' : 'large';
}

// Seconds: how long his hands work at each place, how long they take to the next one, how long he waits in the dark until he stops, how long a nut has to be in the light until he has it, and how long a part takes to its cloth.
export const WORKS = 2.1, GOES = 0.55, DARK = 1.15, FINDS = 0.45, OFF = 1.5;
// How wide the light is, in metres around where it falls, and how near to a nut it must be. How fast the keys move it.
export const WIDE = 0.15, NEAR = 0.1, SPEED = 0.55;
// The part of the engine one can light, on the level of his hands.
export const REACH = { x:[-1.95,-0.95],z:[-0.62,0.5],y:0.78 };
export const kept = ([x,z]) => [Math.max(REACH.x[0],Math.min(REACH.x[1],x)),Math.max(REACH.z[0],Math.min(REACH.z[1],z))];
// An arm that holds up a lamp gets tired: the light sways, the longer the more, and he who holds it has to hold against it.
export const sway = t => { const much = Math.min(0.052,0.016+0.0007*t); return [much*(Math.sin(0.83*t)+0.5*Math.sin(2.1*t+1)),much*(Math.sin(0.71*t+2)+0.5*Math.sin(1.7*t))]; };
export const lit = (light,spot,wide = WIDE) => Math.hypot(light[0]-spot[0],light[1]-spot[2])<wide;
// Where a nut lies that he dropped, one after the other. It shows only in the light.
export const NUTS = [[-1.05,0.58,0.36],[-1.8,0.5,0.3],[-1.12,0.5,-0.5],[-1.84,0.52,-0.02]];
// A leu for each part that comes off whole, and one more if he never had to stop.
export const wage = (whole,stops) => whole+(whole===PARTS.length && !stops ? 1 : 0);

const local = (dx,dz,turn) => ({ ...at(STALL,dx,dz),...(turn!==undefined && { turn }) });
// Where the player holds the lamp, and where he leans over the other wing.
export const DOOR = local(-1.35,0.62,Math.PI), AWAY = local(-1.55,1.25,Math.PI-0.5), HIS = [local(-2.62,-1.05),local(-2.25,-1.72),local(-1.44,-1.74,0)], HOME = local(...STALL.at);
