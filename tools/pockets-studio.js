// The studio in which the things of the inventory are photographed: each is built here once, with more care than anything that stands about in the game, lit, and saved as a picture for textures/pockets.
// http://localhost:5190/tools/pockets.html while `npm run dev` runs shows them all, and a click saves one. `?only=key,radio` takes just those. The game itself never loads this.
import * as THREE from 'three';
import { Stock, photosReady } from '../world/stock.js';
import { FITTINGS } from '../world/fittings.js';
import { weave } from '../world/weaves.js';
import { JEANS_SHAPES, foldedPair, jeansMaterials } from '../world/jeans.js';
import { LEATHER_SHAPES, drawCap, foldJackets, leatherMaterials, openWallet } from '../world/leather.js';
import { SNEAKER_SHAPES, drawPair, sneakerMaterials } from '../world/sneakers.js';
import { TAPE_SHAPES, drawCase, drawCassette, tapeMaterials } from '../world/cassettes.js';
import { DRAW as DRAWN, FINE as CLOSE, electricMaterials } from '../world/electrics.js';
import { DRAW as SOLD, FINE_ATTIC, atticMaterials } from '../world/attic.js';
import { FINE_FLOWERS, flowerMaterials, sprig, stem } from '../world/flowers.js';
import { cornetMaterials, cornetOf } from '../world/seeds.js';
import { bothOf, galoshMaterials } from '../world/galoshes.js';
import { SUIT_SHAPES, foldSuits, suitMaterials } from '../world/tracksuits.js';
import { SOCK_SHAPES, lookOf, packSocks, sockMaterials } from '../world/socks.js';
import { carpetWeave } from '../world/carpet-weaves.js';
import { GADGETS } from '../world/spares.js';
import { THINGS as KITCHEN } from '../world/kitchenware.js';
import { THINGS as ORCHARD, crateOf } from '../world/apples.js';
import { THINGS as CABBAGE, billOf } from '../world/cabbages.js';
import { THINGS as PANTRY, emptyJar, sheetOf } from '../world/pickles.js';
import { CLOTH_SHAPES, clothMaterials, clothRoll, lookOf as oilOf } from '../world/oilcloth.js';
import { allSausage, halfOf, ringOf, servedOf, sliceOf } from '../world/sausages.js';
import { bulbOf, hammerOf, nailOf, oilerOf, toolMaterials } from '../world/tools.js';
import { BRICK, ATTIC, CARPETS, CARPET_RUG, CLOTHS, CLOTH_END, ELECTRICS, FLOWERS, LEATHER, SNEAKERS, STALL_WARES, SOCKS, SUITS, TAPES, TOYS } from '../world/stall-goods.js';
import { DRAW, TOY_SHAPES, toyMaterials } from '../world/toys.js';
import { thermos, portable } from '../world/wares.js';
import { WARES } from '../world/kiosk-goods.js';
import { BELLY, PACKS, SIDE, printed } from '../world/kiosk-labels.js';

const SIZE = 256, FINE = 1024, V = (...at) => new THREE.Vector3(...at), PI = Math.PI, SERIF = 'Georgia,"Liberation Serif",serif', SANS = '"Arial Black","Liberation Sans",Arial,sans-serif';
const renderer = new THREE.WebGLRenderer({ antialias:true,alpha:true,preserveDrawingBuffer:true }); renderer.setSize(FINE,FINE,false); renderer.setClearColor(0,0); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
let seed = 7; const random = () => (seed = (seed*16807)%2147483647)/2147483647, soft = (a,b,v) => { const t = Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); };

// A dark room with a window on the left, a lamp on the right and a pale ceiling, for whatever shines.
const room = new THREE.Scene(); { const wall = (x,y,z,w,h,tone,much) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({ color:new THREE.Color(tone).multiplyScalar(much),side:THREE.DoubleSide })); m.position.set(x,y,z); m.lookAt(0,0,0); room.add(m); };
  room.background = new THREE.Color('#77726a'); wall(-6,3,4,4,6,'#dfe8f2',6); wall(6,2,3,1.6,5,'#ffd9a8',4); wall(-1,7,-1,8,5,'#fff6e8',2.6); wall(2,5,-6,7,2.5,'#e6ecf2',2.2); wall(0,-6,0,14,14,'#4a4038',0.5); wall(3,1,7,2.4,6,'#1c1a18',0.5); }
const around = new THREE.PMREMGenerator(renderer).fromScene(room,0.02).texture;

// --- What things are made of ---
const texture = (canvas,colour = true) => { const t = new THREE.CanvasTexture(canvas); t.colorSpace = colour ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 16; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const drawn = (w,h,draw) => { const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; draw(canvas.getContext('2d'),w,h); return texture(canvas); };
const loader = new THREE.TextureLoader(), waiting = [], photo = (file,colour,[u,v] = [1,1]) => { const t = loader.load('textures/'+file,()=>done()); let done; waiting.push(new Promise(r=>{ done = r; })); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(u,v); t.anisotropy = 16; if (colour) t.colorSpace = THREE.SRGBColorSpace; return t; };
const made = (color,rough = 0.6,metalness = 0,more = {}) => new THREE.MeshPhysicalMaterial({ color,roughness:rough,metalness,...more });
const cloth = (more,file = 'rough_linen',often = [2,2],depth = 0.8) => made('#ffffff',0.95,0,{ normalMap:photo(file+'_nor.jpg',false,often),normalScale:new THREE.Vector2(depth,depth),sheen:0.35,sheenRoughness:0.6,...more });
// Scratches and wear for metal, as a map of its roughness.
const scratched = drawn(512,512,(c,w,h)=>{ c.fillStyle = '#7a7a7a'; c.fillRect(0,0,w,h); for (let i=0;i<900;i++) { c.strokeStyle = `rgba(${random()>0.5 ? '255,255,255' : '0,0,0'},${0.25*random()})`; c.lineWidth = 1+1.2*random(); const x = w*random(), y = h*random(), a = 0.6*(random()-0.5)+(random()>0.8 ? 1.5 : 0), l = 20+90*random(); c.beginPath(); c.moveTo(x,y); c.lineTo(x+l*Math.cos(a),y+l*Math.sin(a)); c.stroke(); } }); scratched.colorSpace = THREE.NoColorSpace;
const metal = (color,rough = 0.45) => made(color,rough,1,{ roughnessMap:scratched,bumpMap:scratched,bumpScale:0.25 });

// --- Shapes ---
const mesh = (g,m,at = [0,0,0],turn = [0,0,0]) => { const one = new THREE.Mesh(g,m); one.position.set(...at); one.rotation.set(...turn); one.castShadow = one.receiveShadow = true; return one; }, group = (...all) => { const g = new THREE.Group(); g.add(...all); return g; };
const moved = (g,move) => { const p = g.attributes.position, v = V(); for (let i=0;i<p.count;i++) { v.fromBufferAttribute(p,i); move(v); p.setXYZ(i,v.x,v.y,v.z); } g.computeVertexNormals(); return g; };
const lathe = (points,m,n = 96) => mesh(new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),n),m), tube = (points,r,m,closed = false,long = 90) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>V(...p)),closed),long,r,14,closed),m);
// A box whose edges are round, with a face to print on: uv goes once over each side.
function block(w,h,d,r = 0.02,n = 10) {
  const g = new THREE.BoxGeometry(w,h,d,4*n,4*n,4*n), p = g.attributes.position, a = V(), b = V(); for (let i=0;i<p.count;i++) { a.fromBufferAttribute(p,i); b.set(Math.max(r-w/2,Math.min(w/2-r,a.x)),Math.max(r-h/2,Math.min(h/2-r,a.y)),Math.max(r-d/2,Math.min(d/2-r,a.z))); a.sub(b); if (a.lengthSq()>0) a.setLength(Math.min(r,a.length())); a.add(b); p.setXYZ(i,a.x,a.y,a.z); }
  g.computeVertexNormals(); return g;
}
const cut = (shape,thick,bevel,m) => mesh(new THREE.ExtrudeGeometry(shape,{ depth:thick,curveSegments:40,bevelThickness:bevel,bevelSize:bevel,bevelSegments:5 }).translate(0,0,-thick/2),m);
const label = (w,h,map,at,turn,more = {}) => mesh(new THREE.PlaneGeometry(w,h),made('#ffffff',0.7,0,{ map,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,...more }),at,turn);
// A ribbon of cloth `wide` across, along `path` (points in x and y), `thick`, with the picture going along it.
function ribbon(path,wide,thick,m,edge) {
  const n = path.length, P = [], U = [], I = [], long = [0]; for (let i=1;i<n;i++) long[i] = long[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
  const normal = i => { const a = path[Math.max(0,i-1)], b = path[Math.min(n-1,i+1)], l = Math.hypot(b[0]-a[0],b[1]-a[1]) || 1; return [-(b[1]-a[1])/l,(b[0]-a[0])/l]; };
  for (const s of [1,-1]) { const first = P.length/3; for (let i=0;i<n;i++) for (const e of [-1,1]) { const [nx,ny] = normal(i); P.push(path[i][0]+s*nx*thick/2,path[i][1]+s*ny*thick/2,e*wide/2); U.push(long[i]/long[n-1],e/2+0.5); if (i<n-1 && e<0) { const k = first+2*i; I.push(...(s>0 ? [k,k+1,k+2,k+1,k+3,k+2] : [k,k+2,k+1,k+1,k+2,k+3])); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals();
  const S = [], J = []; for (const e of [-1,1]) { const first = S.length/3; for (let i=0;i<n;i++) for (const s of [1,-1]) { const [nx,ny] = normal(i); S.push(path[i][0]+s*nx*thick/2,path[i][1]+s*ny*thick/2,e*wide/2); if (i<n-1 && s>0) { const k = first+2*i; J.push(...(e<0 ? [k,k+2,k+1,k+1,k+2,k+3] : [k,k+1,k+2,k+1,k+3,k+2])); } } }
  const side = new THREE.BufferGeometry(); side.setAttribute('position',new THREE.Float32BufferAttribute(S,3)); side.setIndex(J); side.computeVertexNormals(); return group(mesh(g,m),mesh(side,edge));
}
// Something rolled up with its end lying before it. The roll stands on the floor.
const rolled = (turns,core,step,flap) => { const out = core+turns*step, path = []; for (let i=0;i<=30;i++) path.push([-flap*(1-i/30),0.006*Math.sin(i*0.5)*(1-i/30)]); const n = Math.round(turns*70); for (let i=1;i<=n;i++) { const k = i/n, a = -PI/2+2*PI*turns*k, r = out-(out-core)*k; path.push([r*Math.cos(a),out+r*Math.sin(a)]); } return path; };
const fringe = (x,y,wide,m,n = 42) => group(...Array.from({ length:n },(_,i)=>{ const z = wide*((i+0.5)/n-0.5), d = 0.012*(random()-0.5); return tube([[x,y,z],[x-0.035,y-0.002,z+d],[x-0.075,y-0.006,z+2*d]],0.0045,m,false,8); }));
// A folded piece of cloth, round where it turns at -x, `layers` thick, not quite straight.
function pillow(w,h,d,layers,m,edge = m) {
  const each = h/layers, all = []; for (let i=0;i<layers;i++) { const g = block(w-0.012*i%0.02,each*1.04,d-0.014*((i*7)%3),each*0.48,14), k = i; all.push(mesh(moved(g,v=>{ v.y += 0.05*each*Math.sin(9*v.x+4*k)*Math.cos(7*v.z+k)-0.16*each*soft(0.36*w,0.5*w,Math.abs(v.x))-0.16*each*soft(0.36*d,0.5*d,Math.abs(v.z)); v.x += 0.004*Math.sin(6*v.z+2*k); }),i===layers-1 ? m : edge,[0.004*Math.sin(5*i),each*(i+0.5),0.004*Math.cos(7*i)])); } return group(...all);
}

// The things the game has already, with more corners.
const FINER = { ...FITTINGS,tube:() => new THREE.CylinderGeometry(0.5,0.5,1,72),ball:() => new THREE.SphereGeometry(0.5,40,28) };
const plain = (rough,m = 0,more = {}) => new THREE.MeshPhysicalMaterial({ roughness:rough,metalness:m,...more });
function stocked(draw,materials,shapes = FINER) { const stock = new Stock(materials,shapes), g = new THREE.Group(); draw(stock); stock.build(g); return g; }

// --- One by one: what it is, from where one looks at it ([across, up, near]), and how it lies ---
const chrome = metal('#c9c9c6',0.32), steel = metal('#a7a9a8',0.55), brass = metal('#c39a4a',0.42);
const tin = (r,h,map,dent) => { const both = chrome.clone(); both.side = THREE.DoubleSide; const lid = [[0,h-0.012],[r*0.62,h-0.012],[r*0.66,h-0.02],[r*0.8,h-0.02],[r*0.84,h-0.012],[r*0.9,h-0.014],[r*0.94,h],[r*0.985,h+0.004],[r*1.01,h-0.004],[r*1.01,h-0.018],[r*0.985,h-0.024]], base = [[r*0.985,0.024],[r*1.01,0.018],[r*1.01,0.004],[r*0.985,-0.004],[r*0.9,0]];
  const push = v => { if (!dent) return; const a = Math.atan2(v.x,v.z)-PI/2-0.72, k = Math.exp(-(a*a)/0.09-((v.y-0.62*h)**2)/(0.05*h*h)); v.x *= 1-0.16*k; v.z *= 1-0.16*k; }, wall = moved(new THREE.CylinderGeometry(r*0.985,r*0.985,h-0.045,160,60,true).translate(0,h/2,0),push);
  const can = group(lathe(lid,both),lathe(base,both),mesh(wall,made('#ffffff',0.38,0,{ map,clearcoat:0.4,clearcoatRoughness:0.3 }))); can.rotation.y = -PI/2+0.16; return group(can); };
const paper = (c,w,h,n = 1600) => { for (let i=0;i<n;i++) { c.fillStyle = random()>0.5 ? '#ffffff12' : '#00000012'; c.fillRect(w*random(),h*random(),1+6*random(),1+2*random()); } };
const text = (c,says,x,y,px,tone,face = SANS,wide = undefined,weight = 900) => { c.fillStyle = tone; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${weight} ${px}px ${face}`; c.fillText(says,x,y,wide); };
const engraved = (says,w,h,px) => drawn(w,h,c=>{ text(c,says,w/2+2,h/2+4,px,'#fffa',SERIF,w,700); text(c,says,w/2,h/2,px,'#120b03',SERIF,w,700); });
const NAP = drawn(512,512,(c,w,h)=>{ c.fillStyle = '#808080'; c.fillRect(0,0,w,h); for (let i=0;i<26000;i++) { const t = Math.floor(70+120*random()); c.fillStyle = `rgb(${t},${t},${t})`; c.fillRect(w*random(),h*random(),1.6,3.2); } }); NAP.colorSpace = THREE.NoColorSpace; NAP.repeat.set(4,2);
const woollen = (name,drawn = weave(name)) => { const map = drawn.clone(); map.anisotropy = 16; map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true; return made('#ffffff',1,0,{ map,bumpMap:NAP,bumpScale:2.2,sheen:0.25,sheenRoughness:0.7 }); }, whole = (m,repeat,offset = [0,0]) => { m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(...repeat); m.map.offset.set(...offset); return m; };

const THINGS = {
  // For a mortise lock, on a red thread so that it is not lost.
  key:{ from:[0.25,1,0.9],make() {
    const bow = new THREE.Shape(); bow.absellipse(0,0,0.15,0.125,0,2*PI); const hole = new THREE.Path(); hole.absarc(-0.085,0,0.027,0,2*PI,true); bow.holes.push(hole);
    const blade = new THREE.Shape(); blade.moveTo(0.12,0.036); blade.lineTo(0.62,0.036); blade.lineTo(0.665,0.006); blade.lineTo(0.64,-0.02); for (const [x,y] of [[0.615,-0.026],[0.59,-0.004],[0.562,-0.034],[0.535,-0.012],[0.505,-0.04],[0.475,-0.03],[0.448,-0.004],[0.415,-0.036],[0.385,-0.016],[0.355,-0.042],[0.32,-0.042],[0.17,-0.042]]) blade.lineTo(x,y); blade.lineTo(0.12,-0.036);
    const groove = mesh(block(0.5,0.011,0.004,0.002,3),made('#5a4218',0.6,0.8),[0.38,0.014,0.0155]), stop = cut(new THREE.Shape().setFromPoints([[0.13,0.058],[0.172,0.058],[0.172,-0.058],[0.13,-0.058]].map(p=>new THREE.Vector2(...p))),0.026,0.004,brass);
    const thread = tube([[-0.085,0,0.03],[-0.13,0.045,0.028],[-0.22,0.08,0.004],[-0.3,0.03,-0.004],[-0.285,-0.07,0],[-0.2,-0.1,0.004],[-0.13,-0.05,-0.03],[-0.09,-0.004,-0.03]],0.0085,cloth({ color:'#a3201c' },'rough_linen',[12,1]),true,140);
    const g = group(cut(bow,0.024,0.007,brass),cut(blade,0.018,0.004,brass),stop,groove,label(0.13,0.1,engraved('79',256,196,150),[0.042,0,0.0195]),thread); g.rotation.set(-PI/2,0,0.62); return group(g);
  } },
  spanner:{ from:[0.2,1,0.9],make() {
    const jaw = (r,w,turn,at) => { const s = [], a = Math.asin(w/2/r); for (let i=0;i<=44;i++) { const t = a+(2*PI-2*a)*i/44; s.push([r*Math.cos(t),r*Math.sin(t)*1.02]); } s.push([-0.14*r,-w/2],[-0.32*r,-w*0.27],[-0.32*r,w*0.27],[-0.14*r,w/2]); const shape = new THREE.Shape(s.map(p=>new THREE.Vector2(...p))), g = cut(shape,0.045,0.01,chrome); g.rotation.z = turn; g.position.x = at; return g; };
    const shank = new THREE.Shape(); shank.moveTo(-0.32,0.042); shank.quadraticCurveTo(0,0.026,0.32,0.05); shank.lineTo(0.32,-0.05); shank.quadraticCurveTo(0,-0.026,-0.32,-0.042); const g = group(jaw(0.108,0.105,PI+0.26,-0.39),jaw(0.128,0.13,0.26,0.4),cut(shank,0.026,0.012,chrome),label(0.13,0.065,engraved('13',256,128,112),[0.04,0,0.0262]),label(0.18,0.05,engraved('CCCP',360,100,70),[-0.14,0,0.0262])); g.rotation.set(-PI/2,0,0.55); return group(g);
  } },
  husks:{ from:[0.1,1,0.8],make() {
    const skin = drawn(256,128,(c,w,h)=>{ c.fillStyle = '#26221f'; c.fillRect(0,0,w,h); for (let i=0;i<13;i++) { c.strokeStyle = i%2 ? '#e6dfcf' : '#8d8577'; c.lineWidth = 3+4*random(); c.beginPath(); c.moveTo(w*i/13,0); c.lineTo(w*i/13+4*(random()-0.5),h); c.stroke(); } }), shell = made('#ffffff',0.55,0,{ map:skin,side:THREE.DoubleSide }), pale = made('#d9cfb8',0.8,0,{ side:THREE.DoubleSide }), all = [];
    const half = moved(new THREE.SphereGeometry(1,28,16,0,PI),v=>{ const t = (v.y+1)/2; v.x *= 0.44*Math.sqrt(0.3+0.7*Math.sin(PI*Math.min(1,0.25+0.75*(1-t)))); v.z *= 0.2; });
    for (let i=0;i<46;i++) { const r = 0.42*Math.sqrt(random()), a = 2*PI*random(), one = group(mesh(half,shell),mesh(half.clone().scale(0.93,0.93,0.8),pale)); one.scale.setScalar(0.082+0.02*random()); one.position.set(1.15*r*Math.cos(a),0.02+0.09*(1-r/0.42)*random()+0.01*random(),r*Math.sin(a)); one.rotation.set((random()>0.4 ? -PI/2 : PI/2)+0.7*(random()-0.5),0.6*(random()-0.5),2*PI*random()); all.push(one); } return group(...all);
  } },
  radio:{ from:[-0.42,0.34,1],make:() => stocked(s=>portable(s,0.45),{ polish:plain(0.38,0,{ map:photo('walnut_veneer.jpg',true,[1.4,1]),clearcoat:0.5,color:new THREE.Color(5,4.2,3.6) }),paint:plain(0.6),enamel:plain(0.42),metal:plain(0.28,1),leather:plain(0.6,0,{ bumpMap:photo('brown_leather.jpg',false,[3,1]),bumpScale:2 }),
    scale:plain(0.2,0,{ map:drawn(1024,172,(c,w,h)=>{ c.fillStyle = '#e9d9a6'; c.fillRect(0,0,w,h); c.fillStyle = '#2a2016'; for (const [y,name] of [[34,'УКВ'],[84,'СВ'],[134,'ДВ']]) { text(c,name,58,y,30,'#8a2018',SANS); for (let i=0;i<=44;i++) c.fillRect(120+20*i,y-(i%5 ? 7 : 14),3,i%5 ? 14 : 28); for (let i=0;i<8;i++) text(c,['64','66','68','70','72','73','88','108'][i],150+112*i,y+(y<100 ? 25 : 24),17,'#2a2016',SANS,60,700); } c.fillStyle = '#c0261b'; c.fillRect(610,4,7,h-8); }),emissive:'#4a3a18',emissiveIntensity:0.5 }) }) },
  thermos:{ from:[0.35,0.28,1],make:() => { const g = stocked(s=>thermos(s,[0,0,0]),{ enamel:plain(0.24,0,{ clearcoat:0.8,clearcoatRoughness:0.15 }),metal:plain(0.24,1) }); g.rotation.y = 0.45; return group(g); } },
  glasses:{ from:[0.3,0.42,1],make() {
    const clear = made('#1c2b2a',0.04,0,{ transparent:true,opacity:0.13,side:THREE.DoubleSide,depthWrite:false,envMapIntensity:1.6 }), tea = made('#6a2404',0.16,0,{ emissive:'#7a2a05',emissiveIntensity:0.4 }), silver = metal('#b9b4a4',0.36);
    const band = drawn(1024,512,(c,w,h)=>{ c.fillStyle = '#fff'; c.fillRect(0,0,w,h); c.strokeStyle = '#4a463c'; c.lineWidth = 9; for (const y of [30,54,h-54,h-30]) { c.beginPath(); c.moveTo(0,y); c.lineTo(w,y); c.stroke(); } for (let i=0;i<8;i++) { const x = (i+0.5)*w/8; for (const r of [92,62,30]) { c.beginPath(); c.moveTo(x,h/2-1.6*r); c.lineTo(x+0.6*r,h/2); c.lineTo(x,h/2+1.6*r); c.lineTo(x-0.6*r,h/2); c.closePath(); c.stroke(); } for (let k=0;k<6;k++) { c.beginPath(); c.arc(x+w/16,90+66*k,12,0,7); c.stroke(); } } });
    const chased = silver.clone(); chased.map = band; chased.bumpMap = band; chased.bumpScale = 3;
    const one = () => group(lathe([[0,0.012],[0.034,0.012],[0.036,0.13],[0.0335,0.13],[0.0315,0.018],[0,0.018]],clear),lathe([[0,0.02],[0.0312,0.02],[0.0328,0.108],[0,0.108]],tea),lathe([[0.0385,0.006],[0.0385,0.078]],chased),lathe([[0,0],[0.043,0],[0.0435,0.004],[0.039,0.009],[0.0375,0.009]],silver),lathe([[0.0372,0.076],[0.0405,0.077],[0.0405,0.082],[0.0372,0.083]],silver),tube([[0.038,0.068,0],[0.056,0.074,0],[0.068,0.062,0],[0.067,0.038,0],[0.055,0.02,0],[0.0385,0.016,0]],0.0032,silver));
    const a = one(), b = one(); a.position.set(-0.052,0,-0.03); a.rotation.y = -0.5; b.position.set(0.042,0,0.034); b.rotation.y = -0.2; return group(a,b);
  } },
  carpet:{ from:[-0.75,0.62,1],make() { const m = whole(woollen('carpet'),[2.6,1]), edge = cloth({ color:'#7a2a22' }); return group(ribbon(rolled(4,0.03,0.034,0.5),0.62,0.028,m,edge),fringe(-0.5,0.0,0.62,cloth({ color:'#e2d3ac' }))); } },
  runner:{ from:[-0.75,0.62,1],make() { const m = whole(woollen('runner'),[1,2.4]); m.map.rotation = PI/2; m.map.center.set(0.5,0.5); return group(ribbon(rolled(5,0.022,0.024,0.5),0.4,0.02,m,cloth({ color:'#5a2a22' })),fringe(-0.5,0,0.4,cloth({ color:'#e2d3ac' }),30)); } },
  oilcloth:{ from:[-0.75,0.62,1],make() { const map = weave('checks').clone(); map.colorSpace = THREE.SRGBColorSpace; map.needsUpdate = true; const m = whole(made('#ffffff',0.22,0,{ map,clearcoat:0.7,clearcoatRoughness:0.2 }),[2.2,0.62]); return ribbon(rolled(5,0.03,0.014,0.46),0.5,0.005,m,made('#d8d2bd',0.8)); } },
  tiger:{ from:[0.25,0.85,1],make() { const m = whole(woollen('tiger'),[0.52,1.0],[0.24,0]), fur = made('#b9651b',1,0,{ bumpMap:NAP,bumpScale:3,sheen:0.5 }); const g = pillow(0.56,0.24,0.42,4,m,fur); g.rotation.y = 0.16; return group(g); } },
  condensed:{ from:[0.12,0.42,1],make:() => tin(0.37,0.82,drawn(2048,740,(c,w,h)=>{ c.fillStyle = '#f1ede0'; c.fillRect(0,0,w,h); paper(c,w,h); for (const x of [0,w/2]) { const m = x+w/4; c.fillStyle = '#1f57a5'; c.fillRect(x,0,w/2,150); c.fillRect(x,h-120,w/2,120); c.beginPath(); c.moveTo(x,150); for (let i=0;i<=16;i++) c.lineTo(x+w/2*i/16,150+(i%2 ? 56 : 0)); c.fill(); text(c,'ZGUȘONCĂ',m,340,150,'#1f57a5',SANS,820); text(c,'LAPTE CONDENSAT CU ZAHĂR',m,462,50,'#1f57a5',SANS,760); text(c,'400 g',m,h-58,64,'#f1ede0',SANS); text(c,'СГУЩЁНКА',m,78,74,'#f1ede0',SANS,640); } }),true) },
  seaweed:{ from:[0.12,0.6,1],make:() => tin(0.46,0.4,drawn(2400,420,(c,w,h)=>{ const g = c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#1f5a4a'); g.addColorStop(1,'#123b33'); c.fillStyle = g; c.fillRect(0,0,w,h); paper(c,w,h); for (let i=0;i<34;i++) { const x = w*i/34+30*random(); if (Math.abs((x%(w/2))-w/4)<330) continue; c.strokeStyle = ['#7aa84a','#4f8a4a','#a6c25a'][i%3]; c.lineWidth = 12+10*random(); c.beginPath(); c.moveTo(x,h); c.bezierCurveTo(x+60,h*0.7,x-60,h*0.45,x+30*random(),h*0.12); c.stroke(); } for (const x of [w/4,3*w/4]) { text(c,'VARZĂ DE MARE',x,165,104,'#f3ecd0',SANS,640); text(c,'1982 · МОРСКАЯ КАПУСТА',x,285,46,'#e0c25a',SANS,600); } })) },
  sugar:{ from:[-0.4,0.36,1],make() {
    const print = drawn(1024,1024,(c,w,h)=>{ c.fillStyle = '#d9ccb0'; c.fillRect(0,0,w,h); paper(c,w,h,5000); c.fillStyle = '#2a5d9e'; c.fillRect(90,400,w-180,330); text(c,'ZAHĂR',w/2,520,215,'#f3ecdc',SANS,w-240); text(c,'1 kg',w/2,662,92,'#f3ecdc',SANS); }), creased = moved(block(0.44,0.6,0.27,0.035,16),v=>{ const up = soft(-0.1,0.32,v.y), low = soft(0.05,-0.3,v.y); v.z *= 1-0.5*up**3+0.06*low; v.x *= 1+0.05*low; const a = Math.sin(17*v.x+11*v.y)*Math.sin(9*v.y-6*v.x+8*v.z), b = Math.abs(Math.sin(21*v.x*v.y+7*v.z+3*v.y)); v.x += 0.007*a; v.z += 0.009*a+0.009*b*(v.z>0 ? 1 : -1)*(1-0.4*up); });
    const pack = made('#ffffff',0.92,0,{ map:print,bumpMap:photo('paper-folded.jpg',false),bumpScale:2.5 }), blank = made('#d3c5a7',0.92,0,{ bumpMap:photo('paper-folded.jpg',false),bumpScale:2.5 }), body = mesh(creased,[blank,blank,blank,blank,pack,blank]);
    const top = mesh(moved(block(0.435,0.1,0.055,0.012,10),v=>{ v.z += 0.006*Math.sin(19*v.x)+0.003*Math.sin(43*v.x); v.y += 0.004*Math.sin(23*v.x); }),blank,[0,0.325,0.01],[0.12,0,0]), string = tube([[-0.226,0.3,0],[-0.1,0.304,0.045],[0.1,0.3,0.047],[0.226,0.302,0],[0.1,0.3,-0.04],[-0.1,0.302,-0.04]],0.0055,cloth({ color:'#a5895a' }),true); return group(body,top,string);
  } },
  // Tied over what is inside, with two of its corners.
  hanky:{ from:[0.15,0.4,1],make() {
    const checks = drawn(1024,1024,(c,w,h)=>{ c.fillStyle = '#ece8dc'; c.fillRect(0,0,w,h); for (let i=0;i<8;i++) for (const [k,wide,tone] of [[0,34,'#3f66a099'],[52,10,'#3f66a0cc'],[-20,8,'#8a2f2f88']]) { c.fillStyle = tone; c.fillRect(w*i/8+k,0,wide,h); c.fillRect(0,h*i/8+k,w,wide); } }); checks.repeat.set(3,1.4);
    const m = cloth({ map:checks,side:THREE.DoubleSide },'rough_linen',[5,3],1), body = mesh(moved(new THREE.SphereGeometry(0.3,160,110),v=>{ const a = Math.atan2(v.z,v.x), up = soft(-0.05,0.3,v.y), low = soft(-0.12,-0.3,v.y); v.y = v.y*0.8+0.07*up**2; v.y = Math.max(v.y,-0.19+0.012*low); const pleat = 0.13*up*(0.5+0.5*Math.sin(15*a+2*Math.sin(3*a)))+0.05*up*Math.sin(31*a), k = 1-pleat-0.36*up**2; v.x *= k*(1.06+0.03*Math.sin(3*a)); v.z *= k; }),m);
    // An ear is a cone of cloth that opens and bends over.
    const ear = s => { const g = new THREE.CylinderGeometry(1,1,1,60,40,true); return mesh(moved(g,v=>{ const t = v.y+0.5, a = Math.atan2(v.z,v.x), r = 0.026+0.115*Math.sin(PI*Math.min(1,0.06+0.78*t))*(1-0.55*t*t), fold = 1+0.3*Math.sin(5*a+4*t)*t; v.set(s*(0.03+0.27*t+0.05*t*t)+r*0.34*Math.cos(a)*fold,0.27+0.2*t-0.1*t*t+r*0.95*Math.cos(a)*fold*0.75,r*0.5*Math.sin(a)*fold); }),m); };
    const knot = mesh(moved(new THREE.SphereGeometry(0.068,60,40),v=>{ const a = Math.atan2(v.y,v.z); v.multiplyScalar(1+0.09*Math.sin(5*a+14*v.x)); v.x *= 1.15; v.y *= 0.8; }),m,[0,0.268,0.012]); return group(body,ear(1),ear(-1),knot);
  } },
  // The jacket of the boy, folded, on the pullover with the cables.
  jacket:{ from:[0.12,0.95,1],make() {
    const knit = drawn(1024,512,(c,w,h)=>{ c.fillStyle = '#777'; c.fillRect(0,0,w,h); for (let x=0;x<w;x+=16) for (let y=0;y<h;y+=14) { c.fillStyle = (x/16)%2 ? '#8d8d8d' : '#a0a0a0'; c.beginPath(); c.ellipse(x+5,y+7,3.4,8,0.45,0,7); c.ellipse(x+12,y+7,3.4,8,-0.45,0,7); c.fill(); } for (let i=0;i<4;i++) for (let y=-40;y<h;y+=4) for (const s of [0,PI]) { c.fillStyle = '#d5d5d5'; c.beginPath(); c.arc(130+256*i+30*Math.sin(y/26+s),y,13,0,7); c.fill(); } }); knit.colorSpace = THREE.NoColorSpace;
    const wool = made('#a89a7c',1,0,{ bumpMap:knit,bumpScale:9,sheen:0.4 }), under = pillow(0.66,0.13,0.6,2,wool), DYE = '#5b7391', dye = '#ffffff';
    const front = drawn(1400,1240,(c,w,h)=>{ c.fillStyle = DYE; c.fillRect(0,0,w,h); const pale = c.createRadialGradient(w/2,h/2,80,w/2,h/2,700); pale.addColorStop(0,'#ffffff30'); pale.addColorStop(1,'#00000040'); c.fillStyle = pale; c.fillRect(0,0,w,h);
      const seam = (pts,double = true) => { const run = (dx,dy,tone,wide,dash) => { c.strokeStyle = tone; c.lineWidth = wide; c.setLineDash(dash); c.beginPath(); pts.forEach(([x,y],i)=>c[i ? 'lineTo' : 'moveTo'](x+dx,y+dy)); c.stroke(); }; run(0,0,'#16202ecc',7,[]); run(6,6,'#c9d8e855',9,[]); for (const k of double ? [15,31] : [15]) run(k,k,'#d9a457',4,[13,6]); c.setLineDash([]); };
      seam([[60,330],[640,300]]); seam([[760,300],[1340,330]]); seam([[640,0],[640,h]]); seam([[760,0],[760,h]]); for (const x of [250,430,970,1150]) seam([[x,680],[x+(x<700 ? 60 : -60),h]],false);
      for (const x of [215,855]) { seam([[x,430],[x,740],[x+165,790],[x+330,740],[x+330,430]],false); c.fillStyle = '#4f6683'; c.beginPath(); c.moveTo(x-8,400); c.lineTo(x+338,400); c.lineTo(x+338,470); c.lineTo(x+165,540); c.lineTo(x-8,470); c.fill(); seam([[x-8,400],[x-8,470],[x+165,540],[x+338,470],[x+338,400]],false); }
      c.fillStyle = '#8a1f18'; c.fillRect(1160,560,16,70); });
    const m = cloth({ map:front },'denmin_fabric_02',[2.4,2.1],1.1), side = cloth({ color:DYE },'denmin_fabric_02',[2.4,1],1.1), coat = pillow(0.7,0.12,0.62,2,m,side); coat.position.y = 0.128; coat.rotation.y = -0.05;
    const buttons = [0.02,0.15,0.28].flatMap(z=>[lathe([[0,0.008],[0.008,0.009],[0.014,0.006],[0.0165,0],[0,0]],brass)].map(b=>{ b.position.set(0.001,0.252,z-0.05); return b; }));
    // The collar lies open around the lining, with the hanger by which it is hung up.
    const flap = s => { const p = [[0.02,-0.2],[0.17,-0.29],[0.235,-0.2],[0.115,-0.075],[0.045,-0.1]].map(([x,z])=>new THREE.Vector2(s*x,-z)), g = cut(new THREE.Shape(p),0.012,0.007,side); g.rotation.x = -PI/2; g.position.y = 0.266; const line = tube([...p,p[0]].slice(0,5).map(v=>[v.x*0.93+s*0.008,0.281,-v.y*0.94-0.012]),0.0022,made('#d9a457',0.8)); return group(g,line); };
    const neck = mesh(moved(new THREE.TorusGeometry(0.095,0.026,20,70,PI),v=>{ v.z *= 0.85; }),side,[0,0.262,-0.21],[-PI/2,0,0]), lining = mesh(new THREE.CircleGeometry(0.092,50),cloth({ color:'#7a2a24' }),[0,0.268,-0.215],[-PI/2,0,0]); return group(under,coat,...buttons,flap(1),flap(-1),neck,lining);
  } },
  parcel:{ from:[-0.6,0.62,1],make() {
    const kraft = made('#b58a58',0.9,0,{ bumpMap:photo('paper-folded.jpg',false),bumpScale:2.2,map:drawn(512,512,(c,w,h)=>{ c.fillStyle = '#f2ece2'; c.fillRect(0,0,w,h); paper(c,w,h,6000); }) }), rope = cloth({ color:'#c9b48a' },'rough_linen',[14,1]), W = 0.6, H = 0.36, D = 0.46, e = 0.006;
    const loop = (x,z) => x===null ? tube([[-W/2-e,-H/2,z],[-W/2-e,H/2+e,z],[0,H/2+e,z],[W/2+e,H/2+e,z],[W/2+e,-H/2,z]],0.008,rope) : tube([[x,-H/2,D/2+e],[x,H/2+e,D/2+e],[x,H/2+e,0],[x,H/2+e,-D/2-e],[x,-H/2,-D/2-e]],0.008,rope), straight = (a,b) => mesh(new THREE.CylinderGeometry(0.008,0.008,V(...a).distanceTo(V(...b)),12),rope,V(...a).add(V(...b)).multiplyScalar(0.5).toArray(),a[1]!==b[1] ? [0,0,0] : a[0]!==b[0] ? [0,0,PI/2] : [PI/2,0,0]);
    const t = H/2+e, bow = s => tube([[0,t+0.01,0],[s*0.07,t+0.055,0.03],[s*0.135,t+0.03,0.06],[s*0.08,t+0.012,0.04],[0,t+0.01,0]],0.0075,rope), end = s => tube([[0,t+0.01,0],[s*0.05,t+0.012,0.07],[s*0.075,t+0.004,0.14]],0.0075,rope);
    return group(mesh(moved(block(W,H,D,0.018,12),v=>{ v.y -= 0.008*Math.cos(PI*v.x/W)*Math.cos(PI*v.z/D)*(v.y>0 ? 1 : 0); }),kraft),straight([-W/2,t,0],[W/2,t,0]),straight([0,t,-D/2],[0,t,D/2]),straight([0,-H/2,D/2+e],[0,H/2,D/2+e]),straight([-W/2-e,-H/2,0],[-W/2-e,H/2,0]),mesh(new THREE.SphereGeometry(0.02,24,18),rope,[0,t+0.008,0]),bow(1),bow(-1),end(1),end(-1));
  } },
  cassette:{ from:[-0.28,0.95,1],make() {
    const W = 1, H = 0.64, T = 0.09, shell = made('#17181a',0.42,0,{ clearcoat:0.3 }), print = drawn(1500,840,(c,w,h)=>{ c.clearRect(0,0,w,h); c.fillStyle = '#e9e2cf'; c.beginPath(); c.roundRect(0,0,w,h,34); c.fill(); paper(c,w,h); c.fillStyle = '#c8452c'; c.fillRect(0,470,w,60); c.fillStyle = '#d98a2e'; c.fillRect(0,540,w,46); c.fillStyle = '#e0bd4a'; c.fillRect(0,596,w,32); c.strokeStyle = '#8d887a'; c.lineWidth = 4; for (const y of [150,250]) { c.beginPath(); c.moveTo(190,y); c.lineTo(w-70,y); c.stroke(); } text(c,'A',95,170,170,'#1b1c1e',SANS); c.save(); c.translate(780,135); c.rotate(-0.02); text(c,'Mix – nu șterge!',0,0,112,'#22398c','"Segoe Print","Comic Sans MS","Liberation Serif",cursive',1000,700); c.restore(); text(c,'MK-60',w-190,740,76,'#1b1c1e',SANS); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.roundRect(360,350,w-720,270,120); c.fill(); });
    const reel = x => { const teeth = Array.from({ length:6 },(_,i)=>mesh(block(0.02,0.012,0.03,0.003,2),made('#f1eee4',0.5),[x+0.043*Math.cos(i*PI/3),T/2+0.0035,0.0*T+0.043*Math.sin(i*PI/3)-0.0],[0,-i*PI/3,0])); return group(mesh(new THREE.TorusGeometry(0.058,0.011,16,60),made('#f1eee4',0.5),[x,T/2+0.002,0],[PI/2,0,0]),mesh(new THREE.CircleGeometry(0.056,50),made('#060606',0.9),[x,T/2+0.0015,0],[-PI/2,0,0]),...teeth); };
    const thick = new THREE.Shape([[-0.36,0],[0.36,0],[0.31,0.13],[-0.31,0.13]].map(p=>new THREE.Vector2(...p))), ridge = cut(thick,0.012,0.008,shell); ridge.rotation.x = -PI/2; ridge.position.set(0,T/2+0.004,H/2-0.012);
    const screws = [[-0.455,-0.275],[0.455,-0.275],[-0.455,0.275],[0.455,0.275]].map(([x,z])=>group(mesh(new THREE.CylinderGeometry(0.018,0.018,0.006,30),steel,[x,T/2+0.001,z]),mesh(block(0.028,0.003,0.005,0.001,2),made('#111',0.8),[x,T/2+0.004,z],[0,x+z,0])));
    const wound = mesh(new THREE.CircleGeometry(0.15,60),made('#3a2418',0.32),[-0.15,T/2+0.0006,0],[-PI/2,0,0]), hollow = mesh(new THREE.PlaneGeometry(0.44,0.17),made('#0c0b0b',0.3),[0,T/2+0.0004,0],[-PI/2,0,0]), face = label(0.88,0.49,print,[0,T/2+0.0026,-0.045],[-PI/2,0,0]); wound.scale.set(0.62,0.6,1);
    const g = group(mesh(block(W,T,H,0.02,12),shell),face,hollow,wound,reel(-0.15),reel(0.15),ridge,...screws); g.rotation.y = 0.16; return group(g);
  } }
};
// The jeans are those that lie on the stall (../world/jeans.js), folded.
let denim = null; STALL_WARES.forEach((ware,i)=>{ THINGS[ware.id] = { from:[-0.38,1.05,1],make() { denim ??= jeansMaterials(); const g = stocked(s=>foldedPair(s,ware,i%2),denim,{ ...FINER,...JEANS_SHAPES }); g.rotation.y = 0.14; return group(g); } }; });

// What the kiosks sell, one of each, with the label it has in their windows (../world/kiosk-labels.js) and as large as it says there.
const faceOf = ware => { const [w,h] = printed(ware), W = 1000; return drawn(W,Math.round(W*h/w),(c,_,H)=>{ c.scale(W/400,W/400); PACKS[ware.id](c,400,H*400/W); }); };
const around1 = (r,low,high,map,more,seen = 0.5) => { const g = new THREE.CylinderGeometry(r,r,high-low,120,1,true), uv = g.attributes.uv; for (let i=0;i<uv.count;i++) uv.setX(i,(uv.getX(i)-0.5)/seen+0.5); map.wrapS = THREE.RepeatWrapping; const m = mesh(g,made('#ffffff',0.4,0,{ map,...more }),[0,(low+high)/2,0]); m.rotation.y = PI; return m; };
const KIND = {
  pack:(w,h,d,map,tone)=>{ const film = { clearcoat:1,clearcoatRoughness:0.12 }, side = made(tone,0.45,0,film); return group(mesh(block(w,h,d,0.0014,8),side),label(w*0.985,h*0.985,map,[0,0,d/2+0.0001],[0,0,0],{ roughness:0.45,...film }),label(w*0.985,h*0.985,map,[0,0,-d/2-0.0001],[0,PI,0]),mesh(block(w*0.9,0.0012,d*0.8,0.0005,3),steel,[0,h/2+0.0002,0]),mesh(new THREE.PlaneGeometry(w,0.0014),made('#c9a03a',0.3,0.8),[0,h*0.425,d/2+0.0003])); },
  // A single one out of the box that stands in the window.
  box:(w,h,d,map,tone)=>{ const deep = 0.02, wrap = moved(block(w,h,deep,0.006,14),v=>{ v.z += 0.0007*Math.sin(210*v.x)*soft(0.36*w,0.5*w,Math.abs(v.x))+0.0006*Math.sin(60*v.x+90*v.y); }); return printedOn(wrap,w,h,map,tone,{ clearcoat:0.7,clearcoatRoughness:0.25 }); },
  // Its two ends are pressed flat, with teeth.
  bar:(w,h,d,map,tone)=>printedOn(moved(block(w,h,d,0.008,16),v=>{ const e = soft(0.4*w,0.47*w,Math.abs(v.x)); v.z *= 1-0.9*e; v.z += 0.0009*e*Math.sin(1500*v.y)+0.0006*(1-e)*Math.sin(300*v.x+80*v.y); if (Math.abs(v.x)>0.49*w) v.x += 0.0012*Math.sign(v.x)*Math.sin(1700*v.y); }),w,h,map,tone,{ clearcoat:1,clearcoatRoughness:0.18 }),
  sachet:(w,h,d,map,tone)=>printedOn(moved(block(w,h,0.012,0.004,16),v=>{ const e = Math.max(soft(0.38*w,0.48*w,Math.abs(v.x)),soft(0.4*h,0.48*h,Math.abs(v.y))); v.z *= 1-0.9*e; v.z += 0.0012*Math.sin(90*v.x+50*v.y)*(1-e); }),w,h,map,tone,{ clearcoat:1,clearcoatRoughness:0.2 }),
  can:(w,h,d,map)=>{ const r = w/2, silver = metal('#c9ccce',0.3); silver.side = THREE.DoubleSide; return group(around1(r,0.012,h-0.014,map,{ metalness:0.35,roughness:0.3,clearcoat:0.6 }),lathe([[0,h-0.007],[r*0.74,h-0.007],[r*0.78,h-0.003],[r*0.82,h],[r*0.86,h-0.001],[r*0.86,h-0.005],[r*0.995,h-0.014]],silver),lathe([[r*0.995,0.012],[r*0.8,0.001],[r*0.74,0],[r*0.6,0.006],[0,0.008]],silver),mesh(new THREE.TorusGeometry(0.007,0.0016,10,40).scale(1,1.5,1),silver,[0,h-0.0045,0.004],[PI/2,0,0])); },
  bottle:(w,h,d,map,tone,glass)=>{ const r = w/2, clear = made(glass,0.06,0,{ transparent:true,opacity:0.82,clearcoat:1,side:THREE.DoubleSide,envMapIntensity:1.3 }), at = [[0,0.004],[r*0.86,0],[r*0.99,0.007],[r,0.02],[r,h*0.54],[r*0.96,h*0.6],[r*0.74,h*0.69],[r*0.44,h*0.78],[r*0.36,h*0.85],[r*0.36,h*0.93],[r*0.42,h*0.935],[r*0.42,h*0.96],[r*0.38,h*0.965]]; return group(lathe(new THREE.SplineCurve(at.map(p=>new THREE.Vector2(...p))).getPoints(120).map(p=>[Math.max(0,p.x),p.y]),clear,120),around1(r*1.008,BELLY.low,Math.min(BELLY.high,h*0.54),map,{ roughness:0.7 }),mesh(new THREE.CylinderGeometry(r*0.43,r*0.47,h*0.045,42),metal(glass==='#e6eef0' ? '#8a1c1c' : '#c9a64a',0.4),[0,h*0.968,0])); },
  sheet:(w,h,d,map)=>paperOf(w,h,0.007,map,1,{}),magazine:(w,h,d,map)=>paperOf(w,h,0.006,map,0.35,{ clearcoat:0.5,clearcoatRoughness:0.3 })
};
// And so are the toys (../world/toys.js), only rounder. The chicken has its key.
let kicks = null; for (const ware of SNEAKERS) THINGS[ware.id] = { from:[0.1,0.75,1],make() { kicks ??= { ...sneakerMaterials(),linen:new THREE.MeshStandardMaterial({ roughness:0.95 }) }; return group(stocked(s=>drawPair(s,ware,[0,0,0]),kicks,{ ...FINER,...SNEAKER_SHAPES })); } };
let hides = null; for (const ware of LEATHER) THINGS[ware.id] = { from:ware.wears?.[0]==='hat' ? [0.55,0.6,1] : [-0.3,1.1,1],make() {
  hides ??= leatherMaterials(); const g = stocked(s=>ware.id==='leather_wallet' ? openWallet(s,ware,[0,0,0]) : ware.wears[0]==='hat' ? drawCap(s,ware,[0,0,0]) : foldJackets(s,ware,0,0,0,1,()=>0.5),hides,{ ...FINER,...LEATHER_SHAPES }); g.rotation.y = 0.12; return group(g); } };
// A cassette leans on its case.
let tapes = null; for (const ware of TAPES) THINGS[ware.id] = { from:[0.28,0.42,1],async make() { if (!tapes) { tapes = { ...tapeMaterials(),enamel:made('#ffffff',0.25) }; await new Promise(r=>setTimeout(r,1500)); } return group(stocked(s=>{ drawCase(s,ware,[-0.012,0,0],0.16,-0.12); drawCassette(s,ware,[0.022,0.001,0.05],-0.12,-0.62); },tapes,{ ...FINER,...TAPE_SHAPES })); } };
// The torches lie, the calculator leans, and the rest stands. The watch is closed around nothing.
// What the lady with the books sells. The book stands up a little, so that one can read it.
let relics = null; const SEEN = { attic_camera:[[0.4,0.35,1],[0,0,0]],attic_film:[[0.5,0.45,1],[0,0,0]],attic_phone:[[0.5,0.55,1],[0,0,0]],attic_coffee:[[0.3,0.6,1],[0,0,0]],attic_book:[[0.12,0.16,1],[1.25,-0.3,0]] };
for (const { id } of ATTIC) THINGS[id] = { from:SEEN[id][0],make() { relics ??= atticMaterials(); return group(stocked(s=>{ SOLD[id](s,[0,0,0],SEEN[id][1]); if (id==='attic_film') { SOLD.attic_film(s,[-0.045,0,-0.03],[0,-0.35,0]); SOLD.can(s,[0.02,0,0.042],[0,0,0]); } },relics,{ ...FINER,...FINE_ATTIC })); } };
// One chrysanthemum, laid across the picture with its face towards whoever looks.
let blooms = null; for (const { id,tone } of FLOWERS) THINGS[id] = { from:[0,0.1,1],make() { blooms ??= flowerMaterials(); const g = stocked(s=>stem(s,[0,0,0],[0,-1,0],tone),blooms,{ ...FINE_FLOWERS,sprig:() => sprig(0.17,8,2) }); g.rotation.set(0.75,0,-0.5); return group(g); } };
THINGS.seeds_cornet = { from:[0.1,0.75,1],make() { const g = cornetOf(1,Stock,cornetMaterials()); g.rotation.set(0.1,0.5,-0.32); return group(g); } };
// The bulbs lie on their side, one with its black spot and one without.
for (const [id,good] of [['tools_bulb',false],['tools_good',true]]) THINGS[id] = { from:[0.1,0.45,1],make() { const g = bulbOf(Stock,toolMaterials(),good); g.rotation.set(0.2,0.4,good ? 2.5 : -2.4); return group(g); } };
THINGS.tools_oil = { from:[0.1,0.5,1],make() { const g = oilerOf(Stock,toolMaterials()); g.rotation.set(0,0,-0.12); return group(g); } };
THINGS.tools_hammer = { from:[0.1,1,0.55],make() { const kit = toolMaterials(), h = hammerOf(Stock,kit), nails = Array.from({ length:6 },(_,i)=>{ const n = nailOf(Stock,kit); n.position.set(-0.09+0.034*i,0.003,0.07+0.012*((i*7)%3)); n.rotation.y = 0.5*Math.sin(i*2.7); return n; }); h.rotation.y = 0.35; h.position.z = -0.02; return group(h,...nails); } };
THINGS.sausage_hot = { from:[0.25,0.75,1],make() { const g = servedOf(Stock,allSausage()); g.rotation.set(0.05,0.35,0); return group(g); } };
THINGS.sausage_ring = { from:[0.15,0.1,1],make() { const g = ringOf(Stock,allSausage()); g.rotation.set(0,0.12,0.05); return group(g); } };
THINGS.sausage_bread = { from:[0.75,0.55,1],make() { const g = halfOf(Stock,allSausage()); g.rotation.set(0,-1.15,0); return group(g); } };
for (const kind of ['lefts','pair']) THINGS['galosh_'+kind] = { from:[0.1,1.5,0.75],make() { const g = bothOf(Stock,galoshMaterials(),kind); g.rotation.set(0,Math.PI-0.2,0); return group(g); } };
let suits = null; for (const ware of SUITS) THINGS[ware.id] = { from:[-0.3,1.1,1],make() { suits ??= suitMaterials(); const g = stocked(s=>foldSuits(s,ware,0,0,0,1,()=>0.5),suits,{ ...FINER,...SUIT_SHAPES }); g.rotation.y = 0.12; return group(g); } };
// A round case with a crown and a ring for the cord, and on the dial a long hand for the seconds and a small one for the minutes.
// A pair in its band, and one sock of the next pair beside it, so that one sees the whole pattern.
let yarn = null; for (const { id,look } of SOCKS) THINGS[id] = { from:[-0.22,1.25,0.8],make() { yarn ??= { ...sockMaterials(),cardboard:made('#ffffff',0.9) }; const g = stocked(s=>{ packSocks(s,look,[-0.055,0,0.02],0.12); s.add('sock-lies','sock',[0.07,0.004,0],[1,1,1],'#ffffff',[0,Math.PI-0.35,0],lookOf(look)); },yarn,{ ...FINER,...SOCK_SHAPES }); return group(g); } };
// A roll of oilcloth with a yard of it run out in waves, and of the end only a short roll that has come loose.
let oil = null; for (const { id,look } of [...CLOTHS,CLOTH_END]) THINGS[id] = { from:[-0.5,0.95,1],make() {
  oil ??= { ...clothMaterials(),cardboard:made('#a98a5c',0.9) }; const end = id===CLOTH_END.id, wide = end ? 0.3 : 0.62, long = end ? 0.2 : 0.5, thick = end ? 0.05 : 0.13;
  const run = () => { const g = new THREE.PlaneGeometry(1,1,8,60).rotateX(-Math.PI/2), p = g.attributes.position; for (let i=0;i<p.count;i++) { const t = p.getZ(i)+0.5; p.setY(i,0.004+(end ? 0.11 : 0.022)*(end ? t**3 : Math.sin(Math.PI*t)*Math.abs(Math.sin(7.5*t)))+(end ? 0 : 0.05*Math.max(0,(t-0.86)/0.14)**2)); } g.computeVertexNormals(); return g; };
  const g = stocked(s=>{ s.add('run','oilcloth',[0,0,long/2],[wide,1,long],'#ffffff',[0,0,0],oilOf(look,[wide,long])); clothRoll(s,look,[0,0,0],wide,thick); },oil,{ ...FINER,...CLOTH_SHAPES,run }), roll = g.children.filter(o=>!/run/.test(o.name)); for (const o of roll) { o.rotation.y = Math.PI/2; o.position.y = thick/2; } return group(g);
} };
// The carpets of the bazaar, half unrolled, with what is on them the right way up.
for (const { id,look } of [...CARPETS,CARPET_RUG]) THINGS[id] = { from:[-0.28,1.0,0.85],make() {
  const small = look==='rug', wide = small ? 0.46 : 0.78, tones = { deer:'#7a2a1c',roses:'#17100f',rug:'#7f2320' }, m = woollen(look,carpetWeave(look)); return group(ribbon(rolled(small ? 1.8 : 1.6,0.03,0.03,small ? 0.62 : 0.92),wide,small ? 0.014 : 0.018,whole(m,small ? [1.45,-1] : [1.28,-1],[0,1]),cloth({ color:tones[look] })),fringe(small ? -0.62 : -0.92,0.0,wide,cloth({ color:'#d9cdb0' })));
} };
// What the man with the car parts sells: the dog looks up a little, and the horn leans back so that one sees both.
for (const [id,from,turn] of [['spare_dog',[-0.55,0.42,1],0],['spare_horn',[-0.3,0.35,1],-0.25],['spare_knob',[0.1,0.3,1],0]]) THINGS[id] = { from,make() { const g = GADGETS[id](({ metal = 0,rough = 0.6,...more } = {})=>new THREE.MeshPhysicalMaterial({ roughness:rough,metalness:metal,...more })); g.rotation.x = turn; g.getObjectByName('head')?.rotation.set(-0.06,0.12,0.08); return group(g); } };
// A page of the class register: the lines, the red margin, the mark in a teacher's hand, and his signature under the ten.
const marked = ten => { const [w,h] = [640,460], canvas = Object.assign(document.createElement('canvas'),{ width:w,height:h }), c = canvas.getContext('2d'); c.fillStyle = '#e9e4d3'; c.fillRect(0,0,w,h); c.fillStyle = '#6f8fb8'; for (let y=96;y<h-20;y+=44) c.fillRect(0,y,w,2); for (const x of [70,430,540]) c.fillRect(x,56,2,h); c.fillStyle = '#b5443c'; c.fillRect(66,0,3,h); c.fillStyle = '#5a5648'; c.font = '700 26px Georgia,serif'; c.fillText('Numele elevului',92,42); c.fillText('Nota',446,42);
  const write = (says,x,y,size,tone = '#24388a',turn = -0.03) => { c.save(); c.translate(x,y); c.rotate(turn); c.fillStyle = tone; c.font = `italic ${size}px Georgia,serif`; c.fillText(says,0,0); c.restore(); }; write('Lucru practic:',90,132,38); write('ciorapi',90,178,42); if (ten) { write('10',432,186,96,'#a3271c',-0.08); write('zece',90,268,44,'#a3271c'); c.strokeStyle = '#24388a'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(300,360); for (let i=0;i<=60;i++) c.lineTo(300+3.6*i,360-26*Math.sin(0.5*i)*Math.exp(-i/34)-(i<6 ? 7*i : 0)); c.stroke(); } else { write('se poate',90,268,42,'#a3271c'); write('și mai bine',90,312,42,'#a3271c'); }
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const g = new THREE.PlaneGeometry(0.2,0.144,16,8), p = g.attributes.position; for (let i=0;i<p.count;i++) p.setZ(i,0.006*Math.cos(28*p.getX(i)+9*p.getY(i))+0.012*Math.max(0,p.getX(i)*10-0.6)**2); g.computeVertexNormals(); const sheet = new THREE.Mesh(g,new THREE.MeshStandardMaterial({ map,roughness:0.9,side:THREE.DoubleSide })); sheet.rotation.set(-Math.PI/2,0,ten ? 0.08 : -0.1); return group(sheet); };
for (const [id,from,turn] of [['kitchen_kettle',[0.15,0.45,1],-0.35],['kitchen_sieve',[0.2,0.75,1],0.35],...['cherry','duck','umbrella','snail'].map(look=>['kitchen_mug_'+look,[0.08,0.4,1],-0.28])]) THINGS[id] = { from,make() { const g = KITCHEN[id](({ metal = 0,rough = 0.6,picture,...more } = {})=>new THREE.MeshPhysicalMaterial({ roughness:rough,metalness:metal,...(picture && { map:picture }),...more })); g.rotation.y = turn; return group(g); } };
for (const [id,make] of [...Object.entries(ORCHARD),['apples_crate',crateOf]]) THINGS[id] = { from:[0.12,id==='apples_nuts' ? 0.75 : id==='apples_crate' ? 0.55 : 0.22,1],make:() => group(make()) };
for (const [id,make] of [...Object.entries(CABBAGE),['cabbage_bill',billOf]]) THINGS[id] = { from:[0.1,id==='cabbage_bill' ? 0.05 : id==='cabbage_rolls' ? 0.85 : 0.35,1],make:() => group(make()) };
for (const [id,make] of [...Object.entries(PANTRY),['jars_empty',emptyJar],['jars_sheet',sheetOf]]) THINGS[id] = { from:[0.08,id==='jars_sheet' ? 0.05 : 0.28,1],make:() => group(make()) };
THINGS.socks_mark = { from:[0.05,1.4,0.5],make:() => marked(false) }; THINGS.socks_ten = { from:[-0.05,1.4,0.5],make:() => marked(true) };
THINGS.stopwatch = { from:[-0.22,0.2,1],make() {
  const steel = metal('#c9c8c4',0.24), R = 0.027, face = drawn(1024,1024,(c,w)=>{
    const m = w/2, at = (a,r) => [m+r*Math.sin(a),m-r*Math.cos(a)], text = (says,x,y,size,tone = '#1a1a1c') => { c.fillStyle = tone; c.font = `700 ${size}px ${SANS}`; c.fillText(says,x,y); }, hand = (x,y,a,far,back,wide,tone) => { c.strokeStyle = tone; c.lineWidth = wide; c.lineCap = 'round'; c.beginPath(); c.moveTo(x-back*Math.sin(a),y+back*Math.cos(a)); c.lineTo(x+far*Math.sin(a),y-far*Math.cos(a)); c.stroke(); };
    c.fillStyle = '#e9e4d4'; c.fillRect(0,0,w,w); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i=0;i<300;i++) { const a = 2*PI*i/300, long = i%25===0 ? 46 : i%5===0 ? 34 : 18; c.strokeStyle = '#1a1a1c'; c.lineWidth = i%25===0 ? 8 : i%5===0 ? 4 : 2; c.beginPath(); c.moveTo(...at(a,486)); c.lineTo(...at(a,486-long)); c.stroke(); }
    for (let n=5;n<=60;n+=5) text(n,...at(2*PI*n/60,388),n===60 ? 74 : 60,n%15 ? '#1a1a1c' : '#a3271c'); text('АГАТ',m,m+150,52); text('СДЕЛАНО В СССР',m,m+262,22); c.strokeStyle = '#1a1a1c'; c.lineWidth = 3; c.beginPath(); c.arc(m,m-160,104,0,7); c.stroke(); for (let i=0;i<30;i++) { const a = 2*PI*i/30, p = r => [m+r*Math.sin(a),m-160-r*Math.cos(a)]; c.beginPath(); c.moveTo(...p(100)); c.lineTo(...p(i%5 ? 90 : 80)); c.stroke(); } for (const n of [10,20,30]) { const a = 2*PI*n/30; text(n,m+58*Math.sin(a),m-160-58*Math.cos(a),26); }
    hand(m,m-160,0.35,74,14,7,'#1a1a1c'); hand(m,m,2*PI*21.4/60,452,110,9,'#1a1a1c'); c.fillStyle = '#1a1a1c'; c.beginPath(); c.arc(m,m,22,0,7); c.fill();
  });
  const body = lathe([[0,-0.0075],[R*0.9,-0.0075],[R*1.05,-0.004],[R*1.09,0],[R*1.06,0.004],[R*0.99,0.0068],[R*0.95,0.0062]],steel), glass = mesh(new THREE.SphereGeometry(0.075,64,24,0,2*PI,0,0.35).translate(0,-0.0683,0),made('#ffffff',0.04,0,{ transparent:true,opacity:0.14,clearcoat:1 })), dial = mesh(new THREE.CircleGeometry(R*0.955,96),made('#ffffff',0.55,0,{ map:face }),[0,0.0046,0],[-PI/2,0,0]);
  const crown = lathe([[0.0024,0],[0.0024,0.006],[0.0058,0.0066],[0.0062,0.008],[0.0062,0.0125],[0.005,0.014],[0,0.0145]],steel,28); crown.rotation.x = -PI/2; crown.position.z = -R*1.06; const ring = mesh(new THREE.TorusGeometry(0.0092,0.0011,12,60),steel,[0,0.001,-R*1.06-0.0085],[PI/2+0.25,0,0]), button = lathe([[0.0016,0],[0.0016,0.004],[0.0036,0.0045],[0.0036,0.0075],[0,0.008]],steel,24); button.rotation.set(-PI/2,0,0); button.rotation.order = 'YXZ'; button.rotation.y = -0.72; button.position.set(R*1.05*Math.sin(0.72),0,-R*1.05*Math.cos(0.72));
  const cord = tube([[-0.002,0.001,-0.045],[-0.012,-0.002,-0.052],[-0.03,-0.004,-0.04],[-0.036,-0.006,-0.012],[-0.031,-0.007,0.018],[-0.02,-0.0075,0.034]],0.0011,made('#7a2016',0.95)); const all = group(body,glass,dial,crown,ring,button,cord); all.rotation.set(1.22,0,0.1); return group(all);
} };
THINGS.sausage_slice = { from:[0.2,0.8,1],make() { const g = sliceOf(Stock,allSausage()); g.rotation.set(0.35,0,0.12); return group(g); } };
// Pieces torn along their edges, still bent the way they went round the seeds.
THINGS.seeds_scrap = { from:[0.1,1,0.75],make() {
  const paper = cornetMaterials().gazeta; return group(...[0,1,2].map(n=>{ const g = new THREE.PlaneGeometry(0.2,0.145,60,44), p = g.attributes.position, u = g.attributes.uv; for (let i=0;i<u.count;i++) u.setXY(i,[0.02,0.28,0.1][n]+0.3*u.getX(i),[0.1,0.05,0.62][n]+0.36*u.getY(i)); for (let i=0;i<p.count;i++) { const x = p.getX(i), y = p.getY(i), out = Math.max(Math.abs(x)/0.1,Math.abs(y)/0.0725)>0.99, t = out ? 0.005*Math.sin(63*x+n*2)*Math.cos(71*y+n)+0.0016*Math.sin(230*(x-y)+n) : 0; p.setXYZ(i,x+t,y+t,0.016*Math.cos(17*(x+0.4*y)+n)+0.005*Math.abs(Math.sin(31*(x-0.7*y)+n))); } g.computeVertexNormals(); const m = new THREE.Mesh(g,paper); m.rotation.set(-Math.PI/2,0,[0.45,-0.35,0.06][n],'XYZ'); m.position.set([-0.03,0.035,0][n],0.022*n,[-0.03,-0.02,0.035][n]); return m; }));
} };
let volts = null; const HOW = { elec_torch:[[0.1,0.7,1],[-PI/2,2.35,0]],elec_dynamo:[[0.25,0.22,1],[0,-0.55,0]],elec_watch:[[0.12,0.2,1],[-0.25,0.2,0]],elec_calc:[[0.12,0.25,1],[-0.35,0.16,0]],elec_alarm:[[-0.3,0.16,1],[0,0,0]],elec_cells:[[0.45,0.5,1],[0,0.2,0]] };
for (const { id } of ELECTRICS) THINGS[id] = { from:HOW[id][0],make() { volts ??= electricMaterials(); return group(stocked(s=>DRAWN[id](s,[0,0,0],HOW[id][1]),volts,{ ...FINER,...CLOSE })); } };
let toys = null; const VIEWS = { toy_chicken:[0.75,0.35,1],toy_ball:[-0.3,0.35,1],toy_car:[0.8,0.55,1],toy_roly:[-0.25,0.2,1],toy_doll:[-0.4,0.2,1],toy_brick:[-0.35,0.25,1] };
for (const { id } of [...TOYS,BRICK]) THINGS[id] = { from:VIEWS[id],make() { toys ??= { ...toyMaterials(),metal:metal('#ffffff',0.3) }; return group(stocked(s=>{ DRAW[id](s,undefined,0,0); if (id==='toy_chicken') DRAW.toy_key(s,[0.027,0.046,-0.004]); },toys,{ ...FINER,...TOY_SHAPES,globe:() => new THREE.SphereGeometry(0.5,96,64) })); } };
// The label goes over the whole front of a shape that is not flat, as a wrapper does.
function printedOn(g,w,h,map,tone,more) { const p = g.attributes.position, uv = g.attributes.uv; for (let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)/w+0.5,p.getY(i)/h+0.5); const front = made('#ffffff',0.45,0,{ map,...more }), side = made(tone,0.45,0,more); return mesh(g,[side,side,side,side,front,side]); }
// Folded once, so the pages show below and on the right, and it does not lie quite flat.
function paperOf(w,h,d,map,rough,more) { const pages = drawn(16,256,(c,W,H)=>{ for (let y=0;y<H;y+=2) { c.fillStyle = y%8 ? '#cfc8b6' : '#8d8778'; c.fillRect(0,y,W,2); } }), bent = g => moved(g,v=>{ v.z += 0.012*Math.cos(3.1*v.x/w)*0.6+0.006*Math.sin(5*v.y/h+2*v.x/w); }), side = made('#ffffff',1,0,{ map:pages });
  const g = bent(block(w,h,d,0.0016,16)), p = g.attributes.position, uv = g.attributes.uv, n = g.groups[4]; const index = g.index; for (let i=n.start;i<n.start+n.count;i++) { const k = index.getX(i); uv.setXY(k,p.getX(k)/w+0.5,p.getY(k)/h+0.5); } return mesh(g,[side,side,side,side,made('#ffffff',rough,0,{ map,...more }),made('#d9d2c0',1)]); }
const LYING = { sheet:[0.1,0.95],magazine:[0.1,0.95] };
for (const ware of WARES) THINGS['kiosk_'+ware.id] = { from:ware.kind==='can' || ware.kind==='bottle' ? [0,0.3,1] : [-0.42,0.26,1],make() {
  const [w,h,d] = ware.size, g = (ALONE[ware.id] ?? KIND[ware.kind])(w,h,d,faceOf(ware),SIDE[ware.id] ?? '#cfc9b6',ware.glass); if (LYING[ware.kind]) g.rotation.set(-0.35,0.1,-0.06); else if (ware.kind==='bar' || ware.kind==='box') g.rotation.z = 0.2; return group(g); } };
// What nobody would know by its box.
const ALONE = {
  cricket:()=>{ const red = made('#c5281f',0.18,0,{ transparent:true,opacity:0.9,clearcoat:1 }), body = new THREE.CylinderGeometry(0.0125,0.0125,0.056,60).scale(1,1,0.58); return group(mesh(body,red,[0,0.028,0]),mesh(new THREE.CylinderGeometry(0.0122,0.0122,0.016,60).scale(1,1,0.58),chrome,[0,0.064,0]),mesh(new THREE.CylinderGeometry(0.0048,0.0048,0.007,40),steel,[-0.0035,0.0725,0],[PI/2,0,0]),mesh(block(0.011,0.0035,0.0075,0.001,4),made('#1b1b1c',0.5),[0.0075,0.0735,0],[0,0,-0.2]),label(0.0125,0.034,drawn(200,544,c=>{ c.translate(100,272); c.rotate(-PI/2); text(c,'CRICKET',0,8,104,'#f6efe0',SANS,500); }),[0,0.028,0.0074],[0,0,0])); },
  duracell:()=>{ const one = (x,z)=>{ const r = 0.007, h = 0.05, g = group(around1(r,0,h,drawn(1200,1364,(c,w,H)=>{ c.fillStyle = '#17171a'; c.fillRect(0,0,w,H); c.fillStyle = '#c1763a'; c.fillRect(0,0,w,H*0.3); c.save(); c.translate(w/2,H*0.64); c.rotate(-PI/2); text(c,'DURACELL',0,0,150,'#e9e2d2',SANS,860); c.restore(); text(c,'+',w/2,H*0.14,190,'#17171a',SANS); }),{ metalness:0.45,roughness:0.3,clearcoat:0.8 }),lathe([[0,h+0.0022],[0.0024,h+0.002],[0.0026,h],[r,h]],chrome),lathe([[r,0],[0,-0.0003]],chrome)); g.position.set(x,0,z); return g; }; return group(one(-0.0085,0.003),one(0.0085,-0.003)); },
  // The egg in its foil, and the sweet on its stick.
  kinder:(w,h,d,map)=>{ const foil = drawn(2048,1024,(c,W,H)=>{ c.fillStyle = '#f3efe6'; c.fillRect(0,0,W,H); c.fillStyle = '#d8501c'; c.beginPath(); c.moveTo(0,H); for (let i=0;i<=64;i++) c.lineTo(W*i/64,H*0.62+46*Math.sin(i*PI/8)); c.lineTo(W,H); c.fill(); for (const x of [W/4,3*W/4]) { text(c,'Kinder',x,430,150,'#1b1b1e',SANS,560); text(c,'sorpresa',x,575,96,'#c5281f',SANS,520); } }); const g = mesh(moved(new THREE.SphereGeometry(0.03,120,90),v=>{ v.y *= v.y>0 ? 1.42 : 1.12; const a = Math.atan2(v.z,v.x), s = 1+0.012*Math.sin(23*a+90*v.y)*soft(0.012,0.034,Math.abs(v.y)); v.x *= s; v.z *= s; }),made('#ffffff',0.34,0.15,{ map:foil,clearcoat:0.4 })); g.rotation.set(0,PI,0.16); return g; },
  chupa:()=>{ const wrap = drawn(1024,512,(c,W,H)=>{ c.fillStyle = '#c5281f'; c.fillRect(0,0,W,H); for (let i=0;i<8;i++) { c.fillStyle = '#e6b02a'; c.beginPath(); c.ellipse(W*(i+0.5)/8,H,40,150,0,0,7); c.fill(); } for (const x of [W/4,3*W/4]) { c.fillStyle = '#f0c23a'; c.beginPath(); c.ellipse(x,230,190,120,0,0,7); c.fill(); text(c,'Chupa',x,190,92,'#c5281f','Georgia,serif',330); text(c,'Chups',x,272,92,'#c5281f','Georgia,serif',330); } }), ball = mesh(moved(new THREE.SphereGeometry(0.016,110,80),v=>{ const a = Math.atan2(v.z,v.x), low = soft(0.002,-0.016,v.y); const k = 1+0.07*low*Math.sin(16*a); v.x *= k; v.z *= k; }),made('#ffffff',0.25,0,{ map:wrap,clearcoat:1 })), skirt = mesh(moved(new THREE.CylinderGeometry(0.004,0.0085,0.012,90,10,true),v=>{ const a = Math.atan2(v.z,v.x), k = 1+0.2*Math.sin(16*a)*soft(0.004,-0.006,v.y); v.x *= k; v.z *= k; }),made('#c5281f',0.3,0,{ side:THREE.DoubleSide,clearcoat:1 }),[0,-0.02,0]); ball.rotation.y = PI; const g = group(ball,skirt,mesh(new THREE.CylinderGeometry(0.0019,0.0019,0.062,24),made('#f1eee6',0.5),[0,-0.044,0])); g.rotation.z = -0.55; return g; }
};

// --- The camera ---
// Near enough to fill the picture: once from afar to see how large it is, and then cut to that.
async function shoot(name) {
  seed = 7; const { from,make } = THINGS[name], scene = new THREE.Scene(), thing = await make(); await Promise.all(waiting); await photosReady(); await new Promise(r=>setTimeout(r,60)); scene.add(thing); scene.environment = around; scene.environmentIntensity = 0.75;
  const box = new THREE.Box3().setFromObject(thing), mid = box.getCenter(V()), r = box.getSize(V()).length()/2, light = (tone,much,at,shade) => { const l = new THREE.DirectionalLight(tone,much); l.position.copy(mid).addScaledVector(V(...at).normalize(),4*r); l.target.position.copy(mid); scene.add(l,l.target); if (shade) { l.castShadow = true; l.shadow.mapSize.set(2048,2048); l.shadow.radius = 5; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.004*r; Object.assign(l.shadow.camera,{ left:-1.2*r,right:1.2*r,top:1.2*r,bottom:-1.2*r,near:r,far:7*r }); } };
  light('#fff1dc',2.7,[-0.8,1.5,0.9],true); light('#a9c4ea',0.8,[1.4,0.5,-0.5]); const camera = new THREE.PerspectiveCamera(22,1,0.1*r,40*r); camera.position.copy(mid).addScaledVector(V(...from).normalize(),r/Math.sin(11*PI/180)); camera.lookAt(mid);
  const shot = () => { renderer.render(scene,camera); const c = document.createElement('canvas'); c.width = c.height = FINE; const ctx = c.getContext('2d',{ willReadFrequently:true }); ctx.drawImage(renderer.domElement,0,0); const { data } = ctx.getImageData(0,0,FINE,FINE); let a = FINE, b = FINE, x = 0, y = 0; for (let j=0;j<FINE;j+=2) for (let i=0;i<FINE;i+=2) if (data[4*(j*FINE+i)+3]>8) { a = Math.min(a,i); x = Math.max(x,i); b = Math.min(b,j); y = Math.max(y,j); } return { c,at:[a,b,x-a+2,y-b+2] }; };
  const { at:[x,y,w,h] } = shot(), side = Math.max(w,h)*1.02; camera.setViewOffset(FINE,FINE,x+w/2-side/2,y+h/2-side/2,side,side); const { c } = shot(), out = document.createElement('canvas'); out.width = out.height = SIZE; const o = out.getContext('2d'); o.imageSmoothingQuality = 'high'; o.drawImage(c,0,0,SIZE,SIZE);
  return out.toDataURL('image/webp',0.9);
}
const only = new URLSearchParams(location.search).get('only')?.split(','); window.pictures = {};
for (const name of Object.keys(THINGS)) if (!only || only.includes(name)) { const src = window.pictures[name] = await shoot(name), a = document.createElement('a'), img = new Image(); a.href = src; a.download = name+'.webp'; img.src = src; a.append(img,name); document.body.append(a); }
window.ok = true;
