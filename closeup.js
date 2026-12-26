// A look at something from close by, for what is done with the hands: the telephone, a cup, the trays in the bath. The camera goes there and comes back, and the hero is not in his own way meanwhile.
import { place } from './world/flat-plan.js';
import { HOME } from './world/stair-plan.js';
// A point of the flat, given on its plan and above its floor, as the page wants it.
export const inWorld = ([a,y,b]) => { const [x,z] = place(a,b); return [x,HOME.height+y,z]; };
export function createCloseup(slow = 0.7) {
  let k = 0, from = null, shot = null, t = 1;
  const mix = (a,b,e) => a.map((v,i)=>v+(b[i]-v)*e), smooth = t => t*t*(3-2*t), now = () => { const e = smooth(t); return from ? { eye:mix(from.eye,shot.eye,e),aim:mix(from.aim,shot.aim,e),fov:from.fov+(shot.fov-from.fov)*e } : shot; };
  return {
    // Whether the hero would stand in the picture.
    get near() { return k>0.45; },get k() { return k; },
    step(delta,want) { if (want && want!==shot) { from = shot && k>0.2 ? now() : null; shot = want; t = 0; } t = Math.min(1,t+delta/0.8); k = Math.max(0,Math.min(1,k+(want ? delta : -delta)/slow)); if (!k) from = shot = null; },
    view() { return k ? { ...now(),share:smooth(k),lens:0 } : null; }
  };
}
