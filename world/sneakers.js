// The stall with the sneakers: a pair of each kind, the first five on the counter and the others behind them on their boxes, and some that hang by their laces. What is on them is painted once for all, by the same hand as on the feet of whoever wears them (../character/kicks.js).
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { SNEAKERS } from './stall-goods.js';
import { PAIRS, paintRelief, paintSole, paintUpper } from '../character/kicks.js';
import { both, laceShape, soleShape, upperShape } from '../character/kick-shape.js';

// The picture: the uppers, the sides of the soles, the prices, and what is glued to the boxes.
const WIDE = 2048, HIGH = 1536, SIZE = 408, shoes = SNEAKERS.flatMap(w=>[...new Set(PAIRS[w.wears[1]])].map((shoe,i)=>({ id:w.id+i,ware:w,shoe }))), cells = new Map();
shoes.forEach(({ id },i)=>{ cells.set(id,[SIZE*(i%5),SIZE*Math.floor(i/5),SIZE,SIZE]); cells.set('sole-'+id,[8+106*i,1366,96,160]); }); SNEAKERS.forEach(({ id },i)=>cells.set(id,[8+196*i,1236,176,120])); cells.set('end',[1240,1380,240,120]);
const part = id => { const [x,y,w,h] = cells.get(id); return [x/WIDE,1-(y+h)/HIGH,w/WIDE,h/HIGH]; };
// The light on what is sewn on, drawn into the picture: from above, which on both sides is from the middle.
function raise(c,[x,y],shoe) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIZE; const r = canvas.getContext('2d',{ willReadFrequently:true }); r.scale(SIZE/512,SIZE/512); paintRelief(r,shoe);
  const high = r.getImageData(0,0,SIZE,SIZE).data, whole = c.getImageData(x,y,SIZE,SIZE), { data } = whole, at = (i,j) => high[4*(Math.max(0,Math.min(SIZE-1,j))*SIZE+Math.max(0,Math.min(SIZE-1,i)))];
  for (let j=0;j<SIZE;j++) for (let i=0;i<SIZE;i++) { const up = i<SIZE/2 ? 1 : -1, k = 1+0.0021*(at(i-up,j)-at(i+up,j))*-1+0.0012*(at(i,j-1)-at(i,j+1)), n = 4*(j*SIZE+i); for (let q=0;q<3;q++) data[n+q] = Math.min(255,data[n+q]*Math.max(0.55,Math.min(1.35,k))+(k>1 ? 14*(k-1) : 0)); }
  c.putImageData(whole,x,y);
}
function painted() {
  const canvas = document.createElement('canvas'); canvas.width = WIDE; canvas.height = HIGH; const c = canvas.getContext('2d'); c.fillStyle = '#b99a68'; c.fillRect(0,0,WIDE,HIGH);
  const at = (id,spill,draw) => { const [x,y,w,h] = cells.get(id); c.save(); c.translate(x,y); c.beginPath(); c.rect(-spill,-spill,w+2*spill,h+2*spill); c.clip(); draw(w,h); c.restore(); }, text = (says,x,y,size,tone,wide) => { c.fillStyle = tone; c.font = font(size,900); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(says,x,y,wide); };
  for (const { id,ware,shoe } of shoes) { at(id,0,()=>{ c.scale(SIZE/512,SIZE/512); paintUpper(c,ware.dye,shoe); }); raise(c,cells.get(id),shoe); at('sole-'+id,0,(w,h)=>paintSole(c,w,h,ware.dye,shoe)); }
  for (const { id,lei } of SNEAKERS) at(id,3,(w,h)=>{ c.fillStyle = '#0000000e'; for (let x=0;x<w;x+=7) c.fillRect(x,0,2,h); text(lei,w/2-24,h/2+4,88,'#1b1a22'); text('lei',w/2+50,h/2+18,38,'#1b1a22'); });
  at('end',3,(w,h)=>{ c.fillStyle = '#2a4a86'; c.fillRect(-3,-3,w+6,h+6); c.fillStyle = '#ece8dc'; for (let i=0;i<3;i++) { c.beginPath(); c.moveTo(18+22*i,h-20); c.lineTo(32+22*i,h-20); c.lineTo(32+22*i,72-22*i); c.lineTo(18+22*i,80-22*i); c.fill(); } text('ADIBAS',160,44,38,'#ece8dc',140); text('MĂRIMEA 43',160,84,17,'#ece8dc',140); });
  const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; return map;
}
// `extra` is the place in the picture.
export const sneakerMaterials = () => ({ kicks:surface({ rough:0.52,extra:true,uniforms:{ kinds:{ value:painted() } },declare:'uniform sampler2D kinds;',age:'paint = pow(texture2D(kinds,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2))*(0.88+0.16*cloud(at*17.0));' }) });

// The shapes, in metres: the toe to -z, and the sole on the ground.
export const SNEAKER_SHAPES = { upper:() => both(upperShape),high:() => both(upperShape,{ high:true }),bottom:() => both(soleShape),laces:() => both(laceShape),highlaces:() => both(laceShape,{ high:true }),face:() => new THREE.PlaneGeometry(1,1) };

// One shoe, the left one or the right one, its sole at `at`.
export function drawShoe(stock,ware,right,[x,y,z],turn = [0,0,0]) {
  const all = shoes.filter(s=>s.ware===ware), { id,shoe } = all[right ? all.length-1 : 0], high = !!shoe.high;
  for (const [shape,cell] of [[high ? 'high' : 'upper',id],['bottom','sole-'+id]]) stock.add(shape,'kicks',[x,y,z],[1,1,1],'#ffffff',turn,part(cell)); stock.add(high ? 'highlaces' : 'laces','linen',[x,y,z],[1,1,1],'#e6e2d6',turn);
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
