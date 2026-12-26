// „Amintiri din copilărie”, the whole of it, bought from the lady with the books and read out of the inventory. It lies open over the picture and has the keys until it is closed.
// The text is texts/amintiri.txt and is fetched the first time the book is opened. Where one stopped stays marked, and before the second part lies the flower she left in it.
import { BOOK, bought } from './world/stall-goods.js';

const FILE = 'texts/amintiri.txt', KEY = 'raion-book-v1', TURN = 0.55, NOTES = { 'hărășcii*':'* Hărășc – ierarh.','afiștat*':'* Afiștat – atestat.' };
// The four parts, each a list of paragraphs. A part ends with where and when it was written.
export function partsOf(text) { return text.split(/^# (?:[IV]+)\n/m).slice(1).map(p=>p.trim().split('\n').filter(Boolean)); }
export const isDate = line => line.length<60 && /^\S+, .*18\d\d/.test(line);
const el = (tag,className,...inside) => { const e = document.createElement(tag); e.className = className; e.append(...inside); return e; };

function written(text) {
  const flow = el('div','flow'); flow.append(el('div','fore ends'),el('div','fore gift',el('p','hand','Ninei,'),el('p','hand','să ai ce citi pînă mă întorc de la Odesa.'),el('p','hand by','Al tău, L.'),el('p','hand by','8 martie 1962')),el('div','fore'),el('div','fore title',el('p','who','Ion Creangă'),el('h2','','Amintiri din copilărie'),el('p','for','Dedicație d-șoarei L. M.'),el('p','where','București · 1959')));
  partsOf(text).forEach((lines,i)=>{
    flow.append(el('h3','part',['I','II','III','IV'][i])); for (const line of lines) { flow.append(el('p',isDate(line) ? 'date' : '',line)); for (const [word,note] of Object.entries(NOTES)) if (line.includes(word)) flow.append(el('p','note',note)); }
  });
  return flow;
}
// A pressed forget-me-not: a stem, two leaves and what is left of the blue.
const FLOWER = `<svg viewBox="0 0 120 260" aria-hidden="true"><g fill="none" stroke="#6d6a3c" stroke-width="2.4" stroke-linecap="round"><path d="M58 250C60 190 50 150 62 96"/><path d="M56 170C74 150 82 128 86 112"/><path d="M60 120C46 106 40 92 38 80"/></g><g fill="#7b7a45" opacity=".9"><path d="M57 206c-26-4-38-26-42-44 22 4 40 18 42 44z"/><path d="M55 178c20-4 34-22 40-42-20 6-38 18-40 42z" opacity=".8"/></g>${[[62,78,15],[88,98,12],[36,66,13],[72,48,11],[50,42,10]].map(([x,y,r],i)=>`<g transform="translate(${x} ${y}) rotate(${i*23})">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="${-r*0.72}" rx="${r*0.52}" ry="${r*0.66}" transform="rotate(${a})" fill="${i%2 ? '#7f86ab' : '#6f7ba8'}" stroke="#565c80" stroke-width=".7" opacity=".9"/>`).join('')}<circle r="${r*0.26}" fill="#b9963c"/></g>`).join('')}</svg>`;

export function createBook(game,root) {
  const { story,sound,store } = game, has = () => story.has(bought(BOOK)); let on = false, faces = null, count = 0, at = 0, starts = [], turning = null, dark = false, busy = false;
  // Four windows on the same long strip of columns: the two pages that lie open, and the two sides of the leaf that turns.
  const strips = {};
  function build(text) {
    const flow = written(text), face = name => { const strip = flow.cloneNode(true), window = el('div','window',strip), no = el('i','no'), e = el('div',`face ${name}`,window,no); strips[name] = { strip,no,e }; return e; };
    const flower = el('div','flower'); flower.innerHTML = FLOWER; const leaf = el('div','leaf',face('front'),face('rear')), hint = el('p','keys'); hint.innerHTML = '<kbd>A</kbd> <kbd>D</kbd> întoarce <kbd>1</kbd>–<kbd>4</kbd> partea <kbd>F</kbd> la floare <kbd>Esc</kbd> închide';
    root.replaceChildren(el('div','spread',face('left'),face('right'),leaf,flower),hint); faces = { leaf,flower }; leaf.hidden = true;
  }
  const wide = () => strips.left.strip.parentNode.clientWidth;
  // How many pages there are is known once they are laid out, which the size of the window does not change: everything in the book is as large as the book.
  function measure() { const { strip } = strips.left, step = wide()+gap(); count = Math.max(2,Math.round((strip.scrollWidth+gap())/step)); starts = [...strip.querySelectorAll('.part')].map(h=>Math.round((h.offsetLeft-strip.offsetLeft)/step)); }
  const gap = () => parseFloat(getComputedStyle(strips.left.strip).columnGap) || 0, spreads = () => Math.ceil(count/2);
  function put(name,page) { const { strip,no,e } = strips[name], there = page>=0 && page<count; strip.style.transform = `translateX(${-page}00%) translateX(${-page*gap()}px)`; strip.style.visibility = there ? '' : 'hidden'; no.textContent = there && page>=4 && !starts.includes(page) ? page+1 : ''; e.classList.toggle('blank',!there); }
  const flowerAt = () => Math.floor((starts[1] ?? 0)/2);
  function lay() { put('left',2*at); put('right',2*at+1); faces.flower.hidden = at!==flowerAt() || !!turning; faces.flower.classList.toggle('over',!(starts[1]%2)); }
  function go(to) {
    to = Math.max(0,Math.min(spreads()-1,to)); if (to===at || turning) return; const ahead = to>at; turning = { t:0,ahead,to }; sound.paper(true);
    // Under the leaf lies already what it uncovers.
    put('front',2*(ahead ? at : to)+1); put('rear',2*(ahead ? to : at)); if (ahead) put('right',2*to+1); else put('left',2*to); faces.flower.hidden = true; faces.leaf.hidden = false; faces.leaf.style.transform = `rotateY(${ahead ? 0 : -180}deg)`;
  }
  const keep = () => store.set(KEY,JSON.stringify([at,spreads()]));
  async function open() {
    if (on || busy || !has() || game.mode!=='walk' || game.talking) return; busy = true;
    try { if (!faces) { const answer = await fetch(FILE); if (!answer.ok) throw Error(answer.status); build(await answer.text()); } } catch { busy = false; return game.cheer('Paginile s-au lipit. Mai încearcă.',true); }
    busy = false; if (game.mode!=='walk' || game.talking) return; on = true; root.hidden = false; game.held.clear(); measure();
    let was = [0,1]; try { was = JSON.parse(store.get(KEY)) ?? was; } catch {} at = Math.max(0,Math.min(spreads()-1,Math.round(was[0]*(spreads()-1)/Math.max(1,was[1]-1)) || 0)); turning = null; faces.leaf.hidden = true; lay(); sound.paper(true); game.focus();
  }
  function close() { if (!on) return; if (turning) { at = turning.to; turning = null; } on = false; root.hidden = true; keep(); sound.paper(false); }
  root.onpointerdown = e => { e.preventDefault(); if (e.target.closest('.spread')) { const { left,width } = root.firstChild.getBoundingClientRect(); go(at+(e.clientX>left+width/2 ? 1 : -1)); } else close(); }; root.onwheel = e => { e.preventDefault(); if (Math.abs(e.deltaY)>8) go(at+Math.sign(e.deltaY)); };
  return {
    get on() { return on; },get page() { return 2*at; },get pages() { return count; },get starts() { return starts; },get flower() { return flowerAt(); },open,close,go,
    key(e) {
      if (!on) return false; const { code } = e; if (code==='Escape') { close(); return true; } if (code==='KeyI') { close(); return false; } if (code==='KeyM' || code==='KeyL') return false;
      if (['KeyD','ArrowRight','Space','PageDown'].includes(code)) go(at+1); else if (['KeyA','ArrowLeft','PageUp'].includes(code)) go(at-1); else if (code==='Home') go(0); else if (code==='End') go(spreads()-1); else if (code==='KeyF') go(flowerAt()); else if (/^Digit[1-4]$/.test(code)) go(Math.floor(starts[code[5]-1]/2)); return true;
    },
    // `lit` is whether there is any light to read by.
    step(delta,{ lit }) {
      if (!on) return; if (game.mode!=='walk' || game.talking || !has()) return close(); if (dark===lit) { dark = !lit; root.classList.toggle('dark',dark); }
      if (!turning) return; turning.t = Math.min(1,turning.t+delta/TURN); const k = turning.t, e = k*k*(3-2*k), way = turning.ahead ? e : 1-e; faces.leaf.style.transform = `rotateY(${-180*way}deg)`; faces.leaf.style.setProperty('--shade',Math.sin(Math.PI*way).toFixed(3));
      if (k===1) { at = turning.to; turning = null; faces.leaf.hidden = true; lay(); keep(); }
    }
  };
}
