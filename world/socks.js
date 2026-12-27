// The stall of the history teacher: pairs with a paper band around them, and the heap of single ones in which the hour of ../sock-hour.js is spent. Every sock is drawn once, flat, from the cuff to the toe and from the instep to the heel, and that picture goes around whatever is sewn from it: the ones on the counter, the one in a hand, and the ones on his own feet at home (../socks.js).
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { lying, solid } from './leather.js';
import { Skin } from '../character/kick-shape.js';
import { HEAP, shuffled, slots } from './sock-plan.js';
import { SOCKS } from './stall-goods.js';

const mix = (a,b,t) => a+(b-a)*t, soft = (a,b,v) => { const t = Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); };
// A sock laid flat, in metres: how wide it is, and how long from the cuff around the heel to the toe. In the picture each has a cell, and under them are the labels.
const WIDE = 0.084, LONG = 0.36, CELL = [128,340], SIZE = [1024,1152], ALONG = 8;
// What each is knitted of: the ground, what is on it and in which colours. `ends` are the heel and the toe.
const LOOKS = {
  cherry:{ dye:'#96202e' },mustard:{ dye:'#c08d22' },snow:{ dye:'#dcd9d0' },green:{ dye:'#2f6e47' },brick:{ dye:'#a8502f' },beige:{ dye:'#b8a684' },
  two:{ dye:'#94979a',bands:['#a2282c',2],ends:'#a2282c' },three:{ dye:'#94979a',bands:['#a2282c',3],ends:'#a2282c' },twoblue:{ dye:'#94979a',bands:['#2f4b8c',2],ends:'#2f4b8c' },
  rhombs:{ dye:'#2f7a58',rhombs:'#d65a92',ends:'#d65a92' },rhombsback:{ dye:'#d65a92',rhombs:'#2f7a58',ends:'#2f7a58' },blues:{ dye:'#2b2f3d',rhombs:'#5a80c4',ends:'#5a80c4' },dots:{ dye:'#2b2f3d',dots:'#5a80c4',ends:'#5a80c4' },
  black:{ dye:'#1c1b1d' },navy:{ dye:'#1c2546' },charcoal:{ dye:'#3a3b40' },blackhole:{ dye:'#1c1b1d',hole:true },navyhole:{ dye:'#1c2546',hole:true },
  wool:{ dye:'#77756f',flecks:true },old:{ dye:'#8d8a84',bands:['#3d3b40',2],hole:true },oldwhole:{ dye:'#8d8a84',bands:['#3d3b40',2] }
}, NAMES = Object.keys(LOOKS);
const LABELS = { black:[0,1032,150,112],rhombs:[156,1032,150,112],wool:[312,1032,150,112],band:[468,1032,260,112],heap:[734,1032,284,112] };
const cellOf = name => { const n = NAMES.indexOf(name); return [128*(n%ALONG),CELL[1]*Math.floor(n/ALONG)]; }, part = id => { const [x,y,w,h] = LABELS[id]; return [x/SIZE[0],1-(y+h)/SIZE[1],w/SIZE[0],h/SIZE[1]]; };
// For the shader: where the picture of this one begins, how rough its yarn is, and how much of it is `lit` whatever the light.
export const lookOf = (name,lit = 0) => { const [x,y] = cellOf(name); return [x/SIZE[0],1-y/SIZE[1],+!!LOOKS[name].flecks,lit]; };
// Over the big toe.
const HOLE = { u:0.3,v:0.945 };

function knit(c,{ dye,bands,rhombs,dots,ends,flecks,hole },random) {
  const [W,H] = CELL, X = W/WIDE, Y = H/LONG, box = (tone,u,v,w,h) => { c.fillStyle = tone; c.fillRect(u*W,v*H,w*W,h*H); };
  box(dye,0,0,1,1);
  if (rhombs) { for (let j=0;j<8;j++) for (let i=-1;i<4;i++) { const x = (i+(j%2)/2)*0.031*X, y = (0.062+0.0345*j)*Y; c.fillStyle = rhombs; c.beginPath(); c.moveTo(x,y-0.0165*Y); c.lineTo(x+0.0125*X,y); c.lineTo(x,y+0.0165*Y); c.lineTo(x-0.0125*X,y); c.fill(); } c.strokeStyle = '#e8e2d048'; c.lineWidth = 1.2; for (let k=-6;k<12;k++) for (const s of [-1,1]) { c.beginPath(); c.moveTo((s*0+k*0.031)*X,0.045*Y); c.lineTo((k*0.031+s*0.126)*X,0.322*Y); c.stroke(); } }
  if (dots) for (let j=0;j<11;j++) for (let i=0;i<4;i++) { c.fillStyle = dots; c.beginPath(); c.ellipse((i+0.25+(j%2)/2)*0.024*X,(0.055+0.025*j)*Y,0.0062*X,0.0062*Y,0,0,7); c.fill(); }
  if (bands) for (let k=0;k<bands[1];k++) box(bands[0],0,(0.034+0.019*k)/LONG,1,0.0105/LONG);
  // The heel and the toe are knitted anew, and stronger.
  const patch = (tone,edge) => { c.fillStyle = tone; c.beginPath(); c.ellipse(1.04*W,0.52*H,0.62*W,0.105*H,0,0,7); c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 2; c.stroke(); } c.beginPath(); c.moveTo(0,0.905*H); c.quadraticCurveTo(0.5*W,0.885*H,W,0.905*H); c.lineTo(W,H); c.lineTo(0,H); c.fill(); if (edge) c.stroke(); };
  patch(ends ?? '#00000030','#00000038');
  // The cuff, a finger wide, with ribs all the way down the leg, and over everything the rows of stitches.
  const cuff = 0.021/LONG; box('#00000022',0,cuff-0.004,1,0.006); for (let u=0;u<1;u+=0.062) { box('#00000038',u,0,0.02,cuff); box('#ffffff1c',u+0.028,0,0.018,cuff); box('#00000016',u,cuff,0.014,0.4); }
  c.lineWidth = 1; c.strokeStyle = flecks ? '#00000034' : '#0000001c'; for (let y=2;y<H;y+=flecks ? 7 : 4.5) { c.beginPath(); for (let x=0;x<=W;x+=flecks ? 5 : 3) c.lineTo(x,y+(Math.round(x/(flecks ? 5 : 3))%2 ? (flecks ? 3.4 : 2) : 0)); c.stroke(); }
  if (flecks) for (let i=0;i<520;i++) { c.fillStyle = random()<0.5 ? '#d5d0c44c' : '#2a282658'; c.fillRect(W*random(),H*random(),1+3*random(),1+2*random()); }
  // Folded in the shop, worn thin on the sole, and lint on whatever is dark.
  const shade = c.createLinearGradient(0,0,W,0); shade.addColorStop(0,'#00000050'); shade.addColorStop(0.16,'#0000'); shade.addColorStop(0.86,'#0000'); shade.addColorStop(1,'#00000050'); c.fillStyle = shade; c.fillRect(0,0,W,H);
  for (let i=0;i<26;i++) { c.fillStyle = '#ffffff14'; c.fillRect(W*random(),H*random(),1+5*random(),1); }
  if (hole) { const x = HOLE.u*W, y = HOLE.v*H, ring = k => { c.beginPath(); for (let i=0;i<=14;i++) { const a = i/14*2*Math.PI, r = k*(0.82+0.3*Math.abs(Math.sin(2.7*i))); c.lineTo(x+0.0112*X*r*Math.cos(a),y+0.0128*Y*r*Math.sin(a)); } c.closePath(); }; ring(1.3); c.fillStyle = '#0000004a'; c.fill(); c.globalCompositeOperation = 'destination-out'; ring(1); c.fillStyle = '#000'; c.fill(); c.globalCompositeOperation = 'source-over'; c.strokeStyle = dye; c.lineWidth = 1.6; for (const s of [-0.5,0.35]) { c.beginPath(); c.moveTo(x+0.0112*X*s,y-0.013*Y); c.lineTo(x+0.0112*X*(s+0.2),y-0.003*Y); c.stroke(); } }
}
let picture = null;
function painted() {
  if (picture) return picture; const canvas = document.createElement('canvas'); [canvas.width,canvas.height] = SIZE; const c = canvas.getContext('2d'); let n = 71; const random = () => (n = (n*16807)%2147483647)/2147483647;
  NAMES.forEach((name,i)=>{ const [x,y] = cellOf(name); c.save(); c.translate(x,y); c.beginPath(); c.rect(0,0,...CELL); c.clip(); knit(c,LOOKS[name],random); c.restore(); });
  const at = (id,draw) => { const [x,y,w,h] = LABELS[id]; c.save(); c.translate(x,y); c.beginPath(); c.rect(-3,-3,w+6,h+6); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle'; draw(w,h); c.restore(); }, text = (says,x,y,size,tone,wide) => { c.fillStyle = tone; c.font = font(size,900); c.fillText(says,x,y,wide); };
  // A page out of an exercise book: he writes his prices like marks.
  const page = (w,h) => { c.fillStyle = '#e6e2d3'; c.fillRect(-3,-3,w+6,h+6); c.fillStyle = '#5f7fb03c'; for (let x=9;x<w;x+=14) c.fillRect(x,0,1.4,h); for (let y=9;y<h;y+=14) c.fillRect(0,y,w,1.4); c.fillStyle = '#b5443c70'; c.fillRect(w-20,0,2,h); };
  for (const { lei,look } of SOCKS) at(look,(w,h)=>{ page(w,h); text(lei,w/2-24,h/2+4,86,'#2a3f86'); text(lei===1 ? 'leu' : 'lei',w/2+36,h/2+18,36,'#2a3f86'); });
  at('band',(w,h)=>{ c.fillStyle = '#ded8c6'; c.fillRect(-3,-3,w+6,h+6); c.fillStyle = '#8a2a2c'; c.fillRect(-3,0,w+6,9); c.fillRect(-3,h-9,w+6,9); text('CIORAPI',w/2,42,42,'#1f2a44',w-24); text('mărimea 25–27',w/2,82,27,'#1f2a44',w-20); });
  at('heap',(w,h)=>{ page(w,h); text('DESPERECHEAȚI',w/2-8,38,34,'#a3271c',w-34); text('Căutați perechea!',w/2-8,80,28,'#2a3f86',w-34); });
  picture = new THREE.CanvasTexture(canvas); picture.anisotropy = 8; return picture;
}
// `extra` of a sock is `lookOf`, and of a label its place in the picture. On the feet at home the light is that of the flat (`make`).
export const sockMaterials = (make = surface) => {
  const uniforms = { socks:{ value:painted() } }, declare = 'uniform sampler2D socks;', [w,h] = CELL.map((v,i)=>v/SIZE[i]);
  return {
    sock:make({ rough:0.95,extra:true,side:THREE.DoubleSide,uniforms,declare,age:`vec4 yarn = texture2D(socks,vec2(vExtra.x+${w.toFixed(5)}*clamp(vFace.x,0.012,0.988),vExtra.y-${h.toFixed(5)}*clamp(vFace.y,0.006,0.994))); if (yarn.a<0.5) discard; paint *= pow(yarn.rgb,vec3(2.2))*(0.84+0.24*cloud(at*mix(17.0,60.0,vExtra.z))); if (!gl_FrontFacing) paint *= 0.4; glow = vExtra.w*paint*(1.0-0.75*dusk);` }),
    socklabel:make({ rough:0.85,extra:true,uniforms,declare,age:'paint *= pow(texture2D(socks,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2))*(0.88+0.14*cloud(at*9.0));' })
  };
};

// --- Shapes ---
// Where the middle of a flat sock is at the part `v` of its way, the way it goes there, and how wide it is to the instep and to the heel.
const LEG = 0.15, TURN = 0.046, ARC = TURN*Math.PI/2, FOOT = LONG-LEG-ARC;
function middle(v) {
  const s = v*LONG, wide = 0.039-0.003*soft(0.02,0.12,s)-0.002*soft(0.3,0.36,s), end = Math.max(0,(s-LONG+0.034)/0.034), round = Math.sqrt(Math.max(0,1-end*end)), heel = 0.012*Math.sin(Math.PI*Math.max(0,Math.min(1,(s-LEG+0.035)/(ARC+0.07))))**2;
  if (s<LEG) return { x:0,y:-s,a:0,inner:wide*round,outer:(wide+heel)*round }; if (s<LEG+ARC) { const a = (s-LEG)/TURN; return { x:TURN*(1-Math.cos(a)),y:-LEG-TURN*Math.sin(a),a,inner:wide,outer:wide+heel }; }
  return { x:TURN+s-LEG-ARC,y:-LEG-TURN,a:Math.PI/2,inner:wide*round,outer:(wide+heel)*round };
}
const ROWS = [0,0.05,0.13,0.27,0.4,0.47,0.53,0.59,0.66,0.8,0.905,0.95,0.982,1], FEW = [0,0.22,0.42,0.52,0.62,0.9,0.97,1];
// The cuff is at the origin and hangs down, the toe goes to +x. It is as thick as two layers of yarn that hold some air.
const flat = (rows,cols) => solid([{ rows:rows.length-1,cols,flip:true,at(i,j) {
  const v = rows[Math.round(j*(rows.length-1))], { x,y,a,inner,outer } = middle(v), t = 2*Math.PI*i, c = Math.cos(t), d = c>0 ? c*inner : c*outer, thin = Math.min(1,(inner+outer)/0.05), up = Math.sign(Math.sin(t))*Math.abs(Math.sin(t))**0.6*(0.0068+0.0016*Math.sin(23*v+1)+0.0012*Math.sin(9*v))*thin;
  return [x+d*Math.cos(a),y+d*Math.sin(a),up,(1-c)/2,v];
} }]);
// Lying, the middle of what one sees is at the origin.
const lies = () => flat(ROWS,6).translate(-0.045,0.105,0).rotateX(-Math.PI/2).translate(0,0.0075,0);
// A pair folded once, the cuffs at the front edge.
const pack = () => lying((u,v)=>[0.04+0.92*u,0.42*(1-v)],4);
export const SOCK_SHAPES = { 'sock-lies':lies,'sock-hangs':() => flat(FEW,6),'sock-pack':pack,'sock-face':() => new THREE.PlaneGeometry(1,1) };

// --- On his feet ---
// In millimetres around the ground under the ankle, the toe to -z, as for the shoes of ../character/kick-shape.js: how wide it is to each side at `z`, how high, and how far the sole is off the ground.
const HEEL = 66, TOE = -172, through = (points,z) => { let i = 1; while (i<points.length-1 && points[i][0]>z) i++; const [a,p] = points[i-1], [b,q] = points[i], t = Math.max(0,Math.min(1,(a-z)/(a-b))); return mix(p,q,t*t*(3-2*t)); };
const OUTER = [[66,0],[60,17],[46,27],[20,31],[-20,31],[-70,38],[-105,42],[-135,37],[-155,26],[-167,13],[-172,0]], INNER = [[66,0],[60,17],[46,27],[20,29],[-20,27],[-70,33],[-110,40],[-140,38],[-158,29],[-168,16],[-172,0]], HIGH = [[66,46],[60,72],[46,96],[20,104],[-14,98],[-45,76],[-85,56],[-120,40],[-145,31],[-160,26],[-172,15]], ARCH = [[66,16],[58,4],[44,0],[10,0],[-40,0],[-110,0],[-150,3],[-165,8],[-172,15]];
const STEPS = Array.from({ length:27 },(_,j)=>mix(HEEL,TOE,0.5-0.5*Math.cos(Math.PI*j/26)));
// Half of a foot in a sock, the side of the big toe (`inner`) or the other one. `hand` says to which side that is. The picture runs from the instep, 0, to the middle of the sole, 1.
const half = (hand,inner) => () => new Skin().add(26,12,(i,j)=>{ const z = STEPS[j], w = through(inner ? INNER : OUTER,z), low = through(ARCH,z), top = through(HIGH,z), t = Math.PI*i/12, mid = low+0.42*(top-low), y = Math.cos(t)>0 ? mid+(top-mid)*Math.cos(t)**0.9 : mid-(mid-low)*Math.abs(Math.cos(t))**0.55, x = w*Math.abs(Math.sin(t))**0.72; return [(inner ? 1 : -1)*hand*x,y,z,mix(0.04,0.96,i/12),mix(0.44,1,(HEEL-z)/(HEEL-TOE))]; },inner===hand>0).build();
// What looks out of the hole: the big toe, with its nail.
const toe = hand => () => { const g = new THREE.SphereGeometry(1,12,8); g.scale(0.0125,0.0108,0.019); g.translate(hand*0.0212,0.0185,-0.1475); return g; }, nail = hand => () => { const g = new THREE.SphereGeometry(1,10,6); g.scale(0.0078,0.0032,0.0075); g.rotateX(-0.42); g.translate(hand*0.0215,0.0275,-0.1555); return g; };
export const FOOT_SHAPES = Object.fromEntries([['left',1],['right',-1]].flatMap(([side,hand])=>[[`sock-${side}-in`,half(hand,true)],[`sock-${side}-out`,half(hand,false)],['toe-'+side,toe(hand)],['nail-'+side,nail(hand)]]));
// The old pair has its hole at one big toe.
export function drawFoot(stock,side,look,y = 0) { const torn = look==='old', left = side==='left'; stock.add(`sock-${side}-in`,'sock',[0,y,0],[1,1,1],'#ffffff',[0,0,0],lookOf(torn && !left ? 'oldwhole' : look)); stock.add(`sock-${side}-out`,'sock',[0,y,0],[1,1,1],'#ffffff',[0,0,0],lookOf(torn ? 'oldwhole' : look)); if (torn && left) { stock.add('toe-left','toe',[0,y,0],[1,1,1],'#c58f76'); stock.add('nail-left','toe',[0,y,0],[1,1,1],'#d9b3a0'); } }
// What the leg above it is knitted of: the same picture, once around.
export function legPicture(look) { const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 256; const c = canvas.getContext('2d'), [x,y] = cellOf(look); c.drawImage(painted().image,x+14,y,100,150,0,0,128,256); return canvas; }

// --- The stall ---
const label = (stock,id,at,[w,h],turn) => stock.add('sock-face','socklabel',at,[w,h,1],'#ffffff',turn,part(id));
// One pair in its band, the cuffs to whoever buys.
export function packSocks(stock,look,[x,y,z],turn = 0) { const high = look==='wool' ? 0.042 : 0.03, c = Math.cos(turn), s = Math.sin(turn); stock.add('sock-pack','sock',[x,y,z],[0.112,high,0.19],'#ffffff',[0,turn,0],lookOf(look)); stock.box('cardboard',[x-0.012*s,y+high/2,z-0.012*c],[0.116,high+0.003,0.058],'#d8d2c0',[0,turn,0]); label(stock,'band',[x-0.012*s,y+high+0.0022,z-0.012*c],[0.114,0.05],[-Math.PI/2,0,turn]); return high; }
// A loose sock hanging from a hand or a string by its cuff.
export const hangSock = (stock,look,at,turn = [0,0,0],lit = 0) => stock.add('sock-hangs','sock',at,[1,1,1],'#ffffff',turn,lookOf(look,lit));

// It answers with where each kind lies, for whoever looks at the goods (../kiosk.js), and `live` lays out the heap, whose socks can be taken up one by one.
export function laySocks(stock,{ w,y,back },pick) {
  const wares = SOCKS.map(({ id,look },i)=>{
    const x = 0.24+0.42*i; let top = 0; for (const [a,b,n] of [[-1,-1,2],[1,-1,2],[-1,1,2],[1,1,1]]) for (let k=0,up=y;k<n;k++) { up += packSocks(stock,look,[x+a*0.066,up,-0.06+b*0.112],0.12*(pick()-0.5))-0.002; top = Math.max(top,up-y); }
    stock.box('cardboard',[x,y+0.045,0.385],[0.134,0.1,0.004],'#a98a5c',[-0.3,0,0]); label(stock,look,[x,y+0.046,0.3885],[0.128,0.095],[-0.3,0,0]); return { id,row:0,x,y:y+top/2,z:0,w:0.29,h:top,deep:0.52 };
  });
  // Where the heap ends stands what it is, and behind him they hang two by two on a string, the finest where one sees them.
  stock.box('cardboard',[-0.72,0.66,0.478],[0.46,0.185,0.005],'#a98a5c',[0,0,-0.02]); label(stock,'heap',[-0.72,0.66,0.4815],[0.45,0.177],[0,0,-0.02]);
  stock.bar('metal',[-w/2,2.02,back+0.05],[w/2,2.02,back+0.05],0.006,'#c9c2b0'); const row = ['rhombs','black','wool','blues','rhombs','black','mustard']; row.forEach((look,i)=>{ const x = -w/2+0.2+i*(w-0.4)/(row.length-1)-0.03; for (const s of [0,1]) hangSock(stock,look,[x+0.034*s,2.025,back+0.062+0.017*s],[0,0.12*(pick()-0.5),0.05*(pick()-0.5)]); stock.box('wood',[x+0.017,2.03,back+0.07],[0.012,0.05,0.03],'#b08d5c'); });
  const places = slots(pick), order = shuffled(HEAP.map((_,i)=>i),pick);
  wares.live = (root,Stock) => {
    // The whole heap is one batch, whose parts are moved.
    const heap = new Stock(stock.materials,SOCK_SHAPES); heap.base.copy(stock.base); for (const look of HEAP) heap.add('sock-lies','sock',[0,y,0],[1,1,1],'#ffffff',[0,0,0],lookOf(look)); const g = new THREE.Group(); g.name = 'heap'; heap.build(g); root.add(g);
    const mesh = g.children[0], base = heap.base.clone(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), one = new THREE.Vector3(1,1,1), tone = new THREE.Color();
    // Lays the sock `n` of HEAP at the place `i`, or `high` over it and into the light, or takes it away. `order` is which one lies where at first.
    function put(n,i,high = 0) { const s = places[i]; m.compose(p.set(s.x,y+0.002+0.009*(i%3)+high,s.z),q.setFromEuler(e.set(-0.4*Math.min(1,high/0.07),s.turn+(Math.PI-s.turn)*Math.min(1,high/0.07),0)),one).premultiply(base); mesh.setMatrixAt(n,m); mesh.instanceMatrix.needsUpdate = true; mesh.setColorAt(n,tone.setScalar(1+0.6*Math.min(1,high/0.07))); mesh.instanceColor.needsUpdate = true; }
    wares.heap = { places,put,order,hide(n) { mesh.setMatrixAt(n,m.makeScale(0,0,0)); mesh.instanceMatrix.needsUpdate = true; } }; mesh.frustumCulled = false; order.forEach((n,i)=>put(n,i));
    return () => {};
  };
  return wares;
}
