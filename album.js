// The developed pictures, one after another: taken out of the inventory or down from the string over the bath. S keeps one as a file on the player's own computer, X tears it up.
import { CAMERA, bought } from './world/stall-goods.js';
export function createAlbum(game,photos,root) {
  const { sound,story } = game; let on = false, at = 0, torn = 0; const image = root.querySelector('img'), cap = root.querySelector('figcaption'), many = root.querySelector('i'), card = root.querySelector('figure');
  function lay() { const list = photos.prints, one = list[at]; if (!one) return close(); image.src = one.src; image.alt = cap.textContent = one.cap; many.textContent = `${at+1} din ${list.length}`; card.style.setProperty('--lean',`${(1.6*Math.sin(one.id*2.4)).toFixed(2)}deg`); torn = 0; card.classList.remove('torn'); }
  function open(nth = photos.prints.length-1) { if (on || !photos.prints.length || game.mode!=='walk' || game.talking) return; on = true; at = Math.max(0,nth); root.hidden = false; game.held.clear(); lay(); sound.paper(true); game.focus(); }
  function close() { if (!on) return; on = false; root.hidden = true; sound.paper(false); }
  function go(by) { const { length } = photos.prints; if (length<2) return; at = (at+by+length)%length; lay(); sound.paper(true); }
  function keep() { const one = photos.prints[at], a = document.createElement('a'); a.href = one.src; a.download = `raion-${one.id}.jpg`; a.click(); sound.stamp(0.2); }
  root.onpointerdown = e => { e.preventDefault(); if (!e.target.closest('figure')) return close(); const { left,width } = card.getBoundingClientRect(); go(e.clientX>left+width/2 ? 1 : -1); };
  return {
    get on() { return on; },get at() { return at; },open,close,go,
    key(e) { if (!on) return false; const { code } = e; if (code==='Escape' || code==='KeyF') { close(); return true; } if (code==='KeyI') { close(); return false; } if (code==='KeyM' || code==='KeyL') return false; if (e.repeat) return true; if (code==='KeyD' || code==='ArrowRight') go(1); else if (code==='KeyA' || code==='ArrowLeft') go(-1); else if (code==='KeyS') keep(); else if (code==='KeyX' && !torn) { torn = 0.45; card.classList.add('torn'); sound.rustle(); } return true; },
    step(delta) { if (!on) return; if (game.mode!=='walk' || game.talking || !story.has(bought(CAMERA))) return close(); if (torn && (torn -= delta)<=0) { photos.drop(photos.prints[at]); at = Math.max(0,Math.min(at,photos.prints.length-1)); lay(); } }
  };
}
