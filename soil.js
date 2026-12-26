// White sneakers show where one has been. The ones he bought at the bazaar (`white` in world/stall-goods.js) turn the colour of the street little by little as he walks outside, and whoever comes home wipes them. It is only what one sees: nothing else changes.
import { SNEAKERS } from './world/stall-goods.js';
import { isOn } from './closet.js';

// How far he walks until nothing white is left, in metres, and in how many steps that is seen: each is a picture of its own.
const FAR = 380, STEPS = 6, WHITE = SNEAKERS.find(s=>s.white).wears, KEY = 'raion-soil-v1';
export function createSoil(hero,store) {
  let far = Math.min(FAR,Math.max(0,Number(store.get(KEY)) || 0)), seen = null;
  // What of him can get dirty, each once.
  const shoes = () => { const all = new Set(); hero.root.traverse(o=>{ if (o.material?.userData?.soil) all.add(o.material); }); return [...all]; };
  return {
    get level() { return Math.round(STEPS*far/FAR)/STEPS; },
    // `outside` is under the sky, `home` in flat 79, and `lent` with something on that is not his. His look may have been built anew since the last time.
    step(delta,{ speed,outside,home,lent }) {
      const on = !lent && isOn(hero.value,WHITE), before = this.level; if (home) far = 0; else if (on && outside) far = Math.min(FAR,far+Math.max(0,speed)*delta);
      if (this.level!==before) store.set(KEY,String(Math.round(far))); if (!on) { seen = null; return; } const all = shoes(), now = all[0] && all[0].uuid+this.level; if (now!==seen) { for (const m of all) m.userData.soil(this.level); seen = now; }
    }
  };
}
