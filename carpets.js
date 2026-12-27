// The carpets from the bazaar at home (world/carpets-home.js). One of the two large ones hangs beside the bed, whichever he likes, and in the inventory they change places; the small one lies before it. F at the wall lies down, and a finger goes along the pattern: the pile keeps the line until somebody smooths it.
// Whoever lies still for long enough falls asleep for a moment. After that, and after every chapter, the deer stand a little differently. Nobody says a word about it.
import { Plane, Raycaster, Vector2, Vector3 } from 'three';
import { CARPETS, CARPET_RUG, bought } from './world/stall-goods.js';
import { CARPET_AT, carpetAt, place } from './world/flat-plan.js';
import { HOME } from './world/stair-plan.js';
import { NIGHTS } from './world/carpet-weaves.js';
import { landing } from './world/laying.js';
import { CHAPTERS } from './chapter.js';
import { createCloseup, inWorld } from './closeup.js';
import { steer } from './walk.js';

const SAVED = 'raion-carpets-v1', TIRED = 9, SHUT = 1.6, SLEEPS = 1.1, WAKES = 2.2, REACH = 0.9, STEP = 0.008, MOST = 1800, clamp = (v,a = 0,b = 1) => Math.max(a,Math.min(b,v)), glide = t => t*t*(3-2*t);
// Which night it is for the deer: one more each time he slept there and with every chapter, and never the same picture twice in a row.
export const nightOf = (slept,chapter) => (slept+2*chapter)%NIGHTS;
// How far the eyes are open, `t` seconds after they have become heavy, 0 to 1. They open once more on the way.
export const lids = t => t<SHUT ? 1-glide(clamp(t/SHUT))+0.35*Math.sin(Math.PI*clamp((t-0.55)/0.7))**2*(t<1.25 ? 1 : 0) : t<SHUT+SLEEPS ? 0 : glide(clamp((t-SHUT-SLEEPS)/WAKES));
// Lines as text and back: two signs for every number, of which there are 1296, and a blank between two lines.
const two = v => Math.round(clamp(v)*1295).toString(36).padStart(2,'0'); export const pack = lines => lines.map(line=>line.map(([x,y])=>two(x)+two(y)).join('')).join(' '), unpack = text => (text ?? '').split(' ').filter(Boolean).map(line=>(line.match(/.{4}/g) ?? []).map(p=>[parseInt(p.slice(0,2),36)/1295,parseInt(p.slice(2),36)/1295]));

export function createCarpets(game) {
  const { story,store,sound,walker,hero } = game, close = createCloseup(0.9), { a,b,y,w,h } = CARPET_AT, sees = { eye:inWorld([7.94,0.99,2.62]),aim:inWorld([8.8,1.33,2.8]),fov:58 }, watch = { eye:inWorld([6.7,1.62,3.5]),aim:inWorld([8.6,1.15,2.8]),fov:52 }, below = { eye:inWorld([7.0,1.75,4.3]),aim:inWorld([6.8,0,2.75]),fov:50 };
  let up = null, rug = null, seen = [], slept = 0, lines = [], laying = null, lies = null, drawn = null, line = null, rose = false; try { const had = JSON.parse(store.get(SAVED)) ?? {}; ({ up = null,rug = null,seen = [],slept = 0 } = had); lines = unpack(had.lines); } catch { /* unreadable: the wall is bare */ }
  const save = () => store.set(SAVED,JSON.stringify({ up,rug,seen,slept,lines:pack(lines) })), owned = () => CARPETS.filter(c=>story.has(bought(c))), top = () => owned().find(c=>c.look===up) ?? null, small = () => story.has(bought(CARPET_RUG)), down = new Set();
  // Where the finger is on the carpet and where it wants to be, from 0 to 1 from its lower left.
  let at = [0.5,0.42], to = null, still = 0, heavy = null; const ray = new Raycaster(), wall = new Plane(new Vector3(1,0,0),0), hit = new Vector3(), mouse = new Vector2(), [wx,wz] = place(a-0.017,b);
  const inPicture = ({ clientX,clientY }) => { mouse.set(2*clientX/innerWidth-1,1-2*clientY/innerHeight); ray.setFromCamera(mouse,game.camera); wall.constant = -wx; return ray.ray.intersectPlane(wall,hit) && [clamp(0.5+(hit.z-wz)/w,0.02,0.98),clamp(0.5+(hit.y-HOME.height-y)/h,0.02,0.98)]; };
  addEventListener('pointermove',e=>{ if (lies && !lies.leaves && close.k>0.9 && heavy===null) to = inPicture(e) ?? to; }); addEventListener('keyup',e=>down.delete(e.code)); addEventListener('blur',()=>down.clear());

  function hang(c) {
    if (laying || lies) return; if (!game.home || !game.flat) { game.cheer('Acasă, la pat',true); return; } laying = { c,t:0,under:top()?.look }; game.held.clear(); walker.speed = 0; if (up!==c.look) { lines = []; game.flat.carpets.nap.clear(); } up = c.look; if (!seen.includes(up)) seen.push(up); game.flat.carpets.hung[up].laying.start('hanging'); sound.unroll(landing('hanging'),true); save();
  }
  function spread() { if (laying || lies) return; if (!game.home || !game.flat) { game.cheer('Acasă, la pat',true); return; } laying = { rug:true,t:0 }; game.held.clear(); walker.speed = 0; rug = true; game.flat.carpets.rug.laying.start('bedside'); sound.unroll(landing('bedside'),true); save(); }
  function strip() { if (laying) return; up = null; save(); sound.rustle(); } function take() { if (laying) return; rug = false; save(); sound.rustle(); }
  function lie() { lies = { t:0 }; still = 0; heavy = null; to = null; line = null; at = [0.5,0.42]; game.held.clear(); down.clear(); walker.speed = 0; sound.rustle(); }
  function rise() { if (!lies || lies.leaves) return; lies.leaves = true; rose = true; line = null; heavy = null; down.clear(); save(); sound.rustle(); }
  function smooth() { if (!lines.length) return; lines = []; line = null; lies.smooths = 0.45; sound.rustle(); }

  // Along the pattern, no faster than a finger goes. Every centimetre is a point of the line.
  function trace(delta) {
    const [dx,dy] = steer(down); if (dx || dy) to = [clamp((to ?? at)[0]+0.34*dx*delta/w,0.02,0.98),clamp((to ?? at)[1]+0.34*dy*delta/h,0.02,0.98)]; if (!to) { still += delta; return; }
    const ux = (to[0]-at[0])*w, uy = (to[1]-at[1])*h, far = Math.hypot(ux,uy), k = far && Math.min(1,REACH*delta/far,1-Math.exp(-14*delta)); at = [at[0]+(to[0]-at[0])*k,at[1]+(to[1]-at[1])*k]; still = far>0.004 ? 0 : still+delta; if (!line) { line = [[...at]]; lines.push(line); }
    const last = line.at(-1); if (Math.hypot((at[0]-last[0])*w,(at[1]-last[1])*h)>=STEP) { game.flat.carpets.nap.stroke(last,at); line.push([...at]); let many = lines.reduce((n,l)=>n+l.length,0); while (many>MOST && lines.length>1) many -= lines.shift().length; if (line.length>MOST) line.splice(0,line.length-MOST); if ((lies.hiss = (lies.hiss ?? 0)-1)<0) { lies.hiss = 14; sound.silk(0.35); } }
  }
  // Heavy eyes, a moment of nothing, and the light again.
  function sleep(delta) { const before = heavy; heavy += delta; if (before<SHUT && heavy>=SHUT) { slept++; save(); draw(); } if (heavy>SHUT+SLEEPS+WAKES) { heavy = null; still = 0; } }
  const draw = () => game.flat?.carpets.herd(nightOf(slept,Math.max(0,CHAPTERS.indexOf(game.chapter))));

  return {
    home:{ where:['flat'],find() {
      if (laying || lies || !game.home) return null; const near = carpetAt(walker,game.yaw), fresh = near && owned().find(c=>!seen.includes(c.look)); if (fresh) return { does:'pune covoru’ pe perete',act:()=>hang(fresh) }; if (near && small() && rug===null) return { does:'pune carpeta lîngă pat',act:spread };
      return near && top() ? { does:'culcă-te lîngă covor',act:lie } : null;
    },act:({ act })=>act() },
    get on() { return !!laying || !!lies; },get lies() { return !!lies && !lies.leaves; },get near() { return close.near; },get up() { return top()?.look ?? null; },get rose() { return rose; },get state() { return { at,lines,slept,heavy,still,rug,up }; },view:close.view,hang,spread,strip,take,lie,rise,
    // How far the eyes are open, or nothing while they are.
    get lids() { return lies && heavy!==null ? lids(heavy) : null; },
    key(e) { if (laying) return e.code!=='KeyM'; if (!lies) return false; if (e.code==='KeyM') return false; if (e.code==='KeyF' || e.key==='Escape') rise(); else if (e.code==='KeyR') smooth(); else down.add(e.code); return true; },
    // For the inventory.
    get uses() { return Object.fromEntries([...owned().map(c=>[bought(c),c.look===up ? ['Strînge-l',strip] : ['Pune-l pe perete',()=>hang(c)]]),...(small() ? [[bought(CARPET_RUG),rug ? ['Strînge-o',take] : ['Pune-o lîngă pat',spread]]] : [])]); },
    step(delta) {
      if (game.mode!=='walk') { if (laying) { const c = game.flat?.carpets; if (c) (laying.rug ? c.rug : c.hung[laying.c.look]).laying.stop(); laying = null; } if (lies) { lies = null; heavy = null; } }
      close.step(delta,laying ? laying.rug ? below : watch : lies && !lies.leaves ? sees : null); const { flat } = game;
      if (laying) { laying.t += delta; if (!flat || laying.t>landing(laying.rug ? 'bedside' : 'hanging')+0.9) laying = null; }
      if (lies) { lies.t += delta; if (!flat || !top() || lies.leaves && !close.k) lies = null; else if (!lies.leaves && close.k>0.9) { if (heavy!==null) sleep(delta); else { trace(delta); if (still>TIRED && lies.t>TIRED) heavy = 0; } } }
      if (!flat) { drawn = null; return; } const { carpets } = flat; if (drawn!==flat) { drawn = flat; carpets.nap.draw(lines); draw(); }
      if (lies?.smooths>0) { lies.smooths -= delta; carpets.nap.clear(lies.smooths>0 ? 1-Math.exp(-9*delta) : 1); }
      for (const { laying:roll } of [...Object.values(carpets.hung),carpets.rug]) roll.step(delta,game.calm.matches); carpets.show(top()?.look ?? null,laying?.under,small() && !!rug);
      const hand = carpets.hand(lies && !lies.leaves && close.k>0.75 && heavy===null ? at : null,hero.value.skin,hero.value.jacket==='none' ? hero.value.skin : hero.value.jacketColour ?? '#4d6f94'); if (hand?.visible) { hand.position.set(wx-0.002,HOME.height+y+(at[1]-0.5)*h,wz+(at[0]-0.5)*w); hand.rotation.set(0,-Math.PI/2,0); }
    }
  };
}
