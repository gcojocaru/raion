// The bed the hero gets out of: a varnished frame with arched ends, a sheet that keeps the hollow of whoever slept there, two square pillows, and a wool blanket in a white cover, thrown back
// at the corner. The head is towards -z and the side one gets out on at +x. Whatever is made of cloth carries in `uv.x` how much light its folds let through.
import * as THREE from 'three';

const TOP = 0.5, HALF = 0.695, ROUND = 0.07, QUARTER = ROUND*Math.PI/2;
const clamp = v => Math.max(0,Math.min(1,v)), ease = v => { v = clamp(v); return v*v*(3-2*v); };
const hash = (x,y) => { const s = Math.sin(x*127.1+y*311.7)*43758.5453; return s-Math.floor(s); };
const noise = (x,y) => { const i = Math.floor(x), j = Math.floor(y), u = ease(x-i), v = ease(y-j), mix = (a,b,t) => a+(b-a)*t; return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)*2-1; };
// Creases: sharp along their crest and soft beside it.
const creases = (x,y) => (1-Math.abs(noise(x,y)))**3-0.35;
// Where a point of flat cloth lies once it is spread over the mattress, `s` across from the middle and `z` along, and which way is up there.
function spread(s,z,half,top) {
  const side = Math.sign(s), over = Math.abs(s)-(half-ROUND); if (over<=0) return [s,top,z,0,1];
  const t = Math.min(over/QUARTER,1)*Math.PI/2; return [side*(half-ROUND+ROUND*Math.sin(t)),top-ROUND+ROUND*Math.cos(t)-Math.max(0,over-QUARTER),z,side*Math.sin(t),Math.cos(t)];
}
// The line the blanket is folded back along, from the hem at the side to the edge at the head. What is beyond it turns over a roll of `ROLL` and lies on top.
const A = [0.98,0.3], B = [-0.42,-0.4], LONG = Math.hypot(B[0]-A[0],B[1]-A[1]), ACROSS = [(A[1]-B[1])/LONG,(B[0]-A[0])/LONG], ROLL = 0.028;
const beyond = (s,z) => (s-A[0])*ACROSS[0]+(z-A[1])*ACROSS[1];
export function folded(s,z) {
  const d = beyond(s,z), turn = d/ROLL; if (d<=0) return [s,z,0];
  const on = turn<Math.PI ? ROLL*Math.sin(turn) : Math.PI*ROLL-d;
  return [s+(on-d)*ACROSS[0],z+(on-d)*ACROSS[1],turn<Math.PI ? ROLL*(1-Math.cos(turn)) : 0.032+(2*ROLL-0.032)*Math.exp((Math.PI*ROLL-d)/0.1)];
}
// How far a point is from the corner that lies on top, 0 under it.
const FLAP = [[0.98,0.3],[0.98-2*beyond(0.98,-0.4)*ACROSS[0],-0.4-2*beyond(0.98,-0.4)*ACROSS[1]],[-0.42,-0.4]];
function besideFlap(s,z) {
  let near = 1e3, inside = true;
  FLAP.forEach(([x0,z0],i)=>{ const [x1,z1] = FLAP[(i+1)%3], dx = x1-x0, dz = z1-z0, t = clamp(((s-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz)); near = Math.min(near,Math.hypot(s-x0-t*dx,z-z0-t*dz)); if ((s-x0)*dz-(z-z0)*dx>0) inside = false; });
  return inside ? 0 : near;
}
// A sheet of `m` by `n` cells: `at(u,v)` gives [x, y, z, light] for u and v from 0 to 1.
function cloth(m,n,at) {
  const position = [], uv = [], index = [];
  for (let j=0;j<=n;j++) for (let i=0;i<=m;i++) { const [x,y,z,light = 1] = at(i/m,j/n); position.push(x,y,z); uv.push(light,j/n); }
  for (let j=0;j<n;j++) for (let i=0;i<m;i++) { const a = j*(m+1)+i, c = a+m+1; index.push(a,c,a+1,a+1,c,c+1); }
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position',new THREE.Float32BufferAttribute(position,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.computeVertexNormals(); return g;
}
const SLEPT = [0.34,-0.12]; // The middle of the hollow.
function sheet() {
  return cloth(84,96,(u,v)=>{
    const s = (u-0.5)*1.74, z = -0.93+1.86*v, half = HALF-0.03, end = Math.max(0,Math.abs(z)-0.87)/0.06, pit = Math.exp(-(((s-SLEPT[0])/0.2)**2)-((z-SLEPT[1])/0.5)**2);
    const [x,y,,nx,ny] = spread(s,z,half,TOP-0.03*end*end), pull = 0.0075*creases(s*5+z*1.6+3,z*2.6-s*2)+0.005*creases(s*11-z*4,z*7+5)*(0.4+pit), high = pull*(0.35+0.65*ny)-0.022*pit;
    const pillow = Math.min(1,Math.max(0,z+0.42)/0.1), cover = beyond(s,z)<0 ? 0 : clamp(beyond(s,z)/0.09);
    return [x+nx*high,y+ny*high,z,(0.55+0.45*ease(pillow))*(0.5+0.5*ease(cover))*(0.9+9*Math.min(0.012,pull))*(ny<0.5 ? 0.8 : 1)];
  });
}
// The blanket and the lining of its cover are the two sides of one cloth, `THICK` in the middle and sewn together at the hem.
const THICK = 0.024, WIDE = HALF+0.3-ROUND+QUARTER;
let laid = null;
function blanket(side) {
  const m = 120, n = 104; laid ??= cloth(m,n,(u,v)=>{
    const flat = (u*2-1)*WIDE, long = -0.4+v*1.31, s0 = flat+0.045*noise(long*3.3+5,flat*2.1), z0 = long+0.045*noise(flat*3.1,long*2.3+9)*(1-v), [s,z,up] = folded(s0,z0), d = beyond(s0,z0), flap = d>Math.PI*ROLL/2;
    const foot = ease((z-0.72)/0.2), [x,y,,nx,ny] = spread(s,z,HALF,TOP+0.028-0.05*foot), radiate = Math.exp(-Math.abs(d)/0.3);
    // It is rumpled most by the fold, and hangs in soft waves at the sides.
    const high = up+(flap ? 0.017 : 0.012)*creases(s0*3.2+z0*1.5,z0*2.3-s0+8)+0.012*radiate*creases((s0*ACROSS[1]-z0*ACROSS[0])*7,d*2.2+4)+0.011*noise(s0*2.4+20,z0*2.4)+(ny<0.3 ? 0.012*Math.sin(z*17+3*noise(z*3,1))*clamp((TOP-y)/0.25) : 0);
    const shade = flap || d>0 ? 1 : 1-0.5*Math.exp(-besideFlap(s,z)/0.035);
    return [x+nx*high,y+ny*high,z,shade*(ny<0.5 ? 0.88 : 1)];
  });
  const g = laid.clone(), at = g.attributes.position, out = laid.attributes.normal, light = g.attributes.uv;
  for (let k=0;k<at.count;k++) {
    const i = k%(m+1), j = Math.floor(k/(m+1)), hem = Math.min(i,m-i,j,n-j)/4, t = side*THICK/2*Math.sqrt(1-(1-clamp(hem))**2);
    at.setXYZ(k,at.getX(k)+out.getX(k)*t,at.getY(k)+out.getY(k)*t,at.getZ(k)+out.getZ(k)*t); light.setX(k,light.getX(k)*(0.72+0.28*ease(hem)));
  }
  if (side<0) { const i = g.index.array; for (let k=0;k<i.length;k+=3) [i[k],i[k+1]] = [i[k+1],i[k]]; }
  g.computeVertexNormals(); return g;
}
// A square pillow: drawn out at the corners, full in the middle, with folds that run in from the seam. `dent` is how deep a head lay in it.
const pillow = dent => () => {
  const w = 0.31, d = 0.25, n = 44, half = up => cloth(n,n,(u,v)=>{
    const p = u*2-1, q = v*2-1, body = ((1-p**4)*(1-q**4))**0.45, x = w*p*(1-0.1*(1-q*q)*Math.abs(p)**3), z = d*q*(1-0.1*(1-p*p)*Math.abs(q)**3), edge = Math.max(Math.abs(p),Math.abs(q)), pit = Math.exp(-((p/0.5)**2)-((q-0.1)/0.55)**2), way = Math.atan2(q,p);
    const folds = 0.006*creases(way*4+2,edge*1.5)*ease(edge*1.6)*(1-edge**6)+0.007*pit*(dent ? creases(p*4+1,q*5) : 0);
    return [up*x,up*(0.085*body+folds)-(up>0 ? dent*pit*Math.min(1,body*2) : 0),z,(0.62+0.38*Math.min(1,body*1.5))*(1-(up>0 ? 3*dent*pit : 0))*(0.96+8*Math.min(0.005,folds))];
  });
  const a = half(1), b = half(-1), g = new THREE.BufferGeometry(), count = a.attributes.position.count;
  for (const [name,size] of [['position',3],['normal',3],['uv',2]]) g.setAttribute(name,new THREE.Float32BufferAttribute([...a.attributes[name].array,...b.attributes[name].array],size));
  g.setIndex([...a.index.array,...Array.from(b.index.array,i=>i+count)]); return g;
};
// An end of the bed: a board from `low` to `high` at its corners, arched by `arch`, `inset` from the edge of the frame, with its edges rounded off.
const board = (low,high,arch,inset,deep) => () => {
  const w = 0.72-inset, y0 = low+inset, y1 = high-inset, r = Math.max(0.012,0.07-inset), s = new THREE.Shape(), e = 0.006;
  s.moveTo(-w+e,y0+e); s.lineTo(w-e,y0+e); s.lineTo(w-e,y1-r); s.quadraticCurveTo(w-e,y1-0.004,w-r,y1); s.bezierCurveTo(w*0.55,y1+arch*0.95,w*0.3,y1+arch,0,y1+arch); s.bezierCurveTo(-w*0.3,y1+arch,-w*0.55,y1+arch*0.95,-w+r,y1); s.quadraticCurveTo(-w+e,y1-0.004,-w+e,y1-r); s.closePath();
  return new THREE.ExtrudeGeometry(s,{ depth:deep-2*e,bevelSize:e,bevelThickness:e,bevelSegments:4,curveSegments:20 }).translate(0,0,e-deep/2);
};
export const BEDDING = {
  sheet,blanket:() => blanket(1),lining:() => blanket(-1),pillow:pillow(0),slept:pillow(0.045),
  head:board(0.2,0.93,0.09,0,0.036),headpanel:board(0.2,0.93,0.09,0.075,0.02),footboard:board(0.2,0.56,0.06,0,0.036),footpanel:board(0.2,0.56,0.06,0.065,0.02),
  // A short turned leg, narrower towards the floor.
  leg:() => new THREE.LatheGeometry([[0,0],[0.017,0],[0.019,0.006],[0.03,0.15],[0.034,0.17],[0.034,0.2],[0,0.2]].map(p=>new THREE.Vector2(...p)),20)
};
