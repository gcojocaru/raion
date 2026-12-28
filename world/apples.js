// What the man with the apples has on his counter (stall-goods.js): apples, walnuts and grapes, and what one needs to peel five for him (../peeling.js, apple-plan.js). Drawn once for the stall, for his hand, for flat 79 and for the inventory.
import * as THREE from 'three';
import { steps, tint } from './car.js';
import { TAU, ball, lathe, made, tube, upClose } from './kitchenware.js';
import { plain } from './pickles.js';
import { APPLES, BITES, GRAPES, NUTS } from './stall-goods.js';
import { APPLE_CRATES } from './bazaar-plan.js';
import { BOWL, CRATE, EDGE, HIS, KNIFE, LETTER, MANY, NAILS, R, TOP, TURNS, down, long, spotOf, stings, turned, wide } from './apple-plan.js';

const HAND = '"Segoe Print","Bradley Hand","Comic Sans MS","Marker Felt",cursive', FLESH = '#ead9a4', few = (n,f) => Array.from({ length:n },(_,i)=>f(i)).flat();
// A number between 0 and 1 that is always the same for the same place.
const chance = (a,b = 0) => { const s = Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s); };
// Red over yellow, in stripes from the stalk: whether a place is red, `v` from the stalk to the bottom. The three kinds of the crate are redder or greener.
const KINDS = [['#8c1d18','#c9912f'],['#a3331d','#c7a23a'],['#7d1a1f','#b3862f'],['#99a23c','#b8b04a']];
function skin(kind,a,v,out) { const [red,pale] = KINDS[kind], stripe = 0.5+0.5*Math.sin(23*a+3*Math.sin(5*a)+2*v), k = Math.max(0,Math.min(1,1.25-0.5*stripe-1.5*Math.max(0,0.24-v)-0.9*Math.max(0,v-0.76)+0.22*Math.sin(2*a+kind))); return out.set(pale).lerp(DARK.set(red),k); }
const DARK = new THREE.Color();
// Its outline from the stalk (0) to the bottom (1): a hollow at both ends, and five low bumps below.
function outline(v,a,r) { const p = Math.PI*v, deep = 0.42*Math.exp(-((v/0.115)**2))+0.2*Math.exp(-(((1-v)/0.09)**2)), bump = 1+0.03*Math.max(0,v-0.5)*Math.cos(5*a); return [r*bump*Math.sin(p)**0.92*(1+0.05*Math.cos(p)),r*0.92*(Math.cos(p)-Math.sign(Math.cos(p))*deep)]; }
function shape(r,around = 44,rows = 32) {
  const g = new THREE.SphereGeometry(1,around,rows), p = g.attributes.position, uv = g.attributes.uv; for (let i=0;i<p.count;i++) { const v = 1-uv.getY(i), a = Math.atan2(p.getZ(i),p.getX(i)), [out,up] = outline(v,a,r); p.setXYZ(i,out*Math.cos(a),up,out*Math.sin(a)); } g.computeVertexNormals(); return g;
}
const stalk = r => tint('#4a3522',tube([[0,r*0.5,0],[0.001,r*0.8,0.001],[0.005,r*1.12,0.002]],0.0013,false,5,4)), eye = r => tint('#2c2116',...few(5,i=>[ball(0.0022,0.0028*Math.cos(i*TAU/5),-r*0.74,0.0028*Math.sin(i*TAU/5),[1,1.6,1],6)]));
// An apple, twice as `fine` where one sees it from close by. After `bites` there are bites out of it, one beside the other, and at the end there is only the core.
export function apple({ r = R,kind = 0,bites = 0,wasp = 0,peeled = false,fine = 1 } = {},make = plain) {
  const g = new THREE.Group(); g.name = 'apple'; if (bites>=BITES) return core(g,r,make);
  const s = shape(r,Math.round(22*fine),Math.round(16*fine)), p = s.attributes.position, c = new Float32Array(3*p.count), t = new THREE.Color(), w = new THREE.Vector3(), pale = new THREE.Color(FLESH), holes = Array.from({ length:bites },(_,i)=>{ const a = -0.5+i*1.28, up = i%2 ? -0.2 : 0.22; return new THREE.Vector3(Math.cos(a),up,Math.sin(a)).multiplyScalar(r*1.18); });
  for (let i=0;i<p.count;i++) { w.fromBufferAttribute(p,i); const a = Math.atan2(w.z,w.x), v = Math.acos(Math.max(-1,Math.min(1,w.y/(r*0.95))))/Math.PI; skin(kind,a,v,t); if (chance(i,kind)>0.94) t.lerp(pale,0.35); if (peeled) t.copy(pale).multiplyScalar(0.96+0.06*Math.sin(TAU*(v*6-a/TAU)));
    if (wasp && Math.hypot(a-0.4,(v-0.36)*3)<0.2) { t.set('#3a2412'); w.multiplyScalar(0.94); }
    // Whatever is inside a bite goes back to where the teeth were, in small ridges.
    for (const h of holes) { const R1 = r*0.74*(1+0.05*Math.sin(9*a+14*v)), d = w.distanceTo(h); if (d<R1) { w.sub(h).multiplyScalar(R1/Math.max(d,1e-5)).add(h); if (w.length()>r) w.setLength(r*0.93); t.copy(pale).multiplyScalar(0.92+0.1*chance(i)); } }
    p.setXYZ(i,w.x,w.y,w.z); t.toArray(c,3*i); }
  s.setAttribute('color',new THREE.BufferAttribute(c,3)); s.computeVertexNormals(); made(g,[s,...stalk(r),...eye(r)],make({ rough:peeled ? 0.5 : 0.3 })); return g;
}
function core(g,r,make) {
  const s = lathe([[0,-r*0.72],[r*0.42,-r*0.86],[r*0.56,-r*0.62],[r*0.3,-r*0.3],[r*0.24,0],[r*0.3,r*0.34],[r*0.58,r*0.66],[r*0.4,r*0.84],[0,r*0.5]],22), p = s.attributes.position, c = new Float32Array(3*p.count), t = new THREE.Color(); for (let i=0;i<p.count;i++) { const y = Math.abs(p.getY(i))/r, k = 1+0.08*Math.sin(i*2.7); p.setX(i,p.getX(i)*k); t.set(y>0.6 ? '#8c1d18' : FLESH).multiplyScalar(y>0.6 ? 1 : 0.8+0.16*chance(i)); t.toArray(c,3*i); }
  s.setAttribute('color',new THREE.BufferAttribute(c,3)); s.computeVertexNormals(); made(g,[s,...stalk(r),...eye(r),...tint('#2a1a10',ball(0.0032,r*0.24,0.002,0.004,[0.6,1.5,1],7),ball(0.003,-r*0.1,-0.003,r*0.22,[1,1.5,0.6],7))],make({ rough:0.6 })); return g;
}

// --- The apple under the knife ---
// The peel goes from the stalk to the bottom in one band, and the skin is gone up to `cut`. The knife stays where it is, and the apple turns. Where the wasps have been one sees it, and so when the knife will jump.
export function workApple(i) {
  const g = new THREE.Group(), kind = kindOf(i), s = shape(R,64,44), p = s.attributes.position, c = new Float32Array(3*p.count), t = new THREE.Color(), cut = { value:0 }, bites = stings(i); g.name = 'work apple';
  for (let k=0;k<p.count;k++) { const a = Math.atan2(p.getZ(k),p.getX(k)), v = Math.acos(Math.max(-1,Math.min(1,p.getY(k)/(R*0.95))))/Math.PI; skin(kind,a,v,t).toArray(c,3*k); } s.setAttribute('color',new THREE.BufferAttribute(c,3));
  const m = plain({ rough:0.32 }), marks = Array.from({ length:3 },(_,k)=>bites[k]===undefined ? new THREE.Vector2(9,9) : new THREE.Vector2(bites[k]-Math.floor(bites[k]),down(bites[k])));
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,{ cut,marks:{ value:marks } }); shader.vertexShader = 'varying vec3 vLies;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vLies = position;');
    shader.fragmentShader = 'varying vec3 vLies; uniform float cut; uniform vec2 marks[3];\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float u = fract(-atan(vLies.z,vLies.x)/6.28318531), v = acos(clamp(vLies.y/${(R*0.95).toFixed(5)},-1.0,1.0))/3.14159265;
      for (int k=0;k<3;k++) { float du = abs(u-marks[k].x); du = min(du,1.0-du)*6.28*sin(3.1416*v); float d = length(vec2(du,(v-marks[k].y)*3.1416)); diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.32,0.17,0.06),0.75*smoothstep(0.27,0.17,d)); diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.035,0.018,0.008),smoothstep(0.13,0.09,d)); }
      float turns = (v-0.13)/0.74*${TURNS.toFixed(1)}, t = u+floor(turns-u+0.5), off = turns-t, bared = step(t,cut)*step(0.0,t)*step(t,${(TURNS+0.5).toFixed(1)});
      if (bared>0.5) { float ridge = smoothstep(0.4,0.5,abs(off)); diffuseColor.rgb = mix(vec3(0.82,0.7,0.4),vec3(0.66,0.6,0.27),0.55*ridge)*(0.95+0.05*sin(40.0*u)); }`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n if (bared>0.5) roughnessFactor = 0.55;');
  }; m.customProgramCacheKey = () => 'work apple'; made(g,[s,...stalk(R),...eye(R)],m); g.userData.cut = to => { cut.value = to; g.rotation.y = turned(to); }; g.userData.cut(0); return g;
}
export const kindOf = i => [0,1,0,2,1,3,2,0,3,0,1,2][i];

// --- The peel ---
// A ribbon that hangs from a point and curls: skin outside, white inside. `widths` says how wide it is at each part of the way around, of 1, and it grows from above, at the knife. Its own point 0 is where it hangs.
const FINE = 150, PARTS = 32*TURNS;
export const noted = () => new Float32Array(PARTS+1).fill(0.62), note = (widths,from,to,at) => { for (let k=Math.floor(from*32);k<=Math.min(PARTS,Math.ceil(to*32));k++) widths[k] = wide(at); };
export function ribbon(kind = 0,widths = noted()) {
  const g = new THREE.Group(), n = 2*(FINE+1), sides = [1,-1].map(side=>{ const s = new THREE.BufferGeometry(), index = []; for (const [name,size] of [['position',3],['normal',3],['color',3]]) s.setAttribute(name,new THREE.BufferAttribute(new Float32Array(size*n),size)); for (let i=0;i<FINE;i++) { const a = 2*i; index.push(...(side>0 ? [a,a+1,a+2,a+1,a+3,a+2] : [a,a+2,a+1,a+1,a+2,a+3])); } s.setIndex(index); const m = plain({ rough:side>0 ? 0.32 : 0.6 }); m.vertexColors = true; const o = new THREE.Mesh(s,m); o.castShadow = side>0; o.frustumCulled = false; g.add(o); return o; }), t = new THREE.Color(), pale = new THREE.Color('#e6d8a2'); g.name = 'ribbon';
  // `cut` is how much there is of it, in turns of the apple, `less` how much of it is gone already at the top, and `sway` how far it swings.
  g.userData.lay = (cut,{ less = 0,sway = 0,squash = 1 } = {}) => {
    const all = long(cut), top = cut-less, much = long(top); g.visible = top>0.02; if (!g.visible) return; let angle = EDGE, y = 0, last = 0; const x0 = Math.cos(EDGE), z0 = Math.sin(EDGE);
    for (let i=0;i<=FINE;i++) {
      // From the point where it hangs it first falls away from the apple, and then it curls, tighter below, because less hangs from there.
      const c = top*(1-i/FINE), u = much-long(c), du = u-last, hangs = Math.max(0,all-u), out = Math.min(1,u/0.045), rr = 0.021+0.005*Math.sin(5*long(c)+kind), falls = (0.26+0.16*Math.min(1,hangs/0.6))*squash; last = u; angle -= du/rr; y -= du*(falls+(1-out)*0.5*squash);
      const w = widths[Math.min(PARTS,Math.round(c*32))]*0.0165*Math.min(1,0.25+c*3,0.4+(top-c)*8), ax = 0.02*out*x0+sway*y, az = 0.02*out*z0, cx = ax+rr*out*(Math.cos(angle)-x0*(1-out)), cz = az+rr*out*(Math.sin(angle)-z0*(1-out)), nx = Math.cos(angle), nz = Math.sin(angle);
      sides.forEach((o,k)=>{ const { position,normal,color } = o.geometry.attributes, thick = k ? -0.0006 : 0.0006; for (const e of [0,1]) { const j = 2*i+e; position.setXYZ(j,cx+thick*nx,y+(e-0.5)*w,cz+thick*nz); normal.setXYZ(j,k ? -nx : nx,0.12,k ? -nz : nz); if (k) t.copy(pale); else skin(kind,-TAU*c,down(c)+(e-0.5)*0.1,t); color.setXYZ(j,t.r,t.g,t.b); } });
    } for (const o of sides) for (const a of Object.values(o.geometry.attributes)) a.needsUpdate = true;
  }; return g;
}
// The knife: a short blade ground thin, and a grip that somebody has wound with insulating tape. It points along +x, with the hand at 0.
export function knife() { const g = new THREE.Group(), blade = new THREE.Shape([[0.035,-0.007],[0.1,-0.0062],[0.124,0.0035],[0.118,0.0062],[0.035,0.0066]].map(p=>new THREE.Vector2(...p))); g.name = 'knife'; made(g,[...tint('#b9bdbc',new THREE.ExtrudeGeometry(blade,{ depth:0.0011,bevelEnabled:false }).translate(0,0,-0.0005)),...tint('#23262b',new THREE.CapsuleGeometry(0.0085,0.056,5,12).rotateZ(Math.PI/2).scale(1,1,0.72).translate(0.006,0,0)),...tint('#3a4a86',...[-0.02,-0.004,0.012].map(x=>new THREE.TorusGeometry(0.0086,0.0008,5,16).rotateY(Math.PI/2).scale(1,1,0.76).translate(x,0,0)))],plain({ rough:0.3,metal:0.35 })); return g; }

// --- The crate, and what is in it ---
const board = (w,h,d,x,y,z) => new THREE.BoxGeometry(w,h,d).translate(x,y,z);
let stencilled = null;
function stencil() { if (stencilled) return stencilled; const c = Object.assign(document.createElement('canvas'),{ width:1024,height:160 }), x = c.getContext('2d'); x.fillStyle = '#a58a5e'; x.fillRect(0,0,1024,160); for (let i=0;i<60;i++) { x.fillStyle = `rgba(${i%2 ? '70,48,24' : '214,188,140'},${0.05+0.09*chance(i)})`; x.fillRect(0,160*chance(i,1),1024,1+3*chance(i,2)); } x.fillStyle = 'rgba(28,26,30,0.86)'; x.textAlign = 'center'; x.font = '800 92px "Arial Narrow",Arial,sans-serif'; x.fillText('ЛЕНИНГРАД',512,112); x.fillStyle = '#a58a5e'; for (const [a,b] of [[262,8],[411,7],[560,8],[712,7]]) x.fillRect(a,20,b,120); x.fillStyle = 'rgba(28,26,30,0.8)'; x.font = '700 34px Arial,sans-serif'; x.fillText('МССР',86,72); x.fillText('ЯБЛОКИ',934,72); x.fillText('1983',934,116); x.fillText('№ 14',86,116); stencilled = new THREE.CanvasTexture(c); stencilled.colorSpace = THREE.SRGBColorSpace; stencilled.anisotropy = 8; return stencilled; }
// Open above, of thin boards on four corner posts. It stands on 0.
export function crateOf(make = plain) {
  const g = new THREE.Group(), { w,h,d } = CRATE, wood = ['#a58a5e','#9a7f55','#ad9266'], list = []; g.name = 'crate'; for (let i=0;i<4;i++) list.push(...tint(wood[i%3],board(w,0.007,d/4-0.004,0,0.0035,d*(i-1.5)/4))); for (const e of [-1,1]) { for (let k=0;k<2;k++) list.push(...tint(wood[(k+1)%3],board(0.007,h/2-0.006,d-0.016,e*(w/2-0.0035),h*(0.27+0.48*k),0))); for (const f of [-1,1]) list.push(...tint('#8a7048',board(0.022,h,0.022,e*(w/2-0.018),h/2,f*(d/2-0.018)))); list.push(...tint('#6f6a60',...[0.3,0.75].flatMap(y=>[-1,1].map(f=>ball(0.0028,e*(w/2-0.018),h*y,f*(d/2+0.0005),[1,1,0.4],6))))); }
  made(g,list,make({ rough:0.9 })); const face = make({ rough:0.9,picture:stencil() }); for (const e of [-1,1]) { const o = new THREE.Mesh(new THREE.BoxGeometry(w,h-0.012,0.007),face); o.position.set(0,h/2+0.004,e*(d/2-0.0035)); o.castShadow = true; g.add(o); } return g;
}
let news = null, page = null;
function newspaper() { if (news) return news; const c = Object.assign(document.createElement('canvas'),{ width:512,height:384 }), x = c.getContext('2d'); x.fillStyle = '#c9bb95'; x.fillRect(0,0,512,384); x.fillStyle = '#3a342a'; x.font = '900 44px Georgia,serif'; x.fillText('МОЛОДЕЖЬ',22,52); x.fillText('МОЛДАВИИ',262,52); x.fillRect(20,64,472,3); x.font = '700 18px Georgia,serif'; x.fillText('Урожай-83: яблоки – городам',22,92); for (let col=0;col<4;col++) for (let l=0;l<34;l++) { x.fillStyle = `rgba(58,52,42,${0.35+0.3*chance(l,col)})`; x.fillRect(22+120*col,106+8*l,l%9===8 ? 46 : 100+8*chance(l,col),3); } news = new THREE.CanvasTexture(c); news.colorSpace = THREE.SRGBColorSpace; return news; }
// The letter: a leaf out of an exercise book, in the round hand of a third class.
export const READS = ['Дорогой дяденька с яблоками!','Спасибо. Мы съели их всем классом','за одну перемену. Одно было с дыркой,','я его никому не дала. Оно было','самое сладкое.','Скажите, а осы у вас кусаются?','У нас ос нет, у нас дождь.'], SIGNED = ['Катя, 3 «Б»','Ленинград, 1983 г.'];
function letterPage() {
  if (page) return page; const c = Object.assign(document.createElement('canvas'),{ width:720,height:1016 }), x = c.getContext('2d'); x.fillStyle = '#ebe4cf'; x.fillRect(0,0,720,1016); x.strokeStyle = 'rgba(80,110,170,0.4)'; x.lineWidth = 1.6; for (let i=1;i<18;i++) { x.beginPath(); x.moveTo(0,i*56+20); x.lineTo(720,i*56+20); x.stroke(); } x.strokeStyle = 'rgba(190,60,60,0.5)'; x.beginPath(); x.moveTo(640,0); x.lineTo(640,1016); x.stroke();
  // Folded twice, and an apple has stood on it for years.
  x.fillStyle = 'rgba(90,70,30,0.14)'; x.fillRect(0,506,720,5); x.fillRect(358,0,4,1016); const g = x.createRadialGradient(520,800,60,520,800,120); g.addColorStop(0,'rgba(140,96,30,0.05)'); g.addColorStop(0.85,'rgba(140,96,30,0.3)'); g.addColorStop(1,'rgba(140,96,30,0)'); x.fillStyle = g; x.fillRect(390,670,260,260);
  x.fillStyle = '#33439a'; READS.forEach((line,i)=>{ x.save(); x.translate(40+(i ? 0 : 20)+6*Math.sin(i*2.1),124+i*112*0.72); x.rotate(-0.008+0.01*Math.sin(i*1.3)); x.font = `600 ${i ? 32 : 36}px ${HAND}`; x.fillText(line,0,0); x.restore(); }); SIGNED.forEach((line,i)=>{ x.font = `600 34px ${HAND}`; x.fillText(line,300-40*i,744+62*i); });
  // A wasp with a question mark, drawn with the same pen.
  x.strokeStyle = '#33439a'; x.lineWidth = 4; x.beginPath(); x.ellipse(130,850,44,24,-0.2,0,TAU); for (const a of [108,130,152]) { x.moveTo(a,828); x.lineTo(a-4,872); } x.moveTo(180,838); x.arc(186,838,14,0,TAU); x.stroke(); x.beginPath(); x.ellipse(118,808,20,30,-0.5,0,TAU); x.moveTo(168,806); x.ellipse(148,804,18,28,0.3,0,TAU); x.stroke(); page = new THREE.CanvasTexture(c); page.colorSpace = THREE.SRGBColorSpace; page.anisotropy = 8; return page;
}
export function letterOf(make = plain) { const { w,h } = LETTER, m = make({ rough:0.92,picture:letterPage(),side:THREE.DoubleSide }), g = new THREE.PlaneGeometry(w,h,10,14).translate(0,h/2,0), p = g.attributes.position; for (let i=0;i<p.count;i++) { const y = p.getY(i)/h, x = p.getX(i)/w; p.setZ(i,0.0035*Math.abs(Math.sin(TAU*y))+0.003*Math.abs(2*x)); } g.computeVertexNormals(); const o = new THREE.Mesh(g,m); o.name = 'letter'; return o; }

// --- The goods ---
// A string bag stretched over what is in it, tied above, and two loops.
const NET = '#4a6a8a';
function net(r,h) { const list = []; for (let i=0;i<14;i++) for (const way of [-1,1]) list.push(tube(steps(9).map(t=>{ const a = i*TAU/14+way*1.5*t, y = h*t, k = r*Math.sin(Math.PI*Math.min(1,0.16+0.84*t)*0.98+0.02)**0.7*(1-0.55*t**4); return [k*Math.cos(a),y+0.002,k*Math.sin(a)]; }),0.0009,false,4,2)); return tint(NET,...list,tube([[0,h,0],[-0.03,h+0.05,0.004],[-0.012,h+0.095,0],[0.018,h+0.09,0.002],[0.03,h+0.04,0],[0,h,0]],0.0024),tube([[0,h,0],[-0.02,h+0.05,-0.012],[0,h+0.08,-0.016],[0.022,h+0.045,-0.01],[0,h,0]],0.0024)); }
// A walnut: two halves with a seam, and wrinkles all over.
function walnut(r,seed = 0,[light,dark] = ['#8f6a3e','#5a3f22'],n = 26) { const g = new THREE.SphereGeometry(r,n,Math.round(n*0.7)), p = g.attributes.position, c = new Float32Array(3*p.count), t = new THREE.Color(), a = new THREE.Color(light), b = new THREE.Color(dark); for (let i=0;i<p.count;i++) { const x = p.getX(i)/r, y = p.getY(i)/r, z = p.getZ(i)/r, wrinkle = Math.sin(11*x+4*Math.sin(5*y+seed)+seed)*Math.sin(9*y+3*Math.sin(7*z)), seam = Math.exp(-((z/0.12)**2)), k = 1+0.06*wrinkle+0.09*seam; p.setXYZ(i,x*r*k*0.96,y*r*k*1.1,z*r*k); t.lerpColors(b,a,0.5+0.75*wrinkle+0.3*seam).toArray(c,3*i); } g.setAttribute('color',new THREE.BufferAttribute(c,3)); g.computeVertexNormals(); return g; }
export function nut(seed = 0,make = plain) { const g = new THREE.Group(); g.name = 'nut'; made(g,[walnut(0.0165,seed)],make({ rough:0.8 })); return g; }
// One that has been cracked: two shells, and between them the kernel, or crumbs.
export function halves(whole = true,make = plain) {
  const g = new THREE.Group(), cup = side => { const s = new THREE.SphereGeometry(0.0165,16,8,0,TAU,0,Math.PI/2).scale(0.96,0.9,1.1).rotateX(Math.PI), inner = s.clone().scale(0.86,0.84,0.86), i = inner.index; for (let k=0;k<i.count;k+=3) { const a = i.getX(k); i.setX(k,i.getX(k+1)); i.setX(k+1,a); } inner.computeVertexNormals(); return [...tint('#7d5a33',s),...tint('#c3a272',inner)].map(o=>o.rotateZ(side*0.25).translate(side*0.021,0.015,0)); };
  const meat = whole ? [-1,1].map(e=>walnut(0.0118,e+3,['#dcb070','#8f602c']).scale(0.62,0.72,1.05).rotateY(0.12*e).translate(0.0068*e,0.0088,0)) : tint('#c99c5a',...few(26,i=>[ball(0.0012+0.0014*chance(i),0.05*(chance(i,1)-0.5),0.0015,0.045*(chance(i,2)-0.5),[1.2,0.7,1],5)])); made(g,[...cup(-1),...(whole ? cup(1) : tint('#7d5a33',...few(7,i=>[ball(0.006,0.018+0.016*chance(i,3),0.002,0.034*(chance(i,4)-0.5),[1,0.2,0.8],6)]))),...meat],make({ rough:0.75 })); return g;
}
// A bunch that hangs from 0 down. `berries` are one mesh, so that they can shrivel together (../fruit.js).
export function bunch(seed = 0,make = plain) {
  const g = new THREE.Group(), many = 60, berry = new THREE.SphereGeometry(0.0106,7,5), m = make({ rough:0.42,color:'#ffffff' }), all = new THREE.InstancedMesh(berry,m,many), o = new THREE.Object3D(), t = new THREE.Color(), spots = [], twigs = []; g.name = 'bunch'; all.name = 'berries';
  for (let i=0;i<many;i++) { const y = -0.045-0.165*(i/many)**0.85, wide = 0.036*(1-(i/many)**1.7)+0.006, a = i*2.4+seed, d = wide*(0.65+0.35*chance(i,seed)); spots.push([d*Math.cos(a),y,d*Math.sin(a)]); if (i%3===0) twigs.push(tube([[0,y+0.02,0],[0.5*d*Math.cos(a),y+0.012,0.5*d*Math.sin(a)],[d*Math.cos(a),y+0.007,d*Math.sin(a)]],0.0007,false,4,2)); }
  made(g,tint('#6a5a34',tube([[0,0,0],[0.002,-0.09,0.001],[0,-0.2,0]],0.0014,false,5,5),...twigs),make({ rough:0.9 })); all.castShadow = true; g.add(all);
  // From 0, as he sold them, to 1: raisins.
  g.userData.dry = k => { spots.forEach(([x,y,z],i)=>{ const own = Math.max(0,Math.min(1,k*1.35-0.35*chance(i,9))), s = 1-0.42*own; o.position.set(x*(1-0.12*own),y-0.004*own,z*(1-0.12*own)); o.scale.set(s*(1-0.16*own),s,s*(1-0.1*own*chance(i))); o.rotation.set(i,2*i,0.3*own); o.updateMatrix(); all.setMatrixAt(i,o.matrix); all.setColorAt(i,t.set(i%7 ? '#3d2148' : '#5a2f52').lerp(DARK.set('#2a130d'),own)); }); all.instanceMatrix.needsUpdate = true; if (all.instanceColor) all.instanceColor.needsUpdate = true; m.roughness = 0.42+0.4*k; }; g.userData.dry(0); return g;
}
export const THINGS = {
  [APPLES.id](make = plain) { const g = new THREE.Group(); g.name = 'kilo'; [[0.04,0.036,0.02],[-0.036,0.036,0.03],[0,0.036,-0.04],[0.024,0.094,-0.016],[-0.02,0.098,0.02]].forEach((p,i)=>{ const one = apple({ r:0.036,kind:i%3,wasp:i===2 },make); one.position.set(...p); one.rotation.set(0.5*Math.sin(i*2),i*1.3,0.4*Math.cos(i*3)); g.add(one); }); made(g,net(0.082,0.145),make({ rough:0.9 }),false); return g; },
  // In a cap made of newspaper, as painters wear it.
  [NUTS.id](make = plain) { const g = new THREE.Group(); g.name = 'nuts'; const side = lathe([[0.048,0],[0.058,0.03],[0.064,0.062],[0.0625,0.062],[0.056,0.03],[0.046,0.003],[0,0.003]],9).toNonIndexed(); side.computeVertexNormals(); const m = make({ rough:0.95,picture:newspaper() }), paper = new THREE.Mesh(side,m); paper.castShadow = true; g.add(paper); made(g,few(12,i=>{ const a = i<7 ? i*TAU/7 : i<11 ? 0.4+i*TAU/4 : 0, d = i<7 ? 0.037 : i<11 ? 0.0185 : 0; return [walnut(0.0165,i,undefined,16).rotateX(i).rotateY(i*2.4).translate(d*Math.cos(a),i<7 ? 0.045 : i<11 ? 0.063+0.003*(i%2) : 0.084,d*Math.sin(a))]; }),make({ rough:0.8 })); return g; },
  [GRAPES.id](make = plain) { const g = new THREE.Group(); g.name = 'grapes'; [-1,1].forEach((e,i)=>{ const one = bunch(i*2+1,make); one.position.set(e*0.045,0,0.004*e); one.rotation.z = -0.05*e; one.name = 'bunch'; g.add(one); }); made(g,tint('#b8a472',tube([[-0.045,0,-0.004],[-0.02,0.035,0],[0,0.055,0],[0.02,0.035,0],[0.045,0,0.004]],0.0016)),make({ rough:0.95 })); return g; }
};

// --- The stall ---
const FOR_SALE = [[APPLES,-1.2,0.2,0.4,0.18,0.24],[NUTS,-0.92,0.23,0.2,0.14,0.1],[GRAPES,-0.66,0.23,0,0.22,0.08]];
// An apple in a pile, with a hollow at the stalk.
export const APPLE_SHAPES = { pome:() => new THREE.LatheGeometry([[0,-0.4],[0.29,-0.41],[0.48,-0.1],[0.46,0.18],[0.24,0.42],[0.09,0.36],[0,0.26]].map(p=>new THREE.Vector2(...p)),9) };
export function layApples(stock,{ y },pick,{ pile,loose,crate }) {
  const red = ['#8c2a1e','#a3402a','#7d2320'], green = ['#99963a','#8a9038','#a99440'], gold = ['#b98a35','#b0803a'];
  pile(stock,-1.32,y,-0.2,5,0.084,red,pick,0.94,'pome'); pile(stock,-0.86,y,-0.22,5,0.084,green,pick,0.94,'pome'); pile(stock,1.36,y,0.12,5,0.084,gold,pick,0.94,'pome'); pile(stock,1.36,y,-0.27,4,0.084,red,pick,0.94,'pome');
  // Nuts in an enamel basin, for whoever takes more.
  stock.box('enamel',[0.92,y+0.02,-0.2],[0.38,0.04,0.34],'#d8d2c2'); loose(stock,0.92,y+0.05,-0.2,0.34,0.3,0.04,['#8a6a42','#7a5a36'],pick);
  for (const { x,z } of APPLE_CRATES) { crate(stock,x,0,z,x<0 ? 0.04 : -0.06); loose(stock,x,0.27,z,0.46,0.32,0.085,x<0 ? red : green,pick); }
  const wares = FOR_SALE.map(([w,x,z,,wide,h])=>({ id:w.id,row:0,x,y:y+h/2,z,w:wide,h })), base = stock.base.clone();
  return Object.assign(wares,{ seen:{ eye:[1.3,0.9],aim:[0.95,0.08],fov:42 },live(root) {
    const own = upClose(root,base,'apples'); for (const [w,x,z,turn] of FOR_SALE) { const one = THINGS[w.id](); one.position.set(x,y,z); one.rotation.y = turn; if (w===GRAPES) { one.position.set(x,y+0.035,z-0.11); one.rotation.set(-1.45,0,0); } own.add(one); }
    // The best ones along the front of the pile, one with a leaf.
    for (let i=0;i<5;i++) { const one = apple({ r:0.041,kind:[0,1,2,1,0][i],wasp:i===3 }); one.position.set(-1.5+0.09*i,y+0.038,0.045+0.012*(i%2)); one.rotation.set(0.25*Math.sin(i*2),i*1.9,0.3*Math.cos(i)); own.add(one); }
    // The crate one peels from, which one sees from afar too, on it the paper of 1983, and under that the letter.
    const box = crateOf(); box.position.set(...CRATE.at); own.parent.add(box); const paper = new THREE.Group(); paper.position.set(CRATE.at[0],TOP+0.0135,CRATE.at[2]); own.add(paper);
    // Two sheets that do not quite meet, and so one sees a little of what is under them.
    for (const e of [-1,1]) { const half = CRATE.w/2-0.018, g = new THREE.PlaneGeometry(half-0.022,CRATE.d-0.03,6,8).rotateX(-Math.PI/2), q = g.attributes.position; for (let i=0;i<q.count;i++) q.setXYZ(i,q.getX(i)+0.05*q.getZ(i),0.0018*Math.sin(37*q.getX(i)+21*q.getZ(i)),q.getZ(i)); g.computeVertexNormals(); const o = new THREE.Mesh(g,plain({ rough:0.95,picture:newspaper() })); o.position.x = e*(half/2+0.011); o.receiveShadow = true; paper.add(o); }
    const letter = letterOf(); own.add(letter); const whole = Array.from({ length:MANY },(_,i)=>{ const one = apple({ kind:kindOf(i),wasp:0 }); one.position.set(...spotOf(i)); one.rotation.set(0.24*Math.sin(i*1.7),i*2.2,0.24*Math.cos(i*2.9)); own.add(one); return one; });
    const tool = knife(); own.add(tool); const dish = new THREE.Group(); made(dish,[...tint('#d8d2c2',lathe([[0,0.001],[0.07,0.001],[0.08,0.006],[0.125,0.052],[0.129,0.054]])),...tint('#e4e0d2',lathe([[0.128,0.054],[0.122,0.051],[0.076,0.009],[0,0.006]])),...tint('#1c2430',new THREE.TorusGeometry(0.128,0.002,6,36).rotateX(Math.PI/2).translate(0,0.054,0))],plain({ rough:0.25 })); dish.position.set(...BOWL); own.add(dish);
    // Nails in the edge of the counter, and three peels of his own.
    const nails = new THREE.Group(); made(nails,tint('#5a5850',...[...NAILS,...HIS].map(([x,up])=>new THREE.CylinderGeometry(0.0017,0.0017,0.052,6).rotateX(Math.PI/2).translate(x,up+0.002,0.47))),plain({ rough:0.5,metal:0.5 })); own.add(nails); HIS.forEach((p,i)=>{ const one = ribbon(i); one.userData.lay(TURNS); one.position.set(...p); own.add(one); });
    Object.assign(wares,{ own,box,paper,letter,whole,knife:tool,peels:[],done:[] }); settle(wares); return () => {};
  } });
}
export function drop(g) { g?.traverse(o=>{ o.geometry?.dispose(); if (o.material && !o.material.map) o.material.dispose(); }); g?.removeFromParent(); }
// Where a peeled one lies in the bowl.
export const inBowl = i => { const a = i*2.4; return [BOWL[0]+(i<4 ? 0.05*Math.cos(a) : 0),TOP+(i<4 ? 0.05 : 0.105),BOWL[2]+(i<4 ? 0.05*Math.sin(a) : 0)]; };
// How the counter is when one comes: before the job, and after it with five peels at the edge, five apples in the bowl, and without the crate for whoever has it (`taken`).
export function settle(all,done = false,taken = false) {
  for (const o of [...all.peels,...all.done]) drop(o); all.peels = []; all.done = []; all.whole.forEach((o,i)=>{ o.visible = !taken && !(done && [0,1,4,5,8].includes(i)); }); all.box.visible = all.paper.visible = !taken; all.paper.children.forEach((o,i)=>{ o.position.set((i ? 1 : -1)*(CRATE.w/4+0.002),0,0); o.rotation.set(0,0,0); }); all.letter.visible = !taken && !done; all.letter.rotation.set(-Math.PI/2,0,0.06,'YXZ'); all.letter.scale.z = 0.25; all.letter.position.set(CRATE.at[0]-0.005,TOP+0.0095,CRATE.at[2]+0.12); all.knife.position.set(...KNIFE); all.knife.rotation.set(Math.PI/2,0,0.5);
  if (!done) return; for (let i=0;i<5;i++) { const one = apple({ peeled:true }); one.position.set(...inBowl(i)); one.rotation.set(0.4*i,i,0.3); all.own.add(one); all.done.push(one); } NAILS.slice(0,done===true ? 5 : done.whole).forEach((p,i)=>{ const one = ribbon(kindOf(i)); one.userData.lay(TURNS); one.position.set(...p); all.own.add(one); all.peels.push(one); });
}
