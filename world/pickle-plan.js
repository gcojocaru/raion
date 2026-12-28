// The five jars of the bazaar, in numbers: what the sheet says, what is right in which jar, how far a lid is turned, and where all of it stands. No page or renderer here: the job is ../pickling.js, and the things are drawn in pickles.js.
import { STALLS, at } from './bazaar-plan.js';

export const STALL = STALLS.find(s=>s.goods==='jars'), TOP = 0.88;
export const inWorld = ([x,y,z]) => { const w = at(STALL,x,z); return [w.x,y,w.z]; };

// --- What goes in ---
// The bowls beside the jar, in two rows on a crate that is turned over, and what is in them. The green tomatoes go in all at once, up to the shoulder.
export const BOWLS = ['garlic','horseradish','cherry','dill','pepper','tomatoes'], NAMES = { garlic:'usturoi',horseradish:'hrean',cherry:'frunză de vișin',dill:'mărar',pepper:'chiparcă',tomatoes:'pătlăgele' };
export const BENCH = 0.07, bowlAt = i => [0.18+0.135*(i%3),TOP+BENCH,i<3 ? 0.38 : 0.245];
// Whose the jars are. Three are for sale or as the sheet says, and two people want something else.
export const JARS = [{ id:'one',label:'' },{ id:'nephew',label:'nepotu’',top:['dill'] },{ id:'two',label:'' },{ id:'cumatra',label:'cumătra',bottom:['horseradish'] },{ id:'godson',label:'finu’',top:['dill','pepper','pepper'] }];
const BOTTOM = ['garlic','horseradish'], ABOVE = ['dill','pepper'];
// `list` is what went in, in that order. Below the tomatoes and above them it does not matter which was first. The leaf of the cherry is the one thing about which the sheet has two opinions, so it is never wrong.
export function split(list) { const n = list.indexOf('tomatoes'), sorted = l => l.filter(x=>x!=='cherry').sort(); return n<0 ? null : { bottom:sorted(list.slice(0,n)),top:sorted(list.slice(n+1)) }; }
export function filled(jar,list) { const is = split(list); return !!is && is.bottom.join()===[...(jar.bottom ?? BOTTOM)].sort().join() && is.top.join()===[...(jar.top ?? ABOVE)].sort().join(); }
// What she says about one that is not, in a few words. The page writes it, and nobody speaks it.
export function wrong(jar,list) {
  const is = split(list); if (!is) return 'Fără pătlăgele? Asta-i apă cu sare.'; const all = [...is.bottom,...is.top], many = x => all.filter(y=>y===x).length;
  if (jar.id==='nephew' && many('pepper')) return 'Nepotu’ îi fără chiparcă. Plînge.'; if (jar.id==='cumatra' && many('garlic')) return 'Cumătra-i fără usturoi. Sughite.'; if (jar.id==='godson' && many('pepper')<2) return 'La finu’ mai trebuia o chiparcă.';
  for (const x of [...(jar.bottom ?? BOTTOM),...(jar.top ?? ABOVE)]) if (!many(x)) return `Aici nu-i ${NAMES[x]}.`; for (const x of Object.keys(NAMES)) if (x!=='tomatoes' && x!=='cherry' && many(x)>1 && !(x==='pepper' && jar.id==='godson')) return `Prea mult: ${NAMES[x]}.`; return 'Ce-i de fund îi deasupra.';
}
// More than this does not fit under the lid.
export const MOST = 9;

// --- The lid ---
// In turns: from where on it is tight, where the glass begins to complain, and where it breaks. The sheet says three, and not four.
export const TIGHT = 2.75, CREAKS = 3.45, BREAKS = 4;
export const state = turns => turns>=BREAKS ? 'broken' : turns>=TIGHT ? 'dry' : 'wet';
// How far the hand has gone around the jar from one angle to another, in turns, if it went with the lid. Back it slips.
export function further(from,to) { let d = (to-from)/(2*Math.PI); d -= Math.round(d); return Math.max(0,d); }
// How many good ones bring how much.
export const wage = right => right===JARS.length ? 5 : Math.min(3,right);

// --- Where things are ---
export const JAR = { r:0.06,h:0.196,neck:0.041 }, SPOT = [0,TOP,0.38], SHEET = { x:-0.36,z:0.06,w:0.215,h:0.29,lean:0.42 }, LIDS = [0.585,TOP,0.38], KEY = [0.72,TOP,0.34];
// Where the five stand before and after, behind the bowls, and where hers does.
export const rowAt = i => [-0.16+0.165*i,TOP,-0.09], HERS = [0.66,TOP,-0.3];
const local = (dx,dz,turn) => ({ ...at(STALL,dx,dz),...(turn!==undefined && { turn }) });
// Where he stands, right at the counter, and where he goes when it is done.
export const DOOR = local(0.02,0.74,0), AWAY = local(-0.5,1.75,0);
