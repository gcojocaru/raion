// What the man who takes his car apart sells besides (stall-goods.js): the dog that nods, the horn and the knob with a rose in it. Drawn once for the stall, for flat 79 and for the inventory. His spanners, which lie on the wing while somebody holds the lamp for him (../hold-lamp.js), are here too.
import * as THREE from 'three';
import { at, box, drum, part } from './trolleybus.js';
import { pad, steps, strut, tint, tube } from './car.js';
import { engine, partOf } from './engine.js';
import { topAt } from './car-plan.js';
import { DOG, HORN, KNOB } from './stall-goods.js';
import { PARTS, BEHIND, ROW, GONE } from './lamp-plan.js';

const ball = (r,x,y,z,[a,b,c] = [1,1,1],n = 18) => new THREE.SphereGeometry(r,n,Math.round(n*0.6)).scale(a,b,c).translate(x,y,z);
const plain = ({ metal = 0,rough = 0.6,...more } = {}) => new THREE.MeshStandardMaterial({ roughness:rough,metalness:metal,...more });
const made = (g,list,material,shadow = true) => { material.vertexColors = true; return part(g,list,material,shadow); };

// Each stands on 0. `make` gives a material: the lamps of flat 79 are only known to its own (flat.js).
export const GADGETS = {
  // Flocked like velvet, worn bald on the nose. The head hangs on a hook in the neck, a little forward of its balance.
  [DOG.id](make = plain) {
    const g = new THREE.Group(), head = new THREE.Group(), fur = '#8a5a30', pale = '#c9a878', dark = '#2a1c14'; g.name = 'dog'; head.name = 'head';
    made(g,[...tint(fur,ball(0.034,0,0.038,-0.02,[1.05,0.95,1.5]),ball(0.028,0,0.055,0.018,[1.05,1.15,0.95]),...[-1,1].flatMap(s=>[ball(0.017,0.026*s,0.018,-0.045,[0.9,1,1.7]),new THREE.CapsuleGeometry(0.0105,0.056,4,10).rotateX(-1.12).translate(0.02*s,0.0225,0.042),ball(0.0165,0.02*s,0.033,0.02,[0.95,1.15,1],14),ball(0.0125,0.02*s,0.0115,0.071,[1,0.92,1.3],12)]),tube([[0,0.03,-0.066],[0.012,0.022,-0.088],[0.03,0.012,-0.092]],0.0065,false,8,5)),...tint(pale,ball(0.02,0,0.05,0.031,[0.95,1.25,0.75])),...tint('#a3271c',new THREE.TorusGeometry(0.0225,0.0034,6,22).rotateX(1.2).translate(0,0.083,0.022)),...tint('#d9b23a',ball(0.0045,0,0.073,0.044,[1,1,0.5],10))],make({ rough:0.95 }));
    head.position.set(0,0.092,0.022);
    made(head,[...tint(fur,ball(0.0265,0,0.014,0.004,[1.05,0.95,1.02]),ball(0.0165,0,0.006,0.029,[1.0,0.82,1.25])),...tint(pale,ball(0.0125,0,0.0005,0.034,[1.1,0.75,1.1],14),...[-1,1].map(s=>ball(0.004,0.0105*s,0.0265,0.0255,[1.3,0.7,0.8],8))),...tint(dark,ball(0.0062,0,0.0135,0.0485,[1.2,0.85,0.8],12),...[-1,1].flatMap(s=>[ball(0.0165,0.0265*s,0.006,-0.002,[0.42,1.5,0.85],14)]),box(0.011,0.0009,0.002,0,-0.0015,0.0475))],make({ rough:0.95 }));
    made(head,[...tint('#120c09',...[-1,1].map(s=>ball(0.0043,0.0108*s,0.0195,0.0255,[1,1.1,0.8],12)))],make({ rough:0.12 }),false); g.add(head); return g;
  },
  // Two trumpets of a Zhiguli, high and low, on one bracket, with a grille of dust.
  [HORN.id](make = plain) {
    const g = new THREE.Group(); g.name = 'horn'; const chrome = [], black = [];
    for (const [s,r] of [[-1,0.043],[1,0.036]]) {
      const x = 0.048*s; black.push(...tint(s<0 ? '#1d1c1a' : '#5a1a14',new THREE.CylinderGeometry(r,r*0.94,0.02,28).rotateX(Math.PI/2).translate(x,0.05,0),new THREE.TorusGeometry(r,0.0035,6,30).translate(x,0.05,0.006))); chrome.push(...tint('#b9b7af',new THREE.LatheGeometry([[0,0.012],[0.008,0.013],[0.012,0.022],[0.016,0.02],[r*0.72,0.013],[r*0.82,0.016],[r*0.86,0.012],[0,0.01]].map(p=>new THREE.Vector2(...p)),26).rotateX(Math.PI/2).translate(x,0.05,0.004)));
      black.push(...tint('#0f0e0d',...steps(7,0,2*Math.PI).slice(1).map(a=>new THREE.CylinderGeometry(0.0022,0.0022,0.002,6).rotateX(Math.PI/2).translate(x+r*0.52*Math.cos(a),0.05+r*0.52*Math.sin(a),0.0195)))); chrome.push(...tint('#8d8b84',...[0.6,-0.6].map(k=>box(0.007,0.0012,0.012,x+0.008*k,0.05-r*0.55,-0.016))));
    }
    chrome.push(...tint('#7b7972',box(0.13,0.014,0.003,0,0.05,-0.013),box(0.022,0.075,0.003,0,0.037,-0.015),new THREE.CylinderGeometry(0.007,0.007,0.006,6).rotateX(Math.PI/2).translate(0,0.012,-0.012))); black.push(...tint('#8a2018',tube([[-0.04,0.022,-0.02],[-0.01,0.01,-0.02],[0.04,0.012,-0.01],[0.075,0.003,0.02]],0.0022,false,6,5)));
    made(g,black,make({ rough:0.45 })); made(g,chrome,make({ rough:0.28,metal:0.85 })); return g;
  },
  // Cast at a factory for other things, after hours: a clear ball with a rose and two leaves in it, on a sleeve of brass.
  [KNOB.id](make = plain) {
    const g = new THREE.Group(); g.name = 'knob'; const R = 0.027, y = 0.036, rose = [];
    for (const [n,r,up,tone] of [[1,0.0045,0.006,'#8f1220'],[3,0.0075,0.004,'#a81526'],[5,0.0115,0.001,'#c21c30'],[6,0.0155,-0.003,'#d42a3e']]) for (let k=0;k<n;k++) { const a = 2*Math.PI*k/n+n*0.4; rose.push(...tint(tone,ball(0.0068,0,0,0,[1,0.85,0.42],10).rotateX(-0.5+0.03*n).translate(0,up,n===1 ? 0 : r*0.62).rotateY(a).translate(0,y+0.003,0))); }
    for (const a of [0.5,2.7,4.4]) rose.push(...tint('#2f6b32',ball(0.0095,0,0,0.0135,[0.55,0.16,1],10).rotateX(0.35).rotateY(a).translate(0,y-0.004,0))); made(g,rose,make({ rough:0.55 })).name = 'rose';
    made(g,tint('#b08a3c',new THREE.CylinderGeometry(0.0085,0.0105,0.014,20).translate(0,0.007,0),new THREE.TorusGeometry(0.0092,0.0014,6,22).rotateX(Math.PI/2).translate(0,0.012,0)),make({ rough:0.3,metal:0.85 }));
    const glass = new THREE.Mesh(new THREE.SphereGeometry(R,30,20).scale(1,0.92,1).translate(0,y,0),make({ rough:0.03,color:'#c4dccf',transparent:true,opacity:0.36,depthWrite:false })); glass.name = 'glass'; glass.renderOrder = 2; g.add(glass); return g;
  }
};

// --- The spanners on the wing ---
// An open jaw at one end and at the other, as long as it is wide, along x, with the size on it.
export function spanner(size) {
  const w = size/1000, R = 1.12*w+0.0035, L = 0.075+0.0058*size, half = 0.32*w+0.0022, s = new THREE.Shape(), gape = w/2+0.0002, back = Math.sqrt(R*R-gape*gape);
  s.moveTo(L/2+back,gape); s.lineTo(L/2-0.25*w,gape); s.lineTo(L/2-0.25*w,-gape); s.lineTo(L/2+back,-gape); for (let a=-Math.asin(gape/R)-0.15;a>-2.55;a-=0.2) s.lineTo(L/2+R*Math.cos(a),R*Math.sin(a));
  for (let a=-0.6;a>-2.6;a-=0.25) s.lineTo(-L/2+0.9*R*Math.cos(a),0.9*R*Math.sin(a)); s.lineTo(-L/2-0.8*R,-0.4*w); s.lineTo(-L/2+0.2*w,-0.4*w); s.lineTo(-L/2+0.2*w,0.4*w); s.lineTo(-L/2-0.8*R,0.4*w); for (let a=2.6;a>0.55;a-=0.25) s.lineTo(-L/2+0.9*R*Math.cos(a),0.9*R*Math.sin(a)); for (let a=2.55;a>Math.asin(gape/R)+0.1;a-=0.2) s.lineTo(L/2+R*Math.cos(a),R*Math.sin(a)); s.closePath();
  return new THREE.ExtrudeGeometry(s,{ depth:0.005,bevelEnabled:true,bevelSize:0.0008,bevelThickness:0.0008,bevelSegments:1 }).rotateX(-Math.PI/2).translate(0,0.0008,0);
}
const pliers = () => [...tint('#8f8d86',...[-1,1].map(s=>pad(0.05,0.008,0.013,0.003,0.085,0.005,0.006*s,-0.06*s)),new THREE.CylinderGeometry(0.012,0.012,0.012,16).translate(0.055,0.005,0)),...tint('#a3271c',...[-1,1].map(s=>tube([[0.05,0.005,0.004*s],[0.01,0.005,0.02*s],[-0.045,0.005,0.021*s],[-0.09,0.005,0.012*s]],0.0058,false,8,4)))];
const coin = () => tint('#b9a06a',new THREE.CylinderGeometry(0.0115,0.0115,0.0018,26).translate(0,0.001,0),new THREE.TorusGeometry(0.0105,0.0007,5,26).rotateX(Math.PI/2).translate(0,0.0019,0));
// The cloth on the wing, with a place and a number for each: `ROLL.at(i)` is where the i-th lies, in the measures of the car.
// The wing under it is not level: `wing` is how high it is there.
const wing = (x,z) => { let a = 0, b = 1; for (let i=0;i<14;i++) { const m = (a+b)/2; if (topAt(x,m)[2]<z) a = m; else b = m; } return topAt(x,a)[1]; };
export const ROLL = { x:-1.74,step:0.112,z:0.73,at:i=>{ const x = ROLL.x+ROLL.step*i; return [x,wing(x,ROLL.z-0.03)+0.006,ROLL.z]; } };
export function toolRoll() {
  const g = new THREE.Group(), items = {}, canvas = Object.assign(document.createElement('canvas'),{ width:1024,height:256 }), c = canvas.getContext('2d'); g.name = 'roll'; c.fillStyle = '#5c5a45'; c.fillRect(0,0,1024,256); c.strokeStyle = '#3c3a2c'; c.lineWidth = 3; c.textAlign = 'center';
  for (let i=0;i<8;i++) { const x = 1024*(i+0.5)/8; if (i) { c.setLineDash([9,6]); c.beginPath(); c.moveTo(128*i,0); c.lineTo(128*i,256); c.stroke(); } const w = ROW[i]; if (typeof w==='number') { c.fillStyle = '#d9cfae'; c.font = '700 46px Arial,sans-serif'; c.fillText(w,x,244); } if (w===GONE) { c.setLineDash([]); c.fillStyle = '#49482f'; c.fillRect(x-13,18,26,176); c.setLineDash([9,6]); } }
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const cloth = new THREE.PlaneGeometry(0.112*8,0.225,24,4).rotateX(-Math.PI/2), p = cloth.attributes.position; for (let i=0;i<p.count;i++) { const x = ROLL.x+3.5*ROLL.step+p.getX(i), z = ROLL.z+p.getZ(i); p.setY(i,z<0.655 ? 0.885+(wing(x,0.655)-0.885)*0.9 : wing(x,Math.min(z,0.745))+0.005+0.0015*Math.sin(23*x)-0.5*Math.max(0,z-0.8)); } cloth.computeVertexNormals();
  const sheet = new THREE.Mesh(cloth,new THREE.MeshStandardMaterial({ map,roughness:1 })); sheet.position.set(ROLL.x+3.5*ROLL.step,0,ROLL.z); sheet.receiveShadow = true; g.add(sheet);
  ROW.forEach((w,i)=>{ if (w===GONE) return; const one = new THREE.Group(), [x,y,z] = ROLL.at(i); made(one,w==='coin' ? coin() : w==='pliers' ? pliers().map(o=>o.scale(0.85,1,0.85)) : tint('#c4c2ba',spanner(w)),plain({ rough:0.36,metal:0.35 })); one.position.set(x,y,z-0.02); if (w!=='coin') one.rotation.set(0.04,Math.PI/2,0,'XYZ'); one.userData.rests = one.position.clone(); one.name = String(w); items[w] = one; g.add(one); });
  return { root:g,items };
}

// The lamp itself: a bulb in a cage on a long flex. It shines along +z.
export function handLamp() {
  const g = new THREE.Group(); g.name = 'hand lamp'; made(g,[...tint('#1b1a18',new THREE.CylinderGeometry(0.018,0.015,0.13,14).rotateX(Math.PI/2).translate(0,0,-0.12),tube([[0,0,-0.18],[0.01,-0.03,-0.26],[0.06,-0.16,-0.36],[0.16,-0.42,-0.42]],0.0045,false,7,6))],plain({ rough:0.6 }),false);
  made(g,tint('#8d8b84',...steps(6,0,2*Math.PI).slice(1).map(a=>tube([[0.02*Math.cos(a),0.02*Math.sin(a),-0.06],[0.042*Math.cos(a),0.042*Math.sin(a),-0.02],[0.042*Math.cos(a),0.042*Math.sin(a),0.04],[0.012*Math.cos(a),0.012*Math.sin(a),0.075]],0.0018,false,5,4)),...[-0.02,0.03].map(z=>new THREE.TorusGeometry(0.043,0.0018,5,24).translate(0,0,z))),plain({ rough:0.35,metal:0.8 }),false);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025,18,12).scale(1,1,1.25),new THREE.MeshBasicMaterial({ color:'#fff1cf',toneMapped:false })); bulb.name = 'bulb'; g.add(bulb); return g;
}

// --- The stall ---
// On a newspaper on the lid of the boot lie the three, and beside the car what he has taken off it.
const SPREAD = { [DOG.id]:[1.38,-0.24,-0.35],[HORN.id]:[1.57,-0.24,-0.08],[KNOB.id]:[1.74,-0.24,0] };
// How high the lid is at `x`, with the paper on it.
const TOP = x => wing(x,0.36)+0.011;
export function laySpares(stock,_,pick) {
  const put = (shape,tone,at,scale,turn) => stock.add(shape,'metal',at,scale,tone,turn);
  for (let k=0;k<3;k++) stock.add('ring','rubber',[1.05,0.1+0.17*k,0.75],[0.62,0.62,0.62],'#1b1a19',[Math.PI/2,0,0]); for (let i=0;i<6;i++) put('tube',['#8d8d86','#b5652a','#4a4b48'][i%3],[0.38+0.07*i,0.05,0.62+0.06*(i%2)],[0.06,0.1,0.06],[0.3,0,0.6]);
  stock.box('newsprint',[-0.2,0.008,0.75],[1,0.01,0.55],'#d6cfba'); stock.box('newsprint',[1.56,TOP(1.56)-0.004,-0.24],[0.54,0.004,0.34],'#d6cfba',[0,0.03,Math.atan2(TOP(1.76)-TOP(1.36),0.4)]); for (let i=0;i<8;i++) put(i%3 ? 'tube' : 'ring',['#6d6a62','#8d8d86','#4a4b48'][i%3],[-0.6+0.1*i,0.04,0.58+0.1*pick()],[0.09,0.05,0.09],i%3 ? [0,0,0] : [Math.PI/2,0,0]);
  const wares = [[DOG,0.13,0.16],[HORN,0.2,0.1],[KNOB,0.07,0.09]].map(([w,wide,h])=>({ id:w.id,row:0,x:SPREAD[w.id][0],y:TOP(SPREAD[w.id][0])+h/2,z:SPREAD[w.id][1],w:wide,h }));
  // Everything of the car lies in one group, which stands as the stall does.
  const base = stock.base.clone();
  return Object.assign(wares,{ seen:{ eye:[1.42,0.72],aim:[0.93,-0.3],fov:38 },live(root) {
    const own = new THREE.Group(), parts = {}, car = new THREE.Group(), laid = new THREE.Group(); own.applyMatrix4(base); car.position.z = BEHIND; own.add(car,laid); root.add(own); car.add(engine('#8f9a72'));
    for (const [id,[a,b,t]] of Object.entries(SPREAD)) { const one = GADGETS[id](); one.position.set(a,TOP(a),b); one.rotation.y = t; laid.add(one); if (id===DOG.id) wares.nods = one.getObjectByName('head'); }
    for (const p of PARTS) { const one = partOf(p.id); one.position.set(...p.at); one.userData.rests = one.position.clone(); parts[p.id] = one; car.add(one); } Object.assign(wares,{ car,parts,own }); return () => {};
  } });
}
