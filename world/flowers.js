// The chrysanthemums of the bazaar: in her buckets, in his hand, on the coats of the neighbours, in the jar on the kitchen sill, and before the camera of the inventory.
// A stem hangs from its flower: 0 is where the petals begin, and +y goes up through them. All in metres.
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { FLOWERS } from './stall-goods.js';

const PI = Math.PI, GREEN = '#4d6b34', TURN = 2.39996;
export const LONG = 0.42, HIGH = 0.05;

// What is seen from both sides is lit as its front: every triangle looks where its points do.
function turned(P,N,T,I) {
  const at = (list,i) => new THREE.Vector3(list[3*i],list[3*i+1],list[3*i+2]); for (let k=0;k<I.length;k+=3) { const [a,b,c] = I.slice(k,k+3), p = at(P,a), way = at(P,b).sub(p).cross(at(P,c).sub(p)); if (way.dot(at(N,a).add(at(N,b)).add(at(N,c)))<0) { I[k+1] = c; I[k+2] = b; } }
  const g = new THREE.BufferGeometry(); for (const [name,list,size] of [['position',P,3],['normal',N,3],['uv',T,2]]) g.setAttribute(name,new THREE.Float32BufferAttribute(list,size)); g.setIndex(I); return g;
}
// `many` petals around the middle, each a golden angle further, from those that hang to those that still close over it. The `fine` ones have a knee and a blunt end.
function bloom(many,wide,fine) {
  const P = [], N = [], T = [], I = [], R = 0.052, out = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(0,1,0), n = new THREE.Vector3(), from = new THREE.Vector3();
  for (let i=0;i<many;i++) {
    const t = i/(many-1), a = i*TURN, e = -0.3+1.75*t**1.25+0.12*Math.sin(i*4.1), long = R*(1-0.5*t*t)*(1+0.09*Math.sin(i*5.7)), base = 0.012*(1-t), y0 = 0.003+0.02*t, w = wide*(1-0.3*t); out.set(Math.cos(a),0,Math.sin(a)); side.set(-out.z,0,out.x);
    const at = P.length/3, put = (r,y,s,u,v,steep) => { from.copy(out).multiplyScalar(r).addScaledVector(side,s); from.y = y; P.push(from.x,from.y,from.z); from.y += 0.006; n.copy(out).multiplyScalar(-Math.sin(steep)).addScaledVector(up,Math.cos(steep)).addScaledVector(from.normalize(),0.9).normalize(); N.push(n.x,n.y,n.z); T.push(u,v); };
    // Along the petal, `k` of its length, bent up towards the end like a spoon.
    const along = k => { const b = Math.max(0,k-0.6); return [base+long*(Math.min(k,0.6)*Math.cos(e)+b*Math.cos(e+0.9)),y0+long*(Math.min(k,0.6)*Math.sin(e)+b*Math.sin(e+0.9))]; };
    if (fine) { put(base,y0,0,0.5,0,e); for (const [k,s] of [[0.35,0.36],[0.72,0.5],[0.95,0.3]]) for (const e1 of [-1,1]) put(...along(k),e1*s*w,0.5+e1*s,k,e+0.6*k); put(...along(1.02),0,0.5,1,e+0.7); for (const v of [[0,1,2],[1,3,2],[2,3,4],[3,5,4],[4,5,6],[5,7,6]]) I.push(...v.map(v=>at+v)); }
    else { put(base,y0,0,0.5,0,e); for (const e1 of [-1,1]) put(...along(0.75),e1*w/2,0.5+e1/2,0.75,e+0.4); put(...along(1.02),0,0.5,1,e+0.7); I.push(at,at+1,at+2,at+1,at+3,at+2); }
  } return turned(P,N,T,I);
}
// The stem with its leaves, and the green cup under the flower. `long` is how much of it there is. Close by a leaf has its lobes, further off only its size.
const LOBES = [[0.16,0.05],[0.3,0.2],[0.4,0.31],[0.46,0.15],[0.6,0.26],[0.68,0.12],[0.8,0.17],[0.86,0.07]], PLAINLY = [[0.4,0.25],[0.75,0.19]];
export function sprig(long,sides,leaves,fine = sides>3) {
  const P = [], N = [], T = [], I = [], ring = (y,r) => { for (let k=0;k<=sides;k++) { const a = 2*PI*k/sides; P.push(r*Math.cos(a),y,r*Math.sin(a)); N.push(Math.cos(a),0.1,Math.sin(a)); T.push(k/sides,0.5); } }, wide = sides+1, rim = fine ? LOBES : PLAINLY;
  [[0.007,0.0135],[-0.006,0.0035],[-long,0.0026]].forEach(([y,r],i)=>{ ring(y,r); if (i) for (let k=0;k<sides;k++) { const q = (i-1)*wide+k; I.push(q,q+1,q+wide,q+1,q+wide+1,q+wide); } });
  for (let i=0;i<leaves;i++) {
    const a = i*TURN+0.7, y = -0.06-0.075*i, l = 0.078-0.007*(i%3), c = Math.cos(a), s = Math.sin(a), at = P.length/3, lift = k => 0.62*k-0.38*k*k, put = (k,w) => { const r = l*k*0.94+0.002; P.push(c*r-s*w*l,y+l*lift(k)+0.35*Math.abs(w)*l,s*r+c*w*l); N.push(-0.4*c+s*w*1.6,0.92,-0.4*s-c*w*1.6); T.push(0.5+w,0.25+0.7*Math.abs(w)*2); };
    put(0,0); for (const [k,w] of rim) { put(k,0); put(k,-w); put(k,w); } put(1,0); const last = at+1+3*rim.length;
    rim.forEach((_,k)=>{ const q = at+1+3*k, b = k ? q-3 : at; if (!k) I.push(at,q,q+1,at,q+2,q); else I.push(b,q,q+1,b,q+1,b+1,b,q+2,q,b,b+2,q+2); }); const q = last-3; I.push(q,last,q+1,q,q+2,last);
  } return turned(P,N,T,I);
}
// A sheet of newspaper rolled around the stems, open at the top, where its corner stands up.
function cornetto() {
  const g = new THREE.CylinderGeometry(0.105,0.02,0.3,18,3,true).translate(0,-0.2,0), p = g.attributes.position;
  for (let i=0;i<p.count;i++) { const a = Math.atan2(p.getZ(i),p.getX(i)), up = (p.getY(i)+0.35)/0.3, crease = 1+0.05*Math.sin(a*7)*up; p.setXYZ(i,p.getX(i)*crease,p.getY(i)+up*up*(0.045*Math.max(0,Math.cos(a-1.2))**3+0.012*Math.sin(a*5)),p.getZ(i)*crease); } g.computeVertexNormals(); return g;
}
const plate = () => new THREE.PlaneGeometry(1,1);
export const FLOWER_SHAPES = { mum:() => bloom(54,0.0175,false),sprig:() => sprig(LONG,3,3),wrapper:cornetto,floretag:plate };
// Close by, in his hand and before the camera of the inventory.
export const FINE_FLOWERS = { mum:() => bloom(120,0.0125,true),sprig:() => sprig(LONG,6,4),wrapper:cornetto,floretag:plate };
const BUTTONHOLE = { mum:FLOWER_SHAPES.mum,sprig:() => sprig(0.05,4,1) };

function printed() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = 512; const c = canvas.getContext('2d'); c.fillStyle = '#d5cfbd'; c.fillRect(0,0,512,512); c.fillStyle = '#2f2d2a'; c.textAlign = 'center';
  for (let k=0;k<2;k++) { c.font = 'bold 44px Georgia,serif'; c.fillText('Vocea curții',128+256*k,60,220); c.fillRect(14+256*k,74,228,3); } c.fillStyle = '#6b6860'; for (const [x,y,w,h] of [[16,92,104,74],[290,200,120,80],[140,236,96,60]]) c.fillRect(x,y,w,h);
  c.fillStyle = '#55534d'; for (let col=0;col<6;col++) for (let y=90;y<340;y+=7) if (!(col<2 && y<172) && y%63>6) c.fillRect(14+84*col,y,(col*5+y)%11<2 ? 44 : 70,2.6);
  // The price, on a piece of cardboard.
  c.fillStyle = '#e8dfc6'; c.fillRect(0,352,512,160); c.fillStyle = '#7a1f2c'; c.font = font(92,800); c.fillText('1 leu firu’',256,466,470);
  const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; map.wrapS = THREE.RepeatWrapping; return map;
}
// A petal is so thin that both its sides are lit alike.
function thin(material) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey; material.onBeforeCompile = (shader,renderer) => { before.call(material,shader,renderer); shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection = 1.0; vec3 normal = normalize(vNormal), toEye = normalize(vViewPosition); normal = normalize(normal+toEye*max(0.0,0.08-dot(normal,toEye))); vec3 nonPerturbedNormal = normal;'); };
  material.customProgramCacheKey = () => key.call(material)+'thin'; return material;
}
// `dried` goes from 0 to 1 while they stand in the jar.
export function flowerMaterials(make = surface,dried = { value:0 }) {
  const paper = { value:printed() }, declare = 'uniform float dried;', uniforms = { dried }, side = THREE.DoubleSide;
  return {
    petal:thin(make({ rough:0.8,declare,uniforms,side,age:'paint *= mix(vec3(0.36,0.38,0.2),vec3(1.0),smoothstep(-0.05,0.62,vFace.y))*(0.5+0.5*smoothstep(0.1,0.95,vFace.y))*(0.84+0.16*cos((vFace.x-0.5)*9.0)); paint = mix(paint,vec3(0.2,0.12,0.055)*(0.55+1.1*dot(paint,vec3(0.33))),0.86*dried);' })),
    sap:thin(make({ rough:0.7,declare,uniforms,side,age:'paint *= 0.75+0.45*vFace.y; paint = mix(paint,vec3(0.16,0.115,0.05),0.9*dried);' })),
    gazeta:make({ rough:0.95,declare:'uniform sampler2D sheet;',uniforms:{ sheet:paper },side,age:'paint *= pow(texture2D(sheet,vec2(vFace.x*2.0,0.34+0.66*vFace.y)).rgb,vec3(2.2))*(gl_FrontFacing ? 1.0 : 0.6);' }),
    florecard:make({ rough:0.9,declare:'uniform sampler2D sheet;',uniforms:{ sheet:paper },age:'paint *= pow(texture2D(sheet,vec2(vFace.x,vFace.y*0.312)).rgb,vec3(2.2));' })
  };
}

const q = new THREE.Quaternion(), spin = new THREE.Quaternion(), e = new THREE.Euler(), UP = new THREE.Vector3(0,1,0), way = new THREE.Vector3();
// One flower at `head` whose stem runs down to `foot`.
export function stem(stock,head,foot,tone,turn = 0,size = 1) {
  way.set(head[0]-foot[0],head[1]-foot[1],head[2]-foot[2]).normalize(); e.setFromQuaternion(q.setFromUnitVectors(UP,way).multiply(spin.setFromAxisAngle(UP,turn))); const at = [e.x,e.y,e.z];
  stock.add('mum','petal',head,[size,size,size],tone,at); stock.add('sprig','sap',head,[1,1,1],GREEN,at);
}
// Where the flowers of a bunch of `n` are over the hand: the middle one is the highest.
export const spread = (n,wide = 0.032) => Array.from({ length:n },(_,i)=>{ const r = wide*Math.sqrt(i+(n>2 ? 0.35 : 0)), a = i*TURN; return [r*Math.cos(a),-1.9*r*r-0.01*(i%3),r*Math.sin(a)]; });
export const bunch = (stock,tones,paper) => { spread(tones.length).forEach((head,i)=>stem(stock,head,[head[0]*0.05,-0.42,head[2]*0.05],tones[i],i*1.7,1-0.05*(i%3))); if (paper) stock.add('wrapper','gazeta',[0,-0.055,0],[1,1,1]); };
export function bunchOf(tones,Stock,materials,shapes = FINE_FLOWERS) { const stock = new Stock(materials,shapes), g = new THREE.Group(); bunch(stock,tones,tones.length>1); stock.build(g); return g; }
// The one that a neighbour wears: a short stem, and the flower looks away from the coat along +z.
export function worn(tone,Stock,materials) { const stock = new Stock(materials,BUTTONHOLE), g = new THREE.Group(); stock.add('mum','petal',[0,0,0.012],[0.8,0.8,0.8],tone,[1.15,0,0]); stock.add('sprig','sap',[0,0,0.012],[1,1,1],GREEN,[0.18,0.7,0]); stock.build(g); g.traverse(m=>{ m.castShadow = false; }); return g; }

// A bucket of each colour, one of them of zinc, one of plastic, and beside them what she holds ready in a newspaper.
const PAILS = [['enamel','#d8d2c2'],['metal','#8f9492'],['enamel','#2c5fa0'],['paint','#8a3a2c'],['enamel','#cfd6cf']];
export function layFlowers(stock,{ w,y },pick) {
  const STEP = w/5, x = i => (i-2)*STEP, tall = [0.52,0.47,0.54,0.46,0.5];
  const wares = FLOWERS.map((ware,i)=>{
    const z = 0.1*(i%2)-0.02, [material,tone] = PAILS[i], X = x(i); stock.add('cone',material==='paint' ? 'enamel' : material,[X,y+0.13,z],[0.27,0.26,0.27],tone,[PI,0,0]); stock.add('ring',material==='metal' ? 'metal' : 'enamel',[X,y+0.26,z],[0.3,0.3,0.05],tone,[PI/2,0,0]); stock.add('tube','enamel',[X,y+0.24,z],[0.22,0.004,0.22],'#22281f');
    for (let k=0;k<12;k++) { const r = 0.045*Math.sqrt(k+0.2), a = TURN*k+i, head = [X+r*Math.cos(a),y+tall[i]-1.6*r*r+0.05*(pick()-0.5),z+r*Math.sin(a)]; stem(stock,head,[X+0.12*r*Math.cos(a),y+0.05,z+0.12*r*Math.sin(a)],ware.tone,6*pick(),1.02+0.16*pick()); }
    return { id:ware.id,row:0,x:X,y:y+0.37,z:z+0.14,w:STEP*0.88,h:0.54 };
  });
  stock.box('cardboard',[x(1)+STEP/2,y+0.075,0.36],[0.27,0.09,0.004],'#cfc2a0',[-0.3,0,0]); stock.add('floretag','florecard',[x(1)+STEP/2,y+0.0757,0.3622],[0.262,0.082,1],'#ffffff',[-0.3,0,0]);
  // Petals and a leaf or two that fell off.
  for (let k=0;k<14;k++) stock.box('petal',[w*0.9*(pick()-0.5),y+0.004,0.42*(pick()-0.2)],[0.012,0.001,0.028],FLOWERS[k%5].tone,[0,6*pick(),0]);
  return Object.assign(wares,{ seen:{ eye:[1.12,1.42],aim:[0.52,-0.12],fov:50 } });
}

// A litre jar that was once full of gherkins, with water in it. `show` puts the flowers in, and how dry they are by now.
export function flowerJar(make,Stock) {
  const root = new THREE.Group(), dried = { value:0 }, materials = flowerMaterials(make,dried), lathe = points => new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),28); let inside = null, was = ''; root.visible = false; root.name = 'flowers';
  const glass = make({ rough:0.06,color:'#cfe0da',transparent:true,depthWrite:false,side:THREE.DoubleSide,age:'float rim = 1.0-abs(dot(normalize(vNormal),normalize(vViewPosition))); diffuseColor.a = 0.1+0.55*rim*rim;' }), water = make({ rough:0.04,color:'#a9bfae',transparent:true,depthWrite:false,age:'diffuseColor.a = 0.3;' }); glass.userData.noShadow = water.userData.noShadow = true;
  const jar = new THREE.Mesh(lathe([[0,0.002],[0.042,0],[0.047,0.006],[0.047,0.115],[0.036,0.135],[0.036,0.143],[0.039,0.146],[0.039,0.152],[0.036,0.153]]),glass), pool = new THREE.Mesh(lathe([[0,0.004],[0.044,0.006],[0.044,0.088],[0,0.088]]),water); jar.renderOrder = 2; pool.renderOrder = 1; root.add(jar,pool);
  return { root,show(tones,dry) {
    root.visible = tones.length>0; dried.value = dry; pool.scale.y = 1-0.9*dry; const key = tones.join(); if (key===was) return; was = key; inside?.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); inside?.removeFromParent(); if (!tones.length) return;
    // They stand on the bottom and lean on the rim.
    const stock = new Stock(materials,FINE_FLOWERS); inside = new THREE.Group(); tones.slice(0,17).forEach((tone,i)=>{ const a = i*TURN+0.6, r = 0.03*Math.sqrt(i+0.4), high = LONG-0.02-1.5*r*r-0.012*(i%3); stem(stock,[2.5*r*Math.cos(a),high,Math.max(-0.12,Math.min(0.1,2.1*r*Math.sin(a)))],[-0.5*r*Math.cos(a),0.006,-0.5*r*Math.sin(a)],tone,i*1.9,1-0.06*(i%3)); }); stock.build(inside); root.add(inside);
  } };
}
