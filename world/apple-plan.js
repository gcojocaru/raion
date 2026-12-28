// The five apples of the bazaar, in numbers: which lie in the crate, how the knife goes around one, when the peel tears, and where all of it stands. No page or renderer here: the job is ../peeling.js, and the things are drawn in apples.js.
import { STALLS, at } from './bazaar-plan.js';

export const STALL = STALLS.find(s=>s.goods==='apples'), TOP = 0.88;
export const inWorld = ([x,y,z]) => { const w = at(STALL,x,z); return [w.x,y,w.z]; };

// --- The crate ---
// Twelve apples in one layer on newspaper, four by three, and under the paper something that nobody has seen for twelve years. It lies in the middle, so whoever clears a corner sees some of it.
export const CRATE = { at:[0.3,TOP,0.22],w:0.48,h:0.165,d:0.34 }, COLS = 4, ROWS = 3, MANY = COLS*ROWS, WANTED = 5, R = 0.038;
export const spotOf = i => [CRATE.at[0]+0.094*(i%COLS-1.5),TOP+0.016+R*0.92,CRATE.at[2]+0.09*(Math.floor(i/COLS)-1)];
// Where a spot is between the corners of the layer, 0 to 1 each way: his arm knows the four corners.
export const between = i => [(i%COLS)/(COLS-1),Math.floor(i/COLS)/(ROWS-1)];
// Whether one sees the paper in a corner: two by two, all of them gone.
export const bare = gone => [0,1].some(right=>[0,1].some(front=>[0,1].every(i=>[0,1].every(j=>gone.has((front ? ROWS-1-j : j)*COLS+(right ? COLS-1-i : i))))));
// From one apple to the next that is still there, in the direction of a key. `gone` are those that are not.
export function next(i,dx,dz,gone) {
  let best = i, least = Infinity; for (let k=0;k<MANY;k++) { if (gone.has(k) || k===i) continue; const x = k%COLS-i%COLS, z = Math.floor(k/COLS)-Math.floor(i/COLS), along = x*dx+z*dz, off = Math.abs(x*dz)+Math.abs(z*dx); if (along<=0) continue; const far = along+2.2*off; if (far<least) { least = far; best = k; } } return best;
}

// --- The peel ---
// So many times around, from the stalk to the bottom, and how fast it goes, in turns a second: a little faster with each apple.
export const TURNS = 5, speed = n => 0.4+0.03*n;
// Where wasps have been at an apple, in turns from the stalk. There the knife jumps, one way and then the other. One sees them come.
export const stings = i => { const many = 1+(i*7+3)%3; return Array.from({ length:many },(_,k)=>1.1+k*(3.2/many)+0.5*((i*5+k*3)%4)/4); }, way = (i,k) => (i+k)%2 ? 1 : -1;
// The knife is at `at`: 0 is right, -1 is out of the peel, and 1 is so deep that half the apple goes. By itself it goes off further and further, a hand moves it back.
export const JUMP = 0.42, OFF = 0.85, KEYS = 1.75, MOUSE = 1/170;
export const drifts = (i,cut) => 0.34*Math.sin(3.1*cut+1.7*i)+0.24*Math.sin(5.3*cut+2.9*i);
// One step of the knife: how far it has come, where it is, what the hand does (`push`, per second), and what came of it.
export function carve({ cut,at },i,n,delta,push = 0) {
  const to = Math.min(TURNS,cut+speed(n)*delta); let is = at+(drifts(i,cut)+OFF*at+push)*delta; stings(i).forEach((s,k)=>{ if (cut<s && to>=s) is += JUMP*way(i,k); });
  return { cut:to,at:Math.max(-1,Math.min(1,is)),end:is<=-1 ? 'torn' : is>=1 ? 'deep' : to>=TURNS ? 'whole' : null };
}
// How wide the peel is there, of 1.
export const wide = at => 0.62+(at<0 ? 0.5*at : 0.34*at);
// How far down an apple a turn is, 0 to 1, and how long the peel is up to there, in metres.
export const down = cut => 0.13+0.74*cut/TURNS;
const RIM = Array.from({ length:101 },()=>0); for (let k=1;k<=100;k++) RIM[k] = RIM[k-1]+2*Math.PI*R*Math.sin(Math.PI*down((k-0.5)*TURNS/100))*TURNS/100;
export const long = cut => { const k = Math.max(0,Math.min(100,100*cut/TURNS)), i = Math.min(99,Math.floor(k)); return RIM[i]+(RIM[i+1]-RIM[i])*(k-i); };
// How many whole ones bring how much.
export const wage = right => right===WANTED ? 5 : Math.min(3,right);

// --- Where things are ---
// Where he holds the apple, the knife when nobody has it, the bowl for what is peeled, and the nails in the edge of the counter that the peels hang from: his own three, and five for the player.
export const HELD = [-0.03,1.17,0.36], KNIFE = [0.1,TOP+0.006,0.41], BOWL = [-0.42,TOP,0.16], NAILS = [-0.3,-0.42,-0.54,-0.66,-0.78].map(x=>[x,TOP-0.012,0.462]), HIS = [-0.98,-1.09,-1.2].map(x=>[x,TOP-0.012,0.462]);
// Where the knife meets the apple: to his right and on the side of whoever looks on, `EDGE` as an angle from +x towards +z.
export const EDGE = -0.72, meets = cut => { const p = Math.PI*down(cut), r = R*Math.sin(p); return [HELD[0]+r*Math.cos(EDGE),HELD[1]+R*0.9*Math.cos(p),HELD[2]+r*Math.sin(EDGE)]; };
// How the apple is turned by then.
export const turned = cut => -2*Math.PI*cut-EDGE;
export const LETTER = { x:-0.04,z:0.13,w:0.17,h:0.24,lean:0.42 };
const local = (dx,dz,turn) => ({ ...at(STALL,dx,dz),...(turn!==undefined && { turn }) });
export const DOOR = local(0.02,0.74,0), AWAY = local(-0.5,1.75,0);
