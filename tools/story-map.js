// The map of the story, drawn from the yard itself, so it is never out of date: how the flags follow from each other, who
// sets them and what they change, and the conversation of one person as a chart.
import { el, button } from './dom.js';

// The flags that a condition surely needs: of several, one of which is enough, none.
const needs = c => !c || c.includes('|') ? [] : c.split('&').filter(one=>one[0]!=='!');

// The flags that are surely set by the time each line of a person is heard, by its id. Lines nobody can get to are missing.
export function heard(person) {
  const lines = person.talk ?? [], sure = new Map(); let more = true;
  const arrive = (id,flags) => { const had = sure.get(id), now = had ? had.filter(f=>flags.includes(f)) : [...new Set(flags)]; if (now.length!==had?.length) { sure.set(id,now); more = true; } };
  while (more) {
    more = false;
    lines.forEach((l,n)=>{ if (!n || l.if) arrive(l.id,[...needs(person.if),...needs(l.if)]); });
    for (const l of lines) if (sure.has(l.id) && l.next) arrive(l.next,[...needs(person.if),...needs(lines.find(o=>o.id===l.next).if)]);
    for (const l of lines) if (sure.has(l.id) && l.to) arrive(l.to,sure.get(l.id));
    for (const l of lines) if (sure.has(l.id)) for (const r of l.replies) if (r.to) arrive(r.to,[...sure.get(l.id),...needs(r.if),...needs(r.set)]);
  }
  return sure;
}

// The flags sorted into stories. Each is a list of steps, and a step holds the flags that come equally late.
export function stories({ flags,people }) {
  const before = new Map(flags.map(f=>[f.id,new Set()]));
  for (const p of people) { const sure = heard(p); for (const l of p.talk ?? []) for (const r of l.replies) if (r.set && sure.has(l.id)) for (const f of [...sure.get(l.id),...needs(r.if)]) if (f!==r.set && before.has(f)) before.get(r.set)?.add(f); } // What one can buy (world/kiosk-goods.js) is not a story.
  const step = (id,path = []) => path.includes(id) ? 0 : 1+Math.max(-1,...Array.from(before.get(id),b=>step(b,[...path,id])));
  let groups = [];
  for (const { id } of flags) { const tied = groups.filter(g=>g.some(o=>before.get(o).has(id) || before.get(id).has(o))); groups = [...groups.filter(g=>!tied.includes(g)),[...tied.flat(),id]]; }
  return groups.map(g=>{ const steps = []; for (const id of g) (steps[step(id)] ??= []).push(id); return steps.filter(Boolean); });
}

export const MAP_STYLE = `
.build.map{left:0;right:350px;width:auto;background:#1b1c1b;padding:18px 22px}.build.map .head h2{font-size:18px;color:inherit;margin:0}
.map .head{display:flex;gap:10px;align-items:center;margin-bottom:12px}.map .story,.map .chart{display:flex;align-items:flex-start;gap:36px;width:max-content;padding:6px 0 18px}
.map .step,.map .column{display:flex;flex-direction:column;gap:14px;width:250px;position:relative}
.map .step+.step::before{content:'→';position:absolute;left:-28px;top:8px;font-size:18px;color:#ee9a63}
.map .card{border:1px solid var(--edge);border-radius:5px;padding:10px;background:#242524}.map .card.on{border-color:#ee9a63}.map .card.lost{border-style:dashed}
.map .card h3{margin:0 0 6px;font-size:13px;color:#ee9a63}.map .card h4{margin:8px 0 2px;font-size:11px;font-weight:500;color:var(--quiet)}
.map .card button{display:block;width:100%;text-align:left;border:0;padding:4px 6px;font-weight:500;white-space:normal;line-height:1.35}
.map .card p{margin:4px 0;white-space:pre-line}.map .cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.map .chart{position:relative;gap:70px}.map .chart svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;fill:none;stroke:#8d8a80;stroke-width:1.5}
.map .answer{border-top:1px solid var(--edge);padding:6px;font-size:13px}.map small{display:block;color:#ee9a63}`;

// `pick` chooses a person, `write` goes to one of their lines, `close` returns to the yard.
export function createMap({ places,story,pick,write,close,change }) {
  const root = el('aside',{ className:'build map',ariaLabel:'Story map',hidden:true }), body = el('div');
  // Not drawn again with the rest, or typing would lose its place.
  const lore = el('textarea',{ rows:6,ariaLabel:'Lore of the yard',placeholder:'What is true in this yard, whoever says it' }); lore.oninput = () => change('lore',()=>{ places.lore = lore.value; });
  const lorePart = el('div',{},el('h2',{ textContent:'Lore of the yard' }),lore);
  const title = el('h2'), all = button('Whole story',()=>pick(null)); root.append(el('div',{ className:'head' },title,all,button('Back to the yard',close)),lorePart,body);
  const nameOf = id => places.flags.find(f=>f.id===id)?.name ?? id, quote = s => `„${s || '…'}”`;
  const condition = c => 'if: '+c.split('|').map(all=>all.split('&').map(one=>one[0]==='!' ? 'not '+nameOf(one.slice(1)) : nameOf(one)).join(' and ')).join(', or ');

  function flagCard(id) {
    const causes = [], effects = [];
    // The same reply can stand under several lines; once is enough here.
    const entry = (list,p,text) => { const says = `${p.name} ${text}`; if (!list.some(b=>b.textContent===says)) list.push(button(says,()=>pick(p.id))); };
    const when = (c,yes,no) => { const all = c?.split(/[|&]/) ?? []; return all.includes(id) ? yes : all.includes('!'+id) ? no : null; };
    for (const p of places.people) {
      const stay = when(p.if,'turns up','goes away'); if (stay) entry(effects,p,stay);
      for (const l of p.talk ?? []) {
        const opens = when(l.if,'begins with','no longer begins with'); if (opens) entry(effects,p,`${opens} ${quote(l.says)}`);
        for (const r of l.replies) { if (r.set===id) entry(causes,p,`is told ${quote(r.says)}`); const told = when(r.if,'can be told','can no longer be told'); if (told) entry(effects,p,`${told} ${quote(r.says)}`); }
      }
    }
    const none = text => [el('p',{ textContent:text })];
    const { quest,note,ends,gives,takes,lei } = places.flags.find(f=>f.id===id);
    return el('div',{ className:'card'+(story.has(id) ? ' on' : '') },el('h3',{ textContent:nameOf(id)+(story.has(id) ? ' ✓' : '') }),
      ...(note ? [el('h4',{ textContent:'Journal'+(quest ? `: ${quest}${ends ? ', finished' : ''}` : '') }),el('p',{ textContent:quote(note) })] : []),
      ...(gives || takes || lei ? [el('h4',{ textContent:'Inventory' }),el('p',{ textContent:[gives && `gets ${quote(gives)}`,takes && `gives away what came with ${nameOf(takes)}`,lei && `${lei>0 ? '+' : ''}${lei} lei`].filter(Boolean).join(', ') })] : []),
      el('h4',{ textContent:'Happens when' }),...(causes.length ? causes : none('Nothing sets this yet.')),el('h4',{ textContent:'Then' }),...(effects.length ? effects : none('Nothing changes yet.')));
  }
  const overview = () => [
    el('h2',{ textContent:'Stories' }),...stories(places).map(steps=>el('div',{ className:'story' },...steps.map(ids=>el('div',{ className:'step' },...ids.map(flagCard))))),
    el('h2',{ textContent:'People' }),el('div',{ className:'cards' },...places.people.map(p=>el('div',{ className:'card' },button(p.name,()=>pick(p.id)),
      el('h4',{ textContent:`${p.talk?.length ?? 0} lines${p.if ? ' · here '+condition(p.if) : ''}` }),el('p',{ textContent:p.notes || 'No notes yet.' }))))];

  // Lines stand in columns by how many replies it takes to get to them.
  function chart(person) {
    const lines = person.talk ?? [], sure = heard(person), column = new Map(), boxes = new Map(), links = [];
    let now = lines.filter((l,n)=>!n || l.if);
    for (let c=0;now.length;c++) { for (const l of now) column.set(l.id,c); now = lines.filter(l=>!column.has(l.id) && now.some(o=>o.next===l.id || o.to===l.id || o.replies.some(r=>r.to===l.id))); }
    const last = Math.max(0,...column.values())+1, columns = [];
    lines.forEach((line,n)=>{
      const lost = !sure.has(line.id), says = button(`${n+1}. ${line.sound ? '♪ ' : ''}${line.by ? line.by+': ' : ''}${line.says || '…'}`,()=>write(n));
      const box = el('div',{ className:'card'+(lost ? ' lost' : '') },...(lost ? [el('small',{ textContent:'No reply leads here' })] : line.if ? [el('small',{ textContent:'Begins '+condition(line.if) })] : n ? [] : [el('small',{ textContent:'The start' })]),says,
        ...line.replies.map(r=>{
          const row = el('div',{ className:'answer',textContent:(r.sound ? '♪ ' : '')+(r.says || '…') }); if (r.if) row.append(el('small',{ textContent:'Offered '+condition(r.if) })); if (r.set) row.append(el('small',{ textContent:'Sets: '+nameOf(r.set) }));
          if (r.to) links.push([row,line.id,r.to]); return row;
        }));
      if (line.to) { const row = el('div',{ className:'answer' },el('small',{ textContent:'Goes on' })); box.append(row); links.push([row,line.id,line.to]); }
      if (line.next) { const row = el('div',{ className:'answer' },el('small',{ textContent:'The next time' })); box.append(row); links.push([row,line.id,line.next]); }
      boxes.set(line.id,box); (columns[lost ? last : column.get(line.id)] ??= []).push(box);
    });
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg'), box = el('div',{ className:'chart' },svg,...columns.filter(Boolean).map(c=>el('div',{ className:'column' },...c)));
    return [box,()=>{
      const o = box.getBoundingClientRect();
      for (const [row,from,to] of links) {
        const a = row.getBoundingClientRect(), b = boxes.get(to).getBoundingClientRect(), on = b.left>a.right, x = a.right-o.left+1, y = a.top-o.top+a.height/2, v = b.top-o.top+18, u = (on ? b.left : b.right)-o.left;
        // Ahead into the left side of a box; back, or within a column, round to its right side.
        const path = document.createElementNS('http://www.w3.org/2000/svg','path'), k = on ? Math.max(30,(u-x)/2) : 45, s = on ? -1 : 1;
        path.setAttribute('d',`M${x} ${y}C${x+k} ${y} ${u+s*k} ${v} ${u} ${v}M${u+s*7} ${v-5}L${u} ${v}L${u+s*7} ${v+5}`); svg.append(path);
      }
    }];
  }

  return {
    root,
    draw(person) {
      if (root.hidden) return;
      title.textContent = person ? person.name : 'Story map'; all.hidden = !person; lorePart.hidden = !!person;
      if (document.activeElement!==lore) lore.value = places.lore;
      const [box,link] = person?.talk?.length ? chart(person) : [];
      body.replaceChildren(...(!person ? overview() : box ? [box] : [el('p',{ textContent:'Says nothing yet. Add a line on the right.' })])); link?.();
    }
  };
}
