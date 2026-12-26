// The alarm clock from the bazaar in flat 79: F at the kitchen table puts it there, and F again winds it and lets it ring. It ticks for whoever is near, and is always seven minutes ahead.
import { ALARM, atHome, bought } from './world/stall-goods.js';
import { ALARM_AT } from './world/flat-plan.js';
import { HOME } from './world/stair-plan.js';

export const AHEAD = 7*60, WINDS = 1.1, RINGS = 3.2;
// How hard it rings `t` seconds after somebody began to wind it: the spring runs down.
export const ringing = t => t<WINDS || t>WINDS+RINGS ? 0 : Math.min(1,(WINDS+RINGS-t)/1.6);
export function createAlarm(game) {
  const { story,sound,walker } = game, here = () => story.has(atHome(ALARM)), PUT = { put:true,does:'pune ceasu’ pe masă' }, WIND = { does:'întoarce ceasu’' }; let t = null, ticked = 0, struck = 0;
  const at = () => [ALARM_AT.x,HOME.height+ALARM_AT.y+0.06,ALARM_AT.z];
  function find() {
    if (!here() && !story.has(bought(ALARM)) || t!==null) return null; const dx = ALARM_AT.x-walker.x, dz = ALARM_AT.z-walker.z, far = Math.hypot(dx,dz), { yaw } = game; return far<1.25 && -(dx*Math.sin(yaw)+dz*Math.cos(yaw))/far>0.72 ? here() ? WIND : PUT : null;
  }
  return {
    offer:{ where:['flat'],find,act(what) { game.held.clear(); if (what.put) { sound.settle('tin',2); story.set(atHome(ALARM)); } else { t = 0; sound.ratchet(WINDS-0.15); } } },
    get rings() { return t===null ? 0 : ringing(t); },
    step(delta) {
      const { flat } = game; if (!flat) return; const { alarm } = flat; if (!(alarm.root.parent.visible = here())) return; const time = game.time+AHEAD, tick = Math.floor(time*2.5); if (t!==null && (t += delta)>WINDS+RINGS) t = null; const loud = t===null ? 0 : ringing(t);
      if (loud && Math.floor(t*14)!==struck) sound.ding(at(),0.8*loud); struck = t===null ? 0 : Math.floor(t*14); if (tick!==ticked && game.home && !loud) sound.tick(at(),tick%2); ticked = tick; alarm.step(time,loud,t ?? 0);
    }
  };
}
