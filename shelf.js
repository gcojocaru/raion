// Choosing at the counter of chapter 2. While Iurii waits for an answer the view goes past him to the shelf: A and D go from one thing to the next, a card says what it is and what it costs, and F takes it.
// What can be said is still the talk’s (world/places.js): a thing on the shelf stands for the reply that buys it.
import * as THREE from 'three';
import places from './world/places.js';
import { GOODS, onSale } from './world/goods.js';
import { withKiosks } from './world/kiosk-goods.js';
import { ROOM, SHELF } from './world/shop-plan.js';
import { createEdge, outline } from './world/outline.js';
import { lineAt } from './talk.js';
import { lei, nameOf, purse } from './pockets.js';
import { el } from './tools/dom.js';

const CAN = '#7dea8d', CANNOT = '#ff3b22', EYE = [SHELF.x-1.98,ROOM.height+1.74], AIM = [SHELF.x-0.1,ROOM.height+1.52];
const flagOf = id => places.flags.find(f=>f.id===id), sells = line => !!line?.replies.some(r=>GOODS.some(g=>g.id===r.set)), glide = t => t*t*(3-2*t);

export function createShelf(game,root) {
  const { story,sound,camera,calm } = game, edge = createEdge(0.008), a = new THREE.Vector3(), key = textContent => el('kbd',{ textContent }); let share = 0, along = null, chosen = null, rims = null, drawn = '';
  // Whether the talk is at the shelf, or on its way back to it.
  const there = () => { const { person,line } = game.talk; return !!person && (sells(line) || !!line.to && sells(lineAt(person.talk,line.to))); };
  const placeOf = w => { w.middle ??= new THREE.Box3().setFromObject(w.g).getCenter(new THREE.Vector3()); return w.middle; };
  // What is left, from the top row down and from left to right.
  const onOffer = () => { const { choices } = game.talk; return there() && choices.length ? game.shop.wares.filter(w=>onSale(w,story.has)).sort((v,w)=>Math.round(2*(placeOf(w).y-placeOf(v).y)) || placeOf(v).z-placeOf(w).z) : []; };
  const answer = w => game.talk.choices.findIndex(r=>r.set===w.id);
  function pick(w) { if (chosen===w) return; chosen = w; sound.click(false); }
  function take() { const n = chosen ? answer(chosen) : -1; if (n<0) return game.cheer('Nu-ți ajung banii!',true); game.talk.choose(n); }
  function draw(list) {
    const w = list.includes(chosen) ? chosen : null, state = w ? [w.id,answer(w)>=0,purse(withKiosks(places.flags),story)].join() : ''; root.hidden = !w; if (state===drawn) return; drawn = state; if (!w) return;
    const { gives,lei:cost = 0 } = flagOf(w.id), [name,more = ''] = nameOf(gives), can = answer(w)>=0; root.classList.toggle('dear',!can);
    root.replaceChildren(el('h3',{ textContent:name }),el('strong',{ textContent:cost ? lei(-cost) : 'Din batistă' }),el('p',{ textContent:more }),
      el('footer',{},...(list.length>1 ? [key('A'),key('D'),'alege'] : []),...(can ? [key('F'),'ia'] : [el('em',{ textContent:'Nu-ți ajung banii' })]),el('i',{ textContent:`Ai ${lei(purse(withKiosks(places.flags),story)).toLowerCase()}` })));
  }
  function key_(e) {
    const list = onOffer(); if (!list.length) return false; const by = { KeyA:-1,ArrowLeft:-1,KeyD:1,ArrowRight:1 }[e.code];
    if (by) pick(list[(list.indexOf(chosen)+by+list.length)%list.length]); else if (e.code==='KeyF' || e.code==='Enter') take(); else return false; e.preventDefault(); return true;
  }
  // The mouse points at a thing, and a click takes it.
  const onCanvas = e => e.target.tagName==='CANVAS', nearest = e => onOffer().map(w=>{ a.copy(placeOf(w)).project(camera); return { w,d:Math.hypot((0.5+a.x/2)*innerWidth-e.clientX,(0.5-a.y/2)*innerHeight-e.clientY) }; }).filter(o=>o.d<0.11*innerHeight).sort((p,q)=>p.d-q.d)[0]?.w;
  addEventListener('pointermove',e=>{ const w = onCanvas(e) && nearest(e); if (w) pick(w); }); addEventListener('click',e=>{ const w = onCanvas(e) && nearest(e); if (w) { pick(w); take(); } });
  // Where the camera stands, or null while nobody chooses. The things are on the left, and the card is on the right.
  function view(delta) {
    const shop = game.shop, on = !!shop && there(); if (!shop) rims = null; share = calm.matches ? +on : Math.max(0,Math.min(1,share+(on ? 1.4 : -1.4)*delta)); if (!shop || !share && root.hidden) return null;
    const list = onOffer(); if (list.length && !list.includes(chosen)) chosen = list[0]; draw(list);
    rims ??= new Map(shop.wares.map(w=>[w,outline(w.g,edge)])); edge.color.set(root.classList.contains('dear') ? CANNOT : CAN);
    for (const [w,hulls] of rims) { const it = w===chosen && list.includes(w); for (const hull of hulls) hull.visible = it; w.g.position.x += ((it ? -0.1 : 0)-w.g.position.x)*(1-Math.exp(-10*delta)); }
    // The compartment at the left, up to z = 15, is seen as a whole from further left, or the edge of the picture cuts the pled and the carpet. In the next one the view hardly moves: further right Iurii stands in it.
    const z = chosen ? placeOf(chosen).z : 15.1, to = z<15 ? 14.1 : 15.1+0.35*(z-15.1); along = along===null || !share ? to : along+(to-along)*(1-Math.exp(-4*delta));
    return { eye:[EYE[0],EYE[1],along-0.25],aim:[AIM[0],AIM[1],along+0.35],fov:48,share:glide(share) };
  }
  return { view,key:key_ };
}
