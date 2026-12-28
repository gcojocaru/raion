// The twenty heads of the bazaar, in numbers: when each is thrown, where it comes down, what a hand has to do for it, and where all of it stands. No page or renderer here: the job is ../catching.js, and the things are drawn in cabbages.js.
import { CABBAGE_BIN, STALLS, at } from './bazaar-plan.js';

export const STALL = STALLS.find(s=>s.goods==='cabbage'), TOP = 0.88;
export const inWorld = ([x,y,z]) => { const w = at(STALL,x,z); return [w.x,y,w.z]; };

// --- The throws ---
// [where it comes down, from his left (-) to his right (+), and how many seconds after the one before]. They come faster and faster, some two at a time, and one is a pumpkin.
const LIST = [[0.1,1],[-0.15,2.1],[0.25,2.1],[-0.3,2],[0.05,2],[0.4,1.9],[-0.05,1.8],[-0.45,1.8],[-0.1,0.95],[0.35,2],[0.6,1.6],[-0.1,1.7],[-0.5,1.6],[0,1.7],[0.45,2.5],[0.05,0.9],[-0.55,1.9],[0.2,1.5],[0.6,0.9],[-0.15,1.8]];
export const PUMPKIN = 13, THROWS = LIST.map(([x],i)=>({ x,at:LIST.slice(0,i+1).reduce((n,[,gap])=>n+gap,0),fly:0.86-0.009*i,...(i===PUMPKIN && { heavy:true,fly:1 }) })), MANY = THROWS.length;
// Where one leaves the hands of the man, and where it gets to the hands of the hero. On the way it goes up and over the counter.
export const FROM = [-0.35,1.32,-0.5], STAND = { z:1.55 }, HANDS = { y:1.14,z:STAND.z-0.36 }, ARC = 0.42;
export const flight = ({ x },s) => { const to = [x,HANDS.y,HANDS.z]; return FROM.map((v,i)=>v+(to[i]-v)*s+(i===1 ? 4*ARC*s*(1-s) : 0)); };
// How far he can step to either side, how fast, and how far off a head still finds his arms.
export const SIDE = 0.72, PACE = 2.3, REACH = 0.27, MOUSE = 1/330;
// Arms that close too early are in the way of the head, and it bounces off. They stay shut for `SHUTS` seconds, or for as long as one holds on. Arms that close a little after it is there still get it (`LATE`).
export const SOON = 0.36, SHUTS = 0.5, LATE = 0.1, HEAVY = 0.8;
// What becomes of a head that has been under way for `t` seconds, `off` from his middle, `since` he closed his arms: null while nothing has.
export function meets({ fly },t,off,since) {
  if (t<fly) return null; if (Math.abs(off)>REACH) return 'past'; if (since<=SOON) return 'caught'; if (since<=SHUTS+0.05) return 'early'; return t>=fly+LATE ? 'late' : null;
}
// How many bring how much.
export const wage = right => right===MANY ? 5 : right>=17 ? 3 : right>=13 ? 2 : right>=8 ? 1 : 0;

// --- Where things are ---
// The crate for the canteen, before the counter, and where the `i`th that was caught lies in it: three by two in a layer. It is outside of the counter, so `BIN` is measured from the ground.
export const BIN = { at:[CABBAGE_BIN[0].x,0,CABBAGE_BIN[0].z],w:0.66,h:0.44,d:0.46 };
export const spotOf = i => { const layer = Math.floor(i/6), k = i%6, odd = layer%2; return layer<3 ? [BIN.at[0]+0.2*(k%3-1)+(odd ? 0.02 : -0.02),0.135+0.165*layer,BIN.at[2]+0.105*(k<3 ? -1 : 1)] : [BIN.at[0]+(i===18 ? -0.13 : 0.12),0.625,BIN.at[2]]; };
// Those that fall roll along the street, to one side or the other, and stay there before the neighbours.
export const rests = (n,side) => [side*(1.85+0.26*n),0.1,1.42+0.13*(n%2)];
// His own pile on the counter, and the one that listens: it is not for sale.
export const PILE = { x:-0.98,z:0.02,size:0.225 }, LISTENS = [-0.38,TOP+0.012,-0.2];
const local = (dx,dz,turn) => ({ ...at(STALL,dx,dz),...(turn!==undefined && { turn }) });
export const DOOR = local(0,0.86,0), START = local(0,STAND.z,0), AWAY = local(-0.3,1.9,0);
// Where one stands so that the pile is between him and the man: from there a cabbage may answer (../listening.js).
export const BEHIND = local(PILE.x,0.82,0);
