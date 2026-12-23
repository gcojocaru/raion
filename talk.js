// Conversations. A talk is a list of lines { id,says,replies:[{ says,to }] }. It begins with the first line, and a reply
// without a `to` ends it. A reply may `set` a flag, and `if` on a reply or a line is a condition: the id of a flag, or '!' and
// the id while it must not be set. A line and a reply may have a `sound`, a file in sounds/talk. `story` holds the flags set so far.
export const lineAt = (talk,id) => talk.find(l=>l.id===id);
export const holds = (condition,story) => !condition || (condition[0]==='!' ? !story.has(condition.slice(1)) : story.has(condition));
// Lines with a condition take over the beginning as the story moves on. The last one that holds wins.
export const opening = (talk,story) => talk.findLast(l=>l.if && holds(l.if,story)) ?? talk[0];

// What one can answer. Nobody asks about an errand that is finished, or starts it again, or offers money they do not have.
export const offered = (line,story) => line.replies.filter(r=>holds(r.if,story) && !(r.set && (story.over(r.set) || !story.affords(r.set))));

export function mountTalk(el,story,onEnd,onSay) {
  const [name,says,replies] = ['h2','p','div'].map(tag=>el.appendChild(document.createElement(tag)));
  let person = null, now = null;
  // `reply` is what the player said to get here.
  function show(line,reply) {
    if (!line) return end(reply);
    now = line; says.textContent = line.says || '…'; onSay?.(line,reply);
    const open = offered(line,story);
    replies.replaceChildren(...(open.length ? open : [{ says:'Hai, pa.' }]).map((reply,i)=>{
      const b = document.createElement('button'); b.textContent = `${i+1}. ${reply.says || '…'}`; b.onclick = () => { if (reply.set) story.set(reply.set); show(lineAt(person.talk,reply.to),reply); }; return b;
    }));
    replies.firstChild.focus({ preventScroll:true });
  }
  function end(reply) { if (!person) return; person = now = null; el.hidden = true; onSay?.(null,reply); onEnd?.(); }
  return {
    get person() { return person; },get line() { return now; },end:()=>end(),
    start(who) { person = who; name.textContent = who.name; el.hidden = false; show(opening(who.talk,story)); },
    // Number keys pick a reply, Escape walks away.
    key(e) { if (e.key==='Escape') end(); else if (/^[1-9]$/.test(e.key)) replies.children[e.key-1]?.click(); }
  };
}
