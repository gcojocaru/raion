// The carpet that goes to the gate, in numbers and without a renderer (../carry.js): a roll that is longer than whoever carries it, lies on one shoulder and comes round late, what it meets on its way, and the two who walk behind it and quarrel.
import { FENCE, GATE, ROW, STALLS, STREET, at } from './bazaar-plan.js';

export const STALL = STALLS.find(s=>s.goods==='carpets');
const local = (dx,dz,turn = 0) => ({ ...at(STALL,dx,dz),turn:STALL.turn+turn });
// Where the roll leans at the end of the counter, where one stands to take it and from where one sets out, and the two whose it is, before the counter.
export const LEANS = { ...local(-STALL.w/2-0.22,0.12),turn:0 }, DOOR = local(-STALL.w/2-0.45,1.15), OUT = { x:LEANS.x-0.2,z:STREET.z+0.1,turn:Math.PI/2 }, COUPLE = { her:local(1.05,1.45,0.35),him:local(1.75,1.5,-0.5) };
// Beyond the gate, back at the counter, and where the two then wait for the trolleybus.
export const GOAL = { x:GATE.x,z:FENCE.far-1.5,near:1.5 }, BACK = { x:DOOR.x-0.4,z:DOOR.z-0.2,near:1.3 }, STOP = { him:{ x:-36.2,z:53.3,turn:0.1 },her:{ x:-37.1,z:53.5,turn:-0.5 } };
// --- The roll ---
// How far it is before and behind his shoulder, how thick, how high, and how far the shoulder is to his right.
export const ROLL = { front:1.1,rear:1.65,r:0.105,high:1.56,side:0.2 };
// Metres a second, also in a hurry, and how fast he turns.
export const PACE = 1.2, HURRY = 2.15, TURN = 1.5;
// It follows him like something heavy on a spring: how fast, and how soon it is quiet again. Whoever hurries has less of a hold on it.
const PULLS = 7.5, QUIETS = 1.35, MOST = 1.05;
// `roll` is { yaw, spin }: which way it points, and how fast that changes. `heading` is where he goes.
export function swing(roll,heading,delta,hurries = 0) { const n = Math.max(1,Math.ceil(delta/0.02)), dt = delta/n; for (let i=0;i<n;i++) { let off = Math.atan2(Math.sin(roll.yaw-heading),Math.cos(roll.yaw-heading)); roll.spin += (-PULLS*(1-0.35*hurries)*off-QUIETS*(1-0.3*hurries)*roll.spin)*dt; roll.yaw += roll.spin*dt; off = Math.atan2(Math.sin(roll.yaw-heading),Math.cos(roll.yaw-heading)); if (Math.abs(off)>MOST) { roll.yaw = heading+Math.sign(off)*MOST; if (roll.spin*off>0) roll.spin = 0; } } return roll; }
// Its points, from the front to the back, without those that are over himself. Heading 0 looks along -z.
const ALONG = [ROLL.front,0.85,0.6,-0.5,-0.75,-1,-1.25,-1.45,-ROLL.rear];
export const pointsOf = ({ x,z,heading },yaw) => { const sx = x+ROLL.side*Math.cos(heading), sz = z-ROLL.side*Math.sin(heading); return ALONG.map(d=>({ d,x:sx-d*Math.sin(yaw),z:sz-d*Math.cos(yaw) })); };

// --- What it meets ---
// Whatever hangs over the edge of a stall is as high as the roll, and so is everybody's head. Before a counter it has to stay this far from the middle of the street, at a kiosk or a lorry's box no further.
const EDGE = { frame:ROW-0.62,kiosk:ROW-0.5,container:ROW-0.42,counter:ROW-0.5 };
export const shelves = STALLS.filter(s=>EDGE[s.kind]).map(s=>({ goods:s.goods,left:s.x-s.w/2,right:s.x+s.w/2,side:s.side,edge:EDGE[s.kind] }));
// The first thing the roll is in: somebody of `people` { id, x, z } or a stall, and at which of its points. Not what is in `passed`.
export function meets(points,people,passed = () => false) {
  for (const p of points) {
    for (const o of people) if (!passed(o.id) && Math.hypot(o.x-p.x,o.z-p.z)<0.2+ROLL.r) return { id:o.id,who:o,at:p };
    const off = p.z-STREET.z, s = shelves.find(s=>!passed(s.goods+s.left) && p.x>s.left && p.x<s.right && off*s.side>s.edge); if (s) return { id:s.goods+s.left,goods:s.goods,at:p };
  } return null;
}
// It bounces off, and is out of the way again.
export function bounce(roll,before) { roll.yaw = before; roll.spin *= -0.45; return roll; }
// Whoever buys something steps back to look at it when he is near, right into the street. Those who go from stall to stall wait at one side (`from`) and cross it just then.
export const CROSS = { 'bazaar-goes-2':{ from:{ x:9.4,z:STREET.z-1.65,turn:0 },x:8.2,z:STREET.z+1.6,turn:Math.PI },'bazaar-goes-1':{ from:{ x:-7.4,z:STREET.z+1.65,turn:Math.PI },x:-8.6,z:STREET.z-1.5,turn:0 },'bazaar-goes-3':{ from:{ x:-13.6,z:STREET.z-1.65,turn:0 },x:-14.8,z:STREET.z+1.6,turn:Math.PI } };
export const STEPS = { 'bazaar-buys-jeans':{ x:-21.2,z:STREET.z-0.2,turn:0.2 },'bazaar-buys-apples':{ x:-0.2,z:STREET.z-0.1,turn:0 },'bazaar-buys-cassettes':{ x:-26.4,z:STREET.z+0.15,turn:Math.PI } }, SEES = 6, CROSSES = 4.3;

// --- What it pays, and the two behind ---
export const PAYS = 5; export const wage = hits => Math.max(1,PAYS-hits);
// They follow where he went, she on one side and he on the other, as fast as people walk who have breath left to talk.
export const BEHIND = { her:[2.7,-0.95],him:[3.05,0.9] }, THEIRS = 1.5;
// Whoever is out of hearing has nobody to be right in front of. `row` is how much of the quarrel there is, 0 to 1: under `COLD` it is over, unless he waits for them.
const HEARS = 6, DIES = 5.5, WAKES = 9; export const COLD = 0.3;
export const quarrel = (row,far,delta) => Math.max(0,Math.min(1,row+(far>HEARS ? -delta/DIES : far<4.4 ? delta/WAKES : 0)));
// The way he came, a point for every hand's breadth, and where on it one is so many metres behind.
export function trace(trail,{ x,z }) { const last = trail.at(-1); if (!last || Math.hypot(x-last.x,z-last.z)>0.2) trail.push({ x,z }); if (trail.length>120) trail.shift(); }
export function follow(trail,[far,side],{ x,z,heading }) { let left = far, p = { x,z }, way = heading; for (let i=trail.length-1;i>=0 && left>0;i--) { const q = trail[i], d = Math.hypot(q.x-p.x,q.z-p.z); if (d>1e-6) way = Math.atan2(q.x-p.x,q.z-p.z); const k = d ? Math.min(1,left/d) : 1; p = { x:p.x+(q.x-p.x)*k,z:p.z+(q.z-p.z)*k }; left -= d; } if (left>0) p = { x:p.x+left*Math.sin(way),z:p.z+left*Math.cos(way) }; return { x:p.x+side*Math.cos(way),z:p.z-side*Math.sin(way),turn:way }; }
