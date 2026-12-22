// The player's notebook. A flag in world/places.js may have a `note`, and a `quest` it belongs to: the errand. One that `ends`
// finishes the errand. Everything here follows from the flags that are set, so nothing else has to be kept.

import { el, button } from './tools/dom.js';

// The errands begun so far. `notes` stand in the order of the flags, and the last one is what to do now. `at` is when that one came.
export function quests(flags,set) {
  const when = [...set], names = new Set(flags.map(f=>f.quest).filter(Boolean));
  return [...names].map(name=>{
    const all = flags.filter(f=>f.quest===name && when.includes(f.id));
    return { name,notes:all.map(f=>f.note),done:all.some(f=>f.ends),at:when.indexOf(all.at(-1)?.id) };
  }).filter(q=>q.notes.length);
}
export const countQuests = flags => new Set(flags.map(f=>f.quest).filter(Boolean)).size;
export const finished = (flags,set) => { const done = quests(flags,set).filter(q=>q.done).length; return done>0 && done===countQuests(flags); };
// What to keep in sight: the open errand that changed last, or a note that belongs to none.
export function current(flags,set) {
  const loose = flags.findLast(f=>f.note && !f.quest && set.has(f.id)); if (loose) return { note:loose.note };
  const all = quests(flags,set), open = all.filter(q=>!q.done).sort((a,b)=>b.at-a.at)[0];
  if (open) return { name:open.name,note:open.notes.at(-1) };
  return { note:all.length ? 'Deocamdată nică. Da’ Marcel știe cine mai are nevoie de ceva.' : 'Nimeni nu te-a rugat nimic. Întreabă-l pe Marcel, el tăte le știe.' };
}

// `page` is the notebook, `track` the note in the corner. `onNews` hears the name of an errand with a new note.
export function mountJournal({ page,track,flags,set,over,onNews,onReport }) {
  let known = null;
  const latest = () => new Map(quests(flags(),set).map(q=>[q.name,q.notes.at(-1)]));
  return {
    get open() { return !page.hidden; },
    toggle(open = page.hidden) { page.hidden = !open; this.draw(); },
    draw() {
      const now = latest(), news = known && [...now].find(([name,note])=>known.get(name)!==note); known = now;
      const list = quests(flags(),set), { name,note } = current(flags(),set);
      track.replaceChildren(el('b',{ textContent:name ?? 'Jurnal' }),el('span',{ textContent:note })); track.hidden = over() || !page.hidden;
      if (!page.hidden) page.replaceChildren(
        el('h2',{ textContent:'Capitolul 1: Ograda' }),el('p',{ textContent:`${list.filter(q=>q.done).length} din ${countQuests(flags())}` }),
        ...[...list].sort((a,b)=>a.done-b.done || b.at-a.at).map(q=>el('section',{},el('h3',{ textContent:(q.done ? '✓ ' : '')+q.name }),
          ...q.notes.map((text,i)=>el('p',{},el(i<q.notes.length-1 ? 's' : 'span',{ textContent:text }))))),
        ...(over() ? [button('Vezi tabelu’ →',onReport)] : name ? [] : [el('p',{ textContent:note })]));
      if (news) onNews(news[0]);
    }
  };
}
