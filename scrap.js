// The pieces of „Vocea curții” that were cornets (world/scraps.js), read one by one: from the inventory, or with Q once the last cornet is empty (seeds.js). Like the book it lies over the picture and has the keys until it is closed.
import { SCRAPS } from './world/scraps.js';
import { eaten } from './world/stall-goods.js';
import { el } from './tools/dom.js';

// Which pieces he has, counted from 0.
export const pieces = has => SCRAPS.map((_,i)=>i).filter(i=>has(eaten(i+1)));
// „S-o” and „n-are” stay on one line.
const whole = line => line.replace(/(\p{L})-(?=\p{L})/gu,'$1-\u2060');
export function createScrap(game,root) {
  const { story,sound } = game, mine = () => pieces(story.has), key = textContent => el('kbd',{ textContent }); let on = false, at = 0, dark = false, read = false;
  function lay() {
    const { head,rest,lines,torn } = SCRAPS[at], all = mine();
    const sheet = el('article',{ className:'piece p'+at%4 },el('small',{ textContent:'Vocea curții · noiembrie 1995' }),...(head ? [el('h2',{ textContent:head })] : [el('em',{ textContent:rest })]),...lines.map(line=>el('p',{ textContent:whole(line) })),el('p',{ className:'torn',textContent:torn }));
    root.replaceChildren(el('div',{ className:'clipping' },sheet),el('p',{ className:'keys' },...(all.length>1 ? [key('A'),key('D'),` bucata ${all.indexOf(at)+1} din ${all.length} `] : []),key('Esc'),' închide'));
  }
  function open(which) { const all = mine(); if (on || !all.length || game.mode!=='walk' || game.talking) return false; on = read = true; at = all.includes(which) ? which : all.at(-1); root.hidden = false; game.held.clear(); lay(); sound.paper(true); game.focus(); return true; }
  function close() { if (!on) return; on = false; root.hidden = true; sound.paper(false); }
  function turn(by) { const all = mine(); if (all.length<2) return; at = all[(all.indexOf(at)+by+all.length)%all.length]; lay(); sound.paper(true); }
  root.onpointerdown = e => { e.preventDefault(); if (e.target.closest('.piece')) turn(1); else close(); };
  return {
    get on() { return on; },get read() { return read; },get at() { return at; },open,close,
    key(e) {
      if (!on) return false; const { code } = e; if (code==='KeyI') { close(); return false; } if (code==='KeyM' || code==='KeyL') return false; if (e.repeat) return true;
      if (['Escape','KeyQ','KeyF','Enter'].includes(code)) close(); else if (['KeyD','ArrowRight','Space'].includes(code)) turn(1); else if (['KeyA','ArrowLeft'].includes(code)) turn(-1); return true;
    },
    step({ lit }) { if (!on) return; if (game.mode!=='walk' || game.talking || !mine().length) return close(); if (dark===lit) { dark = !lit; root.classList.toggle('dark',dark); } }
  };
}
