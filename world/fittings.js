// The rounder things of a flat, at their true size: the cast iron of a radiator, the bowl of a sink, a stove, a kettle.
// Each is a skin drawn over a stack of rings, from the first one to the last, closed at both ends.
import * as THREE from 'three';

// A rounded oblong seen from above, by its half sizes and the radius of its corners.
function oblong(w,d,r = 0.01,z = 0) {
  r = Math.min(r,w,d); const ring = [];
  for (const [i,[x,y]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries()) for (let k=0;k<6;k++) { const t = (i+k/5)*Math.PI/2; ring.push([x*(w-r)+r*Math.cos(t),y*(d-r)+r*Math.sin(t)+z]); }
  return ring;
}
export function loft(rings) {
  const n = rings[0][1].length, at = [], index = [];
  for (const [y,ring] of rings) for (const [x,z] of ring) at.push(x,y,z);
  for (let j=0;j<rings.length-1;j++) for (let i=0;i<n;i++) { const a = j*n+i, b = j*n+(i+1)%n; index.push(a,a+n,b,b,a+n,b+n); }
  for (const j of [0,rings.length-1]) {
    const [y,ring] = rings[j], mid = at.length/3; at.push(ring.reduce((s,p)=>s+p[0],0)/n,y,ring.reduce((s,p)=>s+p[1],0)/n);
    for (let i=0;i<n;i++) { const a = j*n+i, b = j*n+(i+1)%n; index.push(mid,j ? b : a,j ? a : b); }
  }
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position',new THREE.Float32BufferAttribute(at,3)); g.computeVertexNormals(); return g;
}
const skin = rows => () => loft(rows.map(([y,...size])=>[y,oblong(...size)]));
const round = rows => () => loft(rows.map(([y,r])=>[y,Array.from({ length:24 },(_,i)=>[r*Math.cos(i*Math.PI/12),r*Math.sin(i*Math.PI/12)])]));
// A box with softened edges, around its middle.
const soft = (w,h,d,r = 0.012,e = 0.006) => skin([[-h/2,w/2-e,d/2-e,r],[e-h/2,w/2,d/2,r],[h/2-e,w/2,d/2,r],[h/2,w/2-e,d/2-e,r]]);
const hose = (thick,...points) => () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),16,thick/2,8);

// One section of the cast iron radiator found in every block: a front and a back column, joined at the top and at the bottom where the water runs through.
function rib() {
  const half = [[0,0.012,0.03,0],[0.006,0.026,0.053,0],[0.022,0.037,0.066,0],[0.045,0.041,0.07,0],[0.075,0.04,0.07,0.15],[0.115,0.034,0.07,0.75],[0.29,0.033,0.069,0.75]];
  const bend = v => Math.sign(v)*Math.abs(v)**0.75;
  return loft([...half,...half.slice(0,-1).reverse().map(([y,...rest])=>[0.58-y,...rest])].map(([y,w,d,waist])=>[y,Array.from({ length:24 },(_,i)=>{
    const t = i*Math.PI/12, s = bend(Math.sin(t)); return [w*bend(Math.cos(t))*(1-waist*Math.exp(-((s/0.42)**2))),d*s];
  })]));
}

export const FITTINGS = {
  rib,
  // From the riser beside the window to the end of the radiator.
  branch:hose(0.027,[0,0,0],[0.2,0,0],[0.27,0,-0.012],[0.32,0,-0.043],[0.39,0,-0.055]),
  // The enamelled top of the sink: from under the bowl out to the rim, over the edge of the bowl and to the drain.
  bowl:skin([[-0.185,0.215,0.163,0.065,0.03],[-0.045,0.25,0.2,0.075,0.03],[-0.045,0.3,0.275,0.014],[-0.01,0.3,0.275,0.014],[0,0.295,0.27,0.014],[0,0.283,0.258,0.014],[-0.007,0.276,0.251,0.014],[-0.007,0.243,0.19,0.075,0.03],[-0.012,0.232,0.18,0.075,0.03],[-0.03,0.226,0.174,0.07,0.03],[-0.145,0.208,0.156,0.065,0.03],[-0.163,0.196,0.144,0.06,0.03],[-0.171,0.16,0.11,0.06,0.03],[-0.176,0.035,0.035,0.035,0.03]]),
  spout:hose(0.02,[0,0,0],[0,0.012,0.05],[0,0.06,0.09],[0,0.075,0.15],[0,0.055,0.205],[0,0.01,0.22]),
  // The stove: its body, the sunken top, the doors, the lid that stands open against the wall.
  body:soft(0.5,0.73,0.55,0.02,0.008),hob:skin([[-0.03,0.25,0.275,0.02],[-0.006,0.25,0.275,0.02],[0,0.245,0.27,0.02],[0,0.236,0.258,0.02],[-0.013,0.226,0.248,0.03]]),
  oven:soft(0.47,0.42,0.03,0.008),pane:soft(0.27,0.17,0.012,0.004,0.004),drawer:soft(0.47,0.13,0.03,0.008),panel:soft(0.49,0.1,0.034,0.01),lid:soft(0.49,0.44,0.014,0.006,0.005),
  burner:round([[0,0.048],[0.008,0.046],[0.012,0.036],[0.018,0.034]]),cap:round([[0,0.034],[0.004,0.037],[0.009,0.035],[0.011,0.028]]),
  dial:round([[0,0.024],[0.006,0.024],[0.01,0.019],[0.024,0.017],[0.026,0.014]]),
  kettle:round([[0,0.092],[0.006,0.103],[0.03,0.113],[0.055,0.112],[0.085,0.1],[0.112,0.077],[0.13,0.052],[0.134,0.05]]),
  top:round([[0,0.054],[0.005,0.054],[0.014,0.04],[0.02,0.014],[0.026,0.009],[0.032,0.014],[0.04,0.014],[0.045,0.007]]),
  beak:round([[0,0.026],[0.05,0.018],[0.1,0.013],[0.125,0.014]]),grip:hose(0.013,[-0.088,0,0],[-0.092,0.06,0],[-0.06,0.115,0],[0,0.13,0],[0.06,0.115,0],[0.092,0.06,0],[0.088,0,0]),
  // A light switch, and a candle that has run down on one side.
  plate:soft(0.082,0.082,0.014,0.01,0.004),rocker:soft(0.034,0.05,0.014,0.004,0.004),
  candle:()=>loft([[0,0.026],[0.004,0.024],[0.012,0.0165],[0.05,0.0135],[0.1,0.013],[0.126,0.0135],[0.133,0.0125],[0.134,0.0095],[0.13,0.006]].map(([y,r],j)=>[y,Array.from({ length:24 },(_,i)=>{
    const t = i*Math.PI/12, run = j>1 && j<7 ? 0.0035*Math.max(0,Math.sin(t*3+1))**3*(y>0.03 ? 1 : 0.6)+0.004*Math.max(0,Math.cos(t-2))**8*(y>0.045 ? 1 : 0) : 0; return [(r+run)*Math.cos(t),(r+run)*Math.sin(t)];
  })])),
  // Kitchen furniture.
  door:soft(0.288,0.69,0.02,0.005,0.005),leaf:soft(0.288,0.59,0.02,0.005,0.005),slab:soft(0.95,0.028,0.6,0.035,0.004),seat:soft(0.34,0.035,0.34,0.04,0.008)
};
