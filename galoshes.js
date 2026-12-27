// What one does with the galoshes from the bazaar (world/galoshes.js): they go over whatever shoes he wears, and he walks through the puddles that are there anyway (world/pools.js). In shoes alone the water comes in, and for a minute every step tells. At home they come off by themselves and stand under the coats.
// He has either two left ones, and then his way bends to the left, or a pair, once the two men with one half each have found each other (`MET`).
import * as THREE from 'three';
import { Stock } from './world/stock.js';
import { DEEP, poolAt } from './world/pools.js';
import { FINE_GALOSHES, galoshMaterials, galoshShape } from './world/galoshes.js';
import { galoshesOf } from './world/stall-goods.js';
import { galoshesNear } from './world/flat-plan.js';
import { createPuffs } from './world/breath.js';
import { ANKLE } from './character/runner-stride.js';
import { PAIRS } from './character/kicks.js';
import { WALK } from './walk.js';

const SAVED = 'raion-galoshes-v1';
// How long the feet stay wet, in seconds, in socks of cotton and of wool, and how far two left ones turn him in one, in radians.
export const WET = 60, WOOL = 20, PULL = 0.13;
// Whoever runs is pulled a little more, but the circle gets wider.
export const pulled = speed => PULL*Math.min(1.7,Math.max(0,speed)/WALK);

export function createGaloshes(game) {
  const { scene,hero,story,sound,store,walker } = game, has = id => story.has(id), a = new THREE.Vector3(), way = new THREE.Vector3(), feet = { left:new THREE.Group(),right:new THREE.Group() }, drops = createPuffs(scene,'wading',{ count:300,life:0.62,size:[0.011,0.02],rise:-4.6 }); drops.uniforms.thick.value = 0.7;
  let worn = false, soaked = 0, had = null, on = false, shown = '', paints = null, bare = false, waded = false, told = false, out = false;
  hero.anchors.leftFoot.add(feet.left); hero.anchors.rightFoot.add(feet.right); for (const g of Object.values(feet)) { g.name = 'galosh'; g.visible = false; }
  try { ({ worn = false } = JSON.parse(store.get(SAVED)) ?? {}); } catch { /* unreadable: they stand at home */ }
  const kind = () => galoshesOf(has), save = () => store.set(SAVED,JSON.stringify({ worn })), empty = g => { g.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); g.clear(); };
  // Made over the shoe that is inside: each has a last of its own, and what he began in is nearest to the plain one.
  function pull() {
    const now = kind(), shoes = PAIRS[hero.value.footwear] ?? [], lasts = [shoes[0]?.last ?? 'court',shoes[1]?.last ?? 'court'], key = on ? [now,...lasts].join() : ''; if (key===shown) return; shown = key; for (const g of Object.values(feet)) { empty(g); g.visible = on; } if (!on) return; paints ??= galoshMaterials();
    for (const [i,side] of ['left','right'].entries()) { const hand = i && now==='pair' ? -1 : 1, stock = new Stock(paints,{ ...FINE_GALOSHES,galoshfoot:() => galoshShape({ last:lasts[i],hand,lean:8 }).translate(0,-ANKLE,0) }); stock.add('galoshfoot','galosh',[0,0,0],[1,1,1]); stock.build(feet[side]); }
  }

  const TAKE = { does:'încalță galoșii' }, LEAVE = { does:'lasă galoșii acasă' };
  const home = { where:['flat'],find:()=>kind() && galoshesNear(walker,game.yaw) ? worn && bare ? LEAVE : worn ? { does:'scoate galoșii',off:true } : TAKE : null,act(what) { worn = what===TAKE; bare = false; sound.settle('cloth',1); if (what===LEAVE) game.cheer('Azi rămîn acasă.'); save(); } };
  // Whoever steps into water, he or somebody else. Answers with how fast that was, 0 to 1.
  function splash(speed,x,z,height) {
    const run = Math.min(1,Math.max(0,(speed-1)/2.4)); drops.uniforms.pixels.value = height/2; drops.uniforms.tone.value.copy(scene.fog.color).multiplyScalar(1.15);
    for (let i=0;i<36+60*run;i++) { const by = 6.283*Math.random(), v = (0.25+0.75*Math.random())*(1+0.9*run); drops.puff(a.set(x+0.1*Math.cos(by),0.03,z+0.1*Math.sin(by)),way.set(v*Math.cos(by),(0.9+1.1*Math.random())*(1+0.7*run),v*Math.sin(by))); } return run;
  }
  return {
    home,get on() { return on; },get worn() { return worn; },get soaked() { return soaked; },get waded() { return waded; },
    // How much further to the left he looks each second.
    pull:speed=>on && out && kind()==='lefts' ? pulled(speed) : 0,
    splash,
    // A foot comes down outside, at `x` and `z`. Says whether that was in water.
    tread(speed,x,z,{ wet,snow,height,wool }) {
      const water = snow>0.3 ? 0 : poolAt(game.place.ground,x,z,wet); if (water<DEEP) { if (soaked>0 && !on) sound.squelch(); return false; }
      sound.wade(splash(speed,x,z,height));
      if (on) waded = true; else { soaked = wool ? WOOL : WET; if (!told) { told = true; game.cheer('Ți-a intrat apă în încălțări.',true); } } return true;
    },
    // `outside` is under the sky, `home` in flat 79, and `lent` with shoes on that are not his.
    step(delta,{ outside,home:inside,lent,creates }) {
      const now = kind(); if (had!==null && now && !had) { worn = true; save(); } had = now ?? ''; if (!now) worn = false; if (inside && out) bare = true; else if (!inside) bare = false; out = outside; on = !!now && worn && !bare && !lent && !creates; pull();
      if (soaked>0) soaked = inside || on ? 0 : Math.max(0,soaked-delta); game.flat?.galoshes.show(now,!on);
    }
  };
}
