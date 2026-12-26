// The red telephone from the bazaar stands on the floor of the hall in flat 79, beside three sockets that were cut off long ago. F lifts the receiver, and there is nothing in it. Once, in a blackout, it rings all the same.
import { PHONE, atHome, bought } from './world/stall-goods.js';
import { ENTRY } from './world/stair-plan.js';
import { PHONE_AT } from './world/flat-plan.js';
import { createCloseup, inWorld } from './closeup.js';

const SAVED = 'raion-phone-v1', LIFT = 0.55, LISTENS = 2.6, HEARS = 10.5, WAITS = 14, TIMES = 9, SAYS = ['Liniște','Tot liniște','Nici ton nu-i','Parcă respiră cineva. Nu, tu'];
// Two short rings and a pause, as from an old exchange, `t` seconds after it began. Nothing after the last one.
export const rings = t => t>=0 && t<TIMES*4 && (t%4<0.7 || t%4>1 && t%4<1.7);
const shot = { eye:inWorld([PHONE_AT.a-0.62,0.98,PHONE_AT.b+0.12]),aim:inWorld([PHONE_AT.a-0.03,0.16,PHONE_AT.b]),fov:34 };
export function createTelephone(game) {
  const { story,sound,store,walker,flow } = game, close = createCloseup(0.6), here = () => story.has(atHome(PHONE)), PUT = { put:true,does:'pune telefonu’ jos' }, PICK = { does:'ridică receptoru’' }, at = inWorld([PHONE_AT.a,0.1,PHONE_AT.b]); let t = null, times = 0, dark = 0, call = null, struck = -1, answered = false;
  const once = () => !store.get(SAVED);
  function find() { if (t!==null || !here() && !story.has(bought(PHONE))) return null; const dx = at[0]-walker.x, dz = at[2]-walker.z, far = Math.hypot(dx,dz), { yaw } = game; return far<1.3 && -(dx*Math.sin(yaw)+dz*Math.cos(yaw))/far>0.87 && game.pitch>0.18 ? here() ? PICK : PUT : null; }
  return {
    offer:{ where:['flat'],find,act(what) { game.held.clear(); if (what.put) { sound.settle('tin',3); story.set(atHome(PHONE)); return; } t = 0; answered = call!==null; if (answered) { call = null; store.set(SAVED,'1'); } sound.click(true); } },
    get on() { return t!==null; },get near() { return close.near; },get rings() { return call!==null; },view:close.view,
    key(e) { if (t===null) return false; if (e.code==='KeyM') return false; const end = answered ? HEARS : LISTENS; if (!e.repeat && ['KeyF','Escape','Space'].includes(e.code) && t>LIFT && t<end) t = end; return true; },
    step(delta) {
      const { flat } = game; close.step(delta,t===null ? null : shot); if (!flat) { t = call = null; return; } const { phone } = flat, end = answered ? HEARS : LISTENS; if (!(phone.root.visible = here())) { t = call = null; return; }
      // It waits until one has got used to the dark. Whoever does not answer may be called again the next time.
      dark = game.home && flow.dusk.value>0.9 && flow.power.value[ENTRY.line]<=0 && !game.talking ? dark+delta : 0; if (call===null && dark>WAITS && dark-delta<=WAITS && once() && t===null) { call = 0; struck = -1; }
      if (call!==null) { call += delta; if (call>TIMES*4 || !game.home) call = null; else if (rings(call)) { const nth = Math.floor(call*20); if (nth!==struck) { struck = nth; sound.ding(at,0.55); } } }
      phone.shake(call!==null && rings(call) ? 1 : 0);
      if (t!==null) { const was = t; t += delta; if (was<LIFT && t>=LIFT) { if (answered) sound.line(HEARS-LIFT-1.6); else if (times<SAYS.length) game.cheer(SAYS[times++]); } if (was<end && t>=end) sound.click(false); if (t>end+LIFT) t = null; }
      phone.lift(t===null ? 0 : Math.min(1,t/LIFT,Math.max(0,(end+LIFT-t)/LIFT)));
    }
  };
}
