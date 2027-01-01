// What somebody takes home from a fight in Subsol (../subsol-page.js): three marks for each opponent, what hurt most, and the best time. No picture and no page, so that test/subsol.test.js can play it through.
import { FOES, RAIONS } from './fight-plan.js';

export const times = n => n===1 ? 'o dată' : `de ${n}${n%100>19 || n%100===0 ? ' de' : ''} ori`;
export const secondsOf = n => n===1 ? 'o secundă' : `${n}${n%100>19 || n%100===0 ? ' de' : ''} secunde`;
// The third mark is for what the hint of an opponent teaches (`asks` in FOES): what it is called on the sheet, and how much of it there was.
const ASKS = {
  slips:{ text:n=>`Te-ai ferit ${times(n)}`,of:notes=>notes.slips },
  parries:{ text:n=>`L-ai prins cu garda ${times(n)}`,of:notes=>notes.parries },
  belly:{ text:n=>`I-ai dat ${times(n)} la burtă`,of:notes=>notes.belly },
  uppers:{ text:n=>`I-ai dat ${times(n)} de jos`,of:notes=>notes.uppers },
  row:{ text:n=>`I-ai dat ${n} la rînd`,of:notes=>notes.row },
  // Whoever never runs out of breath has done it once.
  air:{ text:()=>'N-ai rămas fără aer',of:notes=>notes.gasps ? 0 : 1 }
};
// Counts while a fight lasts. `note` gets every event of it (`fight.events`).
export const newNotes = () => ({ thrown:0,hits:0,slips:0,parries:0,belly:0,uppers:0,row:0,gasps:0,falls:0,got:{} });
export function note(notes,{ kind,who,name,combo = 0,heavy,low,rises,hurts = 0 }) {
  const mine = who==='you';
  if (kind==='wind' && mine) notes.thrown++; if (kind==='slipped' && mine) notes.slips++; if (kind==='parry' && mine) notes.parries++; if (kind==='spent' && mine) notes.gasps++; if (kind==='down' && mine) notes.falls++;
  if (kind!=='hit') return;
  if (mine) { notes.hits++; notes.row = Math.max(notes.row,combo); if (low) notes.belly++; if (rises) notes.uppers++; return; }
  const big = name ? ['hook','rib','upper'].includes(name) : heavy, was = notes.got[(big ? 'heavy' : 'quick')+(low ? ' low' : '')] ??= { n:0,hurts:0 }; was.n++; was.hurts += hurts;
}
export const MARKS = 3;
export const marksOf = foe => ['Bătut','N-ai căzut',ASKS[foe.asks[0]].text(foe.asks[1])];
// Which of the three there are after a fight. Whoever lost has none.
export const earned = (foe,notes,won) => [won,won && !notes.falls,won && ASKS[foe.asks[0]].of(notes)>=foe.asks[1]];
// What Marcel pays for every mark but the first that was not there before: a fifth of the most he takes as a bet there.
export const prizeOf = foe => RAIONS.find(r=>r.id===foe.raion).lei/5;

// `best` has for every opponent the marks as 0 and 1 and the shortest time of a fight that was won. Whoever was beaten before there were marks has the first.
export const bestOf = (best,at,foe) => best[foe.id] ?? { marks:[FOES.indexOf(foe)<at ? 1 : 0,0,0],time:null };
// Only what can really have been saved, whatever lies there.
export const readBest = kept => Object.fromEntries(FOES.filter(({ id })=>Array.isArray(kept?.[id]?.marks) && kept[id].marks.length===MARKS).map(({ id })=>[id,{ marks:kept[id].marks.map(v=>v ? 1 : 0),time:kept[id].time>0 ? +kept[id].time : null }]));
// Writes down a fight that was won, and says which marks are new, what they bring, and whether nobody was quicker before.
export function keep(best,at,foe,notes,time) {
  const was = bestOf(best,at,foe), now = earned(foe,notes,true), fresh = now.map((on,i)=>on && !was.marks[i]); best[foe.id] = { marks:was.marks.map((v,i)=>v || now[i] ? 1 : 0),time:was.time ? Math.min(was.time,time) : time };
  return { fresh,lei:prizeOf(foe)*fresh.slice(1).filter(Boolean).length,quicker:!!was.time && Math.round(time)<Math.round(was.time) };
}
// What cost most in a fight that was lost, and what helps against it.
const HELPS = {
  heavy:n=>`Cel mai tare te-o durut cînd o dat greu, ${times(n)}. Cînd cercu’ îi roșu, apasă <kbd>Spațiu</kbd> și <kbd>A</kbd> ori <kbd>D</kbd>.`,
  'heavy low':n=>`Cel mai tare te-o durut la coaste, ${times(n)}. Acolo garda nu te ajută. Cînd cercu’ îi roșu, ferește-te.`,
  quick:n=>`Cel mai tare te-o durut pumnii repezi, ${times(n)}. Cînd cercu’ îi galben, ține <kbd>Shift</kbd>.`,
  'quick low':n=>`Cel mai tare te-o durut la burtă, ${times(n)}. Acolo garda nu te ajută. Ferește-te, ori dă tu primu’.`,
  gasps:n=>`Ai rămas fără aer ${times(n)}, și atuncea o dat el. Nu da pînă la capăt: lasă oleacă aer și pentru fugit.`
};
export function adviceOf(notes) {
  if (notes.gasps>2) return HELPS.gasps(notes.gasps); const worst = Object.entries(notes.got).sort((a,b)=>b[1].hurts-a[1].hurts)[0]; return worst ? HELPS[worst[0]](worst[1].n) : '';
}
