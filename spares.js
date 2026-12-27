// What the man with the car parts sells, at home in flat 79: each is put in its place once, with F. The dog beside the radio nods whenever something shakes the table: a door that slams, somebody who walks past, and the trolleybus, before one hears it. The horn hangs over the door, and from then on everybody who rings sounds like a Zhiguli. The knob with the rose hangs on the chain of the cistern.
import { DOG, HORN, KNOB, SPARES, atHome, bought } from './world/stall-goods.js';
import { DOG_AT, KNOB_AT, place } from './world/flat-plan.js';
import { HOME } from './world/stair-plan.js';

// How far away the trolleybus is, in metres, when the dog knows it: a little before one hears it in the flat. How often it nods in a second, and how fast that dies away.
export const FEELS = 62, SWINGS = 1.55, FADES = 0.42;
// How far its head is down, `t` seconds after a jolt of `much`.
export const nod = (t,much) => much*Math.exp(-FADES*t)*Math.sin(2*Math.PI*SWINGS*t);
const WHERE = { [DOG.id]:{ ...DOG_AT,reach:1.35,does:'pune cățelușu’ lîngă radio' },[KNOB.id]:{ ...KNOB_AT,reach:1.1,does:'pune nuca pe lanț' },[HORN.id]:{ reach:1.1,does:'pune claxonu’ în loc de sonerie' } };

export function createSpares(game) {
  const { story,sound,walker } = game, here = w => story.has(atHome(w)), points = Object.fromEntries(SPARES.map(w=>{ const at = WHERE[w.id]; return [w.id,w===HORN ? [HOME.door,HOME.near-0.05] : place(at.a,at.b)]; }));
  let t = 99, much = 0, far = null, passed = 0;
  const find = () => { for (const w of SPARES) { if (here(w) || !story.has(bought(w))) continue; const [x,z] = points[w.id], dx = x-walker.x, dz = z-walker.z, off = Math.hypot(dx,dz), { yaw } = game; if (off<WHERE[w.id].reach && (off<0.3 || -(dx*Math.sin(yaw)+dz*Math.cos(yaw))/off>0.7)) return { ware:w,does:WHERE[w.id].does }; } return null; };
  // Another jolt while it still nods only makes it nod more.
  const shake = k => { const left = much*Math.exp(-FADES*t); if (left>0.7*k) return; much = k; t = 0; };
  const rings = () => [HOME.door,HOME.height+2.2,HOME.near];
  return {
    offer:{ where:['flat'],find,act({ ware }) { game.held.clear(); story.set(atHome(ware)); if (ware===HORN) { sound.clack(0.6); sound.horn(rings(),0.7,0.22); } else sound.settle('tin',ware===DOG ? 1 : 3); if (ware===DOG) shake(0.3); } },shake,
    get nods() { return t<14 ? nod(t,much) : 0; },
    // Whoever rings: with the horn it is short twice for the first time, and longer the longer they wait.
    ring(loud,long) { if (!here(HORN)) return sound.bell(rings(),loud,long); sound.horn(rings(),loud,long ? Math.min(1.5,0.35+0.6*long) : 0.4); shake(0.2); },
    // For every frame. `trolley` is where the trolleybus is and how fast it goes, in the yard.
    step(delta,trolley) {
      t += delta; const { flat } = game; if (!flat) return; for (const w of SPARES) flat.gadgets[w.id].visible = here(w); if (flat.bath?.chain) for (const o of flat.bath.chain.children) if (/handle/.test(o.name)) o.visible = !here(KNOB); if (!here(DOG)) return;
      const now = trolley ? Math.abs(trolley[0]-HOME.door) : null; if (now!==null && far!==null && far>=FEELS && now<FEELS && Math.abs(trolley[1])>1) shake(0.16); far = now;
      const [x,z] = points[DOG.id], close = game.home && Math.hypot(walker.x-x,walker.z-z)<1.7 && walker.speed>0.5; passed = close ? passed+delta : 0; if (close && passed>0.25) { shake(Math.min(0.22,0.1+0.05*walker.speed)); passed = -0.6; }
      flat.gadgets[DOG.id].getObjectByName('head').rotation.set(0.07+this.nods,0.25*this.nods,0);
    }
  };
}
