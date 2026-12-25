// What one can sit on, in numbers: how high it is, where on it one sits and which way one looks. No page or renderer here.
// A solid (solid.js) that is a seat has one of these as its `seat`. Seen from its middle one looks along its own +z, or `turn` to the left of that, and what follows is measured along that look:
// `high` is its top over the ground, `back` how far behind the middle the hips are, `does` what F says.
// On a long one people sit anywhere up to `long` from its middle. One with places of its own has `spots`, as far from the middle as they are, and there others may be nearer: `apart`.
import { pushOut } from './solid.js';

// The top of a bench. Everybody who sits in the game was recorded on one as high as this, so whatever people sit on who are not the hero is as high as a bench too.
export const TOP = 0.4725;
// Metres between two who sit side by side, and how far the hips are behind the edge that the knees go over.
const APART = 0.7; export const EDGE = 0.28;
const ON_BENCH = 'așază-te pe bancă';
// What stands in the yard, at the doors and on the square of the disco.
export const BENCH = { high:TOP,back:0.07,long:0.62,does:ON_BENCH };
// The benches of a table are narrow, and nobody climbs over one to sit alone: he has his back to the table.
export const plank = long => ({ high:TOP,back:0,long,does:ON_BENCH });

// The seat that is `turn`ed in the world like the solid it belongs to: which way it looks, and how deep it is from its middle to the front.
const wayOf = s => (s.turn ?? 0)+(s.seat.turn ?? 0), deepOf = s => { const c = Math.cos(s.seat.turn ?? 0), n = Math.sin(s.seat.turn ?? 0); return Math.abs(c)*s.d/2+Math.abs(n)*s.w/2; };
// Where { x,z } is as one sees it who sits there: [to the side, ahead of the middle].
const seen = (s,{ x,z }) => { const c = Math.cos(wayOf(s)), n = Math.sin(wayOf(s)), dx = x-s.x, dz = z-s.z; return [c*dx-n*dz,n*dx+c*dz]; };
// Somebody whose hips are `side` metres from the middle of it: { x,z,turn }, with the back to its back.
function sitting(s,side) { const c = Math.cos(wayOf(s)), n = Math.sin(wayOf(s)), { back } = s.seat; return { x:s.x+c*side-back*n,z:s.z-n*side-back*c,turn:Math.atan2(-n,-c) }; }
const within = (v,most) => Math.max(-most,Math.min(most,v));

// Where somebody sits who is put down at { x,z }, for the editor: on the nearest bench within reach, or nowhere.
export function seatNear(solids,x,z) {
  let best = null, reach = 1.3;
  for (const s of solids) if (s.seat) {
    const [side,ahead] = seen(s,{ x,z }), at = s.seat.spots ? s.seat.spots.reduce((a,b)=>Math.abs(b-side)<Math.abs(a-side) ? b : a) : within(side,s.seat.long+0.08), far = Math.hypot(side-at,ahead);
    if (far<reach) { reach = far; best = sitting(s,at); }
  }
  return best;
}

// Where somebody is who has left the seat by `far` metres.
export const before = ({ x,z,turn },far) => ({ x:x-Math.sin(turn)*far,z:z-Math.cos(turn)*far,turn });

// The free place nearest to `who`, { x,z }, for whoever is in front of a seat and not further than `reach` from where one stands before sitting down, which is `stand` metres ahead of the place.
// { x,z,turn } as above, `high` and `does` as the seat has them, `bench` the solid, and `clear` how far ahead of the place whoever is `wide` stands free of it. `taken` are those who sit already, and nobody and nothing may be where one would stand: `solids` again, at the `height` of the floor.
export function placeOn(solids,who,taken,{ stand = 0.35,reach = 1.15,wide = 0.28,height = 0 } = {}) {
  let best = null;
  for (const bench of solids) {
    if (!bench.seat || Math.hypot(bench.x-who.x,bench.z-who.z)>reach+stand+Math.hypot(bench.w,bench.d)/2) continue;
    const { high,back,long,spots,does,apart = APART } = bench.seat, [me,front] = seen(bench,who); if (front+back<0.22) continue;
    const others = taken.map(p=>seen(bench,p)).filter(([side,ahead])=>Math.abs(ahead+back)<0.4 && Math.abs(side)<bench.w/2+bench.d/2).map(([side])=>side), free = a => others.every(o=>Math.abs(o-a)>apart-1e-9) && (spots || Math.abs(a)<=long+1e-9);
    for (const side of (spots ?? [within(me,long),...others.flatMap(o=>[o-apart,o+apart])]).filter(free)) {
      const far = Math.hypot(side-me,front+back-stand); if (far>reach || best && far>=best.far) continue;
      const place = sitting(bench,side), { x,z } = before(place,stand), [px,pz] = pushOut(solids.filter(s=>s!==bench),x,z,0.2,height); if (Math.hypot(px-x,pz-z)<0.01) best = { ...place,high,does,bench,clear:back+deepOf(bench)+wide+0.01,far };
    }
  }
  if (best) delete best.far; return best;
}
