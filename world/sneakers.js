// The stall with the sneakers: a pair of each kind, the first five on the counter and the others behind them on their boxes, and some that hang by their laces. What is on them is painted once for all, by the same hand as on the feet of whoever wears them (../character/kicks.js).
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { SNEAKERS } from './stall-goods.js';
import { OUTSOLE } from '../character/runner-stride.js';
import { PAIRS, paintSole, paintUpper } from '../character/kicks.js';

// The picture: the uppers, the sides of the soles, the prices, and what is glued to the boxes.
const WIDE = 2048, HIGH = 1536, SIZE = 408, shoes = SNEAKERS.flatMap(w=>[...new Set(PAIRS[w.wears[1]])].map((shoe,i)=>({ id:w.id+i,ware:w,shoe }))), cells = new Map();
shoes.forEach(({ id },i)=>{ cells.set(id,[SIZE*(i%5),SIZE*Math.floor(i/5),SIZE,SIZE]); cells.set('sole-'+id,[8+106*i,1366,96,160]); }); SNEAKERS.forEach(({ id },i)=>cells.set(id,[8+196*i,1236,176,120])); cells.set('end',[1240,1380,240,120]);
const part = id => { const [x,y,w,h] = cells.get(id); return [x/WIDE,1-(y+h)/HIGH,w/WIDE,h/HIGH]; };
function painted() {
  const canvas = document.createElement('canvas'); canvas.width = WIDE; canvas.height = HIGH; const c = canvas.getContext('2d'); c.fillStyle = '#b99a68'; c.fillRect(0,0,WIDE,HIGH);
  const at = (id,spill,draw) => { const [x,y,w,h] = cells.get(id); c.save(); c.translate(x,y); c.beginPath(); c.rect(-spill,-spill,w+2*spill,h+2*spill); c.clip(); draw(w,h); c.restore(); }, text = (says,x,y,size,tone,wide) => { c.fillStyle = tone; c.font = font(size,900); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(says,x,y,wide); };
  for (const { id,ware,shoe } of shoes) { at(id,0,()=>{ c.scale(SIZE/512,SIZE/512); paintUpper(c,ware.dye,shoe,{ laces:true }); }); at('sole-'+id,0,(w,h)=>paintSole(c,w,h,ware.dye,shoe)); }
  for (const { id,lei } of SNEAKERS) at(id,3,(w,h)=>{ c.fillStyle = '#0000000e'; for (let x=0;x<w;x+=7) c.fillRect(x,0,2,h); text(lei,w/2-24,h/2+4,88,'#1b1a22'); text('lei',w/2+50,h/2+18,38,'#1b1a22'); });
  at('end',3,(w,h)=>{ c.fillStyle = '#2a4a86'; c.fillRect(-3,-3,w+6,h+6); c.fillStyle = '#ece8dc'; for (let i=0;i<3;i++) { c.beginPath(); c.moveTo(18+22*i,h-20); c.lineTo(32+22*i,h-20); c.lineTo(32+22*i,72-22*i); c.lineTo(18+22*i,80-22*i); c.fill(); } text('ADIBAS',160,44,38,'#ece8dc',140); text('MĂRIMEA 43',160,84,17,'#ece8dc',140); });
  const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; return map;
}
// `extra` is the place in the picture.
export const sneakerMaterials = () => ({ kicks:surface({ rough:0.52,extra:true,uniforms:{ kinds:{ value:painted() } },declare:'uniform sampler2D kinds;',age:'paint = pow(texture2D(kinds,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2))*(0.88+0.16*cloud(at*17.0));' }) });

// --- Shapes, in metres: the toe to -z, and the sole on the ground ---
// Slices from the toe to the heel, as many as one needs from two steps away. Where the leg goes in, the shoe is open.
const SLICES = [0,1,3,5,7,9,10,12,14,16,17].map(i=>OUTSOLE[i]), FOAM = 24;
function loft(outline) {
  const P = [], U = [], index = []; SLICES.forEach((slice,j)=>{ const points = outline(slice), n = points.length; points.forEach(([x,y,u],i)=>{ P.push(x/1000,y/1000,slice[0]/1000); U.push(u,(slice[0]+197)/286); if (j && i) { const k = j*n+i; index.push(k-n-1,k-n,k-1,k-1,k-n,k); } }); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(index); g.computeVertexNormals(); return g;
}
const upper = (up = 0) => loft(([z,lift,w,h])=>{ const open = z>-38 && z<76, wide = 0.92*w, y = lift+FOAM-4, H = h+6, half = [[1,0.02,2/12],[0.97,0.42,3/12],...(open && up ? [[0.8,0.9,3.7/12],[0.76,1+up/H,4.6/12],[0.6,0.7,5.2/12],[0,0.4,0.5]] : [[0.82,0.74,4/12],...(open ? [[0.74,1,4.6/12],[0.5,0.55,5.2/12],[0,0.3,0.5]] : [[0.66,0.86,4.6/12],[0.36,0.97,5.2/12],[0,1,0.5]])])]; return [...half,...half.slice(0,-1).reverse().map(([x,up,u])=>[-x,up,1-u])].map(([x,up,u])=>[x*wide,y+up*H,u]); });
const bottom = () => loft(([z,lift,w])=>{ const rise = z<-160 ? 1-(z+160)**2*0.0004 : 1; return [[0.9,1,0.45],[1,0.7,0.36],[0.99,0.2,0.24],[0.92,0,0.16],[-0.92,0,0.84],[-0.99,0.2,0.76],[-1,0.7,0.64],[-0.9,1,0.55]].map(([x,up,u])=>[x*w,lift+up*FOAM*rise,u]).reverse(); });
const tongue = () => { const g = new THREE.PlaneGeometry(0.052,0.05,2,1), p = g.attributes.position; for (let i=0;i<p.count;i++) p.setZ(i,-3.5*p.getX(i)**2); g.rotateX(-0.95).translate(0,0.117,-0.026); const uv = g.attributes.uv; for (let i=0;i<uv.count;i++) uv.setXY(i,0.44+0.12*uv.getX(i),0.505+0.05*uv.getY(i)); g.computeVertexNormals(); return g; };
// Those that go up over the ankle.
const high = () => upper(46);
export const SNEAKER_SHAPES = { upper:() => upper(),high,bottom,tongue,face:() => new THREE.PlaneGeometry(1,1) };

// One shoe, the left one or the right one, its sole at `at`.
export function drawShoe(stock,ware,right,[x,y,z],turn = [0,0,0]) {
  const all = shoes.filter(s=>s.ware===ware), { id,shoe } = all[right ? all.length-1 : 0], up = new THREE.Vector3(0,shoe.high ? 0.042 : 0,shoe.high ? 0.01 : 0).applyEuler(new THREE.Euler(...turn));
  for (const [shape,cell,at] of [[shoe.high ? 'high' : 'upper',id,[x,y,z]],['tongue',id,[x+up.x,y+up.y,z+up.z]],['bottom','sole-'+id,[x,y,z]]]) stock.add(shape,'kicks',at,[1,1,1],'#ffffff',turn,part(cell));
}
const label = (stock,id,at,[w,h],turn) => stock.add('face','kicks',at,[w,h,1],'#ffffff',turn,part(id));
// The left one with its side to whoever looks, and the right one across its heel.
export function drawPair(stock,ware,[x,y,z]) { drawShoe(stock,ware,false,[x-0.03,y,z-0.055],[0,2.15,0]); drawShoe(stock,ware,true,[x+0.02,y,z+0.07],[0,1.8,0]); }
const box = (stock,[x,y,z],turn = 0) => { stock.box('cardboard',[x,y+0.055,z],[0.35,0.11,0.21],'#a98a5c',[0,turn,0]); stock.box('cardboard',[x,y+0.1,z],[0.358,0.03,0.218],'#8f7348',[0,turn,0]); label(stock,'end',[x+0.107*Math.sin(turn),y+0.044,z+0.107*Math.cos(turn)],[0.1,0.05],[0,turn,0]); };

// The whole stall. It answers with where each kind lies, for whoever looks at the goods (../kiosk.js).
export function laySneakers(stock,{ w,y,back },pick) {
  const half = SNEAKERS.length/2, wide = w/half, wares = SNEAKERS.map((ware,i)=>{
    const row = +(i>=half), x = (i%half-(half-1)/2)*wide*0.985, turn = 0.05*(pick()-0.5), up = row*0.116, z = row ? -0.2 : 0.17, front = z+(row ? 0.13 : 0.2);
    if (row) { box(stock,[x-0.02,y,-0.2],turn); if (i%2) stock.box('newsprint',[x-0.24,y+0.03,-0.2],[0.12,0.05,0.2],'#e2ded0',[0.3,0.3,0.4]); }
    drawPair(stock,ware,[x-0.01,y+up+0.001,z]); const low = y+(row ? 0.06 : 0.04); stock.box('cardboard',[x+0.2*row,low,front],[0.118,0.08,0.004],'#a98a5c',[-0.3,0,0]); label(stock,ware.id,[x+0.2*row,low+0.001,front+0.0035],[0.114,0.077],[-0.3,0,0]);
    return { id:ware.id,row,x,y:y+up+0.1,z,w:0.54,h:0.2,deep:row ? 0.3 : 0.42,up };
  });
  // Boxes behind the seller, up to where they begin to lean, and above them two pairs that somebody has tied together. She stands before the middle.
  for (const [x,n] of [[-1.3,8],[-0.9,6],[0.92,7],[1.32,9]]) for (let k=0;k<n;k++) box(stock,[x+0.03*(pick()-0.5),0.118*k,back+0.16],0.12*(pick()-0.5));
  stock.bar('metal',[-w/2,2.02,back+0.03],[w/2,2.02,back+0.03],0.016,'#6b675e','tube');
  // The toe hangs down, and the side with the stripes looks at the street.
  [[0,-1.12],[6,-0.62],[5,0.66],[2,1.16]].forEach(([k,x],i)=>{ for (const s of [-1,1]) { const lean = s*0.3+0.1*(pick()-0.5), to = new THREE.Vector3(-Math.sin(lean),Math.cos(lean),0), out = new THREE.Vector3(0,0,s), up = new THREE.Vector3().crossVectors(to,out), turn = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(out,up,to)), low = 1.66-0.05*(i%2);
    const at = [x+s*0.075,low,back+0.09]; drawShoe(stock,SNEAKERS[k],s>0,at,[turn.x,turn.y,turn.z]); stock.bar('linen',[x,2.02,back+0.045],[x+s*0.03,low+0.05,back+0.09],0.006,'#e2ded0'); } });
  return wares;
}
