// How one learns to box in Subsol (../subsol-page.js): one thing at a time, in the fight itself, at the moment it is needed. Whoever does it without being told has learned it too, and nobody is told again.
import { MOVES, PARRY, contactAt } from './fight-plan.js';

const left = him => contactAt(him)-him.t, comes = him => him.does==='punch' && !him.landed && him.name!=='fake' && left(him)>0 ? MOVES[him.name] : null, lands = secs => ({ him })=>left(him)<=secs;
// In this order, so what is urgent stands first. `now` is when it is needed, and not sooner: whoever slips as soon as he sees a swing begin is back before it lands. `need` is how often it has to go well, `counts` the event that says it did. In the moment in which a key still helps (`hold`) time all but stops the first time and is slow the second (`STILL`), and goes on as soon as the key is pressed.
// `from` is the first opponent, counted from 0, against whom it comes up at all. What has to be known before he strikes is `first`.
export const LESSONS = [
  { id:'slip',need:2,hold:lands(0.26),text:'<kbd>Spațiu</kbd>ferește-te!',now:({ him })=>!!comes(him)?.heavy && left(him)<=0.26,counts:e=>e.kind==='slipped' },
  { id:'parry',need:1,hold:lands(0.15),from:2,text:'<kbd>Shift</kbd>exact amu!',now:({ you,him })=>{ const move = comes(him); return !!move && !move.heavy && !move.low && (you.guard ? you.guarded<PARRY : left(him)<0.17); },counts:e=>e.kind==='parry' },
  { id:'guard',need:2,hold:lands(0.26),text:'<kbd>Shift</kbd>ține garda!',now:({ him })=>{ const move = comes(him); return !!move && !move.heavy && !move.low && left(him)<=0.26; },counts:e=>e.kind==='block' || e.kind==='parry' },
  { id:'answer',need:1,hold:({ you,him })=>you.counter>0 && you.counter<0.85 && Math.hypot(you.x-him.x,you.z-him.z)<1.5,text:'<kbd>clic dreapta</kbd>amu dă de jos!',now:({ you })=>you.counter>0 && you.does!=='punch',counts:e=>e.kind==='hit' && e.rises },
  { id:'breath',need:1,text:'Nu mai da oleacă, și ia aer: bara albastră',now:({ you })=>you.spent>0 || you.breath<0.2,counts:e=>e.kind==='rested' },
  { id:'move',need:1,first:true,text:'<kbd>W</kbd>du-te la el',now:()=>true,counts:e=>e.kind==='near' },
  { id:'quick',need:3,first:true,text:'<kbd>clic stînga</kbd>dă repede, de cîteva ori',now:()=>true,counts:e=>e.kind==='hit' && !e.low && ['jab','cross'].includes(e.name) },
  { id:'heavy',need:1,first:true,text:'<kbd>clic dreapta</kbd>dă greu',now:()=>true,counts:e=>e.kind==='hit' && !e.low && ['hook','upper'].includes(e.name) },
  { id:'belly',need:2,from:1,text:'<kbd>Q</kbd><kbd>E</kbd>dă la burtă, pe sub gardă',now:({ him })=>him.does!=='down' && him.does!=='rising',counts:e=>e.kind==='hit' && e.low }
];
// How long the first opponent waits at most, in seconds, how much slower time goes when it all but stops, and how often it does for one thing in a fight.
export const WAITS = 25, STILL = [0.05,0.3], SLOWLY = 5;

// `learned` has for every lesson how often it went well. Whoever had beaten somebody before there were lessons has had them all.
export const readLearned = (kept,at) => Object.fromEntries(LESSONS.map(({ id,need })=>[id,kept ? Math.max(0,Math.min(need,Math.floor(kept[id]) || 0)) : at>0 ? need : 0]));
export function createLessons(learned,at) {
  const open = one => learned[one.id]<one.need && at>=(one.from ?? 0), slowed = {}; let tired = false;
  // What an event of the fight has taught him. `near` and `rested` are no events of the rules, so `look` makes them.
  function hear(event) { let did = false; if (event.who==='you') for (const one of LESSONS) if (open(one) && one.counts(event)) { learned[one.id]++; did = true; } return did; }
  // What to show now, how slowly time goes (0 if as always), whether the other one still waits, and whether something has just been learned.
  function look(fight) {
    const { you,him } = fight, d = Math.hypot(you.x-him.x,you.z-him.z); let did = false; if (d<1.35) did = hear({ kind:'near',who:'you' });
    if (you.breath<0.2) tired = true; else if (tired && you.breath>0.5) { tired = false; did = hear({ kind:'rested',who:'you' }) || did; }
    const up = you.does!=='down' && you.does!=='rising' && !fight.over, one = up ? LESSONS.find(l=>open(l) && l.now(fight)) ?? null : null;
    // Whoever is still busy with a punch of his own could not do it anyway.
    let slow = !!one?.hold && learned[one.id]<STILL.length && you.does==='free' && !you.guard && you.spent<=0 && you.cool<=0 && you.breath>0.1 && one.hold(fight);
    // One punch counts once, however many frames it takes. Every punch is told by when it began.
    if (slow) { const began = fight.t-him.t, was = slowed[one.id] ??= { n:0,began:-9 }; if (Math.abs(began-was.began)>0.05) { was.n++; was.began = began; } slow = was.n<=SLOWLY; }
    return { id:one?.id ?? null,text:one?.text ?? '',slow:slow ? STILL[learned[one.id]] : 0,waits:at===0 && fight.t<WAITS && LESSONS.some(l=>l.first && open(l)),did };
  }
  return { hear,look,get open() { return LESSONS.some(open); } };
}
