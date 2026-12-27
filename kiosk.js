// Looking into the window of a kiosk (world/kiosk.js), wherever a place has some (`kiosks`): F leans in, A D W S go from one thing to the next, a card says what it is and what it costs, and F buys it. Esc ends it.
// A stall of the bazaar that sells something is one of them too, but `open`: there is no glass, one looks down at the counter, and the clothes one has bought can be put on beside it (fitting.js, mirror.js), and some can be tried on before.
// Some of what lies on a stall is only looked at (`keeps`: the line its seller says when one touches it), some a seller buys (`wants`: the flag of the sale), and some one only tastes (`tastes`: the flag of the next piece). Of what one holds in the hand there is one at a time (`waits`), some is given for what one has already (`swaps`: the flag of that), and some costs less once (`off`).
// What one buys is a flag, and so it is paid, saved and carried like everything else (world/kiosk-goods.js). Nobody speaks here: whoever sits inside only puts it on the ledge.
import * as THREE from 'three';
import places from './world/places.js';
import { Stock } from './world/stock.js';
import { FRONT, before, boughtAs, fromKiosk, nextOf, step, wareOf, withKiosks } from './world/kiosk-goods.js';
import { draw as drawWare } from './world/kiosk.js';
import { piecesOf } from './world/stall-goods.js';
import { lei, nameOf, purse } from './pockets.js';
import { el } from './tools/dom.js';

const CAN = '#7dea8d', CANNOT = '#ff3b22', HAD = '#c79a2e', EDGE = 0.007;
const STEPS = { KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1] }, glide = t => t*t*(3-2*t);
const NOTE = { name:'Schimb valutar',says:'„Vin peste 10 minute.” De la care oră, nu scrie.' };

export function createKiosks(game,root) {
  const { story,sound,camera,calm,walker,scene } = game, a = new THREE.Vector3(), key = textContent => el('kbd',{ textContent }), money = () => purse(withKiosks(places.flags),story), LOOK = { does:'uită-te la geam' }, GOODS = { does:'uită-te la marfă' };
  let at = null, chosen = 0, spoke = null, open = false, share = 0, beside = 0, along = null, drawn = '', given = null;
  // The frame around what one has chosen: four thin strips, a little before it.
  const paint = new THREE.MeshBasicMaterial({ toneMapped:false }), frame = new THREE.Group(), bars = Array.from({ length:4 },()=>{ const bar = new THREE.Mesh(new THREE.BoxGeometry(1,1,1),paint); frame.add(bar); return bar; }); frame.name = 'chosen'; frame.visible = false;
  const here = () => game.place.kiosks?.find(k=>before(k,walker)), spot = () => at.wares[chosen];
  // What can be done with a thing: `next` is the flag that buying it sets.
  function state(s) { const ware = s.id && wareOf(s.id), next = !ware || ware.keeps ? undefined : ware.wants ? ware.wants(story.has) : ware.tastes ? ware.tastes(story.has) : nextOf(ware,story.has); if (ware?.keeps || ware?.wants || ware?.tastes) return { ware,next,can:!!next,had:false }; if (ware?.swaps) { const next = ware.swaps(story.has); return { ware,next,can:!!next,had:!next }; } if (ware?.waits?.(story.has)) return { ware,can:false,had:true,waits:true }; const had = !!ware && !next, fits = had && !!ware.wears, on = fits && piecesOf(ware).every(game.wearing), off = !had && ware?.off?.(story.has), can = !!next && (story.affords(next) || !!off && money()+off.lei>=ware.lei); return { ware,next,can,off,tries:!!ware?.tries && !had && !can && game.tryable(ware),had,fits:fits && !on,on }; }

  function lean(kiosk) {
    if (at!==kiosk) { at = kiosk; along = null; chosen = Math.max(0,at.wares.findIndex(w=>w.row===(at.open ? 0 : Math.min(1,at.wares.at(-1).row)))); (game.place.root ?? scene).add(frame); } open = true; drawn = ''; game.held.clear(); sound.click(false);
  }
  function close() { open = false; root.hidden = true; }
  // At once, and without holding on to the place, which goes out of memory when one leaves it.
  function leave() { close(); share = beside = 0; clear(); frame.removeFromParent(); at = null; }
  function pick(n) { if (n===chosen) return; chosen = n; sound.click(false); }
  function buy() {
    const { ware,next,can,tries,had,fits,on,waits,off } = state(spot()); if (!ware) return sound.knock(); if (ware.keeps) { sound.tap(); game.praise(ware.goods,ware.keeps); return; } if (ware.wants && !next) return game.cheer('N-ai becuri bune!',true); if (ware.tastes && !next) return game.cheer('Ai gustat destul!',true); if (waits) return game.cheer('Întîi mănîncă-l pe ista!',true); if (fits) return dress(ware); if (tries) return borrow(ware); if (!can) return game.cheer(on ? worn(ware)+'!' : had ? 'Ai deja!' : 'Nu-ți ajung banii!',true);
    if (off) story.set(off.flag); story.set(next); if (ware.brings) game.praise(ware.goods,ware.brings); if (!at.open) put(ware);
  }
  // Trousers and suits one changes behind the sheet (fitting.js), and whatever else is put on here and looked at in the mirror (mirror.js). What he cannot pay for comes back to the counter.
  const worn = ware => ['bottom','footwear'].includes(ware.wears[0]) ? 'Îs pe tine' : 'Îi pe tine', piece = ware => ware.wears[0]==='bottom' ? game.change([ware.wears]) : ware.with ? game.change(piecesOf(ware),ware) : game.reflect(ware);
  function dress(ware) { close(); if (!piece(ware)) piecesOf(ware).forEach(game.wear); }
  function borrow(ware) { const stall = at, n = chosen; close(); game.reflect(ware,()=>{ lean(stall); chosen = n; }); }
  // It lands on the ledge before the hatch, and lies there until the next thing or until one goes.
  function put(ware) { clear(); const { materials,shapes } = at.stock, stock = new Stock(materials,shapes); given = new THREE.Group(); drawWare(stock.at(at.x,at.z,at.turn),ware,0.02,1.002,FRONT+0.14,()=>0.5); stock.build(given); (game.place.root ?? scene).add(given); }
  function clear() { if (!given) return; given.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); given.removeFromParent(); given = null; }

  function draw() {
    const s = spot(), { ware,next,can,tries,had,fits,on,waits,off } = state(s), short = ware ? ware.lei-money() : 0, now = [s.id,next,can,on,!!off,money()].join(); root.hidden = !open; if (!open || now===drawn) return; drawn = now;
    root.classList.toggle('dear',!!ware && !can && !had && !ware.keeps); root.classList.toggle('had',had || !ware); root.classList.toggle('low',!!at.wares.close); paint.color.set(!ware || had || ware.keeps ? HAD : can ? CAN : CANNOT);
    // Of a series the card says how many one has.
    const { series } = ware ?? {}, many = series && `${ware.counts ?? 'Surprize'}: ${boughtAs(ware).filter(story.has).length} din ${series.length}`;
    root.replaceChildren(el('h3',{ textContent:(ware ?? NOTE).name }),...(ware ? [el('strong',{ textContent:ware.keeps ? 'Nu-i de vînzare' : ware.wants ? `Dă ${lei(ware.lei).toLowerCase()}` : ware.tastes ? 'Nu costă nică' : ware.swaps ? 'Pe schimb' : off ? `${lei(ware.lei-off.lei)}, nu ${ware.lei}` : lei(ware.lei) })] : []),el('p',{ textContent:(ware ?? NOTE).says }),...(series ? [el('p',{ textContent:many })] : []),
      el('footer',{},...(at.wares.length>1 ? [key('A'),key('D'),...(at.open && !at.wares.some(s=>s.row) ? [] : [key('W'),key('S')]),'alege'] : []),...(ware?.keeps ? [key('F'),'pune mîna'] : ware?.wants ? can ? [key('F'),'dă-i unul'] : [el('em',{ textContent:'N-ai nici unul' })] : ware?.tastes ? can ? [key('F'),'gustă'] : [el('em',{ textContent:'Ai gustat destul' })] : ware?.swaps && can ? [key('F'),'schimbă'] : waits ? [el('em',{ textContent:'Ai unu’ în mînă' })] : can ? [key('F'),'cumpără'] : fits ? [key('F'),'îmbracă'] : tries ? [key('F'),'probează'] : ware ? [el('em',{ textContent:on ? worn(ware) : had ? 'Ai deja' : 'Nu-ți ajung banii' })] : [key('F'),'bate la geam']),key('Esc'),'pleacă',el('i',{ textContent:`Ai ${lei(money()).toLowerCase()}${tries ? `. Îți ${short===1 ? 'lipsește' : 'lipsesc'} ${lei(short).toLowerCase()}` : ''}` })));
  }
  function mark() {
    // Around goods that stand all over a table (`deep`) it lies on the table.
    const { x,y,z,w,h,deep,up } = spot(), W = w+0.03, H = (deep ?? h)+0.03, [X,Y,Z] = fromKiosk(at,deep ? [x,at.top+(up ?? 0)+0.012,z] : [x,y,z+0.03]); frame.position.set(X,Y,Z); frame.rotation.set(deep ? -Math.PI/2 : 0,at.turn,0,'YXZ');
    bars.forEach((bar,i)=>{ const s = i%2 ? 1 : -1; if (i<2) { bar.position.set(0,s*H/2,0); bar.scale.set(W+EDGE,EDGE,EDGE); } else { bar.position.set(s*W/2,0,0); bar.scale.set(EDGE,H+EDGE,EDGE); } });
  }

  // The mouse points at a thing, and a click takes it.
  const nearest = e => {
    if (!open || share<0.9 || e.target.tagName!=='CANVAS') return -1; let best = -1, least = 0.09*innerHeight;
    at.wares.forEach((s,i)=>{ a.set(...fromKiosk(at,[s.x,s.y,s.z])).project(camera); const d = Math.hypot((0.5+a.x/2)*innerWidth-e.clientX,(0.5-a.y/2)*innerHeight-e.clientY); if (d<least) { least = d; best = i; } }); return best;
  };
  addEventListener('pointermove',e=>{ const n = nearest(e); if (n>=0 && !e.buttons) pick(n); }); addEventListener('click',e=>{ const n = nearest(e); if (n>=0) { pick(n); buy(); } });

  return {
    // `near`: how much whoever stands there is at the window, 0 to 1.
    get on() { return open; },get chosen() { return open && at ? { goods:at.goods,id:spot().id } : null; },get stall() { return at; },get near() { return Math.max(share,0.8*beside); },leave,
    // After a talk to its end with whoever sells there one looks at what there is.
    served() { const k = here(); if (k?.open && spoke==='bazaar-'+k.goods) lean(k); },
    offer:{ where:['quarter'],find:()=>{ const k = here(); return k && (k.open ? GOODS : LOOK); },act:()=>lean(here()) },
    // Says whether the key was meant for the window. The inventory, the menu keys and the sound go on as always.
    key(e) {
      if (!open) return false; const way = STEPS[e.code];
      if (way) { if (!e.repeat) pick(step(at.wares,chosen,...way)); return true; }
      if (e.code==='KeyF' || e.code==='Enter' || e.code==='Space') { if (!e.repeat) buy(); return true; }
      if (e.key==='Escape' && !document.querySelector('#pockets:not([hidden]),#journal:not([hidden]),#buletin:not([hidden])')) { close(); return true; } return e.key==='Shift' || e.code==='KeyB';
    },
    // Where the camera stands, or null while nobody looks in. The things are on the left, and the card is on the right.
    view(delta) {
      if (game.talking) spoke = game.talk.person.id;
      const goal = +!!(game.mode==='walk' && here()); beside = Math.abs(goal-beside)<0.01 ? goal : beside+(goal-beside)*(1-Math.exp(-4*delta)); if (!at) return null; if (open && (game.mode!=='walk' || !game.place.kiosks?.includes(at))) open = false;
      share = calm.matches ? +open : Math.max(0,Math.min(1,share+(open ? 1.5 : -1.8)*delta)); frame.visible = open; root.hidden = !open; if (!share) { clear(); frame.removeFromParent(); at = null; return null; }
      draw(); mark(); const s = spot(), to = [s.x,s.y,s.face ?? 0]; along = along ? along.map((v,i)=>v+(to[i]-v)*(1-Math.exp(-6*delta))) : to; const [x,y,lift] = along;
      if (share>0.55) game.hero.root.visible = false;
      // A stall is looked down at, a low one from lower down, and one where there is much to read from `close` by.
      // For what shines in the face of whoever sells it (`face`) one takes a step back and looks up.
      // Tall ones have a place of their own to be `seen` from.
      const down = 0.84-at.top, { seen } = at.wares; if (seen) return { eye:fromKiosk(at,[0.9*x+0.2,...seen.eye]),aim:fromKiosk(at,[x+0.24,...seen.aim]),fov:seen.fov,share:glide(share) }; if (at.wares.close) return { eye:fromKiosk(at,[0.9*x+0.12+0.1*lift,1.46-down-0.1*lift,0.93+0.4*lift]),aim:fromKiosk(at,[x+0.18+0.12*lift,0.965-down+0.3*lift,-0.02]),fov:46+7*lift,share:glide(share) }; if (at.open) return { eye:fromKiosk(at,[0.9*x+0.16,1.7-1.05*down,1.02]),aim:fromKiosk(at,[x+0.22,1.04-down,-0.08]),fov:56,share:glide(share) };
      return { eye:fromKiosk(at,[0.88*x+0.3,1.25+0.25*y,FRONT+1.2]),aim:fromKiosk(at,[x+0.26,0.42+0.72*y,FRONT-0.1]),fov:46,share:glide(share) };
    }
  };
}
