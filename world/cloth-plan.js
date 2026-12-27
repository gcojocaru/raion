// The scissors at the oilcloth in numbers: what is written on each slip, how the cloth runs off the roll, how the scissors stray, what counts as straight, and where everybody goes. No page or renderer here: the job itself is ../cloth-hour.js, and the cloth is drawn in oilcloth.js.
import { ORDERS } from './stall-goods.js';
import { STALLS, at, roundCounter as round } from './bazaar-plan.js';

export const STALL = STALLS.find(s=>s.goods==='oilcloth');
export { ORDERS };
export const measure = cm => cm<100 ? `${cm} cm` : cm%100 ? `1 m ${cm%100}` : '1 m';

// On the counter, in metres from its middle, whoever buys along +z. The cloth comes off the roll at `x`, its zero is at `zero`, where it is cut, and it is pulled towards -x, which is to the right of whoever stands behind the counter.
export const TABLE = { roll:0.45,zero:0.3,near:-0.33,far:0.33,most:1.62,thick:0.13 };
// How fast it is pulled, in metres a second, and moved with care afterwards. With less than this nobody can cut anything.
export const PULLS = 0.42, NUDGES = 0.09, LEAST = 0.3;
// The scissors: how fast they go, how much A and D turn them, how they come back by themselves, and how far from straight still is.
export const SPEED = 0.155, TURNS = 1.9, BACK = 1.6, CROOKED = 0.037;
// Cloth pulls them to one side and to the other, more with every shopper, and to each side as often.
export const strays = (n,t) => (0.55+0.07*n)*(n%2 ? -1 : 1)*(Math.sin(1.5*t+0.5)+0.45*Math.sin(3.3*t+1.3*n));
// One step of a cut `{ x,z,lean,t }`, x being how far it is off the line to the right. `way` is where the player steers, -1 to 1.
export function steer(cut,n,way,delta) { cut.t += delta; cut.lean += (TURNS*way+strays(n,cut.t)-BACK*cut.lean)*delta; cut.lean = Math.max(-0.7,Math.min(0.7,cut.lean)); cut.z += SPEED*Math.cos(cut.lean)*delta; cut.x += SPEED*Math.sin(cut.lean)*delta; return cut; }
// What has come of it: as long as was wanted, at a window also a palm longer, or not. `long` is in metres.
const CLOSE = 0.04, PALM = 0.16;
export function judge({ cm,window },long,off) { const more = long-cm/100; return off>CROOKED ? 'crooked' : more<-CLOSE ? 'short' : more<=CLOSE ? 'right' : window && more<=PALM ? 'palm' : 'long'; }

const local = (dx,dz,turn) => ({ ...at(STALL,dx,dz),...(turn!==undefined && { turn }) }), END = STALL.w/2+0.45, BEHIND = -0.95, TEA = STALLS.find(s=>s.goods==='kitchen');
// Where he is asked in, the way behind the counter, and where he stands then.
export const DOOR = local(-END,0.35), IN = [local(-END,BEHIND),local(-0.35,BEHIND,0)], AWAY = local(-END,1.4,Math.PI-0.6);
// She only goes across, to the thermos flasks, where there is tea.
export const LEAVES = [local(END,BEHIND),local(END,1.75),{ ...at(TEA,-0.35,1.12),turn:0 }], COMES = [LEAVES[1],LEAVES[0]];
export const FRONT = local(-0.35,1.02,Math.PI), NEXT = local(0.75,1.95,Math.PI+0.35), ASIDE = local(-1.5,2.1);
// Who has time for her. The sellers of vegetables stand counter to counter and do not get out.
export const SHOPPERS = ['carpets','jars','attic','buys-apples','goes-1','goes-2','goes-3','cart','buys-cassettes'].map(id=>'bazaar-'+id);
export const roundCounter = id => round(id,STALL);
