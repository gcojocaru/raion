// The sausages of the man in the shirt: on his grill, over his head and on the counter, and with them the bacon, the mustard and the bread. Also as one holds them (../sausages.js), as a ring on the nail in the kitchen, and before the camera of the inventory. All in metres.
import * as THREE from 'three';
import { surface } from './stock.js';
import { RING, SAUSAGE, TASTE } from './stall-goods.js';

const PI = Math.PI;
// A round of meat in its skin along `path`, which lies in the plane of x and y, `r` thick, from one tied end to where it was cut (`part` of it, 1 is whole and tied there too). v runs along it.
function skin(path,r,long,round,part = 1,blunt = 18) {
  const p = [], uv = [], index = [], a = new THREE.Vector3(), b = new THREE.Vector3(), up = new THREE.Vector3(), out = new THREE.Vector3(), side = new THREE.Vector3(0,0,1);
  for (let i=0;i<=long;i++) {
    const t = part*(1-Math.cos(PI*i/long))/2, end = Math.min(t,part<1 ? 1 : 1-t)*blunt, thick = r*Math.sqrt(Math.min(1,Math.max(0.03,end*(2-Math.min(1,end))))); path(t,a); path(Math.min(1,t+0.01),b); b.sub(path(Math.max(0,t-0.01),up)).normalize(); out.crossVectors(b,side).normalize(); up.crossVectors(out,b);
    for (let k=0;k<=round;k++) { const w = 2*PI*k/round, c = Math.cos(w)*thick, s = Math.sin(w)*thick; p.push(a.x+out.x*c+up.x*s,a.y+out.y*c+up.y*s,a.z+out.z*c+up.z*s); uv.push(k/round,t); }
  }
  for (let i=0;i<long;i++) for (let k=0;k<round;k++) { const n = i*(round+1)+k, m = n+round+1; index.push(n,n+1,m,m,n+1,m+1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(index); g.computeVertexNormals(); return g;
}
// One lies along x and bends a little upwards at its ends. A ring hangs from the origin, open at the top, and gets shorter from its right end.
export const LONG = 0.17, THICK = 0.018, ROUND = 0.105, SLICES = 6, BITES = 6;
const bent = (t,to) => to.set((t-0.5)*LONG,0.022*(2*t-1)**2,0), GAP = 0.2, around = (t,to) => { const w = PI/2+GAP/2+t*(2*PI-GAP); return to.set(ROUND*Math.cos(w),-ROUND-0.045+ROUND*Math.sin(w),0); };
export const cutAt = part => { const a = bent(part,new THREE.Vector3()); return a.toArray(); };
export const ringEnd = part => { const a = around(part,new THREE.Vector3()), b = around(Math.max(0,part-0.01),new THREE.Vector3()); return [a.toArray(),a.clone().sub(b).normalize().toArray()]; };
// A slice of a round loaf, standing, and half a loaf with its broken side towards +x.
const slab = () => { const s = new THREE.Shape(); s.moveTo(-0.05,0); s.lineTo(0.05,0); s.bezierCurveTo(0.066,0.02,0.064,0.062,0.03,0.07); s.bezierCurveTo(0.01,0.076,-0.01,0.076,-0.03,0.07); s.bezierCurveTo(-0.064,0.062,-0.066,0.02,-0.05,0); return s; }, cut = deep => new THREE.ExtrudeGeometry(slab(),{ depth:deep,bevelEnabled:false,curveSegments:6 }).translate(0,0,-deep/2);
// What is inside the crust, on one side of the slice: the other one is turned round.
const inside = deep => new THREE.ShapeGeometry(slab(),6).translate(0,-0.035,0).scale(0.93,0.91,1).translate(0,0.035,deep/2+0.0006);
const loaf = (round,half) => { const g = new THREE.SphereGeometry(0.075,round,Math.ceil(round/2),half ? -PI/2 : 0,half ? PI : 2*PI), p = g.attributes.position; for (let i=0;i<p.count;i++) { const y = p.getY(i); p.setY(i,y>0 ? 0.68*y : 0.32*y); } g.translate(0,0.024,0); g.computeVertexNormals(); return g; };
const broken = round => { const g = new THREE.CircleGeometry(0.0745,round).rotateY(PI/2), p = g.attributes.position; for (let i=0;i<p.count;i++) { const y = p.getY(i), z = p.getZ(i); p.setY(i,(y>0 ? 0.68*y : 0.32*y)+0.024); p.setX(i,i ? 0 : -0.012-0.004*Math.sin(z*90)); } g.computeVertexNormals(); return g; };
// The sheet under it, bent up along both sides.
const tray = n => { const g = new THREE.PlaneGeometry(0.2,0.15,2,n).rotateX(-PI/2), p = g.attributes.position; for (let i=0;i<p.count;i++) { const z = Math.abs(p.getZ(i))/0.075; p.setY(i,0.036*z*z+0.004*Math.sin(p.getX(i)*31)); p.setZ(i,p.getZ(i)*(1-0.24*z)); } g.computeVertexNormals(); return g; };
const blade = () => { const s = new THREE.Shape(); s.moveTo(0,-0.012); s.lineTo(0.14,-0.012); s.quadraticCurveTo(0.17,-0.006,0.178,0.012); s.lineTo(0,0.012); return new THREE.ExtrudeGeometry(s,{ depth:0.0016,bevelEnabled:false,curveSegments:5 }).rotateX(-PI/2); };
const SHAPE = (round,long) => ({ wurst:() => skin(bent,THICK,long,round),wurstring:() => skin(around,THICK,Math.round(2.4*long),round,1,42),breadcut:() => cut(0.016),breadface:() => inside(0.016),loafwhole:() => loaf(2*round,false),loafhalf:() => loaf(2*round,true),loafbroken:() => broken(2*round),greasetray:() => tray(long>10 ? 10 : 4),porkblade:blade });
export const SAUSAGE_SHAPES = SHAPE(6,8);
// What is held or hangs at home gets shorter by the bite: `wurst4` has four of its six left.
export const FINE_SAUSAGES = { ...SHAPE(18,30),tube:() => new THREE.CylinderGeometry(0.5,0.5,1,30),...Object.fromEntries(Array.from({ length:BITES-1 },(_,i)=>['wurst'+(i+1),() => skin(bent,THICK,26,16,(i+1)/BITES)])),...Object.fromEntries(Array.from({ length:SLICES-1 },(_,i)=>['wurstring'+(i+1),() => skin(around,THICK,60,16,(i+1)/SLICES,42)])) };

export function sausageMaterials(make = surface) {
  return {
    // The skin shines with fat, with pale bits of it under it. On the grill it gets black stripes: those have a dark tone.
    smoked:make({ rough:0.3,age:'float fat = smoothstep(0.62,0.72,cloud(vFace*vec2(9.0,46.0)+3.0)); paint *= 0.72+0.5*cloud(vFace*vec2(5.0,19.0)); paint = mix(paint,paint*1.7+vec3(0.05,0.025,0.012),0.55*fat); paint *= 1.0-0.25*pow(abs(2.0*vFace.y-1.0),6.0); rough = 0.24+0.25*cloud(at*60.0);' }),
    seared:make({ rough:0.3,age:'float line = abs(fract(vFace.y*7.0+0.12*cloud(vFace*9.0))-0.5)*2.0; paint *= 0.8+0.5*cloud(vFace*vec2(6.0,24.0)); paint = mix(paint,vec3(0.018,0.012,0.01),0.88*smoothstep(0.62,0.82,line)*smoothstep(0.1,0.3,abs(vFace.x-0.5))); rough = 0.2+0.3*cloud(at*70.0);' }),
    // Where it was cut: coarse meat and white fat.
    mince:make({ rough:0.45,age:'float c = cloud(at*620.0); paint = mix(vec3(0.3,0.075,0.04),vec3(0.72,0.55,0.45),smoothstep(0.55,0.66,c)); paint *= 0.75+0.4*cloud(at*160.0);' }),
    bacon:make({ rough:0.42,age:'float h = vFace.y+0.09*cloud(at*vec2(14.0,3.0))-0.045; vec3 fat = vec3(0.76,0.66,0.57)*(0.9+0.15*cloud(at*26.0)); float lean = smoothstep(0.03,0.0,abs(h-0.42)-0.045)+smoothstep(0.02,0.0,abs(h-0.63)-0.03); paint = mix(fat,vec3(0.36,0.1,0.07),clamp(lean,0.0,1.0)*0.85); paint = mix(paint,vec3(0.33,0.17,0.07),smoothstep(0.12,0.05,h)); if (abs(vOut.y)>0.6) paint = vOut.y>0.0 ? fat*(0.86+0.2*step(0.62,cloud(at*150.0))) : paint;' }),
    crust:make({ rough:0.8,age:'float flour = smoothstep(0.55,0.75,cloud(at*22.0))*smoothstep(0.2,0.8,vOut.y); paint *= 0.45+0.9*cloud(at*30.0)*cloud(at*9.0+4.0)+0.35*cloud(at*110.0); paint = mix(paint,vec3(0.62,0.52,0.4),0.45*flour);' }),
    softbread:make({ rough:1,age:'float hole = smoothstep(0.62,0.72,cloud(at*95.0)); paint *= 0.85+0.25*cloud(at*50.0); paint *= 1.0-0.24*hole;' }),
    mustard:make({ rough:0.28,age:'paint *= 0.82+0.3*cloud(at*70.0);' }),
    greased:make({ rough:0.85,side:THREE.DoubleSide,age:'float oil = smoothstep(0.4,0.75,cloud(at*13.0)+0.42-1.6*length(vFace-0.5)); paint *= 0.92+0.12*cloud(at*60.0); paint *= mix(vec3(1.0),vec3(0.8,0.73,0.56),oil); rough = mix(0.9,0.35,oil);' })
  };
}
const RAW = '#a8523a', DONE = '#a8562c', SMOKE = '#8a3a22', PAPER = '#cfc4a8', BREAD = '#8a5a2c';
const at3 = (at,[rx,ry,rz],v) => { const p = new THREE.Vector3(...v).applyEuler(new THREE.Euler(rx,ry,rz)); return [at[0]+p.x,at[1]+p.y,at[2]+p.z]; };
// On its paper, with a stripe of mustard and a slice of bread. `left` bites of it are there. The sausage alone, as he lifts it, lies around its own middle.
export function drawWurst(stock,[x,y,z],left = BITES) {
  if (left<=0) return; const part = left/BITES;
  stock.add(left<BITES ? 'wurst'+left : 'wurst','seared',[x,y,z],[1,1,1],DONE); if (left<BITES) { const [a,b,c] = cutAt(part); stock.bar('mince',[x+a-0.0005,y+b,z+c],[x+a+0.0006,y+b,z+c],2*THICK*0.97,'#ffffff','tube'); }
  const to = cutAt(part)[0]-0.012, n = Math.max(1,Math.round((to+0.064)/0.0055)), line = [-0.064,0.0055]; for (let i=0;i<n;i++) { const u = line[0]+line[1]*i; stock.add('ball','mustard',[x+u,y+THICK-0.001+0.022*(2*u/LONG)**2,z+0.0065*Math.sin(u*150)],[0.0105,0.0062,0.0075],'#c28a17'); }
}
const sliceOfBread = (stock,at,size,rot) => { stock.add('breadcut','crust',at,size,BREAD,rot); stock.add('breadface','softbread',at,size,'#c9b183',rot); };
export function drawPaper(stock,[x,y,z],left = BITES) { stock.add('greasetray','greased',[x,y,z],[1,1,1],PAPER); if (left>1) sliceOfBread(stock,[x-0.012,y+0.014,z-0.034],[0.9*Math.max(0.45,left/BITES),0.9,1],[-0.5,0,0]); }
export const LIES = [0,0.02,0.012];
export function drawServed(stock,at,left = BITES) { drawPaper(stock,at,left); drawWurst(stock,at.map((v,i)=>v+LIES[i]),left); }
export function drawHalf(stock,at,rot = [0,0,0],size = 1) { stock.add('loafhalf','crust',at,[size,size,size],BREAD,rot); stock.add('loafbroken','softbread',at,[size,size,size],'#c9b183',rot); }
export function drawRing(stock,at,left = SLICES,rot = [0,0,0]) {
  const part = left/SLICES; stock.add(left<SLICES ? 'wurstring'+left : 'wurstring','smoked',at,[1,1,1],SMOKE,rot); for (const t of [0,...(left<SLICES ? [] : [1])]) stock.bar('greased',at3(at,rot,[0,0,0]),at3(at,rot,ringEnd(t)[0]),0.0022,'#b8a98a');
  if (left<SLICES) { const [p,w] = ringEnd(part); stock.bar('mince',at3(at,rot,p),at3(at,rot,p.map((v,i)=>v+0.0012*w[i])),2*THICK*0.97,'#ffffff','tube'); }
}
export function drawSlice(stock,[x,y,z]) { stock.bar('smoked',[x,y,z],[x,y+0.0072,z],2*THICK,SMOKE,'tube'); stock.bar('mince',[x,y+0.0072,z],[x,y+0.0077,z],1.88*THICK,'#ffffff','tube'); }
export function drawKnife(stock,at,rot = [0,0,0],piece = false) { stock.add('porkblade','porksteel',at,[1,1,1],'#d2d6d4',rot); stock.bar('crust',at3(at,rot,[-0.11,0.001,0]),at3(at,rot,[0,0.001,0]),0.022,'#3d2416','tube'); if (piece) stock.bar('mince',at3(at,rot,[0.166,0,0]),at3(at,rot,[0.18,0,0]),0.03,'#ffffff','tube'); }
export const steelOf = make => ({ porksteel:make({ rough:0.3,metal:0.35,age:'paint *= 0.85+0.35*cloud(at*vec2(90.0,12.0));' }) });
export const allSausage = (make = surface) => ({ ...sausageMaterials(make),...steelOf(make) });
const only = (Stock,materials,draw) => { const stock = new Stock(materials,FINE_SAUSAGES), g = new THREE.Group(); draw(stock); stock.build(g); return g; };
export const paperOf = (Stock,m,left) => only(Stock,m,s=>drawPaper(s,[0,0,0],left)), wurstOf = (Stock,m,left) => only(Stock,m,s=>drawWurst(s,[0,0,0],left)), servedOf = (Stock,m,left) => only(Stock,m,s=>drawServed(s,[0,0,0],left)), halfOf = (Stock,m,size = 1) => only(Stock,m,s=>drawHalf(s,[0,0,0],[0,0,0],size)), loafOf = (Stock,m) => only(Stock,m,s=>s.add('loafwhole','crust',[0,0,0],[1,1,1],BREAD)), ringOf = (Stock,m,left) => only(Stock,m,s=>drawRing(s,[0,0,0],left)), sliceOf = (Stock,m) => only(Stock,m,s=>drawSlice(s,[0,0,0])), knifeOf = (Stock,m,piece) => only(Stock,m,s=>drawKnife(s,[0,0,0],[0,0,0],piece));

// On its nail in the kitchen of flat 79. `make` is the light of the flat, `left` the slices that are still on it, 0 for nothing but the string, null for not even that.
export function ringAtHome(make,Stock) {
  const root = new THREE.Group(), materials = allSausage(make); root.name = 'ring'; root.visible = false; let was = null, inside = null;
  return { root,show(left) {
    root.visible = left!==null; if (left===was || left===null) return; was = left; inside?.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); inside?.removeFromParent();
    inside = only(Stock,materials,s=>{ s.bar('porksteel',[0,0,-0.03],[0,0.004,0.018],0.004,'#8d8d86','tube'); if (left) drawRing(s,[0,0.002,0.02],left); else s.bar('greased',[0,0,0.012],[0.006,-0.09,0.01],0.0022,'#b8a98a'); }); root.add(inside);
  } };
}

// The grill stands on the counter at this end, over its coals.
export const GRILL = [0.75,1], BOARD = [-0.35,0.16];
// Where his knife lies on it (../sausages.js moves it), with the height over the counter and how it is turned.
export const KNIFE = [-0.32,0.028,0.145,0.35];
export function laySausages(stock,{ w,y },pick) {
  // Over his head on a pipe: rings, and pairs that are still soft.
  stock.bar('metal',[-w/2,2,0.12],[w/2,2,0.12],0.02,'#6b675e'); for (let i=0;i<7;i++) stock.add('wurstring','smoked',[-1.05+0.24*i,1.99,0.12],[1,1.05+0.2*pick(),1],i%3 ? SMOKE : '#6d2c18',[0,0.7*(pick()-0.5)+(i%2 ? 0.5 : 0),0]);
  for (let i=0;i<5;i++) for (const e of [-1,1]) stock.add('wurst','smoked',[0.68+0.1*i+0.017*e,1.9,0.12],[1,1,1],RAW,[0,0.3*e,PI/2+0.09*e]);
  // The board with what one may taste, the bacon under its salt, and the ring that is next.
  const [board,z] = BOARD; stock.box('wood',[board,y+0.013,z],[0.42,0.026,0.27],'#a5825a'); for (let i=0;i<7;i++) { const x = board-0.14+0.036*i, d = z+0.065+0.03*(pick()-0.5); stock.bar('smoked',[x,y+0.027,d],[x+0.002,y+0.04,d+0.002],0.034,SMOKE,'tube'); stock.bar('mince',[x+0.002,y+0.04,d+0.002],[x+0.002,y+0.0407,d+0.002],0.031,'#ffffff','tube'); } stock.add('wurst','smoked',[board-0.05,y+0.042,z-0.06],[1,1,1],SMOKE,[-PI/2,0,0.1]);
  for (const [i,x] of [[0,-0.4],[1,-0.12]]) stock.box('bacon',[x,y+0.05,-0.24],[0.25,0.1-0.02*i,0.17],'#ffffff',[0,0.1-0.25*i,0]);
  stock.add('greasetray','greased',[-0.92,y+0.003,0.15],[1.9,0.12,2.1],PAPER); stock.add('wurstring','smoked',[-0.92,y+0.022,0.0],[1.05,1.05,1],SMOKE,[-PI/2,0,0.2]); for (let k=0;k<2;k++) stock.add('wurstring','smoked',[-0.98+0.16*k,y+0.022+0.03*k,-0.4],[1,1,1],'#6d2c18',[-PI/2,0,1.2*k]);
  // Mustard in a jar that had held something else, and bread under a cloth.
  stock.bar('mustard',[0.06,y+0.002,0.17],[0.06,y+0.09,0.17],0.074,'#b67f15','tube'); stock.bar('metal',[0.06,y+0.09,0.17],[0.095,y+0.17,0.15],0.008,'#a9a9a2'); stock.box('greased',[0.06,y+0.048,0.17],[0.0755,0.034,0.0755],PAPER,[0,0.3,0]); for (let i=0;i<5;i++) sliceOfBread(stock,[0.08+0.008*i,y+0.004,-0.12-0.026*i],[1,1,1],[-0.35,0.12,0]); stock.add('loafwhole','crust',[0.12,y+0.002,-0.36],[1.25,1.25,1.25],BREAD);
  // The grill, over the coals.
  const [gx] = GRILL; stock.box('metal',[gx,y+0.02,0],[0.86,0.05,0.52],'#2c2a27'); for (const s of [-0.25,0.25]) stock.box('metal',[gx,y+0.1,s],[0.86,0.14,0.02],'#2c2a27'); for (const x of [-0.42,0.42]) stock.box('metal',[gx+x,y+0.1,0],[0.02,0.14,0.52],'#2c2a27'); for (let i=0;i<26;i++) stock.add('ball','metal',[gx+0.78*(pick()-0.5),y+0.06,0.44*(pick()-0.5)],[0.06,0.045,0.06],'#26211e'); stock.box('ember',[gx,y+0.066,0],[0.8,0.01,0.46],'#ffffff');
  for (let i=0;i<9;i++) stock.bar('metal',[gx-0.315+0.09*i-0.045,y+0.17,-0.25],[gx-0.315+0.09*i-0.045,y+0.17,0.25],0.006,'#8d8d86'); for (let r=0;r<2;r++) for (let i=0;i<8;i++) stock.add('wurst','seared',[gx-0.33+0.094*i,y+0.186,0.105-0.21*r],[1,1,1],i%3 ? DONE : RAW,[-PI/2,0,PI/2+0.16*(pick()-0.5)]);
  const ware = (one,x,wide,deep,up,z) => ({ id:one.id,row:0,x,y:y+0.04,z,w:wide,h:0.05,deep,up }); return Object.assign([ware(RING,-0.92,0.3,0.3,0.03,0.12),ware(TASTE,board,0.44,0.29,0.03,z),ware(SAUSAGE,gx-0.17,0.4,0.48,0.2,0)],{ seen:{ eye:[y+0.62,0.84],aim:[y+0.13,-0.03],fov:46 } });
}
