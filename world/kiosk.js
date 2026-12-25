// A kiosk of the nineties, for the bazaar and for the stop of the other quarter: a box of steel plates with a window full of goods, a hatch so low that one has to bow to it, a sign on the roof and the advertisements of whoever paid for the paint.
// What is in the window is in kiosk-goods.js, what is printed on it in kiosk-labels.js, and how one looks in and buys something in ../kiosk.js.
import * as THREE from 'three';
import { board, font } from './board.js';
import { seeded } from './geom.js';
import { SHOP } from './power.js';
import { surface } from './stock.js';
import { FRONT, SHELVES, wareOf } from './kiosk-goods.js';
import { ADS, BELLY, SIDE, layout, paint } from './kiosk-labels.js';

// All labels are one picture, painted anew for each place, since a place goes out of memory when one leaves it (../ride.js). Which part of it a label shows is in its `extra`.
const plan = layout();
function atlas() {
  const canvas = document.createElement('canvas'); canvas.width = plan.wide; canvas.height = plan.high; paint(canvas.getContext('2d'),plan);
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return map;
}
const part = id => { const { spots,wide,high } = plan, { x,y,w,h } = spots.get(id); return [x/wide,1-(y+h)/high,w/wide,h/high]; };
// The tube under the ceiling of the kiosk lights what is in the window, by day as well, as long as there is power.
const LIT = `*(0.3+0.3*dusk)*max(0.0,power[${SHOP}])`;
const materials = () => ({
  label:surface({ rough:0.42,extra:true,indoor:false,uniforms:{ prints:{ value:atlas() } },declare:'uniform sampler2D prints;',age:`paint *= texture2D(prints,vExtra.xy+vFace*vExtra.zw).rgb*(0.86+0.18*cloud(at*7.0)); glow = paint*0.5${LIT};` }),
  carton:surface({ rough:0.5,age:`paint *= 0.84+0.2*cloud(at*6.0); glow = paint*0.45${LIT};` }),
  flask:surface({ rough:0.08,metal:0.1,age:`paint *= 0.75+0.5*smoothstep(0.35,0.0,abs(vFace.x-0.42)); glow = paint*0.4${LIT};` }),
  // The back of the shelves: hardboard, papered over once.
  backing:surface({ rough:0.95,age:`paint *= 0.7+0.35*cloud(at*2.3); glow = paint*0.42${LIT};` }),
  // Steel plates under paint, scratched at the seams, with rust where the rain splashes up.
  plate:surface({ map:'blue_metal_plate.jpg',normal:'blue_metal_plate_nor.jpg',size:1.9,strength:0.95,rough:0.5,metal:0.15,depth:1.3,age:'float splash = smoothstep(0.55,0.0,vSpot.y), rust = smoothstep(0.5,0.72,cloud(at*2.6+5.0)+0.3*splash); paint = mix(paint,vec3(0.17,0.075,0.035)*(0.6+0.8*cloud(at*13.0)),0.85*rust); paint *= 1.0-0.35*splash*cloud(at*4.0); rough = mix(rough,0.95,rust); shine *= 1.0-rust;' }),
  shutter:surface({ map:'painted_metal_shutter.jpg',normal:'painted_metal_shutter_nor.jpg',size:0.9,strength:0.9,rough:0.5,metal:0.3,depth:1.2 }),
  vitrine:Object.assign(surface({ rough:0.06,transparent:true,opacity:0.13,depthWrite:false,color:'#ffffff',age:'paint = vec3(0.5,0.55,0.58); rough = 0.05+0.25*cloud(at*5.0); diffuseColor.a = 0.05+0.16*smoothstep(0.45,0.75,cloud(at*vec2(2.1,1.3)+3.0));' }),{ userData:{ noShadow:true } }),
  tubelight:surface({ rough:0.5,age:`paint = vec3(0.6,0.62,0.6); glow = vec3(0.85,0.95,1.0)*2.4${LIT};` })
});
const profile = points => new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),14);
const SHAPES = {
  // What is printed: a flat front, and what goes round a can or a bottle with the middle of its picture in front.
  front:() => new THREE.PlaneGeometry(1,1),around:() => new THREE.CylinderGeometry(0.5,0.5,1,16,1,true).rotateY(Math.PI),
  bottle:() => profile([[0,0],[0.5,0],[0.5,0.56],[0.42,0.66],[0.2,0.76],[0.17,0.98],[0,0.98]])
};
// Each place has a stock of its own, which gets all of this with its first kiosk.
function equip(stock) { if (!stock.materials.label) { stock.materials = { ...stock.materials,...materials() }; Object.assign(stock.shapes,SHAPES); } return stock; }

const label = (stock,id,[x,y,z],[w,h],turn) => stock.add('front','label',[x,y,z],[w,h,1],'#ffffff',turn,part(id));
const SWEETS = { gum:['#d8c9a0','#cf4a3a','#e0d6c0'],sticks:['#e6e2d2','#d8d0b0'],eggs:['#e8e2d4','#d8641c'],lollies:['#c5281f','#e0a020','#6a9a3a','#d97a9a'],lighters:['#c5281f','#1f5aa0','#e0b020','#2f7a4a','#1c1b1a'],cells:['#b87a3a'] };
// One thing, standing on `y` with its front at `z`. An open box shows what is in it.
export function draw(stock,ware,x,y,z,pick) {
  const { id,kind,glass,holds,size:[w,h,d] } = ware, lean = 0.05*(pick()-0.5);
  if (kind==='can') { stock.add('tube','metal',[x,y+h/2,z-w/2],[w*0.94,h,w*0.94],'#a9adad'); stock.add('around','label',[x,y+h/2,z-w/2],[w,h*0.93,w],'#ffffff',[0,2*lean,0],part(id)); return; }
  if (kind==='bottle') { stock.add('bottle','flask',[x,y,z-w/2],[w,h,w],glass); stock.add('around','label',[x,y+(BELLY.low+BELLY.high)/2,z-w/2],[w*1.02,BELLY.high-BELLY.low,w*1.02],'#ffffff',[0,2*lean,0],part(id)); stock.add('thin','carton',[x,y+h*0.98,z-w/2],[w*0.42,h*0.07,w*0.42],id==='rasputin' ? '#8a1c1c' : '#b9a45a'); return; }
  const tone = SIDE[id] ?? '#cfc9b6', flat = kind==='sheet' || kind==='magazine'; stock.box('carton',[x,y+h/2,z-d/2],[w,h,d],tone,[0,flat ? 0 : lean,0]); label(stock,id,[x+Math.sin(flat ? 0 : lean)*0.001,y+h/2,z+0.0012],[w,h],[0,flat ? 0 : lean,0]);
  const tones = SWEETS[holds]; if (!tones) return; const tint = () => tones[Math.floor(pick()*tones.length)];
  if (holds==='lollies') for (let i=0;i<6;i++) { const a = x-w*0.4+w*0.16*i, up = y+h+0.035+0.02*(i%2); stock.bar('carton',[a,y+h*0.8,z-d/2],[a,up,z-d/2],0.004,'#e8e4d8'); stock.add('ball','carton',[a,up+0.012,z-d/2],[0.026,0.026,0.026],tint()); }
  else if (holds==='eggs') for (let i=0;i<3;i++) stock.add('ball','carton',[x+(i-1)*0.046,y+h+0.012,z-d/2],[0.042,0.058,0.042],tones[0]);
  else if (holds==='lighters') for (let i=0;i<8;i++) stock.box('carton',[x-w*0.42+w*0.12*i,y+h+0.012,z-d/2],[0.013,0.045,0.024],tint());
  else for (let i=0;i<5;i++) for (const b of [0.28,0.72]) stock.box('carton',[x-w*0.38+w*0.19*i,y+h+0.004,z-d*b],[0.022,0.018,0.035],tint(),[0,0.8*(pick()-0.5),0]);
}

// How much of a shelf stands full, by the kind of thing: how many layers, and the space from one to the next.
const LAYERS = { pack:2,can:2,bar:5 }, SPACE = { sheet:0.03,magazine:0.05,box:0.05,bottle:0.03,sachet:0.012 };
const HATCH = [0.42,0.29], LOW = 1, HIGH = 2.22;
// Around the middle of the counter, as every stall of the bazaar: customers stand at +z. `tone` is the paint, `ads` two boards under the window, or null, and `notes` what is written on the glass. `barred` has bars before the glass.
export function kiosk(kit,{ x,z,turn = 0,w,goods,sign,tone,ads = [],notes = [],seed = 7,barred = false,ink = tone,ground = '#ddd7c7' }) {
  const { scene } = kit, stock = equip(kit.stock).at(x,z,turn), pick = seeded(seed), side = w/2, back = -1.6, deep = FRONT-back, mid = (FRONT+back)/2, inner = w-0.24, grey = '#b9b6aa', rows = SHELVES[goods], wares = [];
  for (let k=0;k<5;k++) pick();
  // The box. The front is a frame around the window.
  for (const s of [-1,1]) { stock.box('plate',[s*(side-0.025),1.31,mid],[0.05,2.5,deep],tone); stock.box('plate',[s*(side-0.06),(LOW+HIGH)/2,FRONT-0.025],[0.12,HIGH-LOW,0.05],tone); stock.box('concrete',[s*side*0.8,0.03,mid],[0.24,0.09,deep],'#8a857a'); }
  stock.box('plate',[0,1.31,back+0.025],[w-0.1,2.5,0.05],tone); stock.box('plate',[0,0.53,FRONT-0.025],[w,0.94,0.05],tone); stock.box('plate',[0,2.39,FRONT-0.025],[w,0.34,0.05],tone);
  for (let k=0;k<=2;k++) stock.box('plate',[-side+0.03+(w-0.06)*k/2,0.53,FRONT+0.008],[0.05,0.94,0.02],tone); stock.box('plate',[0,0.09,FRONT+0.01],[w,0.05,0.03],tone);
  // The roof, and over it the sign between two boards of tin.
  stock.box('metal',[0,2.59,mid+0.1],[w+0.26,0.05,deep+0.5],'#66635b'); stock.box('plate',[0,2.55,FRONT+0.33],[w+0.26,0.09,0.03],tone); stock.box('metal',[0,2.86,FRONT+0.26],[w,0.5,0.06],'#77746c'); for (const s of [-1,1]) stock.bar('metal',[s*(side-0.2),2.62,FRONT-0.4],[s*(side-0.2),3.02,FRONT+0.22],0.025,'#6b675e');
  board(kit,[0,2.86,FRONT+0.292],[w-0.06,0.44],(c,W,H)=>{ c.fillStyle = ground; c.fillRect(0,0,W,H); c.fillStyle = ink; c.fillRect(0,H*0.9,W,H*0.05); c.fillRect(0,H*0.05,W,H*0.05); c.textAlign = 'center'; c.textBaseline = 'middle'; let px = H*0.56; c.font = font(px,800); px *= Math.min(1,W*0.9/c.measureText(sign).width); c.font = font(px,800); c.fillText(sign,W/2,H*0.52); },{ lit:0.3,line:SHOP,dots:300 });
  // The rolled up shutter over the window, and the ledge on which the money lands.
  stock.box('shutter',[0,HIGH+0.01,FRONT+0.03],[w-0.2,0.16,0.07],'#a3a69f'); for (const s of [-1,1]) stock.box('metal',[s*(side-0.115),(LOW+HIGH)/2,FRONT+0.012],[0.03,HIGH-LOW,0.03],grey); stock.box('metal',[0,LOW-0.015,FRONT+0.1],[w-0.16,0.03,0.28],'#8c8a84'); for (const s of [-1,1]) stock.bar('metal',[s*side*0.7,LOW-0.03,FRONT+0.21],[s*side*0.7,LOW-0.22,FRONT],0.018,'#6b675e');
  // Behind the glass: the shelves, the tube that lights them, and the frame of the window.
  const face = FRONT-0.11, wall = face-0.2, [hw,hh] = HATCH; stock.box('backing',[0,(LOW+HIGH)/2,wall],[inner+0.1,HIGH-LOW+0.06,0.02],goods==='money' ? '#6a5a48' : '#a79f88'); stock.box('tubelight',[0,HIGH-0.03,face-0.03],[inner*0.7,0.025,0.025]);
  // Newspapers stand too high for a bar over the whole width: theirs is only as wide as the hatch.
  const bays = goods==='money' ? 1 : 2, foot = goods==='press' ? 0 : hh; for (let k=1;k<=bays;k++) stock.box('oldpaint',[-inner/2+inner*k/(bays+1),(LOW+foot+HIGH)/2+0.01,FRONT-0.03],[0.035,HIGH-LOW-foot,0.03],grey); stock.box('oldpaint',[0,LOW+hh+0.015,FRONT-0.03],[foot ? inner : hw+0.05,0.03,0.03],grey);
  stock.box('vitrine',[0,(LOW+hh+HIGH)/2,FRONT-0.035],[inner,HIGH-LOW-hh,0.004]); for (const s of [-1,1]) stock.box('vitrine',[s*(inner/2+hw/2)/2,LOW+hh/2,FRONT-0.035],[inner/2-hw/2,hh,0.004]);
  // The hatch is open. It is dark in there, and all one ever sees of whoever sits inside is a cushion and a glass of tea.
  stock.box('tar',[0,LOW+hh/2,wall+0.03],[hw,hh,0.02],'#15120f'); for (const s of [-1,1]) stock.box('oldpaint',[s*(hw/2+0.012),LOW+hh/2,FRONT-0.03],[0.025,hh,0.04],grey); stock.box('wood',[0,LOW+0.004,face-0.04],[hw,0.012,0.26],'#8c7050'); stock.add('tube','carton',[0.1,LOW+0.018,FRONT+0.02],[0.13,0.012,0.13],'#3a4a40');
  if (goods!=='money') { stock.add('tube','flask',[-0.13,LOW+0.055,face-0.09],[0.05,0.09,0.05],'#8a4a1c'); }
  // The goods. Everything of one kind stands together, with its price on the edge of the shelf.
  const pitch = rows.length ? (HIGH-LOW-0.04)/rows.length : 0;
  rows.forEach((row,r)=>{
    const y = LOW+0.012+pitch*r, n = row.length, hole = row.indexOf(null); if (r) stock.box('wood',[0,y-0.008,face-0.09],[inner,0.014,0.21],'#a5825a');
    row.forEach((id,i)=>{
      if (!id) return; const ware = wareOf(id), [sw,sh] = ware.size;
      const wide = hole<0 ? inner/n : (inner-hw-0.06)/2/(i<hole ? hole : n-hole-1), at = hole<0 ? -inner/2+wide*(i+0.5) : i<hole ? -inner/2+wide*(i+0.5) : hw/2+0.03+wide*(i-hole-0.5);
      const space = SPACE[ware.kind] ?? 0.006, count = Math.max(1,Math.floor((wide-0.03+space)/(sw+space))), layers = Math.min(LAYERS[ware.kind] ?? 1,Math.floor((pitch-0.03)/sh)), across = count*(sw+space)-space;
      for (let k=0;k<count;k++) for (let l=0,top=pick()<0.8 ? layers : Math.ceil(layers/2);l<top;l++) draw(stock,ware,at-across/2+sw/2+k*(sw+space),y+l*(sh+0.001),face+0.01*(pick()-0.5),pick);
      // On the lowest shelf the tag stands on the sill, before the goods.
      const tag = r ? [at,y-0.012,face+0.018] : [at,y+0.006,face+0.055]; stock.box('carton',tag,[0.054,0.03,0.003],'#e2dcc6'); label(stock,'price_'+ware.lei,[tag[0],tag[1],tag[2]+0.0025],[0.052,0.029]);
      wares.push({ id,row:r,x:at,y:y+layers*sh/2,z:face+0.02,w:across,h:layers*sh });
    });
  });
  // Money is changed behind a curtain. What it costs today nobody writes on the outside, but one may read the note.
  if (goods==='money') { stock.box('linen',[0,(LOW+hh+HIGH)/2,FRONT-0.08],[inner,HIGH-LOW-hh,0.012],'#8a7a5a'); for (let k=0;k<9;k++) stock.bar('linen',[-inner/2+inner*(k+0.5)/9,LOW+hh,FRONT-0.075],[-inner/2+inner*(k+0.5)/9,HIGH,FRONT-0.075],0.05,k%2 ? '#8f7f5e' : '#7d6e50','tube'); stock.box('linen',[0,LOW+hh/2,FRONT-0.05],[hw,hh,0.012],'#7d6e50'); wares.push({ id:null,row:0,x:-0.34,y:1.62,z:FRONT-0.02,w:0.3,h:0.17 }); label(stock,'note_back',[-0.34,1.62,FRONT-0.025],[0.3,0.17],[0,0,0.03]); }
  // Papers on the glass, up in the corners, where they hide only what nobody asks for.
  notes.forEach((id,i)=>{ const s = i%2 ? 1 : -1; label(stock,'note_'+id,[s*(inner/2-0.12),HIGH-0.17,FRONT-0.028],[0.2,0.113],[0,0,0.05*s]); });
  if (barred) { for (let a=-inner/2+0.13;a<inner/2-0.05;a+=0.26) stock.bar('oldpaint',[a,Math.abs(a)<hw/2+0.02 ? LOW+hh : LOW,FRONT+0.03],[a,HIGH-0.06,FRONT+0.03],0.011,'#d0cbbd'); for (const y of [LOW+hh+0.015,1.78]) stock.bar('oldpaint',[-inner/2-0.04,y,FRONT+0.036],[inner/2+0.04,y,FRONT+0.036],0.011,'#d0cbbd'); }
  // The boards below, one in each half.
  ads.forEach((id,i)=>{ if (!id) return; const [[aw,ah],show] = ADS[id], s = i ? 1 : -1; stock.box('metal',[s*w/4,0.55,FRONT+0.012],[aw+0.02,ah+0.02,0.016],'#8d8a82'); board(kit,[s*w/4,0.55,FRONT+0.0215],[aw,ah],show,{ dots:420,rough:0.5,sheet:'green_metal_rust.jpg' }); });
  // A padlock on the door at the side, and the wire that brings the power.
  stock.box('plate',[side+0.008,1.1,mid-0.3],[0.02,1.95,0.76],tone); stock.box('metal',[side+0.03,1.12,mid+0.02],[0.02,0.05,0.06],'#6d6a62'); stock.box('metal',[side+0.045,1.06,mid+0.02],[0.022,0.055,0.05],'#8c7a3a');
  (kit.kiosks ??= []).push({ x,z,turn,w,goods,wares,stock }); return { d:0.4,y:LOW };
}
