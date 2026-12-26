// The coffee set from the bazaar, on the kitchen table of flat 79: F puts it there, pours a cup, and drinks it. What comes out of the pot is chicory, as everywhere that winter.
import { COFFEE, atHome, bought } from './world/stall-goods.js';
import { ALARM_AT, COFFEE_AT, SAUCERS } from './world/flat-plan.js';
import { HOME } from './world/stair-plan.js';
import { createCloseup } from './closeup.js';

const POURS = 2.4, DRINKS = 2.6, SAYS = ['Cicoare. Da’ ceașca-i nemțească','Tot cicoare','Amu nu dormi pînă mîine'];
export function createCoffee(game) {
  const { story,sound,walker } = game, close = createCloseup(0.6), here = () => story.has(atHome(COFFEE)), PUT = { does:'pune ceștile pe masă',put:true }, POUR = { does:'toarnă o cofe',pour:true }, DRINK = { does:'bea cofeaua' }; let doing = null, t = 0, full = false, drunk = 0, nth = 0;
  const point = ([x,y,z]) => { const c = Math.cos(COFFEE_AT.turn), s = Math.sin(COFFEE_AT.turn); return [COFFEE_AT.x+x*c+z*s,HOME.height+COFFEE_AT.y+y,COFFEE_AT.z-x*s+z*c]; }, shots = SAUCERS.slice(0,5).map(([x,z])=>({ eye:point([x-0.08,0.5,z+0.55]),aim:point([x-0.04,0.04,z]),fov:30 }));
  const chink = () => sound.ding(point([0,0.05,0]),0.3);
  function find() {
    if (doing || !here() && !story.has(bought(COFFEE))) return null; const { yaw } = game, off = ({ x,z }) => { const dx = x-walker.x, dz = z-walker.z, far = Math.hypot(dx,dz); return [far,-(dx*Math.sin(yaw)+dz*Math.cos(yaw))/far]; }, [x,,z] = point([0.12,0,0]), [far,look] = off({ x,z }); return far<1.35 && look>0.84 && game.pitch>0.1 && look>=off(ALARM_AT)[1] ? here() ? full ? DRINK : POUR : PUT : null;
  }
  return {
    offer:{ where:['flat'],find,act(what) { game.held.clear(); if (what.put) { sound.settle('glass',2); story.set(atHome(COFFEE)); return; } doing = what; t = 0; chink(); if (what.pour) sound.trickle(1.7); } },
    get on() { return !!doing; },get near() { return close.near; },get full() { return full; },view:close.view,key(e) { return !!doing && e.code!=='KeyM'; },
    step(delta) {
      const { flat } = game; close.step(delta,doing ? shots[nth] : null); if (!flat) { doing = null; full = false; return; } const { coffee } = flat; if (!(coffee.root.visible = here())) { doing = null; return; }
      if (doing) { t += delta; if (doing.pour) { if (t>POURS) { full = true; doing = null; } } else if (t>DRINKS) { doing = null; full = false; nth = (nth+1)%5; if (drunk<SAYS.length) game.cheer(SAYS[drunk++]); chink(); } }
      const k = doing ? t : 0; coffee.show(nth,doing?.pour ? { filled:Math.max(0,Math.min(1,(k-0.6)/1.3)),pours:Math.sin(Math.PI*Math.min(1,k/POURS))**0.5 } : doing ? { filled:Math.max(0,1-Math.max(0,k-0.7)/1.1),lifts:Math.sin(Math.PI*Math.min(1,k/DRINKS)) } : { filled:full ? 1 : 0 },delta);
    }
  };
}
