// The shape of the sneakers in kicks.js, in metres around the ground under the ankle, the toe to -z: the upper with its padded collar and its tongue, the sole, and flat laces with a bow.
// The same shoe is on his feet, on the counter (`counter`, with fewer pieces) and, from a few steps away, the `plain` one.
import * as THREE from 'three';
import { OUTSOLE } from './runner-stride.js';

const mix = (a,b,t) => a+(b-a)*t, soft = (a,b,v) => { const t = Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); }, FOAM = 25, [TOE,HEEL] = [-197,89];
// Between the measured slices everything bends smoothly. The square of the width does, so that toe and heel are round.
const flow = (points,z) => {
  let i = 1; while (i<points.length-1 && points[i][0]<z) i++; const [x0,y0] = points[i-1], [x1,y1] = points[i], d = x1-x0, t = Math.max(0,Math.min(1,(z-x0)/d)), slope = k => { const a = points[Math.max(0,k-1)], b = points[Math.min(points.length-1,k+1)]; return (b[1]-a[1])/(b[0]-a[0])*d; };
  return y0*(1+2*t)*(1-t)**2+slope(i-1)*t*(1-t)**2+y1*t*t*(3-2*t)+slope(i)*t*t*(t-1);
};
const LIFTS = OUTSOLE.map(([z,lift])=>[z,lift]), WIDTHS = OUTSOLE.map(([z,,w])=>[z,w*w]), HEIGHTS = [...OUTSOLE.filter(([z])=>z<40).map(([z,,,h])=>[z,h+6]),[46,80],[66,87],[80,88],[89,82]];
const lift = z => Math.max(0,flow(LIFTS,z)), width = z => Math.sqrt(Math.max(0,flow(WIDTHS,z))), thick = z => FOAM*mix(1,0.62,soft(-140,TOE,z)), tall = (z,high) => flow(HEIGHTS,z)+(high ? 46*soft(-72,-14,z) : 0);

// How it bends across: from the edge of the sole, 2, to the middle on top, 6, the twelfths of the picture (kicks.js).
const CLOSED = [[2,[1,0]],[2.5,[1.015,0.2]],[3,[0.965,0.45]],[4,[0.8,0.75]],[5,[0.48,0.94]],[6,[0,1]]].map(([i,[x,y]])=>[i,x,y]), bent = (i,k) => flow(CLOSED.map(p=>[p[0],p[k]]),i);
// How far the opening for the leg goes to the side at z.
const opening = z => { const t = (z-19)/55; return Math.abs(t)<1 ? Math.sqrt(1-t*t) : 0; };
function upperAt(i,z,high) {
  const w = 0.93*width(z), H = tall(z,high), base = lift(z)+thick(z)-3, k = opening(z), open = soft(-37,-27,z); let x = bent(i,1)*w, y = bent(i,2)*H;
  if (open) {
    // The wall goes up to a rim as thick as a finger, and behind that down to where the foot stands.
    const hole = 0.66*w*k, rim = Math.min(hole+5,0.8*w), deep = (H-10)*k**0.7, way = [[2,w,0],[2.5,1.015*w,0.2*H],[3,0.96*w,0.45*H],[3.7,mix(0.85*w,rim+5,0.6),0.8*H],[4.15,rim+2.5,H-5],[4.45,rim,H-0.6],[4.75,mix(hole,rim,0.45),H],[5,hole*0.97,H-0.1*deep],[5.4,hole*0.9,H-0.55*deep],[5.7,hole*0.7,H-0.95*deep],[6,0,H-deep]];
    x = mix(x,Math.min(w,flow(way.map(p=>[p[0],p[1]]),i)),open); y = mix(y,flow(way.map(p=>[p[0],p[2]]),i),open);
  }
  // Under the laces lies the tongue, a little lower than what they hold together.
  const under = i>4.96 ? 2.6*soft(-112,-100,z)*soft(-24,-40,z) : 0; return [Math.max(0,x),base+Math.max(0,y)-under,z+soft(56,HEEL,z)*(4*soft(0,0.4*H,y)-15*soft(0.4*H,H,y))];
}
// A skin of points over rows and columns.
class Skin {
  constructor() { this.P = []; this.U = []; this.index = []; }
  add(rows,cols,at,flip) { const first = this.P.length/3; for (let j=0;j<=rows;j++) for (let i=0;i<=cols;i++) { const [x,y,z,u = 0,v = 0] = at(i,j); this.P.push(x/1000,y/1000,z/1000); this.U.push(u,v); if (j<rows && i<cols) { const a = first+j*(cols+1)+i, b = a+1, c = a+cols+1, d = c+1; this.index.push(...(flip ? [a,b,c,b,d,c] : [a,c,b,b,c,d])); } } return this; }
  build() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(this.U,2)); g.setIndex(this.index); g.computeVertexNormals();
    // Where two edges meet they are one.
    const n = g.attributes.normal, met = new Map(), v = new THREE.Vector3(), a = new THREE.Vector3(); for (let i=0;i<n.count;i++) { const key = [0,1,2].map(k=>Math.round(this.P[3*i+k]*20000)).join(); met.has(key) ? met.get(key).push(i) : met.set(key,[i]); }
    for (const all of met.values()) if (all.length>1) { v.set(0,0,0); for (const i of all) v.add(a.fromBufferAttribute(n,i)); if (v.lengthSq()<1e-6) continue; v.normalize(); for (const i of all) n.setXYZ(i,v.x,v.y,v.z); } return g;
  }
}
// From how far that begins, beyond the edge of the stall.
const NEAR = 0.7;
const slices = (n,near = 0.75) => Array.from({ length:n+1 },(_,j)=>{ const t = j/n; return mix(TOE,HEEL,mix(t,0.5-0.5*Math.cos(Math.PI*t),near)); }), long = z => (z-TOE)/(HEEL-TOE);
const FINE = [2,2.2,2.5,2.8,3.15,3.5,3.8,4.15,4.45,4.6,4.75,4.94,5,5.2,5.4,5.7,6], PLAIN = [2,2.5,3.2,4.15,4.7,5.4,6], COUNTER = [2,2.35,2.9,3.6,4.15,4.45,4.75,5,5.4,6];

export function upperShape({ high = false,plain = false,counter = false } = {}) {
  const half = plain ? PLAIN : counter ? COUNTER : FINE, across = [...half,...half.slice(0,-1).reverse().map(i=>12-i)], rows = plain ? [-197,-193,-180,-150,-105,-65,-38,-27,5,40,72,86,89] : [...slices(counter ? 20 : 38),...(counter ? [-37,-32,-27] : [-37,-34,-31,-28,-25])].sort((a,b)=>a-b), skin = new Skin();
  skin.add(rows.length-1,across.length-1,(i,j)=>{ const at = across[i], [x,y,z] = upperAt(Math.min(at,12-at),rows[j],high); return [at>6 ? -x : x,y,z,at/12,long(rows[j])]; },true);
  // The tongue comes up out of the opening and leans back from the laces: a cushion as wide as three fingers, with the name on it.
  const [,y0,z0] = upperAt(6,-52,high), n = plain ? 2 : counter ? 4 : 8, m = plain ? 1 : counter ? 3 : 6, reach = high ? 60 : plain || counter ? 50 : 38, rise = high ? 1.12 : 0.72;
  for (const back of plain ? [0] : [0,1]) skin.add(m,n,(i,j)=>{ const a = 2*i/n-1, t = j/m, wide = mix(19,27,t)*(1-0.16*t**8), puff = (1-a**4)*Math.sin(Math.PI*Math.min(1,0.1+0.86*t))**0.5, d = back ? -1.5-3*puff : 1+3*puff, up = reach*t, round = -7*a*a; return [a*wide,y0-6+Math.sin(rise)*up+Math.cos(rise)*(d+round),z0+Math.cos(rise)*up-Math.sin(rise)*(d+round),0.5+0.11*a,back ? 0.7 : mix(0.47,0.556,t)]; },!back);
  return skin.build();
}
// The sole goes in below and has an edge around it on which the upper stands.
export function soleShape({ plain = false,counter = false } = {}) {
  const side = plain ? [[0.9,1,0.45],[1.01,0.72,0.36],[1,0.18,0.22],[0.93,0,0.16]] : [[0.88,1,0.45],[0.97,1.02,0.43],[1.012,0.93,0.4],[1.02,0.66,0.34],[1.005,0.4,0.28],[1.01,0.2,0.225],[0.985,0.05,0.185],[0.93,0,0.16]], ring = [...side,...(plain ? [] : [[0.45,0,0.08],[0,0,0]]),...(plain ? [] : [[-0.001,0,1],[-0.45,0,0.92]]),...[...side].reverse().map(([x,y,u])=>[-x,y,1-u])], rows = plain ? [-197,-192,-178,-150,-100,-40,20,62,82,89] : slices(counter ? 18 : 38);
  return new Skin().add(rows.length-1,ring.length-1,(i,j)=>{ const z = rows[j], [x,y,u] = ring[i]; return [x*width(z),lift(z)+y*thick(z),z,u,long(z)]; },false).build();
}
// Flat laces, six rows of them, tied. Every point of the way knows what is up there.
export function laceShape({ high = false,plain = false,counter = false } = {}) {
  const round = plain ? 1 : counter ? 4 : 6, coarse = n => plain ? 2 : counter ? Math.ceil(n/2) : n, skin = new Skin(), hole = k => { const i = (202+2.6*k)*12/512, z = HEEL-(216+25*k)*(HEEL-TOE)/512; return [i,z]; }, on = (i,z,over = 0) => { const at = (i,z) => new THREE.Vector3(...upperAt(Math.min(i,12-i),z,high)).setX(Math.sign(6-i)*upperAt(Math.min(i,12-i),z,high)[0]), p = at(i,z), out = at(i+0.25,z).sub(at(i-0.25,z)).cross(at(i,z+3).sub(at(i,z-3))).normalize(); if (out.y<0) out.negate(); return { p:p.addScaledVector(out,over),out }; };
  const ribbon = (knots,wide = 3.3,thin = 0.95,fine = 12) => {
    const steps = coarse(fine);
    const way = new THREE.CatmullRomCurve3(knots.map(k=>k.p)), ups = knots.map(k=>k.out), rings = Array.from({ length:steps+1 },(_,j)=>{ const t = j/steps, s = t*(ups.length-1), n = Math.min(ups.length-2,Math.floor(s)), p = way.getPoint(t), go = way.getTangent(t), up = ups[n].clone().lerp(ups[n+1],s-n), side = go.clone().cross(up).normalize(); up.copy(side).cross(go).normalize(); return { p,up,side }; });
    skin.add(steps,round,(i,j)=>{ const { p,up,side } = rings[j], a = plain ? Math.PI*(1-i) : Math.PI*2*i/round+Math.PI/6, x = p.clone().addScaledVector(side,wide*Math.cos(a)).addScaledVector(up,thin*Math.sin(a)*1.25); return [x.x,x.y,x.z,i/round,j/steps]; },false);
  };
  // Straight across the last pair of holes, and then each over the other up to the first.
  { const [i,z] = hole(5); ribbon([on(i-0.08,z,-1.5),on(i+0.12,z,1.6),on(6,z,4.4),on(12-i-0.12,z,1.6),on(12-i+0.08,z,-1.5)]); }
  for (let k=5;k>0;k--) for (const s of [1,-1]) { const [i,z] = hole(k), [i1,z1] = hole(k-1), of = i => s>0 ? i : 12-i, up = s>0 ? 5.4 : 3.6; ribbon([on(of(i+0.05),z,-1),on(of(i+0.28),mix(z,z1,0.12),2),on(6,(z+z1)/2,up),on(of(12-i1-0.28),mix(z,z1,0.88),2.2),on(of(12-i1+0.08),z1,1.4),on(of(12-i1+0.16),z1+1,-2)]); }
  // The bow lies on the first row: a knot, two loops that hang to the sides, and two ends.
  const [,z] = hole(0), knot = on(6,z-5,counter || plain ? 8 : 6), at = (x,y,dz,out = [0,1,0]) => ({ p:knot.p.clone().add(new THREE.Vector3(x,y,dz)),out:new THREE.Vector3(...out).normalize() });
  for (const s of [1,-1]) {
    ribbon([on(s>0 ? hole(0)[0]+0.1 : 12-hole(0)[0]-0.1,z,1),at(s*8,-0.5,2),at(0,0.5,0)],3.1,0.9,6);
    ribbon([at(0,0.5,0),at(s*13,3.5,-3,[s*0.1,1,0]),at(s*27,-3,-8,[s*0.7,0.7,0]),at(s*33,-13,-13,[s*1,0.1,0]),at(s*28,-14,-17,[s*0.8,-0.2,-0.6]),at(s*15,-5,-10,[s*0.3,0.9,-0.4]),at(0,1.2,-1)],3,0.8,18);
    ribbon([at(0,0.8,0),at(s*7,1,-8,[0,1,-0.2]),at(s*13,-3.5,-19,[s*0.2,1,-0.3]),at(s*20,-10,-28,[s*0.5,1,-0.2])],2.8,0.8,9);
  }
  ribbon([at(-3.5,1,2),at(-1.5,3.4,-0.5),at(1.5,3.4,-0.5),at(3.5,1,-3)],4.4,1.7,6); return skin.build();
}
// The two in one, the plain one behind (`plainer`, world/squares.js).
export function both(make,options = {}) {
  const near = make({ ...options,counter:true }), far = make({ ...options,plain:true }), g = new THREE.BufferGeometry(), n = near.attributes.position.count, start = near.index.count;
  for (const name of ['position','normal','uv']) g.setAttribute(name,new THREE.Float32BufferAttribute([...near.attributes[name].array,...far.attributes[name].array],near.attributes[name].itemSize));
  g.setIndex([...near.index.array,...Array.from(far.index.array,i=>i+n)]); g.setDrawRange(0,start); g.userData.plain = [start,far.index.count,NEAR]; return g;
}
