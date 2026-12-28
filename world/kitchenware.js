// What the lady with the thermos flasks sells besides (stall-goods.js): the kettle that whistles, the mugs of a kindergarten that is closed, and a colander. Drawn once for the stall, for flat 79 and for the inventory. The pots one knocks on (../pots.js, pot-plan.js) and her ladle are here too.
import * as THREE from 'three';
import { part } from './trolleybus.js';
import { steps, strut, tint } from './car.js';
import { glasses, thermos } from './wares.js';
import { KETTLE, MUGS, SIEVE } from './stall-goods.js';
import { CRATE, HEAP, POTS, SHELF, SHELF_Z, TOP } from './pot-plan.js';

export const TAU = 2*Math.PI, ball = (r,x,y,z,[a,b,c] = [1,1,1],n = 14) => new THREE.SphereGeometry(r,n,Math.max(5,Math.round(n*0.6))).scale(a,b,c).translate(x,y,z);
const plain = ({ metal = 0,rough = 0.6,picture,...more } = {}) => new THREE.MeshStandardMaterial({ roughness:rough,metalness:metal,...(picture && { map:picture }),...more });
export const made = (g,list,material,shadow = true) => { material.vertexColors = true; return part(g,list,material,shadow); };
export const lathe = (points,n = 34) => new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),n), ring = (r,thick,y,n = 34) => new THREE.TorusGeometry(r,thick,6,n).rotateX(Math.PI/2).translate(0,y,0);
// Small things on a counter that stands at `base`: from further away than `far` metres nobody can tell them apart, and they are not drawn.
export function upClose(root,base,name,far = 16) { const all = new THREE.LOD(), own = new THREE.Group(); own.name = name; all.addLevel(own,0,0.05); all.addLevel(new THREE.Object3D(),far,0.05); all.applyMatrix4(base); root.add(all); return own; }
// A handle, bent and not folded.
export const tube = (points,r,closed = false,n = 6,each = 4) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed),points.length*each,r,n,closed);
const RIM = '#1c2430', INSIDE = '#dedacb', CHIP = '#15130f', IRON = '#1b1a18';

// --- The pots ---
// Enamel on sheet iron: a colour outside, white with a grey breath inside, a dark rim, two ears, and a flower that a machine has printed. It stands on 0 and is open above. `seed` says where the enamel has come off, which means nothing.
export function pot({ r,h,tone,cracked },seed = 1) {
  const g = new THREE.Group(), list = []; g.name = 'pot';
  list.push(...tint(tone,lathe([[0,0.0005],[r*0.86,0.0005],[r*0.95,0.005],[r,0.02],[r,h-0.004],[r+0.003,h]])),...tint(INSIDE,lathe([[r+0.002,h],[r-0.003,h-0.004],[r-0.003,0.021],[r*0.93,0.007],[r*0.84,0.003],[0,0.003]])),...tint(RIM,ring(r+0.0015,0.0032,h),ring(r*0.9,0.002,0.002)));
  for (const s of [-1,1]) list.push(...tint(RIM,tube([[s*(r-0.002),h*0.82,-0.03],[s*(r+0.018),h*0.81,-0.031],[s*(r+0.033),h*0.8,-0.017],[s*(r+0.033),h*0.8,0.017],[s*(r+0.018),h*0.81,0.031],[s*(r-0.002),h*0.82,0.03]],0.0042,false,6,4)));
  // The flower, on the side that is seen when its ears are left and right.
  for (const turn of [0,Math.PI]) { const on = (x,y,rr,flat,colour) => { const a = x/r+turn; list.push(...tint(colour,ball(rr,0,0,0,[1,1,flat],8).rotateY(a).translate((r-0.0005)*Math.sin(a),h*0.47+y,(r-0.0005)*Math.cos(a)))); }; for (let k=0;k<5;k++) on(0.0155*Math.cos(k*TAU/5+0.3),0.0155*Math.sin(k*TAU/5+0.3),0.0105,0.14,tone==='#c9c3b2' ? '#b8453a' : '#e8e2d0'); on(0,0,0.0068,0.3,'#d9a52c'); for (const s of [-1,1]) on(0.033*s,-0.012,0.0085,0.14,'#3f6b3a'); }
  for (let k=0;k<4;k++) { const a = seed*2.399+k*1.9, y = h*(0.99-0.2*((k*seed)%3)); list.push(...tint(CHIP,ball(0.0055+0.0012*(k%3),0,0,0,[1,0.8,0.18],7).rotateY(a).translate((r+0.0008)*Math.sin(a),Math.min(y,h-0.002),(r+0.0008)*Math.cos(a)))); } for (const k of [0,1]) { const a = seed*1.7+k*2.6, d = r*(0.35+0.3*k); list.push(...tint(CHIP,ball(0.004,0,0,0,[1,0.12,0.8],7).translate(d*Math.cos(a),0.0034,d*Math.sin(a)))); }
  // A crack in the enamel is thinner than a hair, and goes on in the iron.
  if (cracked) { const way = steps(7).map(t=>{ const a = 0.55+0.09*Math.sin(9*t)+0.16*t, y = h*(1-0.8*t); return [(r+0.0006)*Math.sin(a),y,(r+0.0006)*Math.cos(a)]; }); list.push(...tint(CHIP,tube(way,0.0009,false,4,3),tube(way.map(([x,y,z])=>[x*(r-0.0045)/r,y,z*(r-0.0045)/r]),0.0009,false,4,3))); }
  made(g,list,plain({ rough:0.24 })); return g;
}
// The light of the lamp through a hole: a point and the glare around it. It is as bright as one says, turned to the eye.
let glare = null;
export function spark() {
  if (!glare) { const c = Object.assign(document.createElement('canvas'),{ width:64,height:64 }), x = c.getContext('2d'), g = x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,250,232,1)'); g.addColorStop(0.1,'rgba(255,238,196,1)'); g.addColorStop(0.2,'rgba(255,205,120,0.4)'); g.addColorStop(1,'rgba(255,180,90,0)'); x.fillStyle = g; x.fillRect(0,0,64,64); glare = new THREE.CanvasTexture(c); glare.colorSpace = THREE.SRGBColorSpace; }
  const one = new THREE.Sprite(new THREE.SpriteMaterial({ map:glare,blending:THREE.AdditiveBlending,transparent:true,depthTest:false,depthWrite:false,opacity:0 })); one.name = 'spark'; one.renderOrder = 6; return one;
}
// Rain that has come through the canvas: a few drops on a pot. They jump for as long as it rings.
export function drops() { const g = new THREE.Group(), shape = new THREE.SphereGeometry(0.0034,8,6).scale(1,0.8,1), wet = new THREE.MeshStandardMaterial({ color:'#dfe8ec',roughness:0.03,transparent:true,opacity:0.75 }); for (let i=0;i<9;i++) { const one = new THREE.Mesh(shape,wet); one.scale.setScalar(0.7+0.5*((i*5)%4)/3); g.add(one); } g.name = 'drops'; return g; }
// Beech, with a bowl at the end. The fist is at 0, and the bowl is along +x.
export function ladle() { const g = new THREE.Group(); g.name = 'ladle'; made(g,tint('#b98f5a',strut([-0.09,0,0],[0.2,0.004,0],0.0062,8),ball(0.024,0.215,0.004,0,[1.35,0.36,1],14)),plain({ rough:0.75 })); return g; }

// --- What is for sale ---
// One picture for each child, so that nobody takes the mug of somebody else. The mug is printed all around, and the picture is on the side that one sees with the ear on the right.
const PICTURES = {
  cherry(c) { c.strokeStyle = '#3f6b2c'; c.lineWidth = 7; for (const s of [-1,1]) { c.beginPath(); c.moveTo(6,-62); c.quadraticCurveTo(s*18,-20,s*32,22); c.stroke(); } c.fillStyle = '#4b8a35'; c.beginPath(); c.ellipse(34,-58,30,13,0.35,0,TAU); c.fill(); for (const s of [-1,1]) { c.fillStyle = '#c01f2e'; c.beginPath(); c.arc(s*32,42,27,0,TAU); c.fill(); c.fillStyle = '#ef8f8a'; c.beginPath(); c.ellipse(s*32-9,32,7,5,-0.6,0,TAU); c.fill(); } },
  duck(c) { c.fillStyle = '#eebb2d'; c.beginPath(); c.ellipse(8,26,54,33,-0.12,0,TAU); c.fill(); c.beginPath(); c.arc(-30,-24,27,0,TAU); c.fill(); c.beginPath(); c.moveTo(48,14); c.lineTo(78,-12); c.lineTo(60,34); c.fill(); c.fillStyle = '#d96a1d'; c.beginPath(); c.moveTo(-53,-28); c.lineTo(-80,-16); c.lineTo(-52,-10); c.fill(); for (const x of [-8,18]) c.fillRect(x,56,8,20); c.fillStyle = '#c98f1c'; c.beginPath(); c.ellipse(18,24,26,14,0.25,0,TAU); c.fill(); c.fillStyle = '#1b1a18'; c.beginPath(); c.arc(-36,-30,4.5,0,TAU); c.fill(); },
  umbrella(c) { const tones = ['#c5342c','#e6b730','#2f6aa8','#4a8f45']; for (let k=0;k<4;k++) { c.fillStyle = tones[k]; c.beginPath(); c.moveTo(0,-62); c.quadraticCurveTo(-76+36*k,-52,-72+36*k,8); c.quadraticCurveTo(-54+36*k,-10,-36+36*k,8); c.quadraticCurveTo(-36+36*k+(k<2 ? -4 : 4),-40,0,-62); c.fill(); } c.strokeStyle = '#4a3524'; c.lineWidth = 6; c.beginPath(); c.moveTo(0,-72); c.lineTo(0,58); c.arc(13,58,13,Math.PI,0,true); c.stroke(); },
  snail(c) { c.fillStyle = '#c9a56a'; c.beginPath(); c.moveTo(-78,52); c.quadraticCurveTo(-74,4,-58,0); c.quadraticCurveTo(-44,4,-40,34); c.lineTo(70,48); c.lineTo(78,56); c.lineTo(-74,58); c.fill(); c.strokeStyle = '#c9a56a'; c.lineWidth = 5; for (const x of [-72,-50]) { c.beginPath(); c.moveTo(-60,4); c.lineTo(x,-26); c.stroke(); c.fillStyle = '#7a4a26'; c.beginPath(); c.arc(x,-28,5,0,TAU); c.fill(); } c.fillStyle = '#b5532c'; c.beginPath(); c.arc(16,4,43,0,TAU); c.fill(); c.strokeStyle = '#f0d9a8'; c.lineWidth = 7; c.beginPath(); for (let t=0;t<=1;t+=0.02) { const a = 4.6*Math.PI*t, d = 36*(1-t)+3; c.lineTo(16+d*Math.cos(a),4+d*Math.sin(a)); } c.stroke(); }
};
const printed = {};
function picture(look) {
  if (printed[look]) return printed[look]; const canvas = Object.assign(document.createElement('canvas'),{ width:1024,height:320 }), c = canvas.getContext('2d'); c.fillStyle = '#ece8da'; c.fillRect(0,0,1024,320); c.fillStyle = '#d9d3c0'; for (let i=0;i<260;i++) c.fillRect((i*397)%1024,(i*151)%320,2,2);
  for (const x of [256,768]) { c.save(); c.translate(x,165); c.scale(1.12,1.12); PICTURES[look](c); c.restore(); } c.fillStyle = '#3a6ea5'; c.fillRect(0,22,1024,7); c.fillRect(0,292,1024,5); const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return printed[look] = map;
}
// How wide the mug and the bowl of the colander are, and where in the bowl its holes are: rings of them, [how high in the bowl, how many]. The light of flat 79 uses the same numbers (flat.js).
export const MUG = { r:0.037,h:0.078 }, BOWL = { r:0.112,h:0.098 }, HOLES = { every:0.17,apart:0.2,from:0.17,to:1.5 };
export function holes() { const list = []; for (let e=HOLES.from;e<=HOLES.to;e+=HOLES.every) { const n = Math.max(1,Math.floor(TAU*Math.cos(e)/HOLES.apart)); for (let k=0;k<n;k++) list.push([e,(k+0.5)*TAU/n]); } return list; }

export const THINGS = {
  // White enamel with cornflowers, a black arch to hold it, and on its beak a red whistle.
  [KETTLE.id](make = plain) {
    const g = new THREE.Group(), list = []; g.name = 'kettle'; const body = '#e6e0cd';
    list.push(...tint(body,lathe([[0,0.001],[0.086,0.001],[0.1,0.008],[0.108,0.03],[0.105,0.06],[0.09,0.09],[0.066,0.112],[0.052,0.118]],40)),...tint('#28508e',ring(0.0985,0.0026,0.007,40),ring(0.053,0.003,0.118,34)),...tint(body,lathe([[0.051,0.118],[0.044,0.128],[0.02,0.135],[0,0.136]],30)),...tint(IRON,ball(0.0105,0,0.146,0,[1,0.9,1]),new THREE.CylinderGeometry(0.004,0.006,0.012,10).translate(0,0.138,0)));
    // The beak rises to the right.
    const way = new THREE.CatmullRomCurve3([[0.083,0.045,0],[0.115,0.07,0],[0.133,0.103,0],[0.15,0.122,0]].map(p=>new THREE.Vector3(...p))), beak = new THREE.TubeGeometry(way,12,0.0165,14,false), p = beak.attributes.position; for (let i=0;i<=12;i++) { const at = way.getPointAt(i/12), k = 1.25-0.55*i/12; for (let j=0;j<=14;j++) { const n = i*15+j; p.setXYZ(n,at.x+(p.getX(n)-at.x)*k,at.y+(p.getY(n)-at.y)*k,at.z+(p.getZ(n)-at.z)*k); } } beak.computeVertexNormals(); list.push(...tint(body,beak));
    for (const a of [0.0,Math.PI]) for (const [x,y,k] of [[0,0,1],[0.034,0.012,0.7],[-0.032,-0.01,0.75]]) { const t = x/0.105+a, R = 0.1065; for (let j=0;j<7;j++) { const u = 0.0085*k*Math.cos(j*TAU/7), v = 0.0085*k*Math.sin(j*TAU/7), q = t+u/R; list.push(...tint(j%2 ? '#3f6bb8' : '#28508e',ball(0.0052*k,0,0,0,[1,1,0.2],7).rotateY(q).translate(R*Math.sin(q),0.045+y+v,R*Math.cos(q)))); } list.push(...tint('#d9b23a',ball(0.0036*k,(R+0.0008)*Math.sin(t),0.045+y,(R+0.0008)*Math.cos(t),[1,1,1],7))); }
    made(g,list,make({ rough:0.2 }));
    made(g,[...tint(IRON,tube([[-0.066,0.158,0],[-0.045,0.187,0],[0,0.203,0],[0.045,0.187,0],[0.066,0.158,0]],0.0088,false,10,5)),...tint('#a9a9a2',...[-1,1].map(s=>tube([[s*0.086,0.094,0],[s*0.09,0.125,0],[s*0.068,0.157,0]],0.0032,false,6,5)))],make({ rough:0.5 }));
    const whistle = new THREE.Group(); whistle.name = 'whistle'; made(whistle,[...tint('#b8241c',new THREE.CylinderGeometry(0.0115,0.0145,0.024,18),ball(0.0115,0,0.012,0,[1,0.7,1])),...tint(CHIP,new THREE.CylinderGeometry(0.0032,0.0032,0.003,8).translate(0,0.0198,0))],make({ rough:0.35 })); whistle.position.set(0.156,0.132,0); whistle.rotation.z = -0.72; g.add(whistle); return g;
  },
  ...Object.fromEntries(['cherry','duck','umbrella','snail'].map(look=>['kitchen_mug_'+look,(make = plain)=>{
    const g = new THREE.Group(), { r,h } = MUG; g.name = 'mug'; const side = new THREE.Mesh(new THREE.CylinderGeometry(r,r*0.95,h-0.004,40,1,true).rotateY(Math.PI/2).translate(0,h/2,0),make({ rough:0.22,picture:picture(look) })); side.castShadow = side.receiveShadow = true; g.add(side);
    made(g,[...tint('#dcd8ca',lathe([[r,h-0.002],[r-0.0025,h-0.004],[r*0.9,0.008],[0,0.005]],30),lathe([[0,0.0005],[r*0.86,0.0005],[r*0.95,0.003]],30),tube([[r-0.002,h*0.8,0],[r+0.016,h*0.81,0],[r+0.024,h*0.62,0],[r+0.019,h*0.38,0],[r-0.004,h*0.26,0]],0.0042,false,8,5)),...tint('#3a6ea5',ring(r,0.0016,h-0.002,30))],make({ rough:0.22 }));
    // What is in it, until it has been drunk.
    const tea = new THREE.Mesh(new THREE.CircleGeometry(r*0.94,28).rotateX(-Math.PI/2),make({ rough:0.06,color:'#7a3a10' })); tea.name = 'tea'; tea.position.y = h*0.82; tea.visible = false; g.add(tea); return g;
  }])),
  // It stands on its foot. Under the lamp it hangs the other way round.
  [SIEVE.id](make = plain) {
    const g = new THREE.Group(), { r,h } = BOWL, list = [], shell = (R,from = 0) => steps(12,from,1).map(t=>[R*Math.cos(t*Math.PI/2),h*(1-Math.sin(t*Math.PI/2)*0.96)]); g.name = 'sieve';
    list.push(...tint('#b83a2c',lathe(shell(r).reverse())),...tint(INSIDE,lathe(shell(r-0.003))),...tint(RIM,ring(r,0.0034,h)),...tint('#b83a2c',lathe([[0.046,0],[0.05,0.001],[0.047,0.013]],26)));
    for (const s of [-1,1]) list.push(...tint(RIM,tube([[s*(r-0.002),h-0.006,-0.032],[s*(r+0.024),h-0.008,-0.03],[s*(r+0.034),h-0.008,0],[s*(r+0.024),h-0.008,0.03],[s*(r-0.002),h-0.006,0.032]],0.0042,false,6,4))); made(g,list,make({ rough:0.26 }));
    const V = new THREE.Vector3(), Z = new THREE.Vector3(0,0,1), dots = side => holes().map(([e,a])=>{ const R = r+side*0.0009-(side<0 ? 0.003 : 0), one = new THREE.CircleGeometry(0.0042,9), out = V.set(Math.cos(e)*Math.cos(a),-Math.sin(e),Math.cos(e)*Math.sin(a)).multiplyScalar(side); return one.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Z,out)).translate(R*Math.cos(e)*Math.cos(a),h*(1-Math.sin(e)*0.96)-side*0.0007,R*Math.cos(e)*Math.sin(a)); });
    const through = new THREE.Mesh(merged([...dots(1),...dots(-1)]),new THREE.MeshBasicMaterial({ color:CHIP,toneMapped:false })); through.name = 'holes'; g.add(through); return g;
  }
};
function merged(list) { const flat = list.map(o=>o.toNonIndexed()), n = flat.reduce((k,o)=>k+o.attributes.position.count,0), all = new Float32Array(3*n), g = new THREE.BufferGeometry(); let at = 0; for (const o of flat) { all.set(o.attributes.position.array,at); at += o.attributes.position.array.length; } g.setAttribute('position',new THREE.BufferAttribute(all,3)); g.computeVertexNormals(); return g; }

// --- The stall ---
const FOR_SALE = [[KETTLE,-0.55,0.2,-0.2,0.29,0.2],[MUGS[0],-0.3,0.27,0,0.1,0.08],[MUGS[1],-0.17,0.27,0,0.1,0.08],[MUGS[2],-0.04,0.27,0,0.1,0.08],[SIEVE,-0.2,0.02,0.2,0.29,0.1]];
export function layKitchen(stock,{ y,back }) {
  for (let i=0;i<5;i++) thermos(stock,[-1.38+0.15*i,y,-0.24],'bead'); for (let i=0;i<4;i++) glasses(stock,[-1.36+0.15*i,y,0.22]);
  for (const [x,s,tone] of [[-0.5,0.27,'#2456a6'],[-0.17,0.24,'#d8d2c2']]) { stock.add('tube','enamel',[x,y+s*0.36,-0.27],[s,s*0.72,s],tone); stock.add('ball','enamel',[x,y+s*0.73,-0.27],[s*1.03,s*0.2,s*1.03],tone); stock.add('ball','metal',[x,y+s*0.86,-0.27],[0.04,0.04,0.04],'#1c1b1a'); for (const e of [-1,1]) stock.box('metal',[x+e*s*0.55,y+s*0.55,-0.27],[0.05,0.014,0.08],'#1c1b1a'); }
  for (let i=0;i<7;i++) stock.box('metal',[0.2+0.05*i,y+0.006,0.3],[0.018,0.006,0.19],'#b3aa8e',[0,0.05*Math.sin(i*2.3),0]);
  // Basins and wooden spoons before the sheet, and brooms of sorghum at the end.
  [[-1.1,1.72,0.42,'#2c5fa0'],[-0.62,1.7,0.38,'#c23a2a'],[-0.16,1.74,0.34,'#e0b030']].forEach(([x,up,s,tone])=>stock.add('cone','enamel',[x,up,back+0.09],[s,0.13,s],tone,[Math.PI/2,0,0])); for (let i=0;i<6;i++) { const x = 1.02+0.075*i; stock.bar('wood',[x,1.8,back+0.03],[x,1.55,back+0.04],0.011,'#b98f5a'); stock.add('ball','wood',[x,1.52,back+0.045],[0.045,0.062,0.016],'#b98f5a'); }
  for (const [x,tone] of [[-1.62,'#b59a5c'],[-1.74,'#a3271c']]) { stock.bar('wood',[x,0.35,0.35],[x*0.98,1.5,0.2],0.028,'#a5825a'); stock.add('cone','linen',[x,0.2,0.36],[0.34,0.4,0.14],tone); }
  const [cx,,cz] = CRATE; for (const e of [-1,1]) { for (const up of [0.06,0.16,0.26]) { stock.box('wood',[cx,up,cz+e*0.24],[0.62,0.075,0.012],'#a08258'); stock.box('wood',[cx+e*0.31,up,cz],[0.012,0.075,0.47],'#94764e'); } for (const f of [-1,1]) stock.box('wood',[cx+e*0.29,0.155,cz+f*0.22],[0.03,0.3,0.03],'#7d623f'); } stock.box('wood',[cx,0.025,cz],[0.6,0.015,0.46],'#94764e');
  const wares = FOR_SALE.map(([w,x,z,,wide,h])=>({ id:w.id,row:z>0.1 ? 0 : 1,x,y:y+h/2,z,w:wide,h })), base = stock.base.clone();
  return Object.assign(wares,{ seen:{ eye:[1.46,0.86],aim:[0.9,0.0],fov:42 },live(root) {
    const own = new THREE.Group(), pots = {}; own.applyMatrix4(base); root.add(own); own.name = 'kitchen'; for (const [w,x,z,turn] of FOR_SALE) { const one = THINGS[w.id](); one.position.set(x,y,z); one.rotation.y = turn; own.add(one); }
    POTS.forEach((p,i)=>{ const one = pot(p,i+1); pots[p.id] = one; own.add(one); }); // Plates stand where the row will be, until there is one.
    const plates = new THREE.Group(), pile = []; for (const [x,z,n,r] of [[0.48,-0.14,9,0.115],[0.78,-0.18,7,0.1],[1.1,-0.1,11,0.12]]) for (let i=0;i<n;i++) pile.push(...tint(i%4===2 ? '#cfd8dc' : '#e2ddcf',lathe([[0,0.002],[r*0.55,0.002],[r*0.72,0.01],[r,0.018],[r*0.98,0.0205],[r*0.7,0.013],[0,0.006]],26).translate(x+0.002*Math.sin(i*2.7),y+0.0075*i,z)),...tint('#3f6bb8',ring(r*0.94,0.0012,0.0195,26).translate(x+0.002*Math.sin(i*2.7),y+0.0075*i,z))); made(plates,pile,plain({ rough:0.25 })); own.add(plates);
    Object.assign(wares,{ own,pots }); pots.sol.userData.before = plates; settle(pots,false); return () => {};
  } });
}
// Before anybody has knocked on them they lie in the crate, in two layers with paper between. Afterwards the good ones stand in a row by height, and the others lie beside the crate, for flowers.
export function restOf(id,done) {
  const i = POTS.findIndex(p=>p.id===id), p = POTS[i], [cx,,cz] = CRATE, [hx,,hz] = HEAP; if (done) { if (SHELF[id]) return { at:[SHELF[id],TOP,SHELF_Z],turn:[0,Math.PI/2-0.2+0.1*i,0] }; const n = ['bottom','crack','side'].indexOf(id); return { at:[hx+[-0.12,0.13,-0.1][n],[p.h,p.h,0.151+p.h][n],hz+[0,0.06,0.02][n]],turn:[Math.PI,0.7*n,0] }; }
  const k = POTS.length-1-i, low = k<4; return { at:[cx-0.14+0.28*(k%2),low ? 0.04 : 0.2,cz-0.11+0.22*(Math.floor(k/2)%2)],turn:[low ? 0 : 0.12,0.8*i,low ? 0 : 0.1] };
}
export function settle(pots,done) { for (const [id,o] of Object.entries(pots)) { const { at,turn } = restOf(id,done); o.position.set(...at); o.rotation.set(...turn); o.visible = true; if (o.userData.before) o.userData.before.visible = !done; } }

