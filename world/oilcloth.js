// The oilcloth of the bazaar: six patterns that go on forever, the stall with its rolls, and the strip on the counter that is pulled, cut and rolled up in the job of ../cloth-hour.js. Of the same stuff are the cloths on the kitchen table of flat 79 and what covers the window on the stairs (../oilcloth.js).
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { CLOTHS, CLOTH_END, ORDERS } from './stall-goods.js';
import { TABLE, measure } from './cloth-plan.js';

// --- Patterns ---
// One tile of each, so many metres wide. Those with checks have lines one can cut along, the others have none.
const TILE = 512, PERIOD = 0.32;
const spot = (c,x,y,r,tone) => { c.fillStyle = tone; c.beginPath(); c.arc(x,y,r,0,7); c.fill(); }, leaf = (c,x,y,turn,long,tone,vein) => { c.save(); c.translate(x,y); c.rotate(turn); c.fillStyle = tone; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(long*0.5,-long*0.42,long,0); c.quadraticCurveTo(long*0.5,long*0.42,0,0); c.fill(); c.strokeStyle = vein; c.lineWidth = 2; c.beginPath(); c.moveTo(2,0); c.lineTo(long*0.9,0); c.stroke(); c.restore(); };
const gingham = (ground,tone,n) => c => { c.fillStyle = ground; c.fillRect(0,0,TILE,TILE); c.fillStyle = tone; const s = TILE/n; for (let i=0;i<n;i+=2) { c.fillRect(i*s,0,s,TILE); c.fillRect(0,i*s,TILE,s); } };
// What does not fit into the tile comes in again on the other side.
const strewn = (ground,draw) => (c,random) => { c.fillStyle = ground; c.fillRect(0,0,TILE,TILE); for (const x of [-TILE,0,TILE]) for (const y of [-TILE,0,TILE]) { c.save(); c.translate(x,y); draw(c); c.restore(); } };
function grapes(c) {
  for (const [x,y,turn] of [[140,120,0],[396,376,0.25]]) {
    c.save(); c.translate(x,y); c.rotate(turn); c.strokeStyle = '#6b5a30'; c.lineWidth = 6; c.beginPath(); c.moveTo(0,-20); c.quadraticCurveTo(6,-52,34,-64); c.stroke();
    // A leaf with five points, and the berries in rows that get shorter.
    for (const a of [-2.9,-2.2,-1.5,-0.8,-0.1]) leaf(c,-34,-34,a,66,'#5f8a3c','#3f6428'); for (const a of [-0.9,0.1]) leaf(c,40,-46,a,54,'#7da04a','#4d7430');
    for (let r=0;r<6;r++) for (let i=0;i<6-r;i++) { const bx = (i-(5-r)/2)*25+4*Math.sin(3*r+i), by = r*21+3*Math.cos(5*i); spot(c,bx,by,14.5,'#3d2350'); spot(c,bx-1,by-1,12.5,(i+r)%3 ? '#6a3d86' : '#7d4a94'); spot(c,bx-4,by-5,3.6,'#c9aedb'); }
    c.restore();
  }
  for (const [x,y,a] of [[372,96,0.6],[110,390,-0.5],[270,250,2.4]]) { leaf(c,x,y,a,46,'#8dac58','#5b7d36'); spot(c,x-8,y+6,8,'#6a3d86'); spot(c,x-20,y-4,7,'#7d4a94'); }
}
function roses(c) {
  for (const [x,y,r] of [[130,140,54],[390,330,60],[372,84,34],[120,398,38]]) { for (const a of [0.5,2.5,4.4]) leaf(c,x+r*0.7*Math.cos(a),y+r*0.7*Math.sin(a),a,r*0.95,'#5c8a55','#3c6440'); spot(c,x,y,r,'#a93350'); for (let k=0;k<13;k++) { const a = 2.4*k, d = r*0.72*Math.sqrt(1-k/13); spot(c,x+d*0.7*Math.cos(a),y+d*0.7*Math.sin(a),r*(0.44-0.02*k),k%2 ? '#d8607c' : '#c1465f'); } spot(c,x,y,r*0.13,'#8a2440'); }
  for (const [x,y] of [[250,240],[256,470],[20,270],[480,196]]) { spot(c,x,y,9,'#d8607c'); leaf(c,x+6,y+4,0.7,26,'#5c8a55','#3c6440'); }
}
function lemons(c) {
  for (const [x,y,a] of [[120,120,0.5],[372,190,-0.7],[180,372,2.6],[420,430,0.2]]) {
    c.save(); c.translate(x,y); c.rotate(a); for (const t of [2.6,3.5]) leaf(c,-38,0,t,60,'#4f8048','#335c34'); c.fillStyle = '#c39a1c'; c.beginPath(); c.ellipse(0,0,52,36,0,0,7); c.fill(); c.beginPath(); c.ellipse(50,0,12,9,0,0,7); c.fill(); c.fillStyle = '#ecc93a'; c.beginPath(); c.ellipse(-2,-4,45,29,0,0,7); c.fill(); c.fillStyle = '#f8e58a'; c.beginPath(); c.ellipse(-14,-14,17,7,-0.3,0,7); c.fill(); c.restore();
  }
  for (const [x,y] of [[256,64],[56,262],[300,300],[480,310],[286,470]]) { for (let k=0;k<5;k++) spot(c,x+12*Math.cos(1.26*k),y+12*Math.sin(1.26*k),9,'#f6f3ea'); spot(c,x,y,6,'#e0b030'); }
}
const DRAW = {
  red:gingham('#ebe5d6','#b0282280',8),blue:gingham('#e6e6e0','#28508e88',8),
  green:c=>{ gingham('#e3e4d0','#2f6b4a78',8)(c); c.fillStyle = '#c9a43a'; for (let i=0;i<4;i++) { c.fillRect(i*128+94,0,5,TILE); c.fillRect(0,i*128+94,TILE,5); } },
  grapes:strewn('#ece3c8',grapes),roses:strewn('#efdcd6',roses),lemons:strewn('#bcd5dc',lemons)
};
export const LOOKS = Object.keys(DRAW);
// For the shader: which pattern, how large the piece is in metres, and how much of it is `lit` whatever the light.
export const lookOf = (name,[w,h],lit = 0) => { const n = LOOKS.indexOf(name); if (n<0) throw new Error(`No oilcloth ${name}`); return [n,w/PERIOD,h/PERIOD,lit]; };

let tiles = null;
function painted() {
  if (tiles) return tiles; const data = new Uint8Array(4*TILE*TILE*LOOKS.length); let n = 31; const random = () => (n = (n*16807)%2147483647)/2147483647;
  LOOKS.forEach((name,i)=>{ const canvas = document.createElement('canvas'); canvas.width = canvas.height = TILE; const c = canvas.getContext('2d',{ willReadFrequently:true }); DRAW[name](c,random); const got = c.getImageData(0,0,TILE,TILE)?.data; if (got) data.set(got,4*TILE*TILE*i); });
  tiles = new THREE.DataArrayTexture(data,TILE,TILE,LOOKS.length); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.minFilter = THREE.LinearMipmapLinearFilter; tiles.magFilter = THREE.LinearFilter; tiles.generateMipmaps = true; tiles.anisotropy = 8; tiles.needsUpdate = true; return tiles;
}

// --- What is written ---
const SIZE = [1024,512], LONG = TABLE.most+0.02, LABELS = { ruler:[0,0,1024,44],blue:[0,60,150,112],grapes:[160,60,150,112],end:[320,60,150,112],...Object.fromEntries(ORDERS.map(({ n },i)=>['slip'+n,[(i%3)*210,190+(i>2 ? 156 : 0),200,146]])) }, part = id => { const [x,y,w,h] = LABELS[id]; return [x/SIZE[0],1-(y+h)/SIZE[1],w/SIZE[0],h/SIZE[1]]; };
let papers = null;
function written() {
  if (papers) return papers; const canvas = document.createElement('canvas'); [canvas.width,canvas.height] = SIZE; const c = canvas.getContext('2d');
  const at = (id,draw) => { const [x,y,w,h] = LABELS[id]; c.save(); c.translate(x,y); c.beginPath(); c.rect(-2,-2,w+4,h+4); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle'; draw(w,h); c.restore(); }, text = (says,x,y,size,tone,wide) => { c.fillStyle = tone; c.font = font(size,900); c.fillText(says,x,y,wide); };
  // The metre of the shop, from zero at the scissors: a line for every ten centimetres, and a long one with its number for every half metre.
  at('ruler',(w,h)=>{ c.fillStyle = '#d8b25c'; c.fillRect(-2,-2,w+4,h+4); c.fillStyle = '#1d1a16'; for (let i=0;i*0.1<LONG;i++) { const x = i*0.1/LONG*w; c.fillRect(x-(i%5 ? 1.5 : 2.5),0,i%5 ? 3 : 5,i%5 ? 17 : 44); if (i && i%5===0) text(i===5 ? '50' : i===10 ? '1 m' : '1,50',x-(i===5 ? 22 : 32),25,30,'#1d1a16'); } });
  for (const { id,lei } of [...CLOTHS,CLOTH_END]) at(id.split('_')[1],(w,h)=>{ c.fillStyle = '#e2dccb'; c.fillRect(-2,-2,w+4,h+4); text(lei,w/2-24,h/2+4,88,'#a3271c'); text(lei===1 ? 'leu' : 'lei',w/2+36,h/2+20,36,'#a3271c'); });
  // The slips are torn out of an exercise book, and each is in another hand.
  ORDERS.forEach(({ n,cm,window },i)=>at('slip'+n,(w,h)=>{ c.fillStyle = '#e8e4d6'; c.fillRect(-2,-2,w+4,h+4); c.fillStyle = '#5f7fb044'; for (let y=20;y<h;y+=19) c.fillRect(0,y,w,1.6); c.translate(w/2,h/2); c.rotate([-0.05,0.04,0.02,-0.03,0.06,-0.02][i]); const tone = ['#24357c','#2b2b30','#24357c','#5a2a6a','#24357c','#2b2b30'][i]; c.fillStyle = tone; c.font = 'italic 700 58px Georgia,"Liberation Serif",serif'; c.fillText(measure(cm),0,-24,w-22); c.font = 'italic 700 44px Georgia,"Liberation Serif",serif'; c.fillText(window ? 'geam' : 'masă',0,34,w-40); }));
  papers = new THREE.CanvasTexture(canvas); papers.anisotropy = 8; return papers;
}

// The pattern at `p`, in tiles, and the back of it, which is only cloth.
const OILS = 'uniform mediump sampler2DArray oils; ', oilOf = (p,look) => `paint *= pow(texture(oils,vec3(${p},${look})).rgb,vec3(2.2));`, BLANK = 'if (!gl_FrontFacing) { paint = vec3(0.47,0.44,0.36)*(0.8+0.3*grain(at*420.0)); rough = 0.95; }';
export const clothMaterials = (make = surface) => ({
  oilcloth:make({ rough:0.2,extra:true,side:THREE.DoubleSide,uniforms:{ oils:{ value:painted() } },declare:OILS,age:`${oilOf('vFace*vec2(vExtra.y,-vExtra.z)','floor(vExtra.x+0.5)')} paint *= 0.9+0.14*cloud(at*7.0); ${BLANK} glow = vExtra.w*paint*(1.0-0.75*dusk);` }),
  clothlabel:make({ rough:1,extra:true,side:THREE.DoubleSide,uniforms:{ papers:{ value:written() } },declare:'uniform sampler2D papers;',age:'paint *= pow(texture2D(papers,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2))*(0.88+0.14*cloud(at*9.0));' })
});
// The same without parts: over a thing at home, whose sides hang down. `here` and `n3` are those of the flat, `more` comes first.
export const tableCloth = (make,look,uniforms,declare,more) => make({ rough:0.2,uniforms:{ ...uniforms,oils:{ value:painted() } },declare:OILS+declare,age:`${more}vec2 lies = abs(n3.y)>0.5 ? here.zx : vec2(abs(n3.x)>0.5 ? here.z : here.x,here.y); lies.y = -lies.y; ${oilOf(`lies/${PERIOD}`,LOOKS.indexOf(look).toFixed(1))} paint *= 0.92+0.12*cloud(at*5.0);` });

// --- Shapes ---
// One half of the scissors, lying: the blade to +z, the ring for the fingers behind the screw and on the other side of it.
function half() {
  const blade = new THREE.ExtrudeGeometry(new THREE.Shape([[-0.006,-0.012],[0.007,-0.012],[0.008,0.03],[0.0015,0.13],[-0.0015,0.13],[-0.004,0.03]].map(p=>new THREE.Vector2(...p))),{ depth:0.0024,bevelEnabled:false }).rotateX(Math.PI/2).translate(0,0.0024,0); return blade;
}
export const CLOTH_SHAPES = { 'cloth-face':() => new THREE.PlaneGeometry(1,1),'cloth-blade':half,'cloth-grip':() => new THREE.TorusGeometry(0.019,0.0045,6,14).scale(0.85,1.35,1).rotateX(Math.PI/2) };
const FLAT = [-Math.PI/2,0,Math.PI], label = (stock,id,at,[w,h],turn) => stock.add('cloth-face','clothlabel',at,[w,h,1],'#ffffff',turn,part(id));
// The slip as somebody holds it, facing along +z.
export const slip = (stock,n,at,turn) => label(stock,'slip'+n,at,[0.15,0.11],turn);
// A roll along z, with the cardboard it is wound on.
export function clothRoll(stock,look,[x,y,z],long,thick,lit = 0) { stock.bar('oilcloth',[x,y,z-long/2],[x,y,z+long/2],thick,'#ffffff','tube',lookOf(look,[Math.PI*thick,long],lit)); stock.bar('cardboard',[x,y,z-long/2-0.006],[x,y,z+long/2+0.006],thick*0.42,'#a98a5c','tube'); }

// --- The stall ---
// It answers with where each kind lies, for whoever looks at the goods (../kiosk.js), and `live` lays the strip on the counter.
export function layCloth(stock,{ w,y,back },pick) {
  const price = (id,x) => { stock.box('cardboard',[x,y+0.045,0.405],[0.134,0.1,0.004],'#a98a5c',[-0.3,0,0]); label(stock,id,[x,y+0.046,0.4085],[0.128,0.095],[-0.3,0,0]); };
  // Two rolls for the table, each with its end over the edge, and a carton full of what was left.
  const wares = CLOTHS.map(({ id,look },i)=>{ const x = 0.75+0.27*i; clothRoll(stock,look,[x,y+0.06,-0.03],0.7,0.118); stock.add('cloth-face','oilcloth',[x,y-0.17,0.468],[0.24,0.36,1],'#ffffff',[0,0,0],lookOf(look,[0.24,0.36])); price(look,x); return { id,row:0,x,y:y+0.06,z:-0.02,w:0.2,h:0.12,deep:0.72 }; });
  const x = 1.3; stock.box('cardboard',[x,y+0.06,0.02],[0.23,0.12,0.34],'#a98a5c'); [['roses',-0.055,-0.09],['lemons',0.05,-0.1],['red',-0.05,0.02],['green',0.055,0.03],['roses',0,0.12]].forEach(([look,a,b],i)=>{ const lean = 0.16*(pick()-0.5); stock.bar('oilcloth',[x+a,y+0.02,0.02+b],[x+a+lean,y+0.27+0.05*pick(),0.02+b],0.07,'#ffffff','tube',lookOf(look,[0.22,0.3])); }); price('end',x); wares.push({ id:CLOTH_END.id,row:0,x,y:y+0.14,z:0.02,w:0.24,h:0.28,deep:0.36 });
  // Behind her what there is, from the bar to the ground, in soft folds.
  ['lemons','grapes','roses','blue'].forEach((look,i)=>stock.box('oilcloth',[-1.08+0.72*i,1.36,back+0.012*(i%2)],[0.68,1.3,0.012],'#ffffff',undefined,lookOf(look,[0.68,1.3])));
  // The metre lies along her edge, zero under the scissors.
  stock.box('wood',[TABLE.zero-LONG/2,y+0.004,-0.395],[LONG+0.03,0.008,0.078],'#b08a4a'); label(stock,'ruler',[TABLE.zero-LONG/2,y+0.0087,-0.395],[LONG,0.07],FLAT);
  wares.live = (root,Stock) => { wares.strip = createStrip(stock,root,Stock,y); return () => {}; };
  return wares;
}

// The strip on the counter. `pose` lays it anew: `long` is how far its end is past the zero, `cut` the scissors ({ x,z }, x to the right of the zero) and `path` how far off they were at each row, `rolled` how much of the piece is rolled up again, 0 to 1, `waves` while somebody pulls.
const ROWS = 24, COLS = 16, HAND = 0.036;
export const rowAt = j => TABLE.near+(TABLE.far-TABLE.near)*j/ROWS, rowOf = z => Math.floor((z-TABLE.near)/(TABLE.far-TABLE.near)*ROWS+1e-6);
export function createStrip({ materials,base },root,Stock,y) {
  const group = new THREE.Group(), LIT = 0.12; group.name = 'oilcloth on the counter'; group.matrixAutoUpdate = false; group.matrix.copy(base); root.add(group);
  const sheet = cols => { const g = new THREE.BufferGeometry(), n = (cols+1)*(ROWS+1), index = []; for (let i=0;i<cols;i++) for (let j=0;j<ROWS;j++) { const a = i*(ROWS+1)+j, b = a+ROWS+1; index.push(a,a+1,b,b,a+1,b+1); } for (const [name,k] of [['position',3],['normal',3],['uv',2]]) g.setAttribute(name,new THREE.BufferAttribute(new Float32Array(k*n),k)); g.setIndex(index); g.setAttribute('extra',new THREE.InstancedBufferAttribute(new Float32Array(4),4)); const mesh = new THREE.InstancedMesh(g,materials.oilcloth,1); mesh.setMatrixAt(0,new THREE.Matrix4()); mesh.setColorAt(0,new THREE.Color('#ffffff')); mesh.frustumCulled = false; mesh.receiveShadow = true; group.add(mesh); return { g,cols,mesh }; };
  const rest = sheet(1), piece = sheet(COLS), rolls = new THREE.Group(), small = new THREE.Group(), snips = new THREE.Group(), halves = [new THREE.Group(),new THREE.Group()]; group.add(rolls,small,snips); snips.name = 'scissors'; let look = null, state = null;
  halves.forEach((h,i)=>{ const s = new Stock(materials,CLOTH_SHAPES), e = i ? -1 : 1; s.add('cloth-blade','metal',[0,0.0028*i,0],[1,1,1],'#a9aaa6'); s.bar('metal',[0,0.0014+0.0028*i,-0.008],[-0.017*e,0.0014+0.0028*i,-0.058],0.009,'#1d1c1b'); s.add('cloth-grip','metal',[-0.021*e,0.003,-0.08],[1,1,1],'#1d1c1b'); if (i) s.add('tube','metal',[0,0.0035,0],[0.009,0.006,0.009],'#d0cfc8'); s.build(h); snips.add(h); });
  const clear = g => { g.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); g.clear(); };
  // Another roll is put on the counter.
  function set(name) {
    if (name===look) return; look = name; for (const { g } of [rest,piece]) { g.attributes.extra.set(lookOf(name,[1,1],LIT)); g.attributes.extra.needsUpdate = true; }
    clear(rolls); const s = new Stock(materials); clothRoll(s,name,[0,0,0],0.7,TABLE.thick,LIT); s.build(rolls); rolls.position.set(TABLE.roll,y+TABLE.thick/2+0.003,0); clear(small); const t = new Stock(materials); clothRoll(t,name,[0,0,0],0.67,1,LIT); t.build(small);
  }
  // From x to x along every row, `u` how far that is from the free end.
  function fill({ g,cols },edges,end,{ dip = () => 0,waves = 0,curl = 0 }) {
    const p = g.attributes.position, u = g.attributes.uv; for (let i=0;i<=cols;i++) for (let j=0;j<=ROWS;j++) { const [a,b] = edges(j), x = a+(b-a)*i/cols, z = rowAt(j), k = i*(ROWS+1)+j, far = x-end, up = curl*Math.max(0,1-far/0.09)**2; p.setXYZ(k,x,y+0.0035+up+dip(j,i/cols)+waves*(0.5+0.5*Math.sin(21*x+4*z))*Math.min(1,far/0.12)*Math.min(1,Math.max(0,TABLE.roll-x)/0.12),z); u.setXY(k,-far,z); }
    p.needsUpdate = u.needsUpdate = true; g.computeVertexNormals();
  }
  function pose({ long,cut = null,path = [],rolled = 0,waves = 0,open = 0 }) {
    const { zero,roll } = TABLE, end = zero-long, now = cut ? cut.x : 0, line = j => zero-(path[j] ?? now), done = j => cut && rowAt(j)<=cut.z+1e-6; state = { long,cut,path,rolled };
    // Behind the scissors it falls apart a little, and what is cut off lies a hair lower.
    const gap = j => done(j) ? Math.min(0.012,0.002+0.06*(cut.z-rowAt(j))) : 0, left = end+(zero-end)*rolled;
    fill(rest,j=>[line(j),roll],end,{ waves:cut ? 0 : waves }); piece.mesh.visible = rolled<1; if (rolled<1) fill(piece,j=>[left,line(j)-gap(j)],end,{ waves,curl:rolled ? 0 : 0.014 });
    rolls.rotation.z = -long/(TABLE.thick/2); const thick = 0.02+HAND*Math.sqrt(Math.max(0,rolled)); small.visible = rolled>0; small.scale.set(thick,thick,1); small.position.set(left,y+0.004+thick/2,0); small.rotation.z = -rolled*long/0.03;
    if (cut) { snips.position.set(zero-cut.x,y+0.0075,cut.z-0.008); snips.rotation.y = -cut.lean; } else { snips.position.set(zero-0.02,y+0.006,TABLE.near-0.03); snips.rotation.y = 0; } halves[0].rotation.y = 0.03+open; halves[1].rotation.y = -0.03-open;
  }
  // Between two shoppers, and when nobody cuts: some of it lies there, and the scissors on it.
  function rests() { set('red'); pose({ long:0.62 }); snips.position.set(zeroOf(0.4),y+0.0075,-0.06); snips.rotation.y = 0.9; }
  const zeroOf = far => TABLE.zero-far; rests();
  return { set,pose,rests,get look() { return look; },get state() { return state; },group,snips,piece:piece.mesh,rest:rest.mesh };
}

// --- The window on the stairs ---
// Where the pane is missing, in metres from its middle: wet cardboard that has slid down a little, or oilcloth held by drawing pins. `shine` in the materials lets the day through.
export const PANE = { w:0.825,h:0.99 };
export function windowPatch(make,Stock) {
  const materials = { carton:make({ rough:0.95,extra:true,age:`paint *= 0.62+0.4*cloud(at*vec2(3.0,9.0)); float soaked = smoothstep(0.75,0.45,vFace.y+0.5*cloud(at*vec2(5.0,2.0))-0.2); paint *= mix(vec3(1.0),vec3(0.4,0.34,0.3),soaked); paint *= 1.0-0.35*smoothstep(0.06,0.0,abs(soaked-0.5)); rough = mix(rough,0.45,soaked);` }),pin:make({ rough:0.35,metal:0.4,age:'' }),
    oilcloth:make({ rough:0.22,extra:true,side:THREE.DoubleSide,uniforms:{ oils:{ value:painted() } },declare:OILS,age:`${oilOf('vFace*vec2(vExtra.y,-vExtra.z)','floor(vExtra.x+0.5)')} float crease = 0.72+0.28*smoothstep(0.0,0.09,abs(fract(vFace.y*4.0)-0.5))*smoothstep(0.0,0.09,abs(fract(vFace.x*3.0)-0.5)); paint *= 0.82+0.3*cloud(at*2.6); glow = crease*paint*vec3(1.0,0.8,0.45)*0.36*(0.75+0.4*vFace.y)*(1.0-0.93*dusk); paint *= crease;` }) };
  const root = new THREE.Group(), before = new THREE.Group(), after = new THREE.Group(), pins = new THREE.Group(), sheet = new THREE.Group(); root.name = 'window without glass'; after.add(sheet,pins); root.add(before,after);
  const b = new Stock(materials,CLOTH_SHAPES); b.box('carton',[0.012,-0.07,0],[PANE.w+0.02,PANE.h-0.13,0.006],'#a98a5c',[0,0,-0.05],[0,0,0,0]); b.box('carton',[-0.2,0.02,-0.005],[0.3,0.34,0.005],'#97784c',[0,0,0.09],[0,0,0,0]); b.build(before);
  const bulge = () => { const g = new THREE.PlaneGeometry(1,1,10,10).translate(0,-0.5,0).rotateY(Math.PI), p = g.attributes.position; for (let i=0;i<p.count;i++) { const u = 2*p.getX(i), v = 2*p.getY(i)+1; p.setZ(i,-0.022*(1-u*u)*(1-v*v)-0.004*Math.abs(Math.sin(7*u+3*v))); } g.computeVertexNormals(); return g; }, W = PANE.w+0.1, H = PANE.h+0.1;
  const s = new Stock(materials,{ bulge }); s.add('bulge','oilcloth',[0,0,0],[W,H,1],'#ffffff',[0,0,0],lookOf(CLOTH_END.look,[W,H])); s.build(sheet); sheet.position.set(0,H/2,-0.008);
  // They go in one after the other: the upper corners, then the lower ones, then between.
  const at = [[-1,1],[1,1],[-1,-1],[1,-1],[-1,0],[1,0]].map(([u,v])=>[u*(W/2-0.018),v*(H/2-0.018)]); at.forEach(([x,h],i)=>{ const one = new THREE.Group(), p = new Stock(materials); p.add('ball','pin',[0,0,0],[0.021,0.021,0.011],['#a3271c','#d0a93a','#a3271c','#2c5c8c','#d0a93a','#2c5c8c'][i]); p.build(one); one.position.set(x,h,-0.012); pins.add(one); });
  // `k` is how far it has come down, and `n` how many pins are in. Without `k` there is only the cardboard.
  return { root,materials,pins:at.length,set(k,n = at.length) { before.visible = !(k>0.6); after.visible = k>0; if (k>0) sheet.scale.y = Math.max(0.03,k); pins.children.forEach((p,i)=>{ p.visible = i<n; }); } };
}
