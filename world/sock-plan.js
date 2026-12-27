// The hour at the sock stall in numbers: which sock each shopper holds up, what lies in the heap, how long they wait, and where everybody goes. No page or renderer here: the hour itself is ../sock-hour.js, and the socks are drawn in socks.js.
import { PAIRS_WANTED as WANTED } from './stall-goods.js';
import { GATE, STALLS, STREET, at } from './bazaar-plan.js';

export const STALL = STALLS.find(s=>s.goods==='socks');
// What the shoppers want, one after the other. At first colours tell them apart, then patterns, and at the end it is November and one is black and the other one blue.
export { WANTED };
// The heap has one of each, and these besides.
export const OTHERS = ['green','brick','beige','three','twoblue','rhombsback','dots','charcoal','blackhole','navyhole'], HEAP = [...WANTED,...OTHERS];
// What somebody takes in this light although it is not the same. Nobody finds out before they are home.
const ALIKE = { black:['navy','charcoal'],navy:['black','charcoal'] };
export const judge = (wanted,got) => wanted===got ? 'right' : ALIKE[wanted]?.includes(got) ? 'taken' : 'no';
// How many seconds the shopper `n` waits, and what a wrong sock costs of that. After these parts of it they look at their watch.
export const patience = n => 25-1.3*n, WRONG = 3, LOOKS = [0.45,0.78];
// The mark for so many pairs out of eight.
export const mark = pairs => 2+pairs;

// The heap lies at one end of the counter, six across and three deep, each a little askew. In metres from the middle of the counter, whoever buys along +z.
export const PILE = { x:-0.72,w:1.02,d:0.74 };
export const slots = random => HEAP.map((_,i)=>({ x:PILE.x+(i%6-2.5)*PILE.w/6+0.045*(random()-0.5),z:(Math.floor(i/6)-1)*PILE.d/3+0.02+0.045*(random()-0.5),turn:Math.PI+1.5*(random()-0.5) }));
export const shuffled = (list,random) => { const all = [...list]; for (let i=all.length-1;i>0;i--) { const j = Math.floor(random()*(i+1)); [all[i],all[j]] = [all[j],all[i]]; } return all; };
// From one to the next with the keys: the nearest one that way, `across` to the right of whoever stands behind the counter and `up` away from them.
export function nextTo(all,from,across,up) {
  let best = from, least = Infinity; all.forEach((s,i)=>{ if (!s || i===from) return; const dx = -(s.x-all[from].x), dz = s.z-all[from].z, on = across*dx+up*dz, off = Math.abs(across*dz)+Math.abs(up*dx), d = on+2.6*off; if (on>0.05 && d<least) { least = d; best = i; } }); return best;
}

const local = (dx,dz,turn) => ({ ...at(STALL,dx,dz),...(turn!==undefined && { turn }) }), END = STALL.w/2+0.45, BACK = -0.95;
// Where he is asked in, at the end of the counter with the heap, the way behind it, and where he stands then, looking at whoever comes.
export const DOOR = local(-END,0.35), IN = [local(-END,BACK),local(PILE.x,BACK,Math.PI)], AWAY = local(-END,1.4,-0.6);
// The way of the teacher: past the other end, through the gate and to the stop. On the way back he begins at the gate.
export const LEAVES = [local(END,BACK),local(END,1.75),{ x:GATE.x+1.6,z:STREET.z-1.2 },{ x:GATE.x,z:57 },{ x:GATE.x-1,z:52.6,turn:0.4 }], COMES = [LEAVES[3],...LEAVES.slice(0,3).reverse()];
// Where one shopper stands, and where the next one waits.
export const LAID = { x:-0.07,z:0.12 }, FRONT = local(PILE.x+0.2,1.02,0), NEXT = local(0.62,1.95,0.35);
// Who has time for socks: whoever is only there to look, and some who sell things nearby. The nearest one comes first.
export const SHOPPERS = ['buys-cassettes','buys-jeans','buys-apples','goes-1','goes-2','goes-3','cart','jeans','cassettes','sneakers','leather','galoshes'].map(id=>'bazaar-'+id);
// Out from behind a counter one goes around its end, the one that is nearer to the socks.
export function roundCounter(id) { const s = STALLS.find(s=>'bazaar-'+s.goods===id); if (!s) return []; const side = Math.sign(STALL.x-s.x) || 1, x = s.x+side*(s.w/2+0.42); return [{ x,z:s.z-s.side*-0.9 },{ x,z:s.z-s.side*1.4 }]; }
