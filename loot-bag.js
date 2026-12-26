// The bag of chapter 3 at the edge of the picture while one searches the depot (cassette.js): what is in it, how much room that takes, and what each thing brings at the bazaar. What fits is in world/search-plan.js.
import { BAG, LOOT, pack } from './world/search-plan.js';
import { lei, nameOf, pictureOf } from './pockets.js';
import { el } from './tools/dom.js';

// `flags` are those of world/places.js, where a thing has its name and its `worth`.
export function createLootBag(root,flags) {
  const sum = el('output'), grid = el('div',{ className:'grid' }), foot = el('p'), of = id => flags.find(f=>f.id===id), worth = id => of(id).worth ?? 0; let drawn = '';
  grid.style.setProperty('--wide',BAG.wide); grid.style.setProperty('--tall',BAG.tall); root.replaceChildren(el('header',{},el('b',{ textContent:'Geanta' }),sum),grid,foot);
  const card = ({ id,x,y },ghost) => { const [w,h] = LOOT[id], one = el('div',{ className:ghost ? 'thing ghost' : 'thing' },el('img',{ src:`textures/pockets/${pictureOf(of(id))}.webp`,alt:nameOf(of(id).gives)[0] }),el('span',{ textContent:worth(id) })); one.style.gridArea = `${y+1} / ${x+1} / span ${h} / span ${w}`; return one; };
  // `things` are the ids of what is in it, and `next` is what lies before the hero: it shows where that would go.
  return (things,next) => {
    root.hidden = !things; const now = things ? things.join()+'|'+(next ?? '') : ''; if (!things || now===drawn) return; drawn = now;
    const laid = next && pack([...things,next]); grid.replaceChildren(...(laid || pack(things) || []).map(one=>card(one,one.id===next)));
    sum.textContent = `la bazar: ${lei(things.reduce((all,id)=>all+worth(id),0))}`; foot.classList.toggle('bad',!!next && !laid);
    foot.textContent = !next ? things.length ? '' : 'Goală. Încă.' : laid ? nameOf(of(next).gives)[0] : `Nu încape. ${lei(worth(next))}.`;
  };
}
