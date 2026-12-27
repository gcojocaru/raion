// What is under the bonnet of the Zhiguli at the bazaar (car.js, `open`): the bay, the engine that lies in it lengthwise, the bonnet that opens towards the front, and the four things its owner still has to sell (lamp-plan.js). Everything is in the measures of the car: the nose along -x, the left side at +z.
import * as THREE from 'three';
import { part, at, box, drum } from './trolleybus.js';
import { pad, steps, strut, tint, tube } from './car.js';
import { topAt } from './car-plan.js';

const both = make => [-1,1].flatMap(s=>make(s)), ALU = '#8f918c', IRON = '#4a4640', BLACK = '#171614', RUBBER = '#1c1b1a', GREASE = '#2b2620';
const dull = () => new THREE.MeshStandardMaterial({ vertexColors:true,roughness:0.78,metalness:0.05 }), bright = () => new THREE.MeshStandardMaterial({ vertexColors:true,roughness:0.42,metalness:0.4 });
const upright = (r,h,x,y,z,n = 16,top = r) => new THREE.CylinderGeometry(top,r,h,n).translate(x,y,z), along = (r,l,x,y,z,n = 18) => new THREE.CylinderGeometry(r,r,l,n).rotateZ(Math.PI/2).translate(x,y,z);
const nut = (r,x,y,z) => new THREE.CylinderGeometry(r,r,0.01,6).translate(x,y,z);
const group = (name,soft,hard) => { const g = new THREE.Group(); g.name = name; if (soft.length) part(g,soft,dull()); if (hard.length) part(g,hard,bright()); return g; };

// Each of the four around its own middle, so that it can be lifted out.
const MAKE = {
  battery:() => group('battery',[...tint('#1d1c1a',pad(0.25,0.17,0.17,0.008,0,0,0),box(0.262,0.014,0.182,0,0.062,0)),...tint('#c9b98a',box(0.12,0.07,0.002,0,0.0,0.087)),...tint('#a3271c',box(0.12,0.018,0.003,0,0.02,0.087)),...tint('#33302b',...steps(5,-0.09,0.09).map(x=>upright(0.011,0.012,x,0.092,0.03,10)))],
    tint('#7b7a74',...[-1,1].flatMap(s=>[upright(0.012,0.03,0.095*s,0.1,-0.045,10),box(0.04,0.018,0.034,0.095*s,0.102,-0.05),nut(0.008,0.095*s+0.012,0.115,-0.06)]))),
  distributor:() => group('distributor',[...tint('#6a3418',upright(0.043,0.05,0,0.03,0,18,0.037),...steps(3,0,1.5*Math.PI).map(a=>upright(0.009,0.03,0.026*Math.cos(a),0.066,0.026*Math.sin(a),8)),upright(0.01,0.034,0,0.068,0,8)),
    ...tint(RUBBER,...steps(3,0,1.5*Math.PI).map(a=>tube([[0.026*Math.cos(a),0.075,0.026*Math.sin(a)],[0.03*Math.cos(a),0.11,0.03*Math.sin(a)],[0.07*Math.cos(a)-0.02,0.12,0.06*Math.sin(a)+0.05]],0.0045,false,6,4)))],tint(ALU,upright(0.036,0.05,0,-0.02,0),upright(0.02,0.09,0,-0.08,0),at(drum(0.026,0.05,0,0,0,14),0.05,-0.02,0,Math.PI/2),nut(0.009,-0.035,-0.035,0.02))),
  generator:() => group('generator',tint('#2a2723',along(0.058,0.075,0.02,0,0)),[...tint(ALU,along(0.066,0.04,-0.035,0,0),along(0.063,0.035,0.075,0,0),box(0.05,0.03,0.03,-0.03,0.07,0.02),nut(0.012,-0.03,0.09,0.02)),...tint('#5b5750',along(0.038,0.022,-0.08,0,0,20),along(0.014,0.04,-0.09,0,0,10),...steps(8,0,2*Math.PI).slice(1).map(a=>box(0.012,0.03,0.006,-0.066,0.044*Math.cos(a),0.044*Math.sin(a),0,a)))]),
  carburettor:() => group('carburettor',tint('#2a2622',box(0.12,0.012,0.09,0,-0.055,0)),[...tint('#a39a80',pad(0.1,0.055,0.075,0.012,0,-0.015,0),box(0.03,0.04,0.05,0.062,-0.02,0.01)),...tint('#8a8264',upright(0.022,0.03,-0.025,0.026,0,14),upright(0.022,0.03,0.025,0.026,0,14)),...tint('#6d6a62',...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>nut(0.0095,0.056*a,-0.044,0.036*b)),strut([-0.05,-0.01,0.045],[0.09,0.0,0.05],0.003,5),strut([0.09,0,0.05],[0.09,-0.05,0.06],0.003,5))])
};
export const partOf = id => MAKE[id]();

// The bay and what nobody has bought yet. `colour` is that of the car, which is dull in here.
export function engine(colour) {
  const g = new THREE.Group(), soft = [], hard = [], tone = new THREE.Color(colour).multiplyScalar(0.62).getStyle(), deep = new THREE.Color(colour).multiplyScalar(0.4).getStyle(); g.name = 'engine';
  // Its walls: the wings from within, the front with its cross bar, and the wall to the cabin.
  soft.push(...tint(deep,...both(s=>[box(0.96,0.3,0.02,-1.455,0.7,0.665*s),box(0.96,0.02,0.16,-1.455,0.56,0.59*s),box(0.02,0.26,0.12,-0.99,0.68,0.6*s)]),box(0.03,0.5,1.32,-0.97,0.62,0),box(0.024,0.12,1.32,-1.925,0.78,0),box(0.02,0.5,1.3,-1.895,0.5,0),box(0.05,0.05,1.3,-1.9,0.42,0)),...tint(tone,box(0.94,0.012,0.05,-1.455,0.852,0.655),box(0.94,0.012,0.05,-1.455,0.852,-0.655)),...tint('#0b0a09',box(0.94,0.02,1.3,-1.455,0.3,0)));
  for (const s of [-1,1]) soft.push(...tint(BLACK,upright(0.075,0.05,-1.36,0.595,0.585*s,18,0.06)),...tint('#3a3630',upright(0.02,0.03,-1.36,0.63,0.585*s,10)));
  // The radiator, its fan and the two hoses.
  soft.push(...tint('#1b1a18',box(0.05,0.36,0.52,-1.84,0.6,0.02),...steps(22,-0.23,0.27).map(z=>box(0.054,0.32,0.003,-1.838,0.6,z)))); hard.push(...tint('#8a7440',pad(0.065,0.05,0.5,0.014,-1.84,0.79,0.02),upright(0.02,0.03,-1.84,0.825,0.18,14),upright(0.028,0.012,-1.84,0.842,0.18,14)));
  soft.push(...tint(RUBBER,tube([[-1.81,0.77,0.12],[-1.76,0.79,0.12],[-1.7,0.77,0.08],[-1.63,0.75,0.05]],0.021,false,10,5),tube([[-1.81,0.46,-0.16],[-1.7,0.44,-0.14],[-1.6,0.5,-0.08]],0.021,false,8,4)),...tint('#8a2f1e',...steps(4,0,2*Math.PI).slice(1).map(a=>at(box(0.008,0.15,0.055,0,0.085,0),0,0,0,0.45).rotateX(a).translate(-1.76,0.6,0.02)),along(0.028,0.02,-1.755,0.6,0.02,12)));
  // The engine: the block, the head with its long cover and eight nuts, the cap for the oil, and the belt in front.
  soft.push(...tint(GREASE,box(0.5,0.3,0.25,-1.32,0.5,0.06),box(0.42,0.1,0.2,-1.3,0.34,0.06),box(0.2,0.24,0.22,-1.03,0.46,0.06))); hard.push(...tint('#6f6e68',box(0.5,0.075,0.21,-1.32,0.685,0.08)),...tint(ALU,pad(0.49,0.06,0.13,0.018,-1.32,0.75,0.1),...steps(5,-0.17,0.17).map(x=>box(0.016,0.01,0.11,-1.32+x,0.782,0.1)),upright(0.026,0.024,-1.16,0.79,0.1,18),...both(s=>steps(3,-0.2,0.2).map(x=>nut(0.0085,-1.32+x,0.755,0.1+0.075*s))))); hard.push(...tint('#5d5a54',along(0.05,0.018,-1.6,0.66,0.06,24),along(0.066,0.018,-1.6,0.42,0.06,24)));
  soft.push(...tint('#141312',tube([[-1.6,0.71,0.05],[-1.6,0.7,-0.03],[-1.6,0.52,-0.1],[-1.6,0.36,0.03],[-1.6,0.37,0.11],[-1.6,0.6,0.12]],0.006,true,4,4)));
  // Four sparking plugs with their wires, the pipe the exhaust begins with, and the foot of the carburettor.
  hard.push(...tint('#5a3a28',tube([[-1.5,0.67,0.2],[-1.46,0.62,0.27],[-1.3,0.58,0.29],[-1.12,0.54,0.27],[-1.04,0.4,0.24]],0.026,false,10,5),...[-1.42,-1.24].map(x=>strut([x,0.67,0.18],[x+0.03,0.6,0.28],0.022,10)))); hard.push(...tint('#74736c',box(0.2,0.035,0.12,-1.36,0.765,-0.06),strut([-1.36,0.75,-0.06],[-1.36,0.7,0.02],0.03,10)));
  for (const [i,x] of [-1.51,-1.39,-1.27,-1.15].entries()) { hard.push(...tint('#d8d3c6',strut([x,0.69,-0.025],[x,0.71,-0.06],0.008,8))); soft.push(...tint(RUBBER,strut([x,0.708,-0.055],[x,0.725,-0.09],0.011,8),tube([[x,0.722,-0.085],[x+0.02,0.74,-0.13],[-1.24+0.02*i,0.75,-0.17-0.01*i],[-1.19,0.79,-0.2]],0.0045,false,5,4))); }
  // On the wall behind it the bottles for the brakes, the coil on the wing, the bag with water for the windscreen, and wires that somebody has mended.
  for (const [z,h] of [[0.36,0.1],[0.45,0.08]]) { soft.push(...tint('#d9d2b8',upright(0.032,h,-1.03,0.79+h/2-0.03,z,14)),...tint(BLACK,upright(0.034,0.016,-1.03,0.79+h-0.025,z,14))); hard.push(...tint(IRON,along(0.017,0.1,-1.05,0.72,z,12))); }
  hard.push(...tint('#8d8b84',along(0.028,0.11,-1.2,0.74,-0.6,16)),...tint('#6b6962',box(0.05,0.07,0.004,-1.2,0.735,-0.635))); soft.push(...tint('#1a1917',along(0.02,0.03,-1.27,0.74,-0.6,14)),...tint('#8fa3a0',pad(0.16,0.14,0.06,0.025,-1.62,0.7,0.6)),...tint('#23302f',upright(0.02,0.02,-1.62,0.78,0.6,12)));
  for (const [tone2,points] of [['#7c1f18',[[-1.6,0.84,-0.45],[-1.45,0.79,-0.56],[-1.2,0.77,-0.58],[-1.0,0.8,-0.5]]],['#1c1b1a',[[-1.79,0.84,-0.45],[-1.84,0.72,-0.5],[-1.8,0.5,-0.56]]],['#2b4a72',[[-1.0,0.76,-0.3],[-1.05,0.82,-0.1],[-1.02,0.8,0.1],[-1.0,0.78,0.3]]],['#6b5a2a',[[-1.0,0.7,-0.45],[-1.4,0.66,-0.6],[-1.86,0.66,-0.55]]]]) soft.push(...tint(tone2,tube(points,0.0055,false,5,5)));
  soft.push(...tint('#2f5fa0',at(drum(0.0085,0.05,0,0,0,8),-1.32,0.78,-0.572,Math.PI/2)));
  // Where the battery stood is a tray that has seen much acid.
  hard.push(...tint('#5a4632',box(0.27,0.012,0.19,-1.7,0.665,-0.4))); soft.push(...tint(deep,box(0.2,0.1,0.14,-1.7,0.61,-0.42)));
  const m = part(g,soft,dull(),false); m.name = 'bay'; part(g,hard,bright(),false).name = 'metal';
  // The bonnet stands on its hinges at the front, with its ribs to whoever looks in. It is held by a stick.
  const xs = [-1.925,-1.88,-1.75,-1.5,-1.25,-0.985], ss = [-0.865,-0.7,-0.4,0,0.4,0.7,0.865], lid = new THREE.Group(), pos = [], uv = [], index = [], [hx,hy] = topAt(-1.925,0); xs.forEach(x=>ss.forEach(s=>{ const p = topAt(x,s); pos.push(p[0]-hx,p[1]-hy,p[2]); uv.push(x,s); })); for (let i=1;i<xs.length;i++) for (let j=1;j<ss.length;j++) { const a = (i-1)*ss.length+j-1, b = a+1, c = i*ss.length+j-1, d = c+1; index.push(a,b,c,b,d,c); }
  const sheet = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3)).setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); sheet.setIndex(index); sheet.computeVertexNormals(); const under = sheet.clone().translate(0,-0.006,0);
  const paint = new THREE.MeshStandardMaterial({ color:colour,roughness:0.36,metalness:0.1,side:THREE.DoubleSide }), rib = []; for (const [a,b] of [[[0.06,-0.5],[0.86,-0.5]],[[0.06,0.5],[0.86,0.5]],[[0.12,-0.54],[0.12,0.54]],[[0.84,-0.54],[0.84,0.54]],[[0.12,-0.5],[0.84,0.5]],[[0.12,0.5],[0.84,-0.5]]]) { const long = Math.hypot(b[0]-a[0],b[1]-a[1]); rib.push(box(long,0.022,0.04,0,0,0).rotateY(Math.atan2(-(b[1]-a[1]),b[0]-a[0])).translate((a[0]+b[0])/2,-0.012+0.02*(a[0]+b[0])/2,(a[1]+b[1])/2)); }
  part(lid,[sheet],paint).name = 'lid'; part(lid,[...tint(deep,under,...rib)],new THREE.MeshStandardMaterial({ vertexColors:true,roughness:0.7,side:THREE.DoubleSide }),false); lid.position.set(hx,hy,0); lid.rotation.z = 1.62; g.add(lid);
  part(g,tint('#6b6962',strut([-1.86,0.84,0.6],[-1.9,1.35,0.52],0.005,6)),bright(),false); return g;
}
