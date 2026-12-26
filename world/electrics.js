// What runs on batteries at the bazaar, and the two torches: a Chinese one of chrome and the Soviet one that is squeezed, watches around a roll of cardboard, calculators, alarm clocks and the batteries themselves.
// The same drawings lie on the stall, in the hand of the hero (../torch.js), on his wrist (../watch.js), on the kitchen table of flat 79 (../alarm.js) and in the pictures of the inventory. All in metres, each from the middle of its foot.
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { handsAt } from './clock.js';
import { ELECTRICS } from './stall-goods.js';

const PI = Math.PI, WHITE = '#ffffff', SIZE = 1024, HAND = '"Segoe Print","Bradley Hand","Comic Sans MS","Marker Felt",cursive';
// Where each printed thing is in the picture: x, y, width and height from the upper left.
const CELLS = { calc:[8,8,300,520],dial:[324,8,360,360],watch:[700,8,250,220],cell:[8,544,600,220],carton:[324,384,420,144],sign:[624,544,392,150],lens:[760,240,240,240] };
ELECTRICS.forEach(({ id },i)=>{ CELLS['price '+id] = [8+168*i,784,160,110]; });
const part = id => { const [x,y,w,h] = CELLS[id]; return [x/SIZE,1-(y+h)/SIZE,w/SIZE,h/SIZE]; };
// The strokes of a digit of liquid crystal, as [x, y, w, h] of a cell of 10 by 18, and which of them each digit has.
const STROKES = [[2,0,6,2],[8,1,2,7.5],[8,9.5,2,7.5],[2,16,6,2],[0,9.5,2,7.5],[0,1,2,7.5],[2,8,6,2]], ON = [0x3f,0x06,0x5b,0x4f,0x66,0x6d,0x7d,0x07,0x7f,0x6f];
// Writes numbers as such a display does, leaning a little: digits, a colon, a point, a minus and an E. `high` is how high, and `faint` shows the strokes that are off. It answers with how wide that was.
export function crystal(c,says,x,y,high,tone,faint) {
  const k = high/18; c.save(); c.translate(x,y); c.transform(k,0,-0.08*k,k,0.08*high,0); let at = 0;
  for (const one of String(says)) {
    if (one===':') { c.fillStyle = tone; c.fillRect(at+0.6,4.5,2,2.4); c.fillRect(at+0.6,11.5,2,2.4); at += 4.6; continue; } if (one==='.') { c.fillStyle = tone; c.fillRect(at-2,16,2,2); continue; }
    const bits = one==='-' ? 0x40 : one==='E' ? 0x79 : one===' ' ? 0 : ON[one]; STROKES.forEach((s,i)=>{ const lit = bits>>i&1; if (!lit && !faint) return; c.fillStyle = lit ? tone : faint; c.fillRect(at+s[0],...s.slice(1)); }); at += 13;
  } c.restore(); return at*k;
}
// The keys of the calculator, row by row, as they are printed and pressed.
export const KEYS = [['C','±','√','÷'],['7','8','9','×'],['4','5','6','−'],['1','2','3','+'],['0','.','%','=']];
// Where a key is on a face of 300 by 520: its middle and size.
export const keyAt = (row,column) => [51+66*column,222+60*row,54,44];
// Its face without what the display shows, which is drawn by whoever uses it (../calculator.js).
export function drawFace(c,down = {}) {
  const fill = (tone,x,y,w,h,r = 0) => { c.fillStyle = tone; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill(); }, text = (says,x,y,size,tone,how = 800) => { c.fillStyle = tone; c.font = font(size,how); c.fillText(says,x,y); }; c.textAlign = 'center'; c.textBaseline = 'middle';
  const shell = c.createLinearGradient(0,0,300,520); shell.addColorStop(0,'#3b3d42'); shell.addColorStop(0.5,'#2b2c30'); shell.addColorStop(1,'#212226'); fill(shell,0,0,300,520,16); fill('#17181b',14,14,272,164,8);
  text('CITIZAN',72,34,22,'#d8d4c8',900); text('SOLAR',72,54,13,'#c79a2e',800); for (let i=0;i<4;i++) { const g = c.createLinearGradient(0,22,0,62); g.addColorStop(0,'#4a2f2c'); g.addColorStop(1,'#1d1416'); fill(g,142+34*i,22,32,40,2); fill('#6d4b4544',142+34*i,40,32,1.5); }
  fill('#8f9a82',24,76,252,88,5); fill('#a7b09a',28,80,244,80,3);
  KEYS.forEach((row,r)=>row.forEach((key,k)=>{ const [x,y,w,h] = keyAt(r,k), sunk = 3*(down[key] ?? 0), tone = key==='C' ? '#b5452e' : /[0-9.]/.test(key) ? '#d8d4c6' : '#6b7078'; fill('#0f1012',x-w/2-1,y-h/2+1,w+2,h+5,8); fill(tone,x-w/2,y-h/2+sunk,w,h-1,8); fill('#ffffff22',x-w/2+4,y-h/2+3+sunk,w-8,8,4); text(key,x,y+1+sunk,28,/[0-9.]/.test(key) ? '#1d1e22' : '#f4f1e6'); }));
}
// The face of the watch, 250 by 220, with the numbers it shows.
export function drawWatch(c,{ hours = 12,minutes = 0,seconds = 0,day = 'LU',date = 13,plays = false } = {}) {
  const fill = (tone,x,y,w,h,r = 0) => { c.fillStyle = tone; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill(); }, text = (says,x,y,size,tone,how = 800) => { c.fillStyle = tone; c.font = font(size,how); c.fillText(says,x,y); }, two = n => String(Math.floor(n)).padStart(2,'0'); c.textAlign = 'center'; c.textBaseline = 'middle';
  fill('#15161a',0,0,250,220,18); fill('#c9a23a',10,10,230,200,12); fill('#17181c',13,13,224,194,10); text('MONTANA',125,33,24,'#e8e2d2',900); text('16 MELODIES',68,196,13,'#c9a23a'); text('ALARM CHRONO',178,196,13,'#8fb3d8');
  fill('#7f8a72',22,50,206,130,6); fill('#a3ad92',25,53,200,124,4); const ink = '#1a1f18', faint = '#97a187'; text(day,54,74,24,ink,900); crystal(c,two(date),176,62,24,ink,faint); if (plays) text('♪',122,74,28,ink);
  crystal(c,`${two(hours)}:${two(minutes)}`,29,106,50,ink,faint); crystal(c,two(seconds),186,130,26,ink,faint);
}

function painted() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIZE; const c = canvas.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0,0,SIZE,SIZE);
  const at = (id,draw) => { const [x,y,w,h] = CELLS[id]; c.save(); c.translate(x,y); c.beginPath(); c.rect(-3,-3,w+6,h+6); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle'; draw(w,h); c.restore(); };
  const fill = (tone,x,y,w,h) => { c.fillStyle = tone; c.fillRect(x,y,w,h); }, text = (says,x,y,size,tone,how = 900,wide) => { c.fillStyle = tone; c.font = typeof how==='number' ? font(size,how) : how.replace('#',size+'px'); c.fillText(says,x,y,wide); };
  at('calc',()=>{ drawFace(c); crystal(c,'0',236,98,46,'#1a1f18'); }); at('watch',()=>drawWatch(c));
  // The dial of the alarm clock: numbers one can read without glasses, and a small one for when it rings.
  at('dial',(w)=>{ fill('#ece4cc',-3,-3,w+6,w+6); c.translate(w/2,w/2); for (let i=0;i<60;i++) { c.save(); c.rotate(i*PI/30); fill('#1c1b1a',-1.5,-172,i%5 ? 2 : 5,i%5 ? 8 : 16); c.restore(); } for (let i=1;i<=12;i++) text(String(i),132*Math.sin(i*PI/6),-132*Math.cos(i*PI/6)+3,42,'#1c1b1a',800); text('ВИТЯЗЬ',0,-60,20,'#8a2a1c',900); c.strokeStyle = '#1c1b1a'; c.lineWidth = 2; c.beginPath(); c.arc(0,62,26,0,7); c.stroke(); fill('#a3271c',-1.5,40,3,22); text('4 камня',0,104,13,'#5a554a',700); });
  // Once around a battery: a tiger that has seen better printing.
  at('cell',(w,h)=>{ fill('#b3261e',-3,-3,w+6,h+6); fill('#e6b02a',0,h*0.72,w,h*0.13); fill('#17171a',0,h*0.85,w,h*0.2); for (const x of [w*0.25,w*0.75]) { c.fillStyle = '#e6b02a'; c.beginPath(); c.ellipse(x,74,82,56,0,0,7); c.fill(); text('555',x,66,62,'#17171a',900); text('虎',x,108,26,'#b3261e',800); text('LONG LIFE',x,142,24,'#fff3d0',900,150); text('1.5 V  R20',x,204,20,'#e8e2d2',800); } });
  at('carton',(w,h)=>{ fill('#1f5a8a',-3,-3,w+6,h+6); fill('#e6b02a',0,h-34,w,40); text('FLASHLIGHT',w/2-34,56,50,'#ffffff',900,w-100); text('Made in China',w/2,h-15,24,'#17171a',800); for (let i=0;i<9;i++) { c.save(); c.translate(w-44,92); c.rotate(-0.8+0.2*i); fill('#ffe07a',-2,-60,4,30); c.restore(); } });
  at('sign',(w,h)=>{ fill('#efe8d2',-3,-3,w+6,h+6); c.translate(w/2,h/2); c.rotate(-0.02); text('Se verifică pe loc!',0,-24,46,'#b3261e',`700 # ${HAND}`,w-24); text('becuri nu schimb',0,34,34,'#1b1a22',`700 # ${HAND}`,w-40); });
  // What is behind the glass of a torch: a mirror in rings, and the bulb in its middle.
  at('lens',w=>{
    c.translate(w/2,w/2); const g = c.createRadialGradient(-14,-18,8,0,0,w/2+4); g.addColorStop(0,'#8d8c84'); g.addColorStop(0.3,'#c9c8c0'); g.addColorStop(0.55,'#7d7c76'); g.addColorStop(0.8,'#e6e5dc'); g.addColorStop(1,'#6a6963'); c.fillStyle = g; c.fillRect(-w,-w,2*w,2*w); c.lineWidth = 1; for (let r=26;r<w/2;r+=7) { c.strokeStyle = r%2 ? '#ffffff30' : '#00000026'; c.beginPath(); c.arc(0,0,r,0,7); c.stroke(); }
    c.fillStyle = '#3a372f'; c.beginPath(); c.arc(0,0,21,0,7); c.fill(); const b = c.createRadialGradient(-4,-5,1,0,0,15); b.addColorStop(0,'#fff8df'); b.addColorStop(1,'#b7a66f'); c.fillStyle = b; c.beginPath(); c.arc(0,0,14,0,7); c.fill(); c.strokeStyle = '#ffffff70'; c.lineWidth = 9; c.beginPath(); c.arc(0,0,w/2-24,-2.6,-1.5); c.stroke(); });
  ELECTRICS.forEach(({ id,lei })=>at('price '+id,(w,h)=>{ fill('#b99a68',-3,-3,w+6,h+6); for (let x=0;x<w;x+=7) fill('#0000000e',x,0,2,h); text(lei,w/2-26,h/2+4,84,'#1b1a22',900); text('lei',w/2+(lei>9 ? 52 : 34),h/2+20,36,'#1b1a22',800); }));
  const map = new THREE.CanvasTexture(canvas); map.anisotropy = 16; return map;
}

// `extra` of a part is its place in the picture. `volts` is under plastic, `voltcard` on cardboard, and the chrome is thin.
export function electricMaterials(make = surface) {
  const volts = { value:painted() }, of = rough => make({ rough,extra:true,uniforms:{ volts },declare:'uniform sampler2D volts;',age:'paint *= pow(texture2D(volts,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2));' });
  return { volts:of(0.2),voltcard:of(0.85),thinchrome:make({ rough:0.22,metal:0.62,age:'float worn = cloud(at*38.0); paint *= 0.82+0.25*worn; rough = 0.14+0.3*smoothstep(0.45,0.7,worn);' }),plastic:make({ rough:0.34 }) };
}

const lathe = (points,around = 28) => new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),around);
export const LONG = 0.172, HEAD = 0.029;
// The chrome torch along y, its glass at LONG: a cap that screws off, a barrel pressed in rings so that it does not slip, a neck, and the wide head.
function barrel(around,near) {
  const rings = Array.from({ length:near ? 15 : 7 },(_,i)=>{ const y = 0.026+(near ? 0.0052 : 0.0111)*i; return near ? [[0.0172,y],[0.0171,y+0.0004],[0.0184,y+0.0012],[0.0185,y+0.0022],[0.0184,y+0.0032],[0.0171,y+0.0042]] : [[0.0171,y],[0.0185,y+0.0056]]; }).flat();
  return lathe([[0,0],[0.013,0],[0.0165,0.003],[0.0187,0.007],[0.0187,0.019],[0.0174,0.0215],[0.0172,0.024],...rings,[0.0172,0.108],[0.0182,0.112],[0.0182,0.12],[0.0215,0.13],[0.0268,0.142],[0.0288,0.148],[HEAD,0.152],[HEAD,0.169],[0.0278,LONG],[0.0256,LONG],[0.0252,LONG-0.004]],around);
}
// The one that is squeezed lies along x with its glass at +x: a pebble of bakelite, drawn once around and swollen in the middle, with a wide collar for the lamp.
function pebble(n,m) {
  const P = [], I = []; for (let i=0;i<=n;i++) {
    const u = i/n, x = -0.056+0.112*u, back = Math.min(1,Math.sin(Math.PI/2*Math.min(1,u/0.24))**0.8+0.001), neck = 1-0.1*Math.exp(-(((u-0.8)/0.07)**2)), top = 0.022+0.0245*back*neck*(0.9+0.1*Math.cos(3*(u-0.45))), low = 0.022-0.0215*back*neck*(u<0.75 ? 0.82 : 1), wide = 0.0195*back*neck*(u>0.86 ? 1.16 : 1);
    for (let k=0;k<=m*2;k++) { const a = Math.PI*k/m, c = Math.cos(a), t = Math.sin(a), soft = v => Math.sign(v)*Math.abs(v)**0.72; P.push(x,(top+low)/2+(top-low)/2*soft(t),wide*soft(c)); if (i<n && k<m*2) { const q = i*(2*m+1)+k, r = q+2*m+1; I.push(q,q+1,r,q+1,r+1,r); } }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const shapes = k => ({ torchcase:() => barrel(k>1 ? 36 : 13,k>1),squeezer:() => pebble(16*k,6*k),blister:() => new THREE.SphereGeometry(0.5,10*k,4*k,0,7,0,PI/2),collar:() => new THREE.CylinderGeometry(0.5,0.5,1,k>1 ? 32 : 12,1,true),puck:() => new THREE.CylinderGeometry(0.5,0.5,1,k>1 ? 32 : 10),wristband:() => new THREE.CylinderGeometry(0.5,0.5,1,18*k,1,true),dialface:() => new THREE.CircleGeometry(0.5,20*k),cellcap:() => new THREE.CircleGeometry(0.5,k>1 ? 32 : 12).rotateX(-PI/2),slip:() => new THREE.PlaneGeometry(1,1) });
// On the stall there are dozens of them, and FINE is for the one that somebody holds.
export const ELECTRIC_SHAPES = shapes(1), FINE = shapes(2);

// Something that lies there turned any way: its parts are given from its own foot.
export const kitOf = (stock,[x,y,z],turn = [0,0,0]) => {
  const base = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn,'YXZ')).setPosition(x,y,z), m = new THREE.Matrix4(), e = new THREE.Euler(), v = new THREE.Vector3();
  return (shape,material,at,size,tone = WHITE,own = [0,0,0],extra) => { m.makeRotationFromEuler(e.set(...own)).setPosition(...at).premultiply(base); v.setFromMatrixPosition(m); e.setFromRotationMatrix(m); stock.add(shape,material,v.toArray(),size,tone,[e.x,e.y,e.z],extra); };
};
const FLAT = [-PI/2,0,0];
export const DRAW = {
  // It stands on its cap. Lying it is turned by whoever puts it down.
  elec_torch(stock,at,turn) { const put = kitOf(stock,at,turn); put('torchcase','thinchrome',[0,0,0],[1,1,1],'#d3d5d4'); put('puck','volts',[0,LONG-0.0035,0],[0.0505,0.0006,0.0505],WHITE,[0,0,0],part('lens')); put('puck','thinchrome',[0,0.116,0.0182],[0.017,0.034,0.004],'#c9cbc8'); put('box','plastic',[0,0.112,0.0205],[0.0085,0.015,0.006],'#23262a'); put('blister','plastic',[0,0.125,0.0198],[0.008,0.007,0.008],'#b3261e',[PI/2,0,0]); },
  // `down` is how far the lever is pressed, 0 to 1.
  elec_dynamo(stock,at,turn,tone = '#2f3b36',down = 0) {
    const put = kitOf(stock,at,turn); put('squeezer','plastic',[0,0,0],[1,1,1],tone); put('collar','thinchrome',[0.0575,0.022,0],[0.046,0.01,0.046],'#c9cbc8',[0,0,PI/2]); put('puck','volts',[0.0606,0.022,0],[0.0425,0.0008,0.0425],WHITE,[0,0,-PI/2],part('lens'));
    // The lever hangs on a pin behind the lamp, bends in the middle, and goes in as far as one can squeeze.
    const far = 1-down, path = [[0.037,0.0015],[0.012,-0.003-0.007*far],[-0.022,-0.004-0.016*far],[-0.05,0-0.014*far]]; for (let i=0;i<3;i++) { const [a,b] = path[i], [x,y] = path[i+1]; put('box','thinchrome',[(a+x)/2,(b+y)/2,0],[Math.hypot(a-x,b-y)+0.003,0.0034,0.0175],'#b9bcba',[0,0,Math.atan2(b-y,a-x)]); }
    put('puck','thinchrome',[0.037,0.0025,0],[0.0075,0.026,0.0075],'#8d908e',[PI/2,0,0]); for (let i=0;i<5;i++) put('box','plastic',[-0.036+0.0075*i,0.0438,0],[0.003,0.004,0.02],'#161b19'); put('blister','plastic',[0.016,0.0445,0],[0.013,0.008,0.009],'#8a2a1c'); },
  elec_watch(stock,at,turn,strap = true) { const put = kitOf(stock,at,turn); put('box','plastic',[0,0,0],[0.037,0.034,0.009],'#17181c'); put('box','thinchrome',[0,0,0.0035],[0.0385,0.03,0.004],'#c9a23a'); put('slip','volts',[0,0,0.0058],[0.035,0.031,1],WHITE,[0,0,0],part('watch')); for (const e of [-1,1]) for (const y of [-0.008,0.008]) put('box','thinchrome',[e*0.0195,y,0],[0.003,0.004,0.004],'#b9bcba'); if (strap) for (const e of [-1,1]) for (let i=0;i<3;i++) put('box','plastic',[0,e*(0.022+0.011*i),-0.0015-0.0035*i-0.002*i*i],[0.021,0.0125,0.0028],'#1a1b1f',[e*(0.2+0.3*i),0,0]); },
  elec_calc(stock,at,turn) { const put = kitOf(stock,at,turn); put('box','plastic',[0,0,0],[0.07,0.1213,0.009],'#26272b'); put('slip','volts',[0,0,0.00465],[0.0695,0.1205,1],WHITE,[0,0,0],part('calc')); },
  // Without its hands, which go round at home. On the stall they stand at ten past ten, as in every picture of a clock.
  elec_alarm(stock,at,turn,tone = '#2f6b4a',hands = true) {
    const put = kitOf(stock,at,turn), up = 0.06; put('puck','plastic',[0,up,0],[0.1,0.036,0.1],tone,[PI/2,0,0]); put('collar','thinchrome',[0,up,0.018],[0.102,0.006,0.102],'#d3d5d4',[PI/2,0,0]); put('dialface','volts',[0,up,0.0186],[0.095,0.095,1],WHITE,[0,0,0],part('dial'));
    for (const e of [-1,1]) { put('blister','thinchrome',[e*0.028,up+0.049,0],[0.044,0.04,0.044],'#c9cbc8',[0,0,-0.42*e]); put('puck','thinchrome',[e*0.03,0.009,0.004],[0.007,0.026,0.007],'#b9bcba',[0,0,0.45*e]); } put('box','thinchrome',[0,up+0.058,0],[0.003,0.026,0.003],'#b9bcba'); put('blister','thinchrome',[0,up+0.07,0],[0.012,0.008,0.012],'#b9bcba'); put('box','thinchrome',[0,up+0.084,0],[0.05,0.003,0.006],'#c9cbc8'); for (const e of [-1,1]) put('box','thinchrome',[e*0.026,up+0.073,0],[0.003,0.024,0.006],'#c9cbc8',[0,0,0.25*e]);
    if (hands) for (const [angle,long,wide] of [[-1.02,0.024,0.003],[1.05,0.036,0.002]]) put('box','plastic',[0.5*long*Math.sin(angle),up+0.5*long*Math.cos(angle),0.0198],[wide,long,0.0006],'#1c1b1a',[0,0,-angle]); },
  // One battery, standing.
  cell(stock,at,turn) { const put = kitOf(stock,at,turn); put('collar','volts',[0,0.0297,0],[0.0335,0.0594,0.0335],WHITE,[0,0,0],part('cell')); put('cellcap','thinchrome',[0,0.0594,0],[0.0333,1,0.0333],'#c2a35a'); put('puck','thinchrome',[0,0.061,0],[0.0095,0.0035,0.0095],'#d3d5d4'); },
  // A packet is four of them with a strip of paper around.
  elec_cells(stock,at,turn) { const [x,y,z] = at, c = Math.cos(turn?.[1] ?? 0), s = Math.sin(turn?.[1] ?? 0); for (const [i,[a,b]] of [[-1,-1],[1,-1],[-1,1],[1,1]].entries()) DRAW.cell(stock,[x+0.0168*(c*a+s*b),y,z+0.0168*(c*b-s*a)],[0,0.9*i+(turn?.[1] ?? 0),0]); const put = kitOf(stock,at,turn); put('box','voltcard',[0,0.03,0],[0.0675,0.014,0.0675],'#e9e2cf',[0,0,0],[0.995,0.005,0.001,0.001]); }
};

// The whole stall, on a folding bed. It answers with where each kind lies, for whoever looks at the goods (../kiosk.js), and `lamps` has where the two that the seller switches on shine from, and at what: his own face, since he stands behind them (../torch.js).
export function layElectrics(stock,{ w,y },pick) {
  const STEP = 0.283, x = i => (i-2.5)*STEP, turn = much => much*(pick()-0.5), chrome = (at,way) => DRAW.elec_torch(stock,at,way), carton = (at,size,way = 0) => stock.box('cardboard',at,size,'#a98a5c',[0,way,0]);
  // The torches of chrome lie on their cartons with the glass to him, and two stand on their heads.
  carton([x(0),y+0.035,-0.1],[0.24,0.07,0.2]); stock.add('slip','voltcard',[x(0),y+0.036,0.0006],[0.2,0.0625,1],WHITE,[0,0,0],part('carton')); chrome([x(0)-0.07,y+0.099,-0.02],[-PI/2,0.12,0]); chrome([x(0),y+0.099,-0.015],[-PI/2+0.55,-0.03,0]); chrome([x(0)+0.07,y+0.099,-0.02],[-PI/2,-0.1,0]);
  for (const a of [-0.075,0.075]) chrome([x(0)+a,y+LONG,0.1+turn(0.02)],[PI,turn(2),0]); chrome([x(0)+0.075,y+0.0295,0.185],[PI/2,-1.45,0.4]);
  // Of the others one looks up, because it has to be held.
  carton([x(1),y+0.045,-0.13],[0.22,0.09,0.16]); for (const [a,b,up,tone,way] of [[-0.055,-0.13,0.105,'#2f3b36',0.4],[0.055,-0.13,0.105,'#6a2020',-0.3],[-0.05,0.05,0.016,'#1f2023',0.5],[0.055,0.06,0.016,'#3a4a5c',-0.4],[0,0.16,0.016,'#2f3b36',0.15]]) DRAW.elec_dynamo(stock,[x(1)+a,y+up,b],[0,PI/2+way,0],tone);
  // The watches are around a roll of cardboard that lies on two books.
  for (const e of [-1,1]) stock.box('cardboard',[x(2)+0.1*e,y+0.03,0.03],[0.03,0.06,0.09],'#8d7046'); for (const [back,up,many] of [[0.03,0.09,4],[-0.12,0.17,4]]) { stock.add('tube','cardboard',[x(2),y+up,back],[0.062,0.25,0.062],'#b39a6a',[0,0,PI/2]); if (back<0) for (const e of [-1,1]) stock.box('cardboard',[x(2)+0.1*e,y+0.07,back],[0.03,0.14,0.08],'#8d7046');
    for (let i=0;i<many;i++) { const a = x(2)+0.058*(i-(many-1)/2), lean = -0.62+turn(0.12); DRAW.elec_watch(stock,[a,y+up-0.0375*Math.sin(lean),back+0.0375*Math.cos(lean)],[lean,0,0],false); stock.add('wristband','plastic',[a,y+up,back],[0.069,0.021,0.069],'#1a1b1f',[0,0,PI/2]); } }
  for (const [a,b,up,lean,way] of [[-0.075,-0.12,0.13,-0.35,0],[0.005,-0.12,0.13,-0.35,0.05],[0.085,-0.12,0.13,-0.35,-0.04],[-0.05,0.04,0.062,-0.62,0.06],[0.045,0.04,0.062,-0.62,-0.05],[0,0.165,0.006,-PI/2,0.2]]) DRAW.elec_calc(stock,[x(3)+a,y+up,b],[lean,way,0]); carton([x(3),y+0.035,-0.16],[0.26,0.07,0.12]);
  for (const [i,[a,b,up]] of [[-0.075,-0.17,0.08],[0.055,-0.18,0.08],[-0.06,0.02,0],[0.065,0.04,0]].entries()) DRAW.elec_alarm(stock,[x(4)+a,y+up,b],[0,turn(0.5),0],['#a3271c','#e0d6c0','#2f6b4a','#26407c'][i]); carton([x(4),y+0.04,-0.18],[0.27,0.08,0.14]);
  // The batteries stand in their box as eggs do, and packets before it.
  carton([x(5),y+0.02,-0.11],[0.24,0.04,0.2]); for (let i=0;i<6;i++) for (let k=0;k<5;k++) if (i+k!==9 && (i!==5 || k<3)) DRAW.cell(stock,[x(5)-0.095+0.038*i,y+0.041,-0.19+0.038*k],[0,6*pick(),0]); for (const [a,b,way] of [[-0.065,0.07,0.2],[0.03,0.08,-0.3],[-0.02,0.17,0.1]]) DRAW.elec_cells(stock,[x(5)+a,y,b],[0,way,0]);
  const wares = ELECTRICS.map((ware,i)=>{ stock.box('cardboard',[x(i)+(i===0 ? -0.02 : 0),y+0.032,0.285],[0.086,0.064,0.004],'#a98a5c',[-0.45,0,0]); stock.add('slip','voltcard',[x(i)+(i===0 ? -0.02 : 0),y+0.0329,0.2874],[0.083,0.061,1],WHITE,[-0.45,0,0],part('price '+ware.id)); return { id:ware.id,row:0,x:x(i),y:y+0.1,z:0.01,w:STEP*0.92,h:0.2,deep:0.64,face:i<2 ? 1 : 0 }; });
  stock.box('cardboard',[w/2-0.05,y-0.16,0.385],[0.27,0.115,0.004],'#a98a5c',[0,0,-0.04]); stock.add('slip','voltcard',[w/2-0.05,y-0.16,0.3876],[0.26,0.1,1],WHITE,[0,0,-0.04],part('sign'));
  const eyes = [0,1.5,-0.85], from = [[x(0),y+0.099+LONG*Math.sin(0.55),-0.015-LONG*Math.cos(0.55)],[x(1)-0.055,y+0.127,-0.195]], glows = [0,0], base = stock.base?.clone();
  return Object.assign(wares,{ close:true,lamps:{ elec_torch:{ from:from[0],to:eyes,shine:v=>{ glows[0] = v; } },elec_dynamo:{ from:from[1],to:eyes,shine:v=>{ glows[1] = v; } } },live(root) {
    const all = from.map(([a,b,c],i)=>{ const m = glare(i ? 0.019 : 0.025); m.position.set(a,b,c); m.lookAt(...eyes); const g = new THREE.Group(); g.add(m); g.applyMatrix4(base); root.add(g); return m; }); return () => all.forEach((m,i)=>{ m.visible = glows[i]>0.01; m.material.opacity = Math.min(1,glows[i]); });
  } });
}
// The glass of a torch that is on, looking along +z.
export function glare(r) { const m = new THREE.Mesh(new THREE.CircleGeometry(r,24),new THREE.MeshBasicMaterial({ color:new THREE.Color(5,4.2,2.6),transparent:true,side:THREE.DoubleSide })); m.visible = false; return m; }

// One thing by itself, for a hand, a wrist or the inventory.
export function alone(id,Stock,materials,more,...how) { const stock = new Stock(materials,{ ...more,...FINE }), g = new THREE.Group(); DRAW[id](stock,[0,0,0],...how); stock.build(g); return g; }
// The alarm clock with hands that go: `step` takes the time in seconds after midnight, and how hard it rings.
export function alarmClock(Stock,materials,more) {
  const root = new THREE.Group(), body = alone('elec_alarm',Stock,materials,more,[0,0,0],'#2f6b4a',false); root.add(body);
  const hands = [[0.024,0.003,0.0196],[0.036,0.002,0.0202],[0.038,0.0009,0.0208]].map(([long,wide,z],i)=>{ const s = new Stock(materials,{ ...more,...FINE }), g = new THREE.Group(); s.box('plastic',[0,long/2-0.004,0],[wide,long,0.0005],i===2 ? '#a3271c' : '#1c1b1a'); s.build(g); g.position.set(0,0.06,z); root.add(g); return g; });
  return { root,step(time,rings = 0,t = 0) { handsAt(time).forEach((a,i)=>{ hands[i].rotation.z = -a; }); root.rotation.z = 0.05*rings*Math.sin(t*95); root.position.x = 0.0012*rings*Math.sin(t*71); } };
}
