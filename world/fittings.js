// The rounder things of a flat, at their true size: the cast iron of a radiator, the bowl of a sink, a stove, a kettle.
// Each is a skin drawn over a stack of rings, from the first one to the last, closed at both ends, or back to the first if it has a hole (`hoop`).
import * as THREE from 'three';

// A rounded oblong seen from above, by its half sizes and the radius of its corners.
function oblong(w,d,r = 0.01,z = 0) {
  r = Math.min(r,w,d); const ring = [];
  for (const [i,[x,y]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries()) for (let k=0;k<10;k++) { const t = (i+k/9)*Math.PI/2; ring.push([x*(w-r)+r*Math.cos(t),y*(d-r)+r*Math.sin(t)+z]); }
  return ring;
}
export function loft(rings,hoop) {
  const n = rings[0][1].length, at = [], index = [];
  for (const [y,ring] of rings) for (const [x,z] of ring) at.push(x,y,z);
  for (let j=0;j<rings.length-!hoop;j++) for (let i=0,up=(j+1)%rings.length*n;i<n;i++) { const a = j*n+i, b = j*n+(i+1)%n, c = up+i, d = up+(i+1)%n; index.push(a,c,b,b,c,d); }
  if (!hoop) for (const j of [0,rings.length-1]) {
    const [y,ring] = rings[j], mid = at.length/3; at.push(ring.reduce((s,p)=>s+p[0],0)/n,y,ring.reduce((s,p)=>s+p[1],0)/n);
    for (let i=0;i<n;i++) { const a = j*n+i, b = j*n+(i+1)%n; index.push(mid,j ? b : a,j ? a : b); }
  }
  const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position',new THREE.Float32BufferAttribute(at,3)); g.computeVertexNormals(); return g;
}
export const skin = rows => () => loft(rows.map(([y,...size])=>[y,oblong(...size)]));
export const round = rows => () => loft(rows.map(([y,r])=>[y,Array.from({ length:24 },(_,i)=>[r*Math.cos(i*Math.PI/12),r*Math.sin(i*Math.PI/12)])]));
// An egg seen from above: half its width, and how far it reaches to the front and to the back of `z`.
const egg = (w,front,back,z = 0.03) => Array.from({ length:32 },(_,i)=>{ const s = Math.sin(i*Math.PI/16); return [w*Math.cos(i*Math.PI/16),s*(s>0 ? front : back)+z]; });
const eggs = (rows,hoop) => () => loft(rows.map(([y,...size])=>[y,egg(...size)]),hoop);
// Several shapes of one paint as one, each moved to its place, so that they are drawn together.
export const joined = (...parts) => () => {
  const g = new THREE.BufferGeometry(), all = parts.map(([shape,x = 0,y = 0,z = 0])=>{ const one = shape(); return (one.index ? one.toNonIndexed() : one).translate(x,y,z); });
  for (const name of ['position','normal']) { const lists = all.map(o=>o.attributes[name].array), list = new Float32Array(lists.reduce((n,l)=>n+l.length,0)); lists.reduce((n,l)=>(list.set(l,n),n+l.length),0); g.setAttribute(name,new THREE.BufferAttribute(list,3)); }
  return g;
};
// A box with softened edges, around its middle.
export const soft = (w,h,d,r = 0.012,e = 0.006) => skin([[-h/2,w/2-e,d/2-e,r],[e-h/2,w/2,d/2,r],[h/2-e,w/2,d/2,r],[h/2,w/2-e,d/2-e,r]]);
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
  // The bath, cast iron under enamel: up its belly, over the rolled rim and down to the drain. Then one of its feet.
  tub:skin([[0.14,0.58,0.2,0.16],[0.155,0.65,0.25,0.2],[0.3,0.7,0.285,0.22],[0.5,0.735,0.31,0.22],[0.545,0.745,0.32,0.22],[0.552,0.788,0.343,0.09],[0.566,0.799,0.349,0.09],[0.584,0.797,0.348,0.09],[0.593,0.787,0.339,0.09],[0.593,0.75,0.305,0.2],[0.582,0.735,0.29,0.2],[0.45,0.705,0.268,0.2],[0.28,0.66,0.236,0.19],[0.205,0.61,0.195,0.17],[0.188,0.52,0.14,0.13],[0.183,0.1,0.05,0.05]]),
  foot:round([[0,0.032],[0.012,0.034],[0.03,0.022],[0.09,0.026],[0.15,0.05],[0.19,0.055]]),
  // The basin: from the drain underneath out to the rim, and into the bowl.
  basin:skin([[-0.2,0.07,0.06,0.06,-0.05],[-0.17,0.125,0.085,0.085,-0.04],[-0.1,0.205,0.14,0.13,-0.02],[-0.045,0.242,0.178,0.11,-0.006],[-0.02,0.25,0.186,0.09],[-0.006,0.25,0.186,0.09],[0,0.244,0.18,0.09],[0,0.202,0.127,0.12,0.03],[-0.008,0.192,0.118,0.117,0.03],[-0.05,0.18,0.108,0.107,0.03],[-0.1,0.14,0.083,0.082,0.028],[-0.123,0.08,0.05,0.049,0.025],[-0.128,0.03,0.028,0.028,0.025]]),
  // The toilet: its foot, the waist, the rim, and inside down to under the water. The seat, whose hinge is at its origin.
  pan:eggs([[0,0.115,0.17,0.15],[0.02,0.112,0.167,0.148],[0.05,0.099,0.148,0.138],[0.16,0.096,0.142,0.138],[0.26,0.127,0.192,0.16],[0.34,0.166,0.25,0.19],[0.385,0.179,0.267,0.2],[0.399,0.178,0.266,0.199],[0.405,0.17,0.258,0.191],[0.405,0.138,0.225,0.16],[0.397,0.129,0.216,0.15],[0.37,0.13,0.217,0.151],[0.3,0.116,0.182,0.135],[0.22,0.083,0.115,0.1],[0.17,0.062,0.074,0.075],[0.12,0.04,0.045,0.05]]),
  brim:eggs([[0,0.178,0.268,0.19,0.21],[0.006,0.184,0.274,0.196,0.21],[0.016,0.182,0.272,0.194,0.21],[0.022,0.17,0.26,0.182,0.21],[0.021,0.118,0.2,0.13,0.21],[0.012,0.11,0.192,0.122,0.21],[0.002,0.114,0.196,0.126,0.21]],true),
  // Behind the rim the pan is square, there the seat is bolted on. A piece of soap, a mug, the handle of the chain.
  horn:soft(0.2,0.1,0.13,0.03,0.008),soap:soft(0.075,0.024,0.05,0.02,0.007),mug:round([[0,0.034],[0.003,0.036],[0.09,0.039],[0.092,0.038],[0.09,0.036],[0.01,0.033],[0.008,0.03]]),
  handle:round([[-0.045,0.006],[-0.04,0.012],[-0.015,0.016],[0.012,0.013],[0.034,0.008],[0.044,0.008],[0.046,0.004]]),
  // The cistern under the ceiling and its lid, the elbow that brings its water into the pan, the pipes of the shower and of the towel rail.
  tank:skin([[-0.15,0.175,0.06,0.03],[-0.14,0.187,0.07,0.03],[0.1,0.208,0.082,0.03],[0.128,0.21,0.084,0.03],[0.13,0.216,0.09,0.03],[0.146,0.216,0.09,0.03],[0.158,0.2,0.075,0.03]]),
  elbow:hose(0.04,[0,0.62,-0.245],[0,0.5,-0.245],[0,0.41,-0.24],[0,0.365,-0.215],[0,0.352,-0.15]),
  shower:hose(0.014,[0,0,0],[0.03,-0.09,0.03],[0.09,-0.17,0.06],[0.17,-0.05,0.07],[0.2,0.3,0.05],[0.19,0.8,0.05],[0.17,1.02,0.045]),
  rail:()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-0.2,0,0],[-0.2,0,0.07],[-0.1,0,0.075],[0.12,0,0.075],[0.19,0.03,0.075],[0.2,0.09,0.075],[0.19,0.15,0.075],[0.12,0.18,0.075],[0,0.18,0.075],[-0.12,0.18,0.075],[-0.19,0.21,0.075],[-0.2,0.27,0.075],[-0.19,0.33,0.075],[-0.12,0.36,0.075],[0.1,0.36,0.075],[0.2,0.36,0.07],[0.2,0.36,0]].map(p=>new THREE.Vector3(...p)),false,'catmullrom',0.4),90,0.016,10),
  // A portable radio, standing on its feet.
  casing:skin([[0.004,0.146,0.039,0.012],[0.01,0.15,0.043,0.012],[0.196,0.15,0.043,0.012],[0.204,0.145,0.038,0.012]]),
  // Kitchen furniture.
  door:soft(0.288,0.69,0.02,0.005,0.005),leaf:soft(0.288,0.59,0.02,0.005,0.005),slab:soft(0.95,0.028,0.6,0.035,0.004),seat:soft(0.34,0.035,0.34,0.04,0.008)
};
