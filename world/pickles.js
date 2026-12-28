// What the lady with the pickles has on her counter (stall-goods.js): a jar of cucumbers, a tea mushroom, oil in a bottle of lemonade, and what one needs to close five jars for her (../pickling.js, pickle-plan.js). Drawn once for the stall, for flat 79 and for the inventory.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { steps, tint } from './car.js';
import { TAU, ball, lathe, made, tube } from './kitchenware.js';
import { CUCUMBER, CUCUMBERS, LAYERS, LEMONADE, MUSHROOM } from './stall-goods.js';
import { BENCH, BOWLS, HERS, JAR, JARS, KEY, LIDS, SHEET, bowlAt, rowAt } from './pickle-plan.js';

const ring = (r,thick,y,n = 34) => new THREE.TorusGeometry(r,thick,6,n).rotateX(Math.PI/2).translate(0,y,0), HAND = '"Segoe Print","Bradley Hand","Comic Sans MS","Marker Felt",cursive', PALE = '#c3d2c4';
// Glass is seen where it turns away from the eye. In flat 79 `age` does that, and here a few lines of the same.
const RIM = 'float rim = 1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))); diffuseColor.a = 0.09+0.5*rim*rim;';
export const plain = ({ metal = 0,rough = 0.6,picture,age,...more } = {}) => { const m = new THREE.MeshStandardMaterial({ roughness:rough,metalness:metal,...(picture && { map:picture }),...more }); if (age) { m.onBeforeCompile = shader => { shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',age+'\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => age; } return m; };
const glassy = make => { const m = make({ rough:0.05,color:PALE,transparent:true,depthWrite:false,side:THREE.DoubleSide,age:RIM }); m.userData.noShadow = true; return m; };
const wet = (make,color,much) => { const m = make({ rough:0.05,color,transparent:true,depthWrite:false,age:`diffuseColor.a = ${much.toFixed(2)};` }); m.userData.noShadow = true; return m; };
const clear = (g,points,material,order) => { const m = new THREE.Mesh(lathe(points,36),material); m.renderOrder = order; g.add(m); return m; };
// A jar with a shoulder: how wide, how high, and its neck. It stands on 0.
const profile = (r,h,n) => [[0,0.003],[r*0.86,0.001],[r,0.01],[r,h*0.72],[r*0.97,h*0.78],[n*1.03,h*0.91],[n,h*0.93],[n,h*0.955],[n+0.003,h*0.965],[n+0.003,h*0.985],[n,h]];
function lidOf(n,tone = '#b99a4a') { return [...tint(tone,lathe([[0,0.002],[n*0.8,0.002],[n*0.86,0.0035],[n+0.0045,0.003],[n+0.0055,0.001],[n+0.0055,-0.008]],34),lathe([[n+0.0045,-0.008],[n+0.0045,0],[0,0]],34)),...tint('#d8c07a',ring(n*0.62,0.0007,0.0025))]; }

// --- What goes into a jar ---
const bend = (g,much,long) => { const p = g.attributes.position; for (let i=0;i<p.count;i++) { const y = p.getY(i); p.setX(i,p.getX(i)+much*(1-(2*y/long)**2)); } g.computeVertexNormals(); return g; };
// Bumps all over, paler at the end where the flower was.
export function cucumber(long = 0.125,r = 0.0185,seed = 0) {
  const g = new THREE.SphereGeometry(1,18,22), p = g.attributes.position, c = new Float32Array(3*p.count), a = new THREE.Color('#5c6a22'), b = new THREE.Color('#97994a'), t = new THREE.Color(); for (let i=0;i<p.count;i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.sign(y)*Math.abs(y)**1.0, w = (1-Math.abs(y)**3.2)**0.5/Math.max(0.2,Math.hypot(x,z)), bump = 1+0.055*Math.max(0,Math.sin(17*y+seed+3*Math.atan2(z,x))*Math.sin(5*Math.atan2(z,x)+seed)); p.setXYZ(i,x*r*w*bump*Math.min(1,Math.hypot(x,z)*5),k*long/2,z*r*w*bump*Math.min(1,Math.hypot(x,z)*5)); t.lerpColors(a,b,Math.max(0,Math.min(1,0.25+0.4*Math.sin(4*Math.atan2(z,x)+seed)+0.6*Math.max(0,y)))); t.toArray(c,3*i); }
  g.setAttribute('color',new THREE.BufferAttribute(c,3)); return bend(g,0.007*Math.sin(seed*2.1),long);
}
const at = (g,[x,y,z],[a,b,c] = [0,0,0]) => g.rotateX(a).rotateY(b).rotateZ(c).translate(x,y,z), few = (n,f) => Array.from({ length:n },(_,i)=>f(i)).flat();
const leaf = (long,wide) => { const g = new THREE.PlaneGeometry(wide,long,6,10), p = g.attributes.position; for (let i=0;i<p.count;i++) { const v = p.getY(i)/long+0.5, u = p.getX(i)/wide*2, w = Math.sin(Math.PI*v**0.8)**0.8*(1+0.06*Math.sin(46*v)); p.setXYZ(i,u*wide/2*w,p.getY(i),-0.1*wide*u*u); } g.computeVertexNormals(); return g; };
const both = g => { const back = g.clone(), i = back.index; for (let k=0;k<i.count;k+=3) { const a = i.getX(k); i.setX(k,i.getX(k+1)); i.setX(k+1,a); } back.computeVertexNormals(); return [g,back]; };
const PIECES = {
  garlic:n=>tint('#e9e2cf',at(new THREE.SphereGeometry(0.0085,12,9).scale(0.8,1.25,0.95),[0,0,0],[1.2,n,0.4*n])),
  horseradish:n=>tint(n%2 ? '#d9cba4' : '#cdbd92',at(new THREE.CylinderGeometry(0.0055,0.0045,0.055,9),[0,0,0],[Math.PI/2-0.08,0.8*n,0])),
  cherry:n=>[...tint('#3f6a26',...both(leaf(0.066,0.032)).map(g=>at(g,[0,0,0],[0,0,0.25*n]))),...tint('#8a9a55',at(new THREE.CylinderGeometry(0.0007,0.0009,0.085,5),[0,-0.012,0.0004],[0,0,0.25*n]))],
  dill:n=>[...tint('#8a8240',at(new THREE.CylinderGeometry(0.0011,0.0015,0.06,5),[0,-0.028,0])),...tint('#a59544',...few(9,i=>{ const a = i*TAU/9+n, x = 0.02*Math.cos(a), z = 0.02*Math.sin(a); return [new THREE.CylinderGeometry(0.0004,0.0004,0.024,4).translate(0,0.012,0).rotateX(1.05).rotateY(Math.PI/2-a).translate(0,0,0),...few(4,k=>[ball(0.0023,x+0.0042*Math.cos(k*1.7+a),0.0115+0.001*k,z+0.0042*Math.sin(k*1.7+a),[1,0.7,1],6)])]; }))],
  pepper:n=>[...tint('#b3180f',bend(new THREE.SphereGeometry(1,14,16).scale(0.0082,0.034,0.0082),0.008,0.068).rotateZ(1.35).rotateY(n)),...tint('#4d6a2a',at(new THREE.CylinderGeometry(0.0013,0.002,0.016,6),[-0.036*Math.cos(n),0.011,0.036*Math.sin(n)],[0,0,0.7]))],
  tomatoes:n=>{ const g = new THREE.SphereGeometry(0.0232,20,14).scale(1,0.86,1); return [...tint(['#7f9a3c','#8fa548','#a3a94e','#759236'][n%4],at(g,[0,0,0],[0.5*Math.sin(n*2.2),n*1.3,0.5*Math.cos(n*1.7)])),...tint('#5b6a2c',at(new THREE.SphereGeometry(0.0042,7,5).scale(1.4,0.35,1.4),[0.004*Math.sin(n),0.0196,0.004*Math.cos(n)]))]; }
};
export function piece(kind,n = 0,make = plain) { const g = new THREE.Group(); g.name = kind; made(g,PIECES[kind](n),make({ rough:kind==='tomatoes' || kind==='pepper' ? 0.3 : 0.65 })); return g; }
// Where a thing lies in the jar when `list` is in there already: [x, y, z] and how it is turned. The tomatoes come eight at a time.
export function lies(list,kind,i = 0) {
  const n = list.indexOf('tomatoes'), low = n<0, m = low ? list.length : list.length-n-1, a = 2.4*list.length+i*2.1, up = low ? 0.012+0.006*m : 0.158+0.005*m;
  if (kind==='tomatoes') { const row = Math.floor(i/3), base = 0.03+0.004*Math.min(3,low ? m : 3), t = i*TAU/3+row*1.05; return row<2 ? { at:[0.0335*Math.cos(t),base+0.042*row,0.0335*Math.sin(t)],turn:[0,0,0] } : { at:[0.027*Math.cos(i*Math.PI+0.4),base+0.081,0.027*Math.sin(i*Math.PI+0.4)],turn:[0,0,0] }; }
  if (kind==='cherry') return { at:[0.0545*Math.sin(2.75),low ? 0.05 : 0.12,0.0545*Math.cos(2.75)],turn:[0,2.75,0] }; if (kind==='garlic') return { at:[0.03*Math.cos(a),up,0.03*Math.sin(a)],turn:[0,0,0] }; if (kind==='dill') return { at:[0.012*Math.cos(a),low ? 0.05 : 0.152,0.012*Math.sin(a)],turn:[0,a,0] }; if (kind==='pepper') return { at:[0.012*Math.cos(a),up,0.012*Math.sin(a)],turn:[0,a,0] }; return { at:[0.012*Math.cos(a),up-0.002,0.012*Math.sin(a)],turn:[0,a,0] };
}
export const COUNT = { garlic:3,horseradish:2,cherry:1,dill:1,pepper:1,tomatoes:8 };

// --- The five jars ---
function label(text) { const c = Object.assign(document.createElement('canvas'),{ width:256,height:128 }), x = c.getContext('2d'); x.fillStyle = '#e8e0c6'; x.fillRect(0,0,256,128); x.fillStyle = '#4a4a4e'; x.font = `600 46px ${HAND}`; x.textAlign = 'center'; x.fillText(text,128,78); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; return map; }
export function workJar(who) {
  const g = new THREE.Group(), { r,h,neck } = JAR; g.name = 'jar'; const inside = new THREE.Group(), brine = clear(g,[[0,0.005],[r-0.004,0.007],[r-0.003,h*0.72],[neck,h*0.9],[0,h*0.9]],wet(plain,'#c9cf8a',0.26),1); g.add(inside); clear(g,profile(r,h,neck),glassy(plain),3); const lid = new THREE.Group(); made(lid,lidOf(neck+0.003),plain({ rough:0.34,metal:0.55 })); lid.position.y = h; g.add(lid);
  if (who) { const wide = 1.15, tag = new THREE.Mesh(new THREE.CylinderGeometry(r+0.0006,r+0.0006,0.036,18,1,true,-wide/2,wide),new THREE.MeshStandardMaterial({ map:label(who),roughness:0.9 })); tag.position.y = h*0.4; g.add(tag); }
  const crack = new THREE.Group(); made(crack,tint('#f4fbf4',...[0,1,2].map(k=>tube(steps(7).map(t=>[(r+0.0006)*Math.sin(0.2+0.5*k*t+0.12*Math.sin(9*t+k)),h*(0.7-t*(0.5-0.1*k)),(r+0.0006)*Math.cos(0.2+0.5*k*t+0.12*Math.sin(9*t+k))]),0.0007,false,4,3))),plain({ rough:0.2 })); g.add(crack); crack.visible = false;
  Object.assign(g.userData,{ inside,brine,lid,crack,full:0 }); level(g,0); lid.visible = false; return g;
}
export function level(jar,much) { const { brine } = jar.userData; brine.visible = much>0.02; brine.scale.y = Math.max(0.02,much); jar.userData.full = much; }
export function put(jar,list,kind) { for (let i=0;i<COUNT[kind];i++) { const o = piece(kind,i+list.length), { at:p,turn } = lies(list,kind,i); o.position.set(...p); o.rotation.set(...turn); jar.userData.inside.add(o); } }
export function empty(jar) { const { inside,lid,crack } = jar.userData; for (const o of [...inside.children]) { o.traverse(m=>{ m.geometry?.dispose(); m.material?.dispose(); }); o.removeFromParent(); } lid.visible = crack.visible = false; level(jar,0); }
// As the sheet wants it.
export const asWritten = jar => [...(jar.bottom ?? ['horseradish','garlic']),'tomatoes',...(jar.top ?? ['dill','pepper'])];
export function fill(jar,list) { empty(jar); list.forEach((kind,i)=>put(jar,list.slice(0,i),kind)); level(jar,1); jar.userData.lid.visible = true; }

// --- The sheet ---
// Out of a school exercise book, with squares. In ink what the mother-in-law wrote, in pencil what became of it, and once she has answered.
let page = null;
export function sheet() {
  if (page) return page; const c = Object.assign(document.createElement('canvas'),{ width:768,height:1036 }), x = c.getContext('2d'); x.fillStyle = '#ece3c8'; x.fillRect(0,0,768,1036); x.strokeStyle = 'rgba(86,120,160,0.32)'; x.lineWidth = 1.5; for (let i=0;i<768;i+=32) { x.beginPath(); x.moveTo(i,0); x.lineTo(i,1036); x.stroke(); } for (let i=0;i<1036;i+=32) { x.beginPath(); x.moveTo(0,i); x.lineTo(768,i); x.stroke(); }
  for (const [a,b,r] of [[610,890,70],[120,960,44],[660,160,30]]) { const g = x.createRadialGradient(a,b,r*0.5,a,b,r); g.addColorStop(0,'rgba(150,130,60,0.16)'); g.addColorStop(0.9,'rgba(140,116,50,0.22)'); g.addColorStop(1,'rgba(140,116,50,0)'); x.fillStyle = g; x.fillRect(a-r,b-r,2*r,2*r); }
  const ink = '#25307a', lead = '#5c5b5a', says = (text,a,b,size,tone,turn = 0) => { x.save(); x.translate(a,b); x.rotate(turn); x.fillStyle = tone; x.font = `${tone===ink ? 700 : 500} ${size}px ${HAND}`; x.fillText(text,0,0); x.restore(); }, line = (tone,w,...p) => { x.strokeStyle = tone; x.lineWidth = w; x.beginPath(); p.forEach(([a,b],i)=>i ? x.lineTo(a,b) : x.moveTo(a,b)); x.stroke(); };
  x.textAlign = 'left'; says('Pătlăgele verzi',150,96,58,ink,-0.01); line(ink,4,[150,116],[590,110]);
  says('Pe fund:  hrean, usturoi,',52,196,44,ink); says('frunză de vișin',196,256,44,ink); line(lead,5,[186,246],[560,238]); line(lead,4,[190,254],[552,250]); says('nu trebuie',568,214,32,lead,-0.12); says('ba trebuie!',566,268,30,ink,-0.08); says('NU',600,322,40,lead,0.06);
  says('Pătlăgele – pînă la umăr.',52,386,44,ink); says('Deasupra:  mărar, o chiparcă.',52,462,44,ink); says('Capacu’:  3 ture.',52,556,44,ink); says('La 4 crapă!',420,560,40,ink,-0.05); line(ink,4,[420,574],[640,564]);
  line(lead,3,[60,628],[700,620]); says('nepotu’  –  fără chiparcă',70,700,40,lead,-0.01); says('cumătra  –  fără usturoi',70,768,40,lead,0.005); says('finu’  –  chiparcă de 2 ori',70,836,40,lead,-0.008); says('(plînge = mai strînge)',300,930,32,lead,-0.03);
  page = new THREE.CanvasTexture(c); page.colorSpace = THREE.SRGBColorSpace; page.anisotropy = 8; return page;
}
export function sheetOf(make = plain) { const g = new THREE.PlaneGeometry(SHEET.w,SHEET.h,8,10), p = g.attributes.position; for (let i=0;i<p.count;i++) { const u = p.getX(i)/SHEET.w, v = p.getY(i)/SHEET.h; p.setZ(i,0.006*Math.cos(5*u)+0.012*Math.max(0,-v-0.25)*(1+u)); } g.translate(0,SHEET.h/2,0); g.computeVertexNormals(); const m = new THREE.Mesh(g,make({ rough:0.92,picture:sheet(),side:THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.name = 'sheet'; return m; }

// --- For sale ---
export const BIG = { r:0.077,h:0.24,neck:0.044 };
// The mushroom: how thick a layer is, and where the tea ends.
const LAYER = 0.0075, TEA = 0.168;
export const THINGS = {
  // Four stand and two lie on them, and the last one one gets is the one in the middle at the bottom.
  [CUCUMBER.id](make = plain) {
    const g = new THREE.Group(), { r,h,neck } = BIG; g.name = 'cucumbers'; for (let i=0;i<CUCUMBERS;i++) { const one = new THREE.Group(), lying = i<2, t = i*TAU/4+0.5; one.name = 'cucumber'; const m = new THREE.Mesh(lying ? cucumber(0.112,0.0185,i+1).rotateZ(Math.PI/2) : cucumber(0.13+0.004*(i%3),0.0195,i+1),make({ rough:0.34 })); m.material.vertexColors = true; m.castShadow = true; one.add(m); one.position.set(...(lying ? [0.004,0.158+0.032*(1-i),i ? 0.018 : -0.012] : [0.043*Math.cos(t),0.074,0.043*Math.sin(t)])); one.rotation.set(0,lying ? 0.5+1.2*i : t,lying ? 0.05 : 0.07); g.add(one); }
    made(g,[...few(5,i=>PIECES.garlic(i).map(o=>o.translate(0.05*Math.cos(i*2.1),0.012+0.002*i,0.05*Math.sin(i*2.1)))),...PIECES.dill(1).map(o=>o.rotateX(2.6).translate(0.01,0.035,0.05)),...PIECES.horseradish(1).map(o=>o.translate(0,0.012,0))],make({ rough:0.6 }));
    const brine = clear(g,[[0,0.005],[r-0.004,0.008],[r-0.003,h*0.72],[neck*1.1,h*0.86],[0,h*0.86]],wet(make,'#b9b660',0.4),1); brine.name = 'brine'; clear(g,profile(r,h,neck),glassy(make),3); const lid = new THREE.Group(); lid.name = 'lid'; made(lid,lidOf(neck+0.003),make({ rough:0.34,metal:0.5 })); lid.position.y = h; g.add(lid); return g;
  },
  // It lies on the tea like a pancake, with threads hanging from it, under gauze and a rubber band.
  [MUSHROOM.id](make = plain) {
    const g = new THREE.Group(), { r,h,neck } = BIG; g.name = 'mushroom'; const tea = clear(g,[[0,0.005],[r-0.004,0.008],[r-0.003,TEA],[0,TEA]],wet(make,'#9a5a1c',0.42),1); tea.name = 'tea'; const swims = new THREE.Group(); swims.name = 'swims'; g.add(swims);
    for (let k=0;k<=LAYERS;k++) { const R = (r-0.006)*(1-0.03*(k%3)), shape = lathe([[0,0],[R*0.6,-0.0006],[R*0.94,0.0004],[R,LAYER*0.5],[R*0.94,LAYER*0.95],[R*0.5,LAYER],[0,LAYER*0.9]],34), p = shape.attributes.position; for (let i=0;i<p.count;i++) { const a = Math.atan2(p.getZ(i),p.getX(i)), d = Math.hypot(p.getX(i),p.getZ(i))/R; p.setY(i,p.getY(i)+0.0022*d*d*Math.sin(3*a+2*k)); } shape.computeVertexNormals(); const one = new THREE.Group(); one.name = 'layer'; made(one,[...tint(k%2 ? '#d8bf92' : '#cdb081',shape),...(k ? [] : tint('#8a5a2c',...few(9,i=>[tube([[0.05*Math.cos(i*2.4)*(0.4+0.07*i),0.001,0.05*Math.sin(i*2.4)*(0.4+0.07*i)],[0.047*Math.cos(i*2.4)*(0.4+0.07*i),-0.016-0.003*(i%4),0.05*Math.sin(i*2.4+0.2)*(0.4+0.07*i)],[0.05*Math.cos(i*2.4+0.2)*(0.4+0.07*i),-0.03-0.004*(i%5),0.048*Math.sin(i*2.4)*(0.4+0.07*i)]],0.0009,false,4,3)])))],make({ rough:0.28 })); one.position.y = -k*LAYER; one.visible = k<2; swims.add(one); }
    swims.position.y = TEA-LAYER; clear(g,profile(r,h,neck),glassy(make),3);
    const cloth = lathe([[0,h+0.003],[neck*0.8,h+0.002],[neck+0.005,h-0.001],[neck+0.006,h-0.016],[neck+0.019,h-0.036]],48), q = cloth.attributes.position; for (let i=0;i<q.count;i++) { const low = Math.max(0,(h-0.016-q.getY(i))/0.02), a = Math.atan2(q.getZ(i),q.getX(i)), k = 1+0.1*low*Math.sin(11*a)+0.05*low*Math.sin(5*a+1); q.setXYZ(i,q.getX(i)*k,q.getY(i)-0.006*low*Math.sin(4*a),q.getZ(i)*k); } cloth.computeVertexNormals(); made(g,[...tint('#ddd8c8',...both(cloth)),...tint('#b0382c',ring(neck+0.0068,0.0016,h-0.0155))],make({ rough:0.95 })); return g;
  },
  [LEMONADE.id](make = plain) {
    const g = new THREE.Group(), way = [[0,0.004],[0.028,0.001],[0.0315,0.008],[0.0315,0.145],[0.027,0.17],[0.0145,0.205],[0.0125,0.225],[0.0125,0.246],[0.0145,0.248],[0.0145,0.255],[0.0125,0.257]]; g.name = 'lemonade'; const oil = clear(g,[[0,0.006],[0.0285,0.008],[0.0285,0.144],[0.0245,0.169],[0.0125,0.203],[0,0.203]],wet(make,'#d9a41e',0.72),1); oil.name = 'oil'; clear(g,way,glassy(make),3);
    const cork = new THREE.Group(); cork.name = 'cork'; made(cork,tint('#cfc7b0',new THREE.CylinderGeometry(0.0118,0.0105,0.02,12).translate(0,0.259,0),ball(0.012,0,0.268,0,[1,0.5,1],10)),make({ rough:0.95 })); g.add(cork);
    const tag = new THREE.Mesh(new THREE.CylinderGeometry(0.0322,0.0322,0.07,30,1,true).rotateY(Math.PI/2).translate(0,0.085,0),make({ rough:0.7,picture:lemons() })); g.add(tag); return g;
  }
};
let printed = null;
function lemons() {
  if (printed) return printed; const c = Object.assign(document.createElement('canvas'),{ width:1024,height:352 }), x = c.getContext('2d'); x.fillStyle = '#e9d9a2'; x.fillRect(0,0,1024,352); x.fillStyle = '#2f7a46'; x.fillRect(0,0,1024,34); x.fillRect(0,318,1024,34);
  for (const at of [256,768]) { x.save(); x.translate(at,0); x.fillStyle = '#e8b91e'; for (const [a,b,k] of [[-96,96,1],[92,104,0.9]]) { x.beginPath(); x.ellipse(a,b,46*k,34*k,-0.3,0,TAU); x.fill(); } x.fillStyle = '#4b8a35'; x.beginPath(); x.ellipse(-30,82,34,13,0.5,0,TAU); x.fill(); x.fillStyle = '#a3271c'; x.textAlign = 'center'; x.font = '900 84px Georgia,serif'; x.fillText('Limonad',0,212); x.fillStyle = '#3a3324'; x.font = '600 30px Georgia,serif'; x.fillText('băutură răcoritoare · 0,5 l',0,266); x.restore(); }
  x.fillStyle = 'rgba(190,150,50,0.35)'; x.beginPath(); x.ellipse(420,280,90,50,0.2,0,TAU); x.fill(); printed = new THREE.CanvasTexture(c); printed.colorSpace = THREE.SRGBColorSpace; return printed;
}
// What is left of the cucumbers: the jar, and later in the inventory nothing but that.
export function emptyJar(make = plain) { const g = new THREE.Group(); clear(g,profile(BIG.r,BIG.h,BIG.neck),glassy(make),3); made(g,tint('#aebfb0',ring(BIG.neck+0.002,0.0016,BIG.h-0.004),ring(BIG.r*0.9,0.0014,0.004)),make({ rough:0.1 })); return g; }
// The key for the lids, seen from above: a steel cup, a knob, and an arm with a wooden grip that goes around.
export function lidKey() { const g = new THREE.Group(); g.name = 'key'; made(g,[...tint('#8f8f8a',lathe([[0.047,0],[0.05,0.002],[0.05,0.026],[0.034,0.034],[0,0.036]],30),new THREE.BoxGeometry(0.018,0.007,0.098).translate(0,0.039,0.044)),...tint('#6a6a66',new THREE.CylinderGeometry(0.009,0.011,0.022,14).translate(0,0.046,0)),...tint('#8c4a24',new THREE.CylinderGeometry(0.0125,0.0105,0.05,14).translate(0,0.068,0.086),ball(0.0125,0,0.093,0.086,[1,0.5,1],12))],plain({ rough:0.4,metal:0.3 })); return g; }

// The jug with the brine. `lip` is where it runs out when it is tipped by `r`, and `stream` hangs from there, straight down.
export function jug() {
  const g = new THREE.Group(), out = new THREE.Group(); out.name = 'jug'; made(g,[...tint('#d8d2c2',lathe([[0,0],[0.045,0.001],[0.054,0.01],[0.056,0.07],[0.045,0.105],[0.05,0.125],[0.0485,0.125],[0.043,0.105],[0.053,0.07],[0.05,0.012],[0,0.008]],30),tube([[-0.05,0.11,0],[-0.088,0.1,0],[-0.09,0.055,0],[-0.054,0.03,0]],0.0055),tube([[0.044,0.108,0],[0.056,0.121,0],[0.064,0.127,0]],0.009)),...tint('#26407c',ring(0.0495,0.0018,0.125))],plain({ rough:0.25 }));
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.004,0.0028,1,8,1,true).translate(0,-0.5,0),wet(plain,'#c9cf8a',0.7)); stream.visible = false; out.add(g,stream);
  Object.assign(out.userData,{ tip:r=>g.rotation.set(0,0,r),stream,lip:r=>[0.066*Math.cos(r)-0.127*Math.sin(r),0.066*Math.sin(r)+0.127*Math.cos(r)] }); return out;
}
// Drops out of a lid that is not tight, for a jar that stands on its head.
export function weeping() { const g = new THREE.Group(), drop = new THREE.SphereGeometry(0.0034,8,8).scale(1,1.5,1), m = wet(plain,'#dfe3a8',0.85); for (let i=0;i<7;i++) g.add(new THREE.Mesh(drop,m)); const pool = new THREE.Mesh(new THREE.CircleGeometry(0.05,24).rotateX(-Math.PI/2).translate(0,0.0015,0),wet(plain,'#8e8a62',0.45)); g.add(pool); g.userData.step = t => { g.children.forEach((o,i)=>{ if (o===pool) return pool.scale.setScalar(Math.min(1,0.2+0.7*t)); const k = (1.7*t+i*0.37)%1, a = i*2.4; o.visible = 1.7*t>i*0.2; o.position.set(0.045*Math.cos(a),0.052*(1-k*k),0.045*Math.sin(a)); }); }; return g; }

// --- The stall ---
const FOR_SALE = [[MUSHROOM,-1.05,0.22,0.3,0.17,0.25],[CUCUMBER,-0.82,0.22,0,0.17,0.25],[LEMONADE,-0.63,0.25,0.15,0.08,0.27]];
export function layJars(stock,{ y }) {
  for (let i=0;i<6;i++) { const x = -1.5+0.18*i, tone = ['#5a6a2a','#a33a22','#7f8a3a'][i%3]; stock.add('tube','jar',[x,y+0.12,-0.31],[0.15,0.24,0.15],tone); stock.add('tube','metal',[x,y+0.255,-0.31],[0.095,0.03,0.095],'#b3aa8e'); }
  for (let i=0;i<3;i++) { const x = -1.52+0.13*i; stock.add('tube','jar',[x,y+0.13,0.2],[0.07,0.26,0.07],'#c99a2a'); stock.add('tube','enamel',[x,y+0.275,0.2],[0.03,0.03,0.03],['#a3271c','#26407c','#d8d3c6'][i]); }
  // Cheese in blocks on a tray, and more of it in a pot.
  stock.box('enamel',[1.04,y+0.015,-0.1],[0.6,0.03,0.5],'#d8d2c2'); for (let i=0;i<2;i++) for (let j=0;j<2;j++) for (let k=0;k<2-(i%2);k++) stock.box('enamel',[0.91+0.25*i,y+0.08+0.095*k,-0.21+0.23*j],[0.2,0.09,0.2],'#e3dfcc',[0,0.08*(i-j),0]); stock.add('tube','enamel',[1.5,y+0.12,-0.1],[0.27,0.24,0.27],'#4a6a8a'); stock.add('tube','enamel',[1.5,y+0.243,-0.1],[0.25,0.01,0.25],'#e3dfcc');
  for (const x of [-1.38,1.38]) { stock.add('tube','enamel',[x,0.3,0.74],[0.44,0.6,0.44],'#3a6a72'); stock.add('tube','fruit',[x,0.6,0.74],[0.4,0.02,0.4],'#6a7434'); }
  // The crate that is turned over, for the bowls.
  for (const z of [0.2,0.31,0.42]) stock.box('wood',[0.315,y+BENCH-0.006,z],[0.44,0.012,0.092],'#a08258'); for (const x of [0.11,0.52]) stock.box('wood',[x,y+BENCH/2-0.006,0.31],[0.014,BENCH-0.012,0.3],'#94764e');
  const wares = FOR_SALE.map(([w,x,z,,wide,h])=>({ id:w.id,row:0,x,y:y+h/2,z,w:wide,h })), base = stock.base.clone();
  return Object.assign(wares,{ seen:{ eye:[1.4,0.92],aim:[1.0,0.1],fov:42 },live(root) {
    const own = new THREE.Group(), jars = {}; own.applyMatrix4(base); root.add(own); own.name = 'jars'; for (const [w,x,z,turn] of FOR_SALE) { const one = THINGS[w.id](); one.position.set(x,y,z); one.rotation.y = turn; own.add(one); }
    // The front row of her jars, with tomatoes, peppers and cabbage in them, in as few pieces as they can be.
    const full = [], glasses = [], { r:R,h:H,neck:N } = BIG; for (let i=0;i<6;i++) { const X = -1.5+0.18*i, kind = i%3, all = kind===0 ? few(22,k=>tint(['#b8301a','#c23c1e','#a82a18'][k%3],ball(0.026,0.047*Math.cos(k*2.4+i)*(k%4 ? 1 : 0.2),0.032+0.0077*k,0.047*Math.sin(k*2.4+i)*(k%4 ? 1 : 0.2),[1,0.9,1],10))) : kind===1 ? few(14,k=>tint(k%3 ? '#8f9a3e' : '#b0521e',at(new THREE.SphereGeometry(1,10,12).scale(0.02,0.055,0.02),[0.047*Math.cos(k*2.4),k<8 ? 0.065 : 0.15,0.047*Math.sin(k*2.4)],[0.15*Math.sin(k),k,0.15*Math.cos(k)]))) : tint('#cfc79a',lathe([[0,0.008],[R-0.006,0.01],[R-0.004,H*0.7],[N,H*0.88],[0,H*0.88]],30)); full.push(...all.map(o=>o.translate(X,0,-0.12)),...lidOf(N+0.003,['#b99a4a','#8f8f8a','#b99a4a'][kind]).map(o=>o.translate(X,H,-0.12))); glasses.push(lathe(profile(R,H,N),30).translate(X,0,-0.12)); }
    const front = new THREE.Group(); made(front,full,plain({ rough:0.4 })); const panes = new THREE.Mesh(mergeGeometries(glasses),glassy(plain)); panes.renderOrder = 3; front.add(panes); front.position.y = y; own.add(front);
    JARS.forEach(j=>{ const one = workJar(j.label); jars[j.id] = one; own.add(one); });
    // The bowls, each with a heap of what one takes from it.
    BOWLS.forEach((kind,i)=>{ const g = new THREE.Group(), [x,up,z] = bowlAt(i), R = 0.061; g.name = 'bowl '+kind; made(g,[...tint(['#d8d2c2','#4a6a8a','#d8d2c2','#a3271c','#d8d2c2','#3a6a72'][i],lathe([[0,0.001],[R*0.55,0.001],[R*0.62,0.006],[R,0.042],[R+0.002,0.044]])),...tint('#e4e0d2',lathe([[R+0.001,0.044],[R-0.002,0.042],[R*0.6,0.009],[0,0.006]])),...tint('#1c2430',ring(R+0.001,0.0018,0.044))],plain({ rough:0.25 })); const many = { garlic:11,horseradish:8,cherry:6,dill:4,pepper:6,tomatoes:6 }[kind], all = []; for (let n=0;n<many;n++) { const a = n*2.4, d = kind==='tomatoes' ? n<4 ? 0.033 : 0.012 : 0.008+0.034*Math.sqrt(n/many)*(kind==='garlic' ? 1 : 0.55), h = kind==='tomatoes' ? n<4 ? 0.034 : 0.062 : 0.018+0.0028*(many-n)+(kind==='dill' ? 0.02 : 0); all.push(...PIECES[kind](n).map(o=>{ if (kind==='cherry' || kind==='dill') o.rotateX(kind==='cherry' ? -1.35 : -1.2).rotateY(n*1.1); return o.translate(d*Math.cos(a),h,d*Math.sin(a)); })); } made(g,all,plain({ rough:0.5 })); g.position.set(x,up,z); own.add(g); });
    const lids = new THREE.Group(); made(lids,few(7,i=>lidOf(JAR.neck+0.003).map(o=>o.translate(0.002*Math.sin(i*2),0.009+0.0055*i,0.002*Math.cos(i*3)))),plain({ rough:0.34,metal:0.55 })); lids.position.set(...LIDS); own.add(lids);
    // The sheet leans on a jar of plums.
    const paper = sheetOf(); paper.material.emissive.set('#2b261b'); paper.position.set(SHEET.x,y+0.002,SHEET.z); paper.rotation.x = -SHEET.lean; own.add(paper); const plums = new THREE.Group(); clear(plums,profile(0.07,0.2,0.042),glassy(plain),3); made(plums,[...tint('#4a2038',...few(26,i=>[ball(0.0195,0.045*Math.cos(i*2.4)*(i%4 ? 1 : 0.2),0.024+0.0055*i,0.045*Math.sin(i*2.4)*(i%4 ? 1 : 0.2),[1,1.15,1],10)])),...lidOf(0.045).map(o=>o.translate(0,0.2,0))],plain({ rough:0.35 })); plums.position.set(SHEET.x,y,SHEET.z-0.17); own.add(plums);
    const key = lidKey(); own.add(key); key.position.set(...KEY); Object.assign(wares,{ own,jars,key,lids,paper }); settle(wares,false); return () => {};
  } });
}
// Before anybody has closed them they stand there empty. Afterwards they stand on their heads, as they do until they are cold. `hers` is that she has put one of them aside.
export function restOf(id,done) { const i = JARS.findIndex(j=>j.id===id), [x,y,z] = rowAt(i); return done ? { at:[x,y+JAR.h+0.004,z],turn:[Math.PI,0,0] } : { at:[x,y,z],turn:[0,0.1*(i-2),0] }; }
export function settle({ jars,key },done,hers) { JARS.forEach((j,i)=>{ const o = jars[j.id], { at:p,turn } = restOf(j.id,done); if (done) fill(o,asWritten(j)); else empty(o); o.visible = true; o.position.set(...p); o.rotation.set(...turn); if (done && hers && (hers===true ? i===0 : j.id===hers)) { fill(o,['cherry',...asWritten(j)]); o.position.set(...HERS); o.rotation.set(0,0,0); } }); key.position.set(...KEY); key.rotation.set(0,0.6,0); }
