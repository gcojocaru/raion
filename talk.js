// Conversations. A talk is a list of lines { id,says,replies:[{ says,to }] }. It begins with the first line, and a reply
// without a `to` ends it. A reply may `set` a flag, and `if` on a reply or a line is a condition: the id of a flag, or '!' and
// the id while it must not be set; several go together with & (all of them) and | (one of them). A line `by` somebody else who stands there, or whom one only hears (`unseen` in world/places.js), is said by them,
// and one with a `to` of its own leads on without a question: a press goes on to it. Back at a line that was said in this talk, or in an earlier one if it is said `once`, only its replies come again. A line and a reply may have a `sound`, a file in sounds/talk, and a reply a `hint` under it: what comes of it. `story` holds the flags set so far, and which
// lines were heard. Once a line has opened a talk, its `next` (the id of another line) opens the one after. After one with a `pause` the talk ends without a word from the hero, because the scene goes on by itself.
export const lineAt = (talk,id) => talk.find(l=>l.id===id);
export const holds = (condition,story) => !condition || condition.split('|').some(all=>all.split('&').every(one=>one[0]==='!' ? !story.has(one.slice(1)) : story.has(one)));
// Whether something new can still happen from a line on: a reply somewhere behind it sets a flag.
export const leads = (talk,line,story,been = new Set()) => !been.has(line) && !!been.add(line) && (offered(line,story).some(r=>r.set || r.to && leads(talk,lineAt(talk,r.to),story,been)) || !!line.to && leads(talk,goesOn(talk,line,story),story,been));
// The line that comes after one with a `to`. One that does not fit passes on to its `next`.
export function goesOn(talk,line,story) { let next = line.to && lineAt(talk,line.to); for (let n=0;next?.next && !holds(next.if,story) && n<talk.length;n++) next = lineAt(talk,next.next); return next; }
// Whether that line has been said, so that only its replies come again: in this talk (`been`), or ever, if it is said `once`.
export const known = (person,line,story,been) => been.has(line) || !!line.once && story.heard(person.id,line.id);
// Lines with a condition take over the beginning as the story moves on. The last one that holds wins, and a line that was heard passes on
// to its `next`. One that is its own `next` is said once. Null when a person has come to the end of that: they have said it all, until the story moves on.
// The recordings of this line and of those that may come after it. A whole talk can be longer than what is kept of them (`recording` in world/sound.js), and then they would be fetched over and over.
export const soon = (person,line,most = 20) => { const i = Math.max(0,person.talk.indexOf(line)); return person.talk.slice(i,i+most).flatMap(l=>[l,...l.replies].map(o=>o.sound)).filter(Boolean); };
export function opening({ id,talk },story) {
  let line = talk.findLast(l=>l.if && holds(l.if,story)) ?? talk[0]; if (!holds(line.if,story)) return null; const first = line, fits = () => holds(line.if,story);
  for (let n=0;line.next && n<talk.length && (story.heard(id,line.id) || !fits());n++) line = lineAt(talk,line.next);
  return line===first && line.next!==line.id || fits() && (!story.heard(id,line.id) || leads(talk,line,story)) ? line : null;
}

// What one can answer. Nobody says again what has been settled, asks about an errand that is finished, or offers money they do not have.
// With `who`, a question they have answered is not asked again either, unless something new can still come of it.
export const offered = (line,story,who) => line.replies.filter(r=>holds(r.if,story) && !(r.set && (story.has(r.set) || story.over(r.set) || !story.affords(r.set)))
  && !(who && !r.set && r.to && story.heard(who.id,r.to) && !leads(who.talk,lineAt(who.talk,r.to),story,new Set([line]))));

export function mountTalk(el,story,onEnd,onSay) {
  const [name,says,replies] = ['h2','p','div'].map(tag=>el.appendChild(document.createElement(tag)));
  let person = null, now = null, been = null, choices = [], answer, printed;
  // Only the subtitle follows the voice. The next choices stay available,
  // including to somebody who skips through a recording with the keyboard.
  function caption(mine) {
    if (!now) return;
    const line = mine && answer?.says ? answer : now;
    if (printed===line) return;
    printed = line;
    name.textContent = line===answer ? 'Eu' : now.by ?? person.name;
    says.textContent = line.says || '…';
  }
  // `reply` is what the player said to get here.
  function show(line,reply) {
    if (!line) return end(reply);
    now = line; been.add(line); answer = reply; printed = null; caption(!!onSay); says.animate([{ opacity:0 },{ opacity:1 }],{ duration:350,easing:'ease-out' }); onSay?.(line,reply); const next = goesOn(person.talk,line,story); choices = [];
    if (line.pause || next && !known(person,next,story,been)) {
      const b = document.createElement('button'); b.textContent = 'F – mai departe'; b.dataset.on = ''; b.onclick = () => show(next); replies.replaceChildren(b); b.focus({ preventScroll:true }); return;
    }
    const open = choices = offered(next || line,story,person);
    replies.replaceChildren(...(open.length ? open : [{ says:'Hai, pa.',sound:'player-hai-pa.mp3' }]).map((reply,i)=>{
      const b = document.createElement('button'); b.textContent = `${i+1}. ${reply.says || '…'}`; if (reply.hint) b.appendChild(document.createElement('small')).textContent = reply.hint; b.dataset.sets = reply.set ?? ''; b.onclick = () => { if (reply.set) story.set(reply.set); show(lineAt(person.talk,reply.to),reply); }; return b;
    }));
    replies.firstChild.focus({ preventScroll:true });
  }
  function end(reply) { if (!person) return; person = now = null; choices = []; el.hidden = true; onSay?.(null,reply); onEnd?.(); }
  return {
    caption,get person() { return person; },get line() { return now; },get choices() { return choices; },choose:n=>replies.children[n]?.click(),end:()=>end(),
    start(who) { person = who; been = new Set(); el.hidden = false; show(opening(who,story) ?? who.talk[0]); },
    // Number keys pick a reply, F goes on where there is none to pick, Escape walks away.
    key(e) { if (e.key==='Escape') end(); else if (e.code==='KeyF') { const first = replies.firstChild; if (!e.repeat && first && 'on' in first.dataset) first.click(); } else if (/^[1-9]$/.test(e.key)) replies.children[e.key-1]?.click(); }
  };
}
