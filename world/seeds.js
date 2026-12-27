// The sunflower seeds of the bazaar: the two sacks and the cornets of her stall, the glass she measures with, the cornet in his hand, what he throws to the pigeons, and before the camera of the inventory. All in metres.
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { CORNET } from './stall-goods.js';
import { flowerMaterials } from './flowers.js';

const PI = Math.PI, TURN = 2.39996;
// A cornet: how far it is from its tip to its rim, and how wide it is there.
export const LONG = 0.165, WIDE = 0.041;

function shaped(P,T,I) { const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2)); g.setIndex(I); g.computeVertexNormals(); return g; }
// One seed, a centimetre long along +x once it is scaled by that: blunt behind, pointed in front, and flat.
function kernel(round,rings) {
  const P = [-0.5,0,0], T = [0.5,0], I = [], wide = round+1; for (const [x,r] of rings) for (let k=0;k<=round;k++) { const a = 2*PI*k/round; P.push(x,0.19*r*Math.sin(a),0.31*r*Math.cos(a)); T.push(k/round,x+0.5); } P.push(0.5,0,0); T.push(0.5,1); const last = P.length/3-1;
  for (let k=0;k<round;k++) { I.push(0,1+k,2+k); for (let j=1;j<rings.length;j++) { const a = 1+(j-1)*wide+k, b = a+wide; I.push(a,b,a+1,a+1,b,b+1); } const e = 1+(rings.length-1)*wide+k; I.push(e,last,e+1); } return shaped(P,T,I);
}
// A sheet of newspaper rolled up on its corner: the outer edge lies over the inner one, and one corner stands up over the rim. The tip is folded over.
function twist(round,rows) {
  const P = [], T = [], I = [], wide = round+1; for (let j=0;j<=rows;j++) for (let k=0;k<=round;k++) {
    const u = k/round, t = j/rows, a = 2*PI*1.12*u, r = (0.0025+(WIDE-0.0025)*t)*(0.985+0.05*u)*(1+0.02*Math.sin(a*3+4*t)*t), rim = t*t*(0.026*Math.max(0,Math.cos(a-0.9))**4+0.004*Math.sin(a*4)), fold = (1-t)**6;
    P.push(r*Math.cos(a)+0.011*fold,LONG*t+rim-0.004*fold,r*Math.sin(a)); T.push(0.08+0.52*u,0.05+0.75*t);
  } for (let j=0;j<rows;j++) for (let k=0;k<round;k++) { const a = j*wide+k, b = a+wide; I.push(a,b,a+1,a+1,b,b+1); } return shaped(P,T,I);
}
// A sack with its rim rolled down, a little lopsided, and the heap that stands in it.
const POKE = [[0.17,0],[0.215,0.03],[0.225,0.16],[0.215,0.3],[0.205,0.42],[0.215,0.475],[0.235,0.485],[0.245,0.455],[0.235,0.425]];
function poke() {
  const g = new THREE.LatheGeometry(POKE.map(p=>new THREE.Vector2(...p)),20), p = g.attributes.position; for (let i=0;i<p.count;i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z,x), k = 1+0.035*Math.sin(3*a+9*y)+0.018*Math.sin(7*a-14*y); p.setXYZ(i,x*k,y+0.01*Math.sin(2*a+1)*(y/0.48),z*k*0.86); } g.computeVertexNormals(); return g;
}
const HEAP = 0.2, crown = r => 0.455+0.075*Math.cos(Math.min(1,r/HEAP)*PI/2);
function mound() { const g = new THREE.CircleGeometry(HEAP+0.012,20,0,2*PI).rotateX(-PI/2), rings = [0.35,0.7,1], P = [0,crown(0),0], T = [0.5,0.5], I = []; g.dispose(); rings.forEach((k,j)=>{ for (let i=0;i<=18;i++) { const a = 2*PI*i/18, r = k*(HEAP+0.012); P.push(r*Math.cos(a),crown(r),0.86*r*Math.sin(a)); T.push(0.5+0.5*k*Math.cos(a),0.5+0.5*k*Math.sin(a)); if (i<18) { const q = 1+19*j+i; if (j) I.push(q-19,q-18,q,q-18,q+1,q); else I.push(0,q+1,q); } } }); return shaped(P,T,I); }
// The glass with facets out of which half the country drank: nine or ten of them, and a smooth band at the rim.
function tumbler() { const g = new THREE.LatheGeometry([[0,0.004],[0.026,0.004],[0.028,0],[0.035,0.07],[0.0365,0.072],[0.037,0.094],[0.0345,0.094],[0.032,0.03]].map(p=>new THREE.Vector2(...p)),12).toNonIndexed(); g.computeVertexNormals(); return g; }
const PLAIN = [[-0.1,1]], ROUND = [[-0.4,0.62],[-0.15,1],[0.18,0.8]], plate = () => new THREE.PlaneGeometry(1,1), pan = () => new THREE.CircleGeometry(0.5,16).rotateX(-PI/2);
export const SEED_SHAPES = { kernel:() => kernel(4,PLAIN),twist:() => twist(12,3),poke,mound,tumbler,seedpan:pan,seedtag:plate };
export const FINE_SEEDS = { ...SEED_SHAPES,kernel:() => kernel(10,ROUND),twist:() => twist(44,12) };

// Many seeds, painted: what is under those that really lie there. And the price.
function painted() {
  const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 640; const c = canvas.getContext('2d'); let n = 7; const pick = () => (n = n*16807%2147483647)/2147483647; c.fillStyle = '#0c0b0a'; c.fillRect(0,0,512,640); c.save(); c.beginPath(); c.rect(0,0,512,512); c.clip();
  for (let i=0;i<2600;i++) { c.save(); c.translate(512*pick(),512*pick()); c.rotate(6.3*pick()); const l = 9+3*pick(), g = Math.floor(22+22*pick()); c.fillStyle = `rgb(${g+3},${g+1},${g})`; c.beginPath(); c.moveTo(l,0); c.quadraticCurveTo(0,-l*0.62,-l*0.9,0); c.quadraticCurveTo(0,l*0.62,l,0); c.fill(); if (pick()<0.75) { c.strokeStyle = 'rgba(176,168,150,.55)'; c.lineWidth = 0.9; for (const s of [-1,0,1]) { c.beginPath(); c.moveTo(l*0.8,0); c.quadraticCurveTo(0,s*l*0.36,-l*0.75,0); c.stroke(); } } c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(l,0); c.quadraticCurveTo(0,l*0.62,-l*0.9,0); c.stroke(); c.restore(); } c.restore();
  c.fillStyle = '#d9cdaf'; c.fillRect(0,512,512,128); c.fillStyle = '#26324e'; c.textAlign = 'center'; c.fillStyle = '#26324e'; c.font = font(78,800); c.fillText('1 leu paharu’',256,602,480); const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; return map;
}
export function seedMaterials(make = surface) {
  const sheet = { value:painted() }, declare = 'uniform sampler2D seedsheet;', uniforms = { seedsheet:sheet };
  return {
    hull:make({ rough:0.5,age:'float ring = abs(fract(vFace.x*5.0+0.25)-0.5)*2.0; paint = mix(paint,vec3(0.42,0.39,0.33),0.72*smoothstep(0.62,0.85,ring)*smoothstep(0.02,0.2,vFace.y)*(1.0-smoothstep(0.8,0.98,vFace.y)));' }),
    heap:make({ rough:0.75,declare,uniforms,age:'paint *= pow(texture2D(seedsheet,vec2(vFace.x,0.2+0.8*vFace.y)).rgb,vec3(2.2))*1.25;' }),
    seedcard:make({ rough:0.9,declare,uniforms,age:'paint *= pow(texture2D(seedsheet,vec2(vFace.x,0.2*vFace.y)).rgb,vec3(2.2));' }),
    stacan:Object.assign(make({ rough:0.05,color:'#dfe9e6',transparent:true,depthWrite:false,side:THREE.DoubleSide,age:'float rim = 1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))); diffuseColor.a = 0.16+0.6*rim*rim;' }),{ userData:{ noShadow:true } })
  };
}
export const cornetMaterials = make => ({ ...seedMaterials(make),gazeta:flowerMaterials(make).gazeta });

const TONES = ['#1b1917','#24211e','#2b2724'], e = new THREE.Euler(), v = new THREE.Vector3();
const grain = (stock,at,pick,flat = 0.5,size = 0.0125) => stock.add('kernel','hull',at,[size,size,size],TONES[Math.floor(3*pick())],[flat*(pick()-0.5),6.3*pick(),flat*(pick()-0.5)]);
// A cornet with its tip at `at`, leaning by `lean` about x and z. `full` is how much is still in it: 1 is heaped over the rim. `many` seeds lie on top.
export function drawCornet(stock,at,[rx,rz] = [0,0],full = 1,many = 14,pick = Math.random,turn = 0) {
  const rot = [rx,turn,rz]; e.set(...rot); stock.add('twist','gazeta',at,[1,1,1],'#ffffff',rot); if (full<=0) return; const t = 0.3+0.68*full, r = 0.93*WIDE*t, put = (x,y,z) => { v.set(x,y,z).applyEuler(e); return [at[0]+v.x,at[1]+v.y,at[2]+v.z]; };
  stock.add('seedpan','heap',put(0,LONG*t,0),[2*r,1,2*r],'#ffffff',rot); for (let i=0;i<many;i++) { const d = r*0.95*Math.sqrt((i+0.5)/many), a = i*TURN; grain(stock,put(d*Math.cos(a),LONG*t+0.004+0.011*full*(1-(d/r)**2),d*Math.sin(a)),pick); }
}
export function cornetOf(full,Stock,materials) { let n = 3; const stock = new Stock(materials,FINE_SEEDS), g = new THREE.Group(), pick = () => (n = n*16807%2147483647)/2147483647; drawCornet(stock,[0,0,0],[0,0],full,34,pick); stock.build(g); return g; }
// Her glass, full or empty, standing on 0.
export function glassOf(Stock,materials,full) { let n = 5; const stock = new Stock(materials,FINE_SEEDS), g = new THREE.Group(), pick = () => (n = n*16807%2147483647)/2147483647; stock.add('tumbler','stacan',[0,0,0],[1,1,1],'#ffffff'); if (full) { stock.add('seedpan','heap',[0,0.076,0],[0.066,1,0.066],'#ffffff'); for (let i=0;i<30;i++) { const d = 0.031*Math.sqrt((i+0.5)/30), a = i*TURN; grain(stock,[d*Math.cos(a),0.08+0.012*(1-(d/0.031)**2),d*Math.sin(a)],pick); } } stock.build(g); return g; }

// Where the sacks stand, seen by a customer, and where her glass is stuck into the left one when nobody buys.
export const SACKS = [[-0.4,-0.33],[0.36,-0.31]], GLASS = [-0.33,0.485,-0.42];
export function laySeeds(stock,{ y },pick) {
  SACKS.forEach(([x,z],i)=>{
    stock.add('poke','linen',[x,y,z],[1,1,1],['#b09a70','#a08c66'][i],[0,1.7*i,0]); stock.add('mound','heap',[x,y,z],[1,1,1],['#ffffff','#d8cfc4'][i]);
    for (let k=0;k<120;k++) { const r = 0.195*Math.sqrt((k+0.5)/120), a = k*TURN; grain(stock,[x+r*Math.cos(a),y+crown(r)+0.003,z+0.86*r*Math.sin(a)],pick,0.7,0.0135); }
  });
  // A second glass stands in the other sack, and the box holds what she has ready.
  stock.add('tumbler','stacan',[0.41,y+0.505,-0.35],[1,1,1],'#ffffff',[0.12,0,-0.2]);
  const X = -0.02, Z = 0.17, W = 0.46, D = 0.24, H = 0.17; stock.box('cardboard',[X,y+0.004,Z],[W,0.008,D],'#8f7448'); for (const s of [-1,1]) { stock.box('cardboard',[X+s*W/2,y+H/2,Z],[0.006,H,D],'#a98a5c'); stock.box('cardboard',[X,y+H/2,Z+s*D/2],[W,H,0.006],'#a98a5c'); } stock.box('cardboard',[X,y+H-0.016,Z-D/2-0.045],[W,0.005,0.1],'#b2946a',[-0.55,0,0]);
  for (let i=0;i<8;i++) { const x = X+(i%4-1.5)*0.108, z = Z+(i<4 ? -0.055 : 0.055); drawCornet(stock,[x,y+0.045+0.01*pick(),z],[0.16*(pick()-0.4),0.2*(pick()-0.5)],0.95+0.05*pick(),13,pick,6.3*pick()); }
  stock.box('cardboard',[X,y+0.075,Z+D/2+0.034],[0.3,0.078,0.004],'#d9cdaf',[-0.42,0,0]); stock.add('seedtag','seedcard',[X,y+0.0759,Z+D/2+0.0362],[0.292,0.073,1],'#ffffff',[-0.42,0,0]);
  // What fell beside the glass.
  for (let k=0;k<26;k++) grain(stock,[1.1*(pick()-0.5),y+0.004,0.16*pick()+(k%2 ? 0.34 : 0)*(pick()-0.2)],pick,0.1);
  return Object.assign([{ id:CORNET.id,row:0,x:X,y:y+0.17,z:Z+0.03,w:W,h:0.3 }],{ seen:{ eye:[1.3,1.42],aim:[0.5,-0.12],fov:48 } });
}
