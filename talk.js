// Conversations. A talk is a list of lines { id,says,replies:[{ says,to }] }. It begins with the first line, and a reply
// without a `to` ends it. A reply may `set` a flag, and `if` on a reply or a line is a condition: the id of a flag, or '!' and
// the id while it must not be set. A line and a reply may have a `sound`, a file in sounds/talk. `story` holds the flags set so far, and which
// lines were heard. Once a line has opened a talk, its `next` (the id of another line) opens the one after.
export const lineAt = (talk,id) => talk.find(l=>l.id===id);
export const holds = (condition,story) => !condition || (condition[0]==='!' ? !story.has(condition.slice(1)) : story.has(condition));
// Whether something new can still happen from a line on: a reply somewhere behind it sets a flag.
const leads = (talk,line,story,been = new Set()) => !been.has(line) && !!been.add(line) && offered(line,story).some(r=>r.set || r.to && leads(talk,lineAt(talk,r.to),story,been));
// Lines with a condition take over the beginning as the story moves on. The last one that holds wins, and a line that was heard passes on
// to its `next`. Null when a person has come to the end of that: they have said it all, until the story moves on.
export function opening({ id,talk },story) {
  let line = talk.findLast(l=>l.if && holds(l.if,story)) ?? talk[0]; const first = line, fits = () => holds(line.if,story);
  for (let n=0;line.next && n<talk.length && (story.heard(id,line.id) || !fits());n++) line = lineAt(talk,line.next);
  return line===first || fits() && (!story.heard(id,line.id) || leads(talk,line,story)) ? line : null;
}

// What one can answer. Nobody says again what has been settled, asks about an errand that is finished, or offers money they do not have.
// With `who`, a question they have answered is not asked again either, unless something new can still come of it.
export const offered = (line,story,who) => line.replies.filter(r=>holds(r.if,story) && !(r.set && (story.has(r.set) || story.over(r.set) || !story.affords(r.set)))
  && !(who && !r.set && r.to && story.heard(who.id,r.to) && !leads(who.talk,lineAt(who.talk,r.to),story)));

export function mountTalk(el,story,onEnd,onSay) {
  const [name,says,replies] = ['h2','p','div'].map(tag=>el.appendChild(document.createElement(tag)));
  let person = null, now = null;
  // `reply` is what the player said to get here.
  function show(line,reply) {
    if (!line) return end(reply);
    now = line; says.textContent = line.says || '…'; onSay?.(line,reply);
    const open = offered(line,story,person);
    replies.replaceChildren(...(open.length ? open : [{ says:'Hai, pa.',sound:'player-hai-pa.mp3' }]).map((reply,i)=>{
      const b = document.createElement('button'); b.textContent = `${i+1}. ${reply.says || '…'}`; b.onclick = () => { if (reply.set) story.set(reply.set); show(lineAt(person.talk,reply.to),reply); }; return b;
    }));
    replies.firstChild.focus({ preventScroll:true });
  }
  function end(reply) { if (!person) return; person = now = null; el.hidden = true; onSay?.(null,reply); onEnd?.(); }
  return {
    get person() { return person; },get line() { return now; },end:()=>end(),
    start(who) { person = who; name.textContent = who.name; el.hidden = false; show(opening(who,story) ?? who.talk[0]); },
    // Number keys pick a reply, Escape walks away.
    key(e) { if (e.key==='Escape') end(); else if (/^[1-9]$/.test(e.key)) replies.children[e.key-1]?.click(); }
  };
}
