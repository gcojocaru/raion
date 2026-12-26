// What the lady with the books sells from her blanket: a camera and films for it, a red telephone without a cord, a coffee set for five with six saucers, and a book, among other books that nobody takes.
// The same drawings lie on the blanket, in flat 79 (flat.js, ../telephone.js, ../coffee.js) and in the pictures of the inventory. All in metres, each from the middle of its foot, its face along +z.
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { kitOf } from './electrics.js';
import { ATTIC } from './stall-goods.js';

const PI = Math.PI, WHITE = '#ffffff', SIZE = 1024, SERIF = 'Georgia,"Times New Roman",serif', HAND = '"Segoe Print","Bradley Hand","Comic Sans MS","Marker Felt",cursive', COBALT = '#23428c', GILT = '#b98f3a';
// Where each printed thing is in the picture: x, y, width and height from the upper left. The wraps go once around the china.
const CELLS = { badge:[8,8,250,44],speeds:[8,60,120,120],glass:[136,60,150,150],film:[296,8,190,250],dial:[496,8,250,250],portrait:[760,8,190,250],cup:[8,270,1008,90],pot:[8,368,1008,90],saucer:[8,466,1008,60],cover:[8,540,190,250],back:[206,540,46,250],spines:[262,540,480,250] };
const BACKS = [['EMINESCU','Poezii','#2f4a5a'],['Л. ТОЛСТОЙ','Война и мир · 2','#7a2a22'],['SANDA MARIN','Carte de bucate','#cfc2a0'],['ALECSANDRI','Pasteluri','#4c5238'],['','Chimie · 9','#8a6a2e'],['ЧЕХОВ','Рассказы','#3b3330'],['NEGRUZZI','Opere · 1','#5a2f3f'],['ДЮМА','Двадцать лет спустя','#26407c'],['HASDEU','Poezii','#6a5a3a'],['','Atlas medical','#b9b19c'],['CONTA','Scrieri','#2f4a3a'],['ЖЮЛЬ ВЕРН','Пятнадцатилетний капитан','#8a4a24']];
ATTIC.forEach(({ id },i)=>{ CELLS['tag '+id] = [8+168*i,802,160,110]; });
const part = id => { const [x,y,w,h] = CELLS[id]; return [x/SIZE,1-(y+h)/SIZE,w/SIZE,h/SIZE]; }, spine = n => { const [x,y,w,h] = part('spines'), one = w/BACKS.length; return [x+one*(n%BACKS.length),y,one,h]; };

function painted() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIZE; const c = canvas.getContext('2d'); c.fillStyle = '#ffffff'; c.fillRect(0,0,SIZE,SIZE);
  const at = (id,draw) => { const [x,y,w,h] = CELLS[id]; c.save(); c.translate(x,y); c.beginPath(); c.rect(-3,-3,w+6,h+6); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle'; draw(w,h); c.restore(); };
  const fill = (tone,x,y,w,h) => { c.fillStyle = tone; c.fillRect(x,y,w,h); }, text = (says,x,y,size,tone,how = 900,wide) => { c.fillStyle = tone; c.font = typeof how==='number' ? font(size,how) : how.replace('#',size+'px'); c.fillText(says,x,y,wide); }, disc = (tone,x,y,r) => { c.fillStyle = tone; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); };
  at('badge',(w,h)=>{ fill('#141516',-3,-3,w+6,h+6); text('СМЕНА · 8М',w/2,h/2+2,34,'#e8e6df',800,w-20); });
  at('speeds',w=>{ disc('#b9bab8',w/2,w/2,w); c.translate(w/2,w/2); ['1','2','3','4','5','6','7','8','9','10','11','12'].forEach((s,i)=>{ c.save(); c.rotate(i*PI/6); text(s,0,-44,15,i===3 ? '#a3271c' : '#1b1b1c',800); c.restore(); }); disc('#77787a',0,0,28); disc('#3a3b3d',0,0,5); });
  // The front of the lens: the ring with its name, and glass that is blue where the light falls on it.
  at('glass',w=>{ fill('#0f1011',-3,-3,w+6,w+6); c.translate(w/2,w/2); disc('#1b1c1e',0,0,72); for (let i=0;i<22;i++) { const a = -2.6+0.24*i; c.save(); c.rotate(a); text('ТРИПЛЕТ «Т-43» 4/40  '[i] ?? '',0,-60,13,'#d8d6cf',700); c.restore(); } disc('#060607',0,0,48); const g = c.createRadialGradient(-10,-14,2,0,0,38); g.addColorStop(0,'#c9d8ff'); g.addColorStop(0.18,'#5a6fb4'); g.addColorStop(0.55,'#2a2350'); g.addColorStop(1,'#08080c'); disc(g,0,0,36); disc('#ffffffb0',-13,-15,5); });
  at('film',(w,h)=>{ fill('#e2b32f',-3,-3,w+6,h+6); fill('#1c4a7c',0,0,w,96); text('ФОТО',w/2,50,58,'#f4f1e6',900,w-20); text('65',w/2,150,92,'#1b1a22',900); text('12 × 35 мм',w/2,214,26,'#1b1a22',800); });
  // Ten holes with the numbers under them, 1 at the upper right and 0 at the lower right.
  at('dial',w=>{ disc('#d8d4c8',w/2,w/2,w); c.translate(w/2,w/2); disc('#1a1a1c',0,0,121); for (let i=0;i<10;i++) { const a = -0.95-0.5*i, x = 88*Math.cos(a), y = 88*Math.sin(a); disc('#e9e4d4',x,y,20); text(String((i+1)%10),x,y+1,24,'#1b1a22',800); } disc('#2a2a2d',0,0,52); disc('#d8d2bd',0,0,40); text('79',0,2,36,'#3a3a5c',`700 # ${HAND}`); c.save(); c.rotate(0.72); c.fillStyle = '#b9bab8'; c.fillRect(66,-6,58,10); c.restore(); });
  // Somebody by the sea in the summer of 1962, not quite in the middle, because whoever pressed the button was looking at her.
  at('portrait',(w,h)=>{ fill('#e6dcc2',-3,-3,w+6,h+6); c.save(); c.beginPath(); c.rect(12,12,w-24,h-52); c.clip(); const sky = c.createLinearGradient(0,12,0,h); sky.addColorStop(0,'#cbbd9c'); sky.addColorStop(0.5,'#b5a683'); sky.addColorStop(0.52,'#8a7b5c'); sky.addColorStop(0.75,'#a3946f'); c.fillStyle = sky; c.fillRect(0,0,w,h); c.strokeStyle = '#d8ccab'; c.lineWidth = 2; for (let i=0;i<6;i++) { c.beginPath(); c.moveTo(12,122+9*i); c.bezierCurveTo(60,118+9*i,120,128+9*i,w,120+9*i); c.stroke(); }
    c.fillStyle = '#efe6cd'; c.beginPath(); c.moveTo(86,h); c.quadraticCurveTo(80,142,102,128); c.lineTo(134,128); c.quadraticCurveTo(160,144,156,h); c.fill(); c.fillStyle = '#c2a27a'; c.fillRect(111,110,15,24); c.beginPath(); c.ellipse(118,96,17,21,0,0,7); c.fill(); c.fillStyle = '#4a3a26'; c.beginPath(); c.ellipse(118,84,21,16,0,PI,0); c.fill(); c.beginPath(); c.ellipse(135,98,8,20,-0.2,0,7); c.fill(); c.fillStyle = '#e9dec2'; c.beginPath(); c.ellipse(116,80,36,9,-0.12,0,7); c.fill(); c.beginPath(); c.ellipse(117,72,19,13,-0.12,PI,0); c.fill(); c.strokeStyle = '#5a4630'; c.lineWidth = 2; c.beginPath(); c.arc(117,101,6,0.4,2.6); c.stroke(); c.restore(); text('Odesa, 1962',w/2,h-20,20,'#4a4560',`600 # ${HAND}`); });
  // Around the china: cobalt twigs between two thin lines, and gilt that has worn off along the rim. `low` and `high` are where that is seen, from the foot up.
  const wrap = (id,low,high,rim) => at(id,(w,h)=>{ fill('#efece2',-3,-3,w+6,h+6); const y = k => h*(1-k), mid = (y(low)+y(high))/2, tall = y(low)-y(high); for (const k of [low,high]) fill(COBALT,-3,y(k)-1,w+6,2); fill(GILT,-3,y(rim)-3,w+6,6);
    for (let i=0;i<12;i++) { const x = (i+0.5)*w/12, r = tall*0.17; c.strokeStyle = COBALT; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x-38,mid+tall*0.2); c.bezierCurveTo(x-18,mid-tall*0.42,x+16,mid+tall*0.5,x+38,mid-tall*0.18); c.stroke(); for (let k=0;k<5;k++) disc(COBALT,x+r*Math.cos(k*1.257),mid+r*Math.sin(k*1.257),r*0.62); disc('#dfe3ee',x,mid,r*0.45); for (const [a,b] of [[-26,0.05],[24,0.08],[34,-0.24],[-34,0.24]]) { c.fillStyle = COBALT; c.beginPath(); c.ellipse(x+a,mid+tall*b,6,2.6,a>0 ? 0.6 : -0.6,0,7); c.fill(); } } });
  wrap('cup',0.33,0.52,0.6); wrap('pot',0.3,0.52,0.86); wrap('saucer',0.45,0.72,0.86);
  at('cover',(w,h)=>{ fill('#8a5a2c',-3,-3,w+6,h+6); for (let i=0;i<260;i++) fill('#0000000d',(i*37)%w,(i*91)%h,9,2); c.strokeStyle = '#e8d7a8'; c.lineWidth = 3; c.strokeRect(12,12,w-24,h-24); c.lineWidth = 1; c.strokeRect(17,17,w-34,h-34); text('ION CREANGĂ',w/2,44,19,'#f0e2b8',`700 # ${SERIF}`); text('AMINTIRI',w/2,86,31,'#f0e2b8',`700 # ${SERIF}`,w-44); text('DIN COPILĂRIE',w/2,113,19,'#f0e2b8',`700 # ${SERIF}`,w-44);
    // A house under a hill, with a cat before the oven: what everybody remembers of it.
    c.strokeStyle = '#f0e2b8'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(30,206); c.quadraticCurveTo(84,144,166,196); c.moveTo(66,208); c.lineTo(66,178); c.lineTo(124,178); c.lineTo(124,208); c.moveTo(56,180); c.lineTo(95,150); c.lineTo(134,180); c.moveTo(108,160); c.lineTo(108,146); c.lineTo(116,146); c.lineTo(116,166); c.moveTo(87,208); c.lineTo(87,189); c.lineTo(101,189); c.lineTo(101,208); c.moveTo(26,209); c.lineTo(166,209); c.stroke(); fill('#0000001f',0,h-5,w,8); });
  const back = (says,name,tone,w,h) => { fill(tone,0,-3,w,h+6); fill('#00000030',0,0,3,h); fill('#ffffff18',w*0.4,0,5,h); const light = tone==='#cfc2a0' || tone==='#b9b19c' ? '#2a2018' : '#ead9a6'; for (const y of [10,h-14]) fill(light,4,y,w-8,2); c.save(); c.translate(w/2,h/2); c.rotate(-PI/2); if (says) { text(says,-h*0.24,1,17,light,800,h*0.38); text(name,h*0.17,1,15,light,600,h*0.52); } else text(name,0,1,19,light,800,h*0.8); c.restore(); };
  at('back',(w,h)=>back('CREANGĂ','Amintiri din copilărie','#8a5a2c',w,h)); at('spines',(w,h)=>BACKS.forEach(([a,b,tone],i)=>{ c.save(); c.translate(i*w/BACKS.length,0); back(a,b,tone,w/BACKS.length,h); c.restore(); }));
  ATTIC.forEach(({ id,lei })=>at('tag '+id,(w,h)=>{ fill('#e6dcc2',-3,-3,w+6,h+6); for (let y=22;y<h;y+=22) fill('#8aa0c466',0,y,w,1.5); fill('#c4473a80',24,0,1.5,h); text(`${lei} lei`,w/2+10,h/2+4,58,'#23366f',`700 # ${HAND}`,w-40); }));
  const map = new THREE.CanvasTexture(canvas); map.anisotropy = 16; return map;
}

// `extra` of a part is its place in the picture.
export function atticMaterials(make = surface) {
  const relics = { value:painted() }, of = (rough,more = '') => make({ rough,extra:true,uniforms:{ relics },declare:'uniform sampler2D relics;',age:'paint *= pow(texture2D(relics,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2));'+more });
  return { relic:of(0.24),reliccard:of(0.88,'paint *= 0.88+0.18*cloud(at*19.0);'),porcelain:of(0.1),bakelite:make({ rough:0.2,age:'paint *= 0.92+0.12*cloud(at*13.0); rough = 0.14+0.2*smoothstep(0.45,0.7,cloud(at*21.0));' }),grained:make({ rough:0.62,age:'paint *= 0.7+0.5*grain(at*1400.0);' }),plated:make({ rough:0.2,metal:0.7 }),pages:make({ rough:0.95,age:'paint *= 0.72+0.4*grain(vec2(at.x*3.0,at.y*900.0));' }) };
}

const lathe = (points,around) => new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),around);
// Rings one over the other, each a rounded box: how high, how wide, how deep, how far ahead, and how square it is. The last one is closed.
function loft(rings,around) {
  const P = [], I = [], add = (y,w,d,z,n) => { for (let k=0;k<=around;k++) { const a = 2*PI*k/around, c = Math.cos(a), s = Math.sin(a), soft = v => Math.sign(v)*Math.abs(v)**(2/n); P.push(w/2*soft(c),y,z+d/2*soft(s)); } };
  for (const [y,w,d,z = 0,n = 6] of rings) add(y,w,d,z,n); const [y,,,z = 0] = rings.at(-1); add(y,0,0,z,2); const wide = around+1;
  for (let i=0;i<rings.length;i++) for (let k=0;k<around;k++) { const q = i*wide+k, r = q+wide; I.push(q,r,q+1,q+1,r,r+1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
const curve = (points,r,steps,round) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),steps,r,round);
// The china. A cup is open: its profile goes up outside, over the rim and down again inside.
export const CUP = { r:0.0385,high:0.057 };
const CUPS = [[0.017,0.003],[0.0205,0],[0.0215,0.004],[0.0275,0.013],[0.0335,0.028],[0.037,0.045],[0.04,0.057],[0.0388,0.0575],[0.0355,0.044],[0.031,0.026],[0.019,0.008],[0,0.006]], SAUCERS = [[0,0.003],[0.03,0.003],[0.034,0],[0.036,0.002],[0.055,0.008],[0.068,0.0135],[0.0688,0.0148],[0.055,0.0104],[0.034,0.0062],[0.026,0.0052],[0,0.005]].reverse(), POTS = [[0,0.002],[0.04,0],[0.043,0.006],[0.056,0.03],[0.063,0.062],[0.0605,0.095],[0.05,0.13],[0.0415,0.156],[0.0425,0.17],[0.0455,0.178],[0.044,0.18]];
const shapes = k => ({ teacup:() => lathe(CUPS,12*k),undercup:() => lathe(SAUCERS,14*k),moccapot:() => lathe(POTS,14*k),moccalid:() => lathe([[0.0455,0],[0.043,0.006],[0.03,0.014],[0.012,0.02],[0.0055,0.024],[0.009,0.031],[0.0085,0.037],[0,0.04]],14*k),
  cupear:() => new THREE.TorusGeometry(1,0.17,4+2*k,7*k,PI*1.05),beakpipe:() => curve([[0.05,0.052,0],[0.083,0.075,0],[0.094,0.115,0],[0.112,0.158,0]],0.0085,7*k,5+2*k),
  smenabody:() => loft([[0,0.094,0.032],[0.0015,0.0975,0.0355],[0.0575,0.0975,0.0355],[0.0595,0.096,0.034]],14*k),visor:() => loft([[0,0.0975,0.0335],[0.0095,0.095,0.031],[0.0115,0.09,0.027]],14*k),barrelring:() => new THREE.CylinderGeometry(0.5,0.5,1,k>1 ? 36 : 14),
  phonebase:() => loft([[0,0.205,0.215,0,5],[0.005,0.212,0.222,0,5],[0.022,0.21,0.22,0,5],[0.05,0.178,0.178,-0.014,5],[0.082,0.142,0.122,-0.034,5],[0.096,0.136,0.098,-0.042,5],[0.099,0.128,0.088,-0.043,5]],16*k),handpiece:() => curve([[-0.088,0,0],[-0.074,0.022,0],[-0.03,0.034,0],[0.03,0.034,0],[0.074,0.022,0],[0.088,0,0]],0.0125,8*k,6+2*k),earpiece:() => lathe([[0,-0.012],[0.022,-0.012],[0.0265,-0.007],[0.0245,0.006],[0.0165,0.018],[0,0.022]],10*k),
  smallslip:() => new THREE.PlaneGeometry(1,1) });
// On the blanket there are a dozen cups and saucers; FINER is for what one has at home.
export const ATTIC_SHAPES = shapes(1), FINE_ATTIC = shapes(2);

const kit = (stock,at,turn) => kitOf(stock,at,turn);
// A spot of the picture that is white, for china without a pattern.
export const PLAIN = [0.97,0.9,0.001,0.001]; const DIAL = -0.92, RED = '#a3201a';
export const DRAW = {
  attic_camera(stock,at,turn) {
    const put = kit(stock,at,turn), black = '#1b1c1e'; put('smenabody','grained',[0,0,0],[1,1,1],black); put('visor','bakelite',[0,0.0592,0],[1,1,1],black); put('box','plated',[0,0.0592,0],[0.0982,0.0014,0.036],'#b9bab8'); put('smallslip','relic',[-0.016,0.0655,0.01695],[0.05,0.0088,1],WHITE,[-0.12,0,0],part('badge'));
    // The window one looks through, and the lens on its two rings.
    put('box','bakelite',[0.03,0.0655,0.0145],[0.019,0.0095,0.006],'#0a0a0b'); put('box','relic',[0.03,0.0655,0.0178],[0.013,0.0066,0.0006],'#8fa0b4',[0,0,0],[0.17,0.86,0.01,0.01]); for (const [r,z,deep,material,tone] of [[0.052,0.0205,0.006,'bakelite','#141516'],[0.046,0.0265,0.008,'plated','#a9aaa8'],[0.043,0.0335,0.0075,'bakelite','#17181a'],[0.0405,0.0385,0.0045,'plated','#c9cac8']]) put('barrelring',material,[0,0.031,z],[r,deep,r],tone,[PI/2,0,0]); put('barrelring','relic',[0,0.031,0.0409],[0.0385,0.0006,0.0385],WHITE,[PI/2,0,0],part('glass'));
    for (let i=0;i<14;i++) { const a = i*PI/7; put('box','bakelite',[0.0232*Math.cos(a),0.031+0.0232*Math.sin(a),0.0265],[0.0016,0.0034,0.0066],'#2a2b2d',[0,0,a]); }
    put('barrelring','plated',[-0.034,0.073,0],[0.017,0.0045,0.017],'#c2c3c1'); put('barrelring','relic',[0.034,0.0733,-0.001],[0.021,0.005,0.021],WHITE,[0,0,0],part('speeds')); put('barrelring','plated',[0.012,0.0725,0.004],[0.0075,0.004,0.0075],'#d3d4d2'); put('box','plated',[-0.004,0.0715,-0.002],[0.019,0.0018,0.019],'#9d9e9c'); for (const e of [-1,1]) put('box','plated',[-0.004+0.0088*e,0.073,-0.002],[0.0014,0.003,0.019],'#c2c3c1');
    for (const e of [-1,1]) put('ring','plated',[e*0.0505,0.052,0],[0.009,0.012,0.009],'#b9bab8',[0,PI/2,0]); },
  attic_film(stock,at,turn) { const put = kit(stock,at,turn); put('box','reliccard',[0,0.0225,0],[0.036,0.045,0.036],'#e2b32f',[0,0,0],[0.31,0.93,0.001,0.001]); for (let i=0;i<4;i++) put('smallslip','reliccard',[0.0183*Math.sin(i*PI/2),0.0225,0.0183*Math.cos(i*PI/2)],[0.036,0.045,1],WHITE,[0,i*PI/2,0],part('film')); put('box','reliccard',[0,0.0452,0],[0.0362,0.0008,0.0362],'#1c4a7c',[0,0,0],[0.001,0.001,0.001,0.001]); },
  // The tin the film sits in, for beside its box.
  can(stock,at,turn) { const put = kit(stock,at,turn); put('barrelring','plated',[0,0.02,0],[0.032,0.04,0.032],'#b9bab8'); put('barrelring','plated',[0,0.043,0],[0.0345,0.013,0.0345],'#a9aaa8'); },
  // The base with its cradle, and the receiver by itself (`handset`), which lies on it or in somebody’s hand.
  phone(stock,at,turn) { const put = kit(stock,at,turn), lean = [DIAL+PI/2,0,0]; put('phonebase','bakelite',[0,0,0],[1,1,1],RED); put('barrelring','bakelite',[0,0.0545,0.0695],[0.12,0.011,0.12],'#8a1a15',lean); put('barrelring','relic',[0,0.0597,0.0733],[0.112,0.0026,0.112],WHITE,lean,part('dial'));
    for (const e of [-1,1]) { put('box','bakelite',[e*0.048,0.106,-0.043],[0.016,0.02,0.052],RED); for (const z of [-0.024,0.024]) put('box','bakelite',[e*0.048,0.119,-0.043+z],[0.015,0.016,0.007],RED); put('barrelring','plated',[e*0.034,0.103,-0.043],[0.008,0.014,0.008],'#d3d5d4'); }
    // Out of its back comes what is left of the cord.
    put('box','bakelite',[0.03,0.012,-0.112],[0.012,0.008,0.012],'#1a1a1c'); put('barrelring','bakelite',[0.031,0.008,-0.124],[0.005,0.022,0.005],'#1a1a1c',[PI/2+0.3,0,0.2]); },
  handset(stock,at,turn) { const put = kit(stock,at,turn); put('handpiece','bakelite',[0,0,0],[1,1,1],RED); for (const e of [-1,1]) { put('earpiece','bakelite',[e*0.0885,-0.006,0],[1,1,1],RED,[0,0,0.32*e]); for (let i=0;i<5;i++) put('box','bakelite',[e*0.0925+0.007*Math.cos(i*1.257),-0.0185,0.007*Math.sin(i*1.257)],[0.0032,0.001,0.0032],'#1a1a1c',[0,0,0.32*e]); } },
  attic_phone(stock,at,turn = [0,0,0]) { DRAW.phone(stock,at,turn); const put = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn,'YXZ')), v = new THREE.Vector3(0,0.128,-0.043).applyMatrix4(put); DRAW.handset(stock,[at[0]+v.x,at[1]+v.y,at[2]+v.z],turn); },
  cup(stock,at,turn) { const put = kit(stock,at,turn); put('teacup','porcelain',[0,0,0],[1,1,1],WHITE,[0,0,0],part('cup')); put('cupear','porcelain',[0.0345,0.0305,0],[0.0155,0.0155,0.0155],'#efece2',[0,0,-1.62],PLAIN); },
  saucer(stock,at,turn) { kit(stock,at,turn)('undercup','porcelain',[0,0,0],[1,1,1],WHITE,[0,0,0],part('saucer')); },
  pot(stock,at,turn) { const put = kit(stock,at,turn), plain = PLAIN; put('moccapot','porcelain',[0,0,0],[1,1,1],WHITE,[0,0,0],part('pot')); put('moccalid','porcelain',[0,0.1785,0],[1,1,1],WHITE,[0,0,0],[...part('pot').slice(0,2),0.001,0.001]); put('beakpipe','porcelain',[0,0,0],[1,1,1],'#efece2',[0,0,0],plain); put('cupear','porcelain',[-0.053,0.095,0],[0.036,0.044,0.036],'#efece2',[0,0,PI/2-0.05],plain); },
  attic_coffee(stock,at,turn) { const [x,y,z] = at; DRAW.pot(stock,[x-0.05,y,z-0.05],turn); for (const [a,b] of [[0.085,0.01],[-0.01,0.085]]) { DRAW.saucer(stock,[x+a,y,z+b],turn); DRAW.cup(stock,[x+a,y+0.0052,z+b],[0,(turn?.[1] ?? 0)-0.6,0]); } },
  // It lies on its back, the title up.
  attic_book(stock,at,turn) { const put = kit(stock,at,turn), [w,h,d] = [0.128,0.169,0.022]; put('box','pages',[0.002,d/2,0],[w-0.008,d-0.004,h-0.008],'#d9cba6'); for (const y of [0.001,d-0.001]) put('box','reliccard',[0,y,0],[w,0.0024,h],'#8a5a2c',[0,0,0],[0.02,0.23,0.001,0.001]); put('box','reliccard',[-w/2,d/2,0],[0.0024,d,h],'#8a5a2c',[0,0,0],[0.001,0.001,0.001,0.001]); put('smallslip','reliccard',[0,d+0.0004,0],[w,h,1],WHITE,[-PI/2,0,0],part('cover')); put('smallslip','reliccard',[-w/2-0.0014,d/2,0],[d,h,1],WHITE,[-PI/2,-PI/2,0],part('back')); }
};
// A book that stands with its back to whoever looks, `n` says which, or lies flat with its back to the front.
export const thickness = n => 0.018+0.012*((n*7)%5)/4;
function standing(stock,x,y,z,n,high,lean = 0) { const put = kit(stock,[x,y,z],[0,0,lean]), wide = thickness(n), tone = BACKS[n%BACKS.length][2]; put('box','enamel',[0,high/2,-0.07],[wide,high,0.14],tone); put('smallslip','reliccard',[0,high/2,0.0006],[wide,high,1],WHITE,[0,0,0],spine(n)); }
function lying(stock,x,y,z,n,long,turn) { const put = kit(stock,[x,y,z],[0,turn,0]), high = thickness(n); put('box','enamel',[0,high/2,-0.07],[long,high,0.145],BACKS[n%BACKS.length][2]); put('box','pages',[0,high/2,-0.0705],[long+0.0008,high-0.005,0.137],'#d9cba6'); put('smallslip','reliccard',[0,high/2,0.0031],[high,long,1],WHITE,[0,0,-PI/2],spine(n)); return high; }

// The whole blanket. It answers with where each kind lies, for whoever looks at the goods (../kiosk.js).
export function layAttic(stock,{ w,y },pick) {
  const STEP = 0.455, x = i => (i-2)*STEP, turn = much => much*(pick()-0.5), heap = (at,z,list,long = 0.2) => { let up = y; for (const n of list) up += lying(stock,at+turn(0.02),up,z,n,long-0.012*((n*3)%4),turn(0.4)); return up; };
  // The camera on its case, with the strap around it, and behind it who it once looked at.
  const caseTone = '#4a2c1a'; stock.box('grained',[x(0)-0.005,y+0.026,0.03],[0.15,0.052,0.1],caseTone,[0,0.16,0]); stock.box('grained',[x(0)-0.005,y+0.054,0.03],[0.154,0.006,0.104],'#5a3822',[0,0.16,0]); DRAW.attic_camera(stock,[x(0)+0.002,y+0.057,0.04],[0,0.16,0]); for (const [a,b] of [[[-0.088,0.05,0.01],[-0.13,0.004,0.11]],[[-0.13,0.004,0.11],[-0.05,0.004,0.2]],[[-0.05,0.004,0.2],[0.07,0.004,0.17]],[[0.07,0.004,0.17],[0.078,0.05,0.04]]]) stock.bar('grained',[x(0)+a[0],y+a[1],a[2]],[x(0)+b[0],y+b[1],b[2]],0.008,caseTone);
  const high = heap(x(0)-0.03,-0.17,[1,7,4]); stock.box('wood',[x(0)-0.03,high+0.088,-0.265],[0.142,0.18,0.012],'#4a2f1c',[-0.2,0.1,0]); stock.add('smallslip','reliccard',[x(0)-0.0292,high+0.0893,-0.2578],[0.12,0.158,1],WHITE,[-0.2,0.1,0],part('portrait'));
  // The films, most of them in their boxes, before the books that stand.
  for (const [a,b,up,way] of [[-0.062,0.02,0,0.2],[-0.02,0.0,0,-0.1],[0.026,0.02,0,0.3],[-0.04,0.012,0.046,-0.25],[0.066,0.1,0,-0.5]]) DRAW.attic_film(stock,[x(1)+a,y+up,b],[0,way,0]); DRAW.can(stock,[x(1)-0.04,y,0.12]); DRAW.can(stock,[x(1)+0.012,y+0.0165,0.13],[PI/2,0,0.7]);
  let along = x(1)-0.17; for (const n of [0,3,6,8,10,2,5,9,11]) { const wide = thickness(n); standing(stock,along+wide/2,y,-0.13,n,0.185+0.022*((n*5)%4)/3); along += wide+0.0015; } standing(stock,along+0.036,y,-0.13,4,0.19,0.2); stock.box('concrete',[x(1)-0.195,y+0.05,-0.2],[0.045,0.1,0.12],'#8a4a34');
  DRAW.attic_phone(stock,[x(2)+0.01,y,-0.03],[0,-0.22,0]); heap(x(2)+0.17,-0.22,[9,5]);
  // The set, in two rows, and the sixth saucer by itself.
  DRAW.pot(stock,[x(3)-0.06,y,-0.2],[0,0.5,0]); for (const [i,[a,b]] of [[0.075,-0.2],[-0.11,-0.045],[0.045,-0.05],[-0.075,0.105],[0.08,0.1]].entries()) { DRAW.saucer(stock,[x(3)+a,y,b]); DRAW.cup(stock,[x(3)+a,y+0.0052,b],[0,-0.7+0.5*(i%3),0]); } DRAW.saucer(stock,[x(3)+0.185,y+0.001,0.03],[0,0.4,0]);
  DRAW.attic_book(stock,[x(4),heap(x(4),0.05,[7,1],0.22),-0.01],[0,0.14,0]);
  // An old radio that only she still hears, and three glasses.
  stock.box('wood',[x(4)-0.02,y+0.13,-0.3],[0.42,0.26,0.18],'#5b3a22'); stock.box('linen',[x(4)-0.09,y+0.14,-0.205],[0.22,0.18,0.012],'#a5916a'); for (const h of [0.17,0.09]) stock.add('tube','enamel',[x(4)+0.11,y+h,-0.205],[0.05,0.02,0.05],'#d8d2c2',[PI/2,0,0]); for (let i=0;i<3;i++) stock.add('cone','jar',[x(2)-0.17+0.085*i,y+0.065,-0.3+0.03*(i%2)],[0.07,0.13,0.07],'#b9cdd2',[PI,0,0]);
  return Object.assign(ATTIC.map((ware,i)=>{ stock.box('cardboard',[x(i),y+0.03,0.345],[0.094,0.064,0.003],'#cfc2a0',[-0.5,0,0]); stock.add('smallslip','reliccard',[x(i),y+0.0311,0.3472],[0.092,0.062,1],WHITE,[-0.5,0,0],part('tag '+ware.id)); return { id:ware.id,row:0,x:x(i),y:y+0.08,z:0,w:STEP*0.92,h:0.2,deep:0.78,face:i ? 0 : 0.7 }; }),{ close:true });
}

// One thing by itself, for the flat or the inventory.
export function alone(id,Stock,materials,more,...how) { const stock = new Stock(materials,{ ...more,...FINE_ATTIC }), g = new THREE.Group(); DRAW[id](stock,[0,0,0],...how); stock.build(g); return g; }
