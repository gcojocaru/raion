// The player's notebook. A flag in world/places.js may have a `note`, and a `quest` it belongs to: the errand. One that `ends`
// finishes the errand. Everything here follows from the flags that are set, so nothing else has to be kept.

import { el, button } from './tools/dom.js';
import { fold } from './paper.js';
import { tally } from './eggs.js';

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
// Whether the errand that a flag belongs to is finished, so that nobody asks about it again.
export const settled = (flags,set,id) => { const quest = flags.find(f=>f.id===id)?.quest; return !!quest && quests(flags,set).some(q=>q.name===quest && q.done); };
// What to keep in sight: the open errand that changed last, or a note that belongs to none. `idle` stands there before the first errand.
export function current(flags,set,idle = 'Nimeni nu te-a rugat nimic. Întreabă-l pe Marcel, el tăte le știe.') {
  const loose = flags.findLast(f=>f.note && !f.quest && set.has(f.id)); if (loose) return { note:loose.note };
  const all = quests(flags,set), open = all.filter(q=>!q.done).sort((a,b)=>b.at-a.at)[0];
  if (open) return { name:open.name,note:open.notes.at(-1) };
  return { note:all.length ? 'Deocamdată nică. Da’ Marcel știe cine mai are nevoie de ceva.' : idle };
}

// What has changed between two lists of errands: those with a new note, and whether that note finished them.
export const changes = (before,after) => after.filter(q=>{ const old = before.find(o=>o.name===q.name); return !old || old.notes.at(-1)!==q.notes.at(-1) || q.done && !old.done; })
  .map(q=>({ name:q.name,done:q.done && !before.find(o=>o.name===q.name)?.done }));

// `page` is the notebook, `track` the note in the corner. `onNews` hears what `changes` finds, and how many errands are done, `past` are the chapters before this one, `onReport` opens the report of one of them or of this one, `onFold` whether the paper opens or closes.
export function mountJournal({ page,track,title,idle,past,flags,set,over,found,onNews,onReport,onFold }) {
  let known = null;
  return {
    get open() { return !page.hidden; },
    toggle(open = page.hidden) {
      if (open!==page.hidden) return;
      onFold(open); if (open) { page.hidden = false; this.draw(); fold(page,true); } else { fold(page,false); page.hidden = true; this.draw(); }
    },
    draw() {
      const list = quests(flags(),set), news = known ? changes(known,list) : [], count = `${list.filter(q=>q.done).length} din ${countQuests(flags())}`, { name,note } = current(flags(),set,idle()); known = list;
      track.replaceChildren(el('b',{ textContent:name ?? 'Jurnal' }),el('span',{ textContent:note })); track.hidden = over() || !page.hidden;
      if (!page.hidden) page.replaceChildren(
        el('h2',{ textContent:title() }),el('p',{ textContent:count }),
        ...[...list].sort((a,b)=>a.done-b.done || b.at-a.at).map(q=>el('section',{},el('h3',{},q.name,...(q.done ? [el('em',{ className:'stamp',textContent:'gata' })] : [])),
          ...q.notes.map((text,i)=>el('p',{},el(i<q.notes.length-1 ? 's' : 'span',{ textContent:text }))))),
        ...(over() ? [button('Vezi tabelu’ →',()=>onReport())] : name ? [] : [el('p',{ textContent:note })]),...(tally(found()) ? [el('p',{ className:'found',textContent:`Mărunțișuri găsite: ${tally(found())}` })] : []),
        ...past().map(c=>button(c.name+' →',()=>onReport(c))));
      for (const one of news) onNews(one,count);
    }
  };
}
