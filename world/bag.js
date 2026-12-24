// The shopping bag of tanti Valentina, and tanti Liuba’s, for they bought them at the same counter: checked oilcloth, worn along its edges, with two leather handles. A newspaper covers what is in it.
// It hangs from its origin, where the hand holds both handles, 42 cm above its bottom. The long side goes along x.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { seeded } from './geom.js';

const TOP = -0.13, BOTTOM = -0.42, TAU = 2*Math.PI, smooth = (x,a,b) => { const t = Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };

// Drawn without a canvas, so that the rules of the race can be tried without a page.
function picture(w,h,paint) {
  const data = new Uint8Array(4*w*h); for (let y=0;y<h;y++) for (let x=0;x<w;x++) data.set([...paint(x,y).map(v=>Math.max(0,Math.min(255,v))),255],4*(y*w+x));
  const t = new THREE.DataTexture(data,w,h); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// Two checks to a repeat of the picture: dark red, with bands of brown and a thin yellow line.
function oilcloth() {
  const random = seeded(7), grain = Float32Array.from({ length:128*128 },random), band = v => { const t = v%64; return t<26 ? 1 : 0; }, line = v => { const t = v%64; return t===44 || t===45 ? 1 : 0; };
  return picture(128,128,(x,y)=>{
    const dark = 0.27*(band(x)+band(y)), thread = 0.05*((x+y)%2)+0.07*(grain[y*128+x]-0.5), yellow = Math.max(line(x),line(y))*0.75;
    return [[132,196],[42,160],[36,96]].map(([red,gold])=>(red+(gold-red)*yellow)*(1-dark+thread));
  });
}
function newsprint() {
  // Four columns, a headline over two of them and a photograph.
  const random = seeded(3), words = Float32Array.from({ length:256*64 },random);
  return picture(256,256,(x,y)=>{
    const column = x>>6, across = x%64, photo = column>1 && y>70 && y<130, head = column<2 && y>150 && y<176; if (across<4 && !head && !(photo && column===3)) return [205,198,180];
    if (photo) return [0,1,2].map(()=>120+50*Math.sin(x*0.07)*Math.cos(y*0.09)+18*words[y*64+(x>>2)]);
    const ink = head ? y%13<9 && x%11>2 && words[(y>>4)*64+(x/11|0)]>0.12 : y%5<2 && words[(y/5|0)*64+(x>>2)]>0.22; return ink ? (head ? [58,55,50] : [104,100,93]) : [205,198,180];
  });
}

// How wide and deep the bag is from its bottom (0) to its mouth (1): it stands on a firm bottom, bulges over what is in it, and the handles draw the mouth together.
const wide = v => 0.158+0.02*Math.sin(Math.PI*Math.min(1,v*1.1))+0.012*v, deep = v => 0.058+0.024*Math.sin(Math.PI*Math.min(1,0.12+v*0.9))-0.018*v;
function wall(u,v,inside = 0) {
  const a = TAU*u, c = Math.cos(a), s = Math.sin(a), round = p => Math.sign(p)*Math.abs(p)**0.42, x = round(c)*(wide(v)-inside), z = round(s)*(deep(v)-inside);
  // Creases run down from where the handles pull, and the packets show through lower down.
  const pull = smooth(v,0.45,1), crease = 0.0035*pull*Math.sin(x*150+2*Math.sin(9*v))*Math.exp(-(((Math.abs(x)-0.085)/0.05)**2)), packet = 0.005*Math.sin(Math.PI*v)*Math.cos(x*52)*(1-pull);
  // Between and beside the handles the mouth hangs a little.
  const hang = 0.016*smooth(v,0.6,1)*(((Math.abs(x)-0.085)/0.09)**2);
  return [x,BOTTOM+(TOP-BOTTOM)*v-hang,z+Math.sign(s)*(crease+packet)*Math.min(1,Math.abs(s)*3)];
}
function shell(rows,at,uv) {
  const n = 72, position = [], uvs = [], index = [];
  for (let j=0;j<=rows;j++) for (let i=0;i<=n;i++) { position.push(...at(i/n,j/rows)); uvs.push(...uv(i/n,j/rows)); }
  for (let j=0;j<rows;j++) for (let i=0;i<n;i++) { const k = j*(n+1)+i; index.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(position,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2)); g.setIndex(index); g.computeVertexNormals();
  // The two edges of the seam share their light.
  const { normal } = g.attributes; for (let j=0;j<=rows;j++) { const k = j*(n+1), v = [0,1,2].map(c=>normal.array[3*k+c]+normal.array[3*(k+n)+c]), l = Math.hypot(...v) || 1; for (const i of [k,k+n]) normal.setXYZ(i,...v.map(c=>c/l)); }
  return g;
}
const tube = (points,r,n = 40,closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),closed),n,r,8,closed);
const at = (g,x,y,z) => g.translate(x,y,z);

export function bag() {
  const g = new THREE.Group(), leather = new THREE.MeshStandardMaterial({ color:'#3a2419',roughness:0.58 });
  const cloth = new THREE.MeshStandardMaterial({ map:oilcloth(),roughness:0.42 }), lining = new THREE.MeshStandardMaterial({ color:'#3b3029',roughness:0.95,side:THREE.DoubleSide });
  const metal = new THREE.MeshStandardMaterial({ color:'#b59a5c',roughness:0.35,metalness:0.8 }), paper = new THREE.MeshStandardMaterial({ map:newsprint(),roughness:0.95 });
  // The bottom is drawn in to its middle, then the wall goes up.
  const outside = shell(34,(u,v)=>{ const j = v*34; if (j>=6) return wall(u,(j-6)/28); const [x,y,z] = wall(u,0), k = j/6; return [x*Math.sin(k*Math.PI/2),y+0.012*(1-Math.sin(k*Math.PI/2))-0.004*Math.sin(Math.PI*k),z*Math.sin(k*Math.PI/2)]; },(u,v)=>[u*4,v*1.6]);
  const news = shell(8,(u,v)=>{ const [x,y,z] = wall(u,0.93,0.004), k = 1-v; return [x*k,y+0.02*Math.sqrt(1-k*k)+0.006*Math.sin(x*k*70+z*k*90),z*k]; },(u,v)=>{ const [x,,z] = wall(u,0.93); return [x*(1-v)*4.5,z*(1-v)*4.5]; });
  const rim = tube(Array.from({ length:48 },(_,i)=>wall(i/48,1)),0.0042,144,true), seams = [0,0.5].map(u=>tube(Array.from({ length:12 },(_,i)=>wall(u,i/11)),0.003,30));
  const straps = [], studs = [];
  for (const s of [-1,1]) {
    // Up from the wall, together in the hand, and down again. Where the fingers close round them they run level.
    const foot = x => { const v = 0.72, z = s*(deep(v)+0.004); return [x,BOTTOM+(TOP-BOTTOM)*v,z]; }, up = x => [x,TOP+0.004,s*(deep(1)+0.007)];
    straps.push(tube([foot(-0.085),up(-0.084),[-0.074,-0.062,s*0.03],[-0.045,-0.008,s*0.0085],[0,0,s*0.0075],[0.045,-0.008,s*0.0085],[0.074,-0.062,s*0.03],up(0.084),foot(0.085)],0.0068,72));
    for (const x of [-0.085,0.085]) {
      const [,y,z] = foot(x); straps.push(at(new THREE.CylinderGeometry(0.019,0.019,0.005,20).rotateX(Math.PI/2).scale(1,1.45,1),x,y-0.004,z));
      for (const d of [-0.017,0.009]) studs.push(at(new THREE.SphereGeometry(0.0042,10,6),x,y+d,z+s*0.004+(d>0 ? s*0.004 : 0)));
    }
  }
  const part = (list,material) => g.add(new THREE.Mesh(mergeGeometries(list),material));
  part([outside],cloth); part([shell(6,(u,v)=>wall(u,1-0.12*v,0.002),(u,v)=>[u,v])],lining); part([news],paper); part([rim,...seams,...straps],leather); part(studs,metal);
  g.traverse(m=>{ m.castShadow = m.receiveShadow = true; }); g.name = 'bag'; return g;
}
