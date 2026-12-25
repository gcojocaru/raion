// What lies flat on the ground and is part of nobody's day: carpets of leaves under the trees, what the rain has washed along the kerbs, ruts, lids, oil, chalk.
// All of it is one mesh with one picture, so it costs one draw and a few hundred triangles however much there is.
import * as THREE from 'three';
import { seeded } from './geom.js';
import { flow } from './light.js';

// Where each drawing is in the picture, in pixels: [left, top, width, height].
const WIDE = 2048, HIGH = 1024;
export const CELLS = { leaves:[0,0,1024,1024],water:[1024,0,256,256],sewer:[1280,0,256,256],heat:[1536,0,256,256],drain:[1792,0,256,256],ruts:[1024,256,1024,256],
  hopscotch:[1024,512,1024,192],gutter:[1024,704,1024,64],oil:[1024,768,256,256],drops:[1280,768,256,256],snail:[1536,768,256,256],husks:[1792,768,256,256] };
const RIM = 3;
// How much of each still shows once it has snowed. Leaves are buried, cars keep the ruts open, and on what is warm below no snow stays.
const BARE = { leaves:0.1,gutter:0.35,husks:0.1,hopscotch:0.4,snail:0.4,drops:0.5,oil:0.65,ruts:0.6,water:0.55,sewer:0.85,heat:1,drain:0.8 };

// [cell, x, z, width, depth, turn, strength], in metres.
const LIDS = [['sewer',-3.4,-15.3],['sewer',19.6,-13.2],['water',-22.4,-13],['water',30.6,1.4],['sewer',28.9,22.6],['sewer',-46.6,6.5],['water',-45.4,29.4],['heat',-36.6,-1.8],['heat',-36.4,13.4],['water',21.4,-20.7],['sewer',-1.4,-20.9]];
const DRAINS = [[-9.5,-12.02,0],[13.2,-17.02,0],[27.05,12.4,1],[32.05,1.1,1],[-43.95,19.6,1]];
const CHALK = [['hopscotch',2.4,-15.7,3.9,0.74,0.04,0.85],['snail',35.9,26.7,1.7,1.7,0.6,0.75]];
// Where a car is started every morning, the ground under it is black. The other stains are from those that have found another place.
const OIL = [['oil',-28.3,35.6,1.5],['drops',-24.7,36.3,1.3],['drops',-19.6,35.2,1.6],['oil',-21.9,36.6,1.1],['oil',5.6,-13.1,1.2],['drops',29.6,37.2,1.5],['drops',-6.6,-15.9,1.4],['oil',29.1,-6.4,1.1]];
// Where wheels have left the asphalt: to the garages, and the lorry that brings bread to the back door of the shop. What they carry out again stays on the road. [points, tone, how strong]
const MUD = '#8a6d4e', WET = '#4f3d2b';
export const RUTS = [
  [[[-46.8,27.5],[-45.6,31.2],[-41.4,33.4],[-34,33],[-26.5,34.4],[-18,35]],WET,0.85],[[[-46.2,31.8],[-46.8,25],[-46.6,14],[-46.7,2]],MUD,0.6],
  [[[29.2,34.6],[31.4,31.9],[36.5,31.2],[44.5,31.4],[50.4,29.4],[51,24.4]],WET,0.8],[[[31,32.4],[29.3,36],[29.1,41],[28.2,46.4]],MUD,0.6],
  [[[21.8,-14.6],[22.2,-10.6],[24.8,-5.4]],WET,0.55]
];

// The kerbs of the drives (district.js): [x, z, how long, whether it goes along x, on which side of it the road is].
const KERBS = [[-8,-17.4,66,true,1],[-8.5,-11.7,69,true,-1],[26.7,17,54,false,1],[32.4,-3,14,false,-1],[32.4,36,13,false,-1],[-43.6,16,55,false,-1],[-9,44.6,68,true,1]], GUTTER = 0.42;
// The gutter beside each, as a line along its middle that has the kerb on its right.
export const gutters = () => KERBS.map(([x,z,long,flat,road])=>{ const off = road*(0.075+GUTTER/2), way = flat===(road>0) ? 1 : -1; return { long,line:[-0.5,0,0.5].map(t=>flat ? [x+way*t*long,z+off] : [x+off,z+way*t*long]) }; });

const LEAVES = ['#6e5227','#5b3a1e','#4a2c18','#7d6633','#3f2c1b','#5f4a26'];
function draw(cell,c,w,h) {
  const pick = seeded(cell.length*97+cell.charCodeAt(1)), dot = (x,y,r,q = r,a = 0) => { c.beginPath(); c.ellipse(x,y,r,q,a,0,7); c.fill(); }, any = list => list[Math.floor(pick()*list.length)];
  // One leaf, `s` pixels from its middle to its tip.
  const leaf = (x,y,s,tones,flat = 1) => { c.save(); c.translate(x,y); c.scale(1,flat); c.rotate(6.283*pick()); c.fillStyle = any(tones); const q = 0.75+0.3*pick(); c.beginPath(); c.moveTo(0,-s); c.quadraticCurveTo(0.95*q*s,-0.35*s,0.62*q*s,0.45*s); c.lineTo(0.2*s,0.62*s); c.lineTo(0,0.5*s); c.lineTo(-0.25*s,0.66*s); c.quadraticCurveTo(-0.95*q*s,0.1*s,0,-s); c.fill(); c.restore(); };
  const OLD = ['#33241a','#3a2a18','#2c2017','#41301d'];
  if (cell==='leaves') {
    // Brown mould first, then the leaves: those that have turned dark lie at the bottom. It thins out in tongues.
    const reach = a => 0.33+0.07*Math.sin(3*a+1)+0.05*Math.sin(7*a)+0.03*Math.sin(13*a+2);
    for (let i=0;i<900;i++) { const a = 6.283*pick(), r = w*reach(a)*1.1*Math.sqrt(pick()); c.globalAlpha = 0.07; c.fillStyle = '#3d2a18'; dot(w/2+r*Math.cos(a),h/2+r*Math.sin(a),24+34*pick()); }
    for (let i=0;i<9000;i++) {
      const a = 6.283*pick(), t = Math.sqrt(pick())*1.42, r = w*reach(a)*t; if (r>0.485*w || pick()>1.5-t*1.02 || Math.sin(0.031*r*Math.cos(a)+2)*Math.sin(0.027*r*Math.sin(a))>0.35+0.6*pick()) continue;
      const old = i<5200; c.globalAlpha = old ? 0.7 : 0.95; leaf(w/2+r*Math.cos(a),h/2+r*Math.sin(a),4.4+2.8*pick(),old ? OLD : LEAVES);
    }
  } else if (cell==='water' || cell==='sewer' || cell==='heat') {
    // Cast iron in a collar of asphalt that somebody has poured anew: studs worn bright by wheels, and the letter of what runs below.
    c.fillStyle = '#2a2927'; c.globalAlpha = 0.8; dot(w/2,h/2,122); c.globalAlpha = 1; c.fillStyle = '#141311'; dot(w/2,h/2,101); c.fillStyle = '#4a443c'; dot(w/2,h/2,96); c.fillStyle = '#191714'; dot(w/2,h/2,86); c.fillStyle = '#46403a'; dot(w/2,h/2,83);
    for (let y=-5;y<=5;y++) for (let x=-5;x<=5;x++) if (Math.hypot(x,y)<4.9 && Math.hypot(x,y*1.1)>2) { c.fillStyle = '#1c1916'; c.fillRect(w/2+x*15-5,h/2+y*15-5,11,11); c.fillStyle = pick()<0.3 ? '#7a736a' : '#5c554c'; c.fillRect(w/2+x*15-5,h/2+y*15-5,9,9); }
    c.fillStyle = '#6f685e'; c.font = `700 ${cell==='heat' ? 34 : 46}px Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText({ water:'В',sewer:'К',heat:'ТС' }[cell],w/2,h/2+3);
    c.fillStyle = '#0c0b0a'; for (const s of [-1,1]) c.fillRect(w/2+s*62-4,h/2-9,8,18);
    for (let i=0;i<60;i++) { c.globalAlpha = 0.3*pick(); c.fillStyle = any(['#6a3a1d','#2e2118','#50351f']); dot(w/2+(pick()-0.5)*150,h/2+(pick()-0.5)*150,3+9*pick(),2+5*pick(),pick()*3); }
  } else if (cell==='drain') {
    c.fillStyle = '#4b463f'; c.fillRect(20,44,216,168); c.fillStyle = '#080807'; c.fillRect(34,58,188,140); c.fillStyle = '#4f4940'; for (let i=0;i<9;i++) c.fillRect(34+i*23.5,58,10,140); c.fillRect(34,122,188,12);
    c.globalAlpha = 0.95; for (let i=0;i<30;i++) leaf(30+196*pick()**1.7,60+136*pick(),13+5*pick(),pick()<0.6 ? OLD : LEAVES);
  } else if (cell==='ruts') {
    // 4 m of the two wheels of one axle. It closes at both ends, so that it can go on: what is torn out and trodden back in is not the same anywhere, and the ribs of the tyre show only here and there.
    const wave = (x,k,p) => Math.sin(6.283*k*x/w+p);
    for (const [n,mid] of [0.17,0.83].entries()) {
      const line = x => h*mid+3*wave(x,2,0), worn = x => 0.62+0.24*wave(x,3,2*n)+0.14*wave(x,7,1+n);
      for (let x=0;x<w;x+=2) { c.fillStyle = '#8a8a8a'; c.globalAlpha = 0.85*worn(x); c.fillRect(x,line(x)-17-2*pick(),2,34+4*pick()); c.globalAlpha = 0.35*worn(x); c.fillRect(x,line(x)-25,2,50); }
      for (let x=0;x<w;x+=11) { const seen = Math.max(0,wave(x,2,1.3+2*n)+0.25*wave(x,5,n)); c.globalAlpha = 0.6*seen; c.fillStyle = '#3c3c3c'; for (const s of [-1,1]) { const y = line(x)+7*s; c.beginPath(); c.moveTo(x,y-6); c.lineTo(x+5,y-6); c.lineTo(x+8-3*s,y+6); c.lineTo(x+3-3*s,y+6); c.fill(); } }
      // Its edges stand up and catch the light.
      for (let i=0;i<520;i++) { const x = 8+(w-16)*pick(), s = pick()<0.5 ? -1 : 1; c.globalAlpha = 0.65*worn(x)*pick(); c.fillStyle = any(['#d8d8d8','#b4b4b4','#767676']); dot(x,line(x)+s*(19+9*pick()**2),2+6*pick(),1.5+2.5*pick(),0.6*(pick()-0.5)); }
    }
  } else if (cell==='gutter') {
    // Silt against the kerb and what has stuck in it. 4 m of it are drawn narrower than they are, so the leaves are too.
    const full = x => 0.5+0.3*Math.sin(6.283*3*x/w)+0.2*Math.sin(6.283*7*x/w+1);
    for (let x=0;x<w;x+=2) for (let y=0;y<h;y+=2) { c.globalAlpha = Math.max(0,(0.35+0.6*full(x))*(1-y/h)**1.6*(0.65+0.5*pick())); c.fillStyle = '#2b2117'; c.fillRect(x,y,2,2); }
    for (let i=0;i<1500;i++) { const x = 12+(w-24)*pick(), old = i<900; if (pick()>full(x)*(old ? 1 : 0.75)+0.06) continue; c.globalAlpha = old ? 0.75 : 0.95; leaf(x,7+(h-15)*pick()**(old ? 1.7 : 2.3),7+4*pick(),old ? OLD : LEAVES,0.6); }
  } else if (cell==='oil' || cell==='drops') {
    for (let i=0;i<(cell==='oil' ? 90 : 46);i++) { const a = 6.283*pick(), r = 92*pick()**(cell==='oil' ? 1.3 : 0.7), s = cell==='oil' ? 5+26*pick()*(1-r/120) : 1.5+7*pick()**2; c.globalAlpha = 0.16+0.5*pick(); c.fillStyle = '#0d0b09'; dot(w/2+r*Math.cos(a),h/2+0.8*r*Math.sin(a),s,s*0.85,a); }
  } else if (cell==='hopscotch' || cell==='snail') {
    // Chalk that has been rained on twice.
    const line = path => { for (let k=0;k<3;k++) { c.globalAlpha = 0.4; c.lineWidth = 4+2*k; c.strokeStyle = any(['#cfcbc0','#d9c9bd','#c4cdd1']); c.setLineDash([9+20*pick(),2+7*pick()]); c.stroke(new Path2D(path)); } }, write = (t,x,y,a = 0) => { c.save(); c.translate(x,y); c.rotate(a); c.globalAlpha = 0.75; c.fillStyle = '#cfcbc0'; c.font = '600 58px "Comic Sans MS","Segoe Print",cursive,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t,0,0); c.restore(); };
    if (cell==='hopscotch') {
      const s = 122, m = h/2; let x = 34, n = 1; for (const pair of [0,0,1,0,1,0]) { if (pair) { line(`M${x} ${m-90}h${s}v180h${-s}z M${x} ${m}h${s}`); write(n++,x+s/2,m-45,1.57); write(n++,x+s/2,m+45,1.57); } else { line(`M${x} ${m-60}h${s}v120h${-s}z`); write(n++,x+s/2,m,1.57); } x += s; }
      line(`M${x} ${m-88}a88 88 0 0 1 0 176`);
    } else { let path = ''; for (let i=0;i<=150;i++) { const a = i*0.105, r = 14+i*0.68; path += `${i ? 'L' : 'M'}${(w/2+r*Math.cos(a)).toFixed(1)} ${(h/2+r*Math.sin(a)).toFixed(1)}`; } line(path); for (let i=1;i<9;i++) { const a = 5.3+i*1.15, r = 14+(a/0.105)*0.68-20; c.save(); c.globalAlpha = 0.7; c.fillStyle = '#cfcbc0'; c.font = '600 22px cursive,sans-serif'; c.fillText(i,w/2+r*Math.cos(a)-6,h/2+r*Math.sin(a)+7); c.restore(); } }
    // The feet and the rain have taken some of it.
    c.setLineDash([]); c.globalCompositeOperation = 'destination-out'; for (let i=0;i<260;i++) { c.globalAlpha = 0.5*pick(); dot(w*pick(),h*pick(),3+16*pick(),3+8*pick(),3*pick()); } c.globalCompositeOperation = 'source-over';
  } else {
    for (let i=0;i<520;i++) { const a = 6.283*pick(), r = 112*pick()**0.9; c.globalAlpha = 0.85; c.fillStyle = any(['#1d1a17','#2a2622','#8f8a7c','#a39d8c','#1d1a17']); dot(w/2+r*Math.cos(a),h/2+0.72*r*Math.sin(a),2.7,1.3,3*pick()); }
  }
  c.globalAlpha = 1;
}
// The colour goes on beyond the edge of a drawing, or a dark seam would show around it from afar.
export function picture() {
  const paper = document.createElement('canvas'), all = new Uint8Array(4*WIDE*HIGH);
  for (const [cell,[left,top,w,h]] of Object.entries(CELLS)) {
    paper.width = w; paper.height = h; const c = paper.getContext('2d',{ willReadFrequently:true }); draw(cell,c,w,h); const { data } = c.getImageData(0,0,w,h), mean = [0,0,0]; let sum = 0;
    for (let i=0;i<data.length;i+=4) { const a = data[i+3]; sum += a; for (let d=0;d<3;d++) mean[d] += a*data[i+d]; }
    for (let y=0;y<h;y++) for (let x=0;x<w;x++) { const i = 4*(y*w+x), o = 4*((top+y)*WIDE+left+x), full = data[i+3]; for (let d=0;d<3;d++) all[o+d] = full>24 ? data[i+d] : mean[d]/sum; all[o+3] = full; }
  }
  const texture = new THREE.DataTexture(all,WIDE,HIGH); texture.colorSpace = THREE.SRGBColorSpace; texture.generateMipmaps = true; texture.minFilter = THREE.LinearMipmapLinearFilter; texture.magFilter = THREE.LinearFilter; texture.anisotropy = 8; texture.needsUpdate = true; return texture;
}

// The mesh piece by piece: flat parts and bands, each with its place in the picture, a tone, how strong it is, how smooth it gets when wet and how much of it the snow leaves.
export function sheets() {
  const pos = [], uv = [], tone = [], slick = [], c = new THREE.Color();
  const corner = (x,z,cell,u,v,colour,strength,wet,bright = 1) => { const [l,t,w,h] = CELLS[cell]; pos.push(x,0.008,z); uv.push((l+RIM+u*(w-2*RIM))/WIDE,(t+RIM+v*(h-2*RIM))/HIGH); c.set(colour).multiplyScalar(bright); tone.push(c.r,c.g,c.b,strength); slick.push(wet,BARE[cell]); };
  const four = (a,b,d,e) => { for (const p of [a,b,d,b,e,d]) corner(...p); };
  return { pos,uv,tone,slick,
    flat(cell,x,z,w,d,turn = 0,strength = 1,wet = 0.5,colour = '#ffffff',bright = 1) { const k = Math.cos(turn), n = Math.sin(turn), at = (u,v) => { const a = (u-0.5)*w, b = (v-0.5)*d; return [x+k*a+n*b,z-n*a+k*b,cell,u,v,colour,strength,wet,bright]; }; four(at(0,0),at(0,1),at(1,0),at(1,1)); },
    // Along `points` with the picture again every `long` metres. It begins and ends softly.
    band(cell,points,wide,long,strength,wet,colour = '#ffffff') {
      const way = new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'), far = way.getLength(), part = long/4, n = Math.max(2,Math.round(far/part)), rows = way.getSpacedPoints(n).map((p,i)=>{ const t = way.getTangentAt(i/n); return [p.x,p.z,-t.z,t.x]; });
      const at = (i,side,u) => { const [x,z,a,b] = rows[i], edge = Math.min(1,Math.min(i,n-i)*far/n/2.5); return [x+side*a*wide/2,z+side*b*wide/2,cell,u,(1+side)/2,colour,strength*edge,wet]; };
      for (let i=0;i<n;i++) { const u = (i%4)/4; four(at(i,-1,u),at(i,1,u),at(i+1,-1,u+0.25),at(i+1,1,u+0.25)); }
    } };
}
// `crowns` are the trunks of the trees and `benches` where somebody sits.
export function lay({ crowns,benches }) {
  const all = sheets(), pick = seeded(515);
  for (const { x,z } of crowns) { const wide = 8.4+2.8*pick(); all.flat('leaves',x+0.7,z+0.3*(pick()-0.5),wide,wide,6.28*pick(),1,0.35,'#ffffff',1.7); }
  for (const { line,long } of gutters()) all.band('gutter',line,GUTTER,long/Math.round(long/4),0.95,0.45);
  for (const [points,colour,strength] of RUTS) all.band('ruts',points,1.75,4,strength,colour===WET ? 1 : 0.4,colour);
  for (const [cell,x,z,wide] of OIL) all.flat(cell,x,z,wide,wide,x,0.9,0.9);
  for (const [cell,x,z] of LIDS) all.flat(cell,x,z,0.92,0.92,0.3*Math.sin(x*7),1,0.8);
  for (const [x,z,side] of DRAINS) all.flat('drain',x,z,0.62,0.62,side*Math.PI/2,1,0.8);
  for (const [cell,x,z,w,d,turn,strength] of CHALK) all.flat(cell,x,z,w,d,turn,strength,0.3);
  // Whoever sits there has sunflower seeds.
  for (const { x,z,turn = 0 } of benches) all.flat('husks',x+0.62*Math.sin(turn),z+0.62*Math.cos(turn),1.7,1.15,turn+0.4*(pick()-0.5),0.9,0.3);
  return all;
}

export function marks(scene,places) {
  const { pos,uv,tone,slick } = lay(places), g = new THREE.BufferGeometry(), put = (name,list,n) => g.setAttribute(name,new THREE.Float32BufferAttribute(list,n));
  put('position',pos,3); put('uv',uv,2); put('color',tone,4); put('slick',slick,2); put('normal',pos.map((_,i)=>i%3===1 ? 1 : 0),3);
  const material = new THREE.MeshStandardMaterial({ map:picture(),vertexColors:true,transparent:true,depthWrite:false,roughness:0.95,side:THREE.DoubleSide,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2 });
  material.onBeforeCompile = shader => {
    shader.uniforms.wet = flow.wet; shader.uniforms.snow = flow.snow;
    shader.vertexShader = 'attribute vec2 slick; varying vec2 vSlick;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vSlick = slick;');
    shader.fragmentShader = 'uniform float wet, snow; varying vec2 vSlick;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
      diffuseColor.a *= mix(1.0,vSlick.y,smoothstep(0.1,0.7,snow)); if (diffuseColor.a<0.01) discard;
      // Water stands in the ruts, between their edges. Iron and oil only shine.
      float water = step(0.95,vSlick.x)*(1.0-smoothstep(0.28,0.42,diffuseColor.r))*smoothstep(0.45,0.75,diffuseColor.a)*smoothstep(0.1,0.4,wet); diffuseColor.rgb *= 1.0-0.35*wet*vSlick.x;`).replace('#include <roughnessmap_fragment>','float roughnessFactor = mix(mix(roughness,0.3,vSlick.x*wet),0.05,water);');
  };
  const mesh = new THREE.Mesh(g,material); mesh.receiveShadow = true; mesh.name = 'marks'; scene.add(mesh); return mesh;
}
