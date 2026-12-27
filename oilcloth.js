// The oilcloth from the bazaar where it belongs. On the kitchen table of flat 79 lies the one from the queue, or one of the two from the stall, whichever he likes: the first time F lays it, and in the inventory they change places. The end of a roll goes into the window on the stairs that has no glass: until then there is wet cardboard in it, and one hears the draught.
import { CLOTHS, CLOTH_END, GLAZED, bought } from './world/stall-goods.js';
import { PANE_AT, THINGS, place } from './world/flat-plan.js';
import { windowPatch } from './world/oilcloth.js';
import { TINTED, indoors } from './world/stairwell.js';
import { HOME } from './world/stair-plan.js';
import { Stock } from './world/stock.js';
import { createCloseup, inWorld } from './closeup.js';
import { landing } from './world/laying.js';

const SAVED = 'raion-oilcloth-v1', LOWERS = 0.9, FIRST = 1.25, EACH = 0.36;
export function createOilcloth(game) {
  const { scene,story,store,sound,walker } = game, close = createCloseup(0.6), patch = windowPatch(o=>indoors({ hung:true,...o,age:o.age ?? '' }),Stock), [cx,cz] = place(THINGS.dining[0],THINGS.dining[1]), sees = { eye:inWorld([1.1,1.65,4.1]),aim:inWorld([2.45,0.72,4.6]),fov:46 };
  let on = null, seen = [], laying = null, glazing = null, drawn = null, shown = ''; try { ({ on = null,seen = [] } = JSON.parse(store.get(SAVED)) ?? {}); } catch { /* unreadable: nothing of the stall is on the table */ }
  const save = () => store.set(SAVED,JSON.stringify({ on,seen })), owned = () => CLOTHS.filter(c=>story.has(bought(c))), top = () => owned().find(c=>c.look===on) ?? null; patch.root.position.set(PANE_AT.x,PANE_AT.y,PANE_AT.z); scene.add(patch.root);
  function spread(cloth) {
    if (laying || glazing) return; if (!game.home || !game.flat) { game.cheer('Acasă, pe masă',true); return; } laying = { cloth,t:0,under:top()?.look }; game.held.clear(); walker.speed = 0; game.flat.oils[cloth.look].laying.start('cloth'); sound.unroll(landing('cloth'),true); on = cloth.look; if (!seen.includes(on)) seen.push(on); save();
  }
  function fold() { if (laying) return; on = null; save(); sound.rustle(); }
  const faces = (x,z,least) => { const dx = x-walker.x, dz = z-walker.z, far = Math.hypot(dx,dz); return -(dx*Math.sin(game.yaw)+dz*Math.cos(game.yaw))/Math.max(far,0.01)>least; };
  const table = () => { const cloth = !laying && owned().find(c=>!seen.includes(c.look)); return cloth && Math.hypot(cx-walker.x,cz-walker.z)<1.4 && faces(cx,cz,0.6) ? { does:'întinde cleionca pe masă',cloth } : null; };
  const pane = () => !glazing && story.has(bought(CLOTH_END)) && !story.has(GLAZED) && Math.abs(walker.height-PANE_AT.floor)<0.3 && Math.hypot(PANE_AT.x-walker.x,PANE_AT.z-walker.z)<1.5 && faces(PANE_AT.x,PANE_AT.z,0.6) ? { does:'acoperă geamu’ cu cleioncă' } : null;
  return {
    home:{ where:['flat'],find:table,act:({ cloth })=>spread(cloth) },stairs:{ where:['stairs'],find:pane,act() { glazing = { t:0,n:0 }; game.held.clear(); walker.speed = 0; sound.unroll(LOWERS,true); } },
    get on() { return !!laying || !!glazing; },get near() { return close.near; },get top() { return top()?.look ?? null; },view:close.view,key:e=>(!!laying || !!glazing) && e.code!=='KeyM',spread,fold,
    // For the inventory: whatever does not lie on the table can be put there, and the one on top can be taken off.
    get uses() { return Object.fromEntries(owned().map(c=>[bought(c),c.look===on ? ['Strînge-o',fold] : ['Întinde-o',()=>spread(c)]])); },
    // How much of a draught there is where the hero stands, 0 to 1.
    get draught() { return story.has(GLAZED) || game.place.root || game.home ? 0 : Math.max(0,1-Math.hypot(PANE_AT.x-walker.x,PANE_AT.z-walker.z,1.6*(PANE_AT.floor-walker.height))/6); },
    step(delta) {
      if (game.mode!=='walk') { glazing = null; if (laying) { game.flat?.oils[laying.cloth.look].laying.stop(); laying = null; } }
      close.step(delta,laying ? sees : glazing ? PANE_AT.sees : null); const { flat } = game;
      if (laying) { laying.t += delta; if (!flat || laying.t>landing('cloth')+0.9) laying = null; }
      if (glazing) {
        const was = glazing.n; glazing.t += delta; glazing.n = Math.max(0,Math.min(patch.pins,Math.floor((glazing.t-FIRST)/EACH)+1)); if (glazing.n>was) sound.pin(); if (glazing.t>FIRST+EACH*patch.pins+0.7) { glazing = null; story.set(GLAZED); game.cheer('Nu mai trage'); }
      }
      const done = story.has(GLAZED), k = glazing ? Math.min(1,glazing.t/LOWERS) : +done, state = [k,glazing?.n].join(); if (state!==shown) { shown = state; patch.set(k,glazing ? glazing.n : patch.pins); } patch.root.visible = !game.place.root; TINTED.value = k;
      if (!flat) { drawn = null; return; } if (drawn!==flat) { drawn = flat; if (laying) laying = null; }
      // The one below stays until the other one lies on it.
      const now = top()?.look; for (const [look,{ root,laying:roll }] of Object.entries(flat.oils)) { roll.step(delta,game.calm.matches); roll.show(look===now || laying?.under===look ? ['cloth'] : [],[]); root.position.y = laying && look===now ? 0.003 : 0; }
    }
  };
}
