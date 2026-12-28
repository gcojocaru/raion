// The pots of the bazaar, in numbers: which of them are cracked or have a hole, how each sounds, how one holds them against the lamp, and the tune in the good ones. No page or renderer here: the job is ../pots.js, and they are drawn in kitchenware.js.
import { STALLS, at } from './bazaar-plan.js';

export const STALL = STALLS.find(s=>s.goods==='kitchen');
export const inWorld = ([x,y,z]) => { const w = at(STALL,x,z); return [w.x,y,w.z]; };
// The five that ring, by height. Whoever has worked with children puts them in a row like that, and so they are a scale: do, re, mi, sol, la.
export const ROW = [
  { id:'do',r:0.13,h:0.17,hz:523.3,tone:'#28508e' },{ id:'re',r:0.12,h:0.157,hz:587.3,tone:'#a3271c' },{ id:'mi',r:0.108,h:0.145,hz:659.3,tone:'#d8b23a' },{ id:'sol',r:0.096,h:0.133,hz:784,tone:'#3f7a4a' },{ id:'la',r:0.085,h:0.121,hz:880,tone:'#c9c3b2' }
];
// Those that are none: one coughs, and two ring like the others and have a hole. `hole` is a point of the pot: [x, up from its bottom, z].
const BAD = [{ id:'crack',r:0.102,h:0.139,hz:712,tone:'#7a3040',cracked:true },{ id:'bottom',r:0.114,h:0.151,hz:622,tone:'#4f7f92',hole:[0.06,0.002,-0.06] },{ id:'side',r:0.09,h:0.127,hz:831,tone:'#8a5a8a',hole:[0.065,0.034,-0.0618] }];
const all = Object.fromEntries([...ROW,...BAD].map(p=>[p.id,p]));
// How they come out of the crate: at first one that is good and the one that coughs, so that one knows both.
export const POTS = ['sol','crack','do','bottom','la','re','side','mi'].map(id=>all[id]), good = p => !p.cracked && !p.hole;
// Where each of the row stands on the counter, and the heap of those for flowers beside the stall.
export const SHELF = { do:0.2,re:0.47,mi:0.72,sol:0.945,la:1.145 }, SHELF_Z = -0.1, TOP = 0.848, CRATE = [1.98,0,-0.12], HEAP = [1.98,0,0.42];

// --- Against the lamp ---
// The bulb of this stall, the left hand that holds a pot by its ear, and how far behind the hand the eye is. Tall or short, the pot is before the lamp.
export const BULB = [0.2,1.96,-0.25], HAND = [0.04,1.66,0.56], EYE_Z = 1.44, EAR = 0.032;
export const handOf = (height = 176) => [HAND[0],HAND[1]+(height-176)/100*0.5,HAND[2]];
export function eyeOf(hand) { const [bx,by,bz] = BULB, z = hand[2], y = hand[1]+0.04, x = hand[0]+0.16, k = (EYE_Z-z)/(z-bz); return [x+(x-bx)*k+0.02,y-(by-y)*k,EYE_Z]; }
// How far it can be turned, to the sides and up or down.
export const TURNS = { yaw:0.95,pitch:1 }, START = [0.55,-0.45];
export const kept = ([yaw,pitch]) => [Math.max(-TURNS.yaw,Math.min(TURNS.yaw,yaw)),Math.max(-TURNS.pitch,Math.min(TURNS.pitch,pitch))];
// A point of a pot that is held by its ear and looks at whoever holds it with its open side: around the ear it is turned by `yaw` and `pitch`.
export function held(pot,[x,y,z],[yaw,pitch],hand = HAND) {
  const p = [x+pot.r+EAR,-z,y-pot.h*0.75], c = Math.cos(pitch), s = Math.sin(pitch), q = [p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c], C = Math.cos(yaw), S = Math.sin(yaw);
  return [hand[0]+q[0]*C+q[2]*S,hand[1]+q[1],hand[2]-q[0]*S+q[2]*C];
}
const minus = (a,b) => a.map((v,i)=>v-b[i]), dot = (a,b) => a.reduce((n,v,i)=>n+v*b[i],0), long = a => Math.hypot(...a);
// How much of the bulb one sees through the hole, 0 to 1: the eye, the hole and the lamp have to be in one line, and the hole has to be on the side one looks into.
export const WIDE = 0.07;
export function shines(pot,turn,hand = HAND) {
  if (!pot.hole) return 0; const eye = eyeOf(hand), at = held(pot,pot.hole,turn,hand), to = minus(at,eye), on = minus(BULB,at), off = Math.acos(Math.min(1,dot(to,on)/long(to)/long(on))); if (off>WIDE) return 0;
  // Through the open side: where the line from the eye crosses its rim.
  const mouth = held(pot,[0,pot.h,0],turn,hand), axis = minus(mouth,held(pot,[0,0,0],turn,hand)).map(v=>v/pot.h), t = dot(minus(mouth,eye),axis)/dot(to,axis), cross = eye.map((v,i)=>v+to[i]*t); if (!(t>0 && t<1) || long(minus(cross,mouth))>pot.r) return 0;
  return (1-off/WIDE)**0.5;
}
// Two of them bring a leu, and one more is for whoever was right about all.
export const wage = right => Math.floor(right/2)+(right===POTS.length ? 1 : 0);

// --- The tune ---
// What she taps on two of the pots without thinking, and how it goes on: [seconds, the pot].
export const TUNE = ['sol','mi','sol','sol','mi'], TAPS = [0,0.5,1,1.25,1.5], REST = [[0,'sol'],[0.25,'sol'],[0.5,'la'],[0.75,'la'],[1,'sol'],[1.25,'sol'],[1.5,'mi']];
export const hums = list => TUNE.every((id,i)=>list.at(i-TUNE.length)===id);
const local = (dx,dz,turn) => ({ ...at(STALL,dx,dz),...(turn!==undefined && { turn }) });
// Where one stands to knock, and before the row.
export const DOOR = local(-0.15,1.02,-0.3), AWAY = local(0.3,1.35,-0.1), PLAYS = local(0.68,0.98,0);
