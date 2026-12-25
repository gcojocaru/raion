// The House of Culture and the square before it, on the night of the disco. Where everything stands is in disco-plan.js, the hall is in disco-hall.js, and the lights in it are in disco-lights.js.
// It asks nothing of a page and stands by itself in `root`, like the bazaar (bazaar.js), and its own ground lies a hair above that of the yard.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Stock, surface } from './stock.js';
import { makeMaterials, groundMaterial } from './materials.js';
import { DOORWAY } from './doors.js';
import { board, font } from './board.js';
import { bin, PROPS } from './props.js';
import { saloon } from './street.js';
import { seeded } from './geom.js';
import { STREET as LINE, SHOP } from './power.js';
import { hall, HALL_SHAPES, hallMaterials } from './disco-hall.js';
import { showy } from './disco-lights.js';
import { PLACE, FLOOR, STEPS, PORCH, HOUSE, FOYER, DOOR, PASSAGES, COLUMNS, PLINTH, POSTS, BOARD, BENCHES, PARKED, CLOAKS, solids } from './disco-plan.js';

const SIZE = 236, OCHRE = '#cdbd94', WHITE = '#ddd8ca', { half:W, back:BACK, tall:TALL, wall:T } = HOUSE;
const more = () => ({ ...hallMaterials(),
  // Tubes of gas, red as neon is. The last letter has a loose contact.
  neon:showy({ rough:0.3,age:'glow = vec3(1.0,0.1,0.32)*(5.2+0.8*bands.x); paint = vec3(0.1);' }),
  // High windows of a room nobody is in, with the lights of the hall on its ceiling.
  high:showy({ rough:0.12,age:'vec2 f5 = abs(vFace-0.5)*2.0; float bar5 = max(smoothstep(0.86,0.9,f5.x),smoothstep(0.93,0.95,f5.y)); bar5 = max(bar5,smoothstep(0.05,0.03,abs(vFace.x-0.5))); bar5 = max(bar5,smoothstep(0.025,0.015,abs(vFace.y-0.68))); float net5 = 0.75+0.25*sin(at.x*60.0+at.y*2.0); paint = mix(vec3(0.02),vec3(0.55,0.52,0.45),bar5); rough = mix(0.12,0.7,bar5); glow = (1.0-bar5)*(wash*(1.6+2.6*vFace.y)*net5+vec3(0.012,0.01,0.008));' }),
  // The windows of the foyer: light behind net curtains.
  warm:surface({ rough:0.12,age:`vec2 f5 = abs(vFace-0.5)*2.0; float bar5 = max(smoothstep(0.88,0.91,f5.x),smoothstep(0.95,0.965,f5.y)); bar5 = max(bar5,smoothstep(0.05,0.035,abs(abs(vFace.x-0.5)-0.17))); bar5 = max(bar5,smoothstep(0.02,0.012,abs(vFace.y-0.72))); float net5 = 0.7+0.3*sin(at.x*46.0+2.0*sin(at.x*7.0)); paint = mix(vec3(0.03),vec3(0.55,0.52,0.45),bar5); rough = mix(0.12,0.7,bar5); glow = (1.0-bar5)*vec3(1.0,0.66,0.34)*(0.34+0.32*vFace.y)*net5*max(0.0,power[${SHOP}]);` }),
  string:showy({ rough:0.4,extra:true,age:'float n5 = mod(vExtra.y+floor(beat),4.0); vec3 c5 = vExtra.x<0.5 ? vec3(1.0,0.12,0.08) : vExtra.x<1.5 ? vec3(1.0,0.62,0.08) : vExtra.x<2.5 ? vec3(0.1,0.9,0.25) : vec3(0.12,0.3,1.0); glow = c5*(0.5+3.6*step(n5,0.5)); paint = c5*0.2;' })
});
const SHAPES = { ...DOORWAY,...HALL_SHAPES,
  column:() => { const line = [[0.5,0],[0.5,0.02],[0.47,0.03],[0.43,0.035],[0.43,0.3],[0.42,0.5],[0.36,0.95],[0.38,0.955],[0.45,0.975],[0.5,0.98],[0.5,1]].map(([r,y])=>new THREE.Vector2(r,y-0.5)); return new THREE.LatheGeometry(line,28); },
  // A gable one metre wide, high and deep.
  gable:() => { const s = new THREE.Shape(); s.moveTo(-0.5,0); s.lineTo(0.5,0); s.lineTo(0,1); s.closePath(); return new THREE.ExtrudeGeometry(s,{ depth:1,bevelEnabled:false }).translate(0,0,-0.5); }
};

export function buildDisco(materials = makeMaterials()) {
  const root = new THREE.Group(); root.name = 'disco'; root.position.set(PLACE.x,0,PLACE.z); root.rotation.y = PLACE.turn;
  const outside = new THREE.Group(), inside = new THREE.Group(); outside.name = 'square'; inside.name = 'hall'; root.add(outside,inside);
  const all = { ...materials,...more() }, front = { scene:outside,stock:new Stock(all,SHAPES) }, within = { scene:inside,stock:new Stock(all,SHAPES) }, plan = ways();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(34,61).rotateX(-Math.PI/2).translate(-0.5,0.004,0.5),groundMaterial(plan.texture,SIZE)); ground.name = 'square-ground'; ground.receiveShadow = true; outside.add(ground);
  house(front); porch(front); neon(outside); square(front); foyer(within); hall(within); front.stock.build(outside); within.stock.build(inside);
  // `ground` tells how a point is paved, like that of the yard.
  return { root,outside,inside,solids:[...solids],ground:plan.at };
}

// Red for asphalt, green for worn earth, blue for slabs, as in the yard. It is drawn as one sees the house, and lies in the world.
function ways() {
  const S = 2048, canvas = document.createElement('canvas'), ctx = canvas.getContext('2d',{ willReadFrequently:true }), k = S/SIZE; canvas.width = canvas.height = S;
  ctx.fillRect(0,0,S,S); ctx.setTransform(k,0,0,k,S/2,S/2); ctx.translate(PLACE.x,PLACE.z); ctx.rotate(-PLACE.turn); ctx.globalCompositeOperation = 'lighter';
  const rect = (colour,x0,z0,x1,z1,blur = 0) => { ctx.filter = blur ? `blur(${blur*k}px)` : 'none'; ctx.fillStyle = colour; ctx.fillRect(x0,z0,x1-x0,z1-z0); };
  rect('#0f0',-17,-30,17,30,0.6); ctx.globalCompositeOperation = 'source-over'; rect('#f00',-18.6,-2,-9.6,31,0.2); rect('#f00',-10,4,10.6,31,0.2); rect('#00f',-2.2,5,2.2,31); rect('#00f',-10.4,3.2,10.4,6.6); rect('#00f',PLINTH.x-4.2,PLINTH.z-4.2,PLINTH.x+4.2,PLINTH.z+4.2);
  const texture = new THREE.CanvasTexture(canvas), data = ctx.getImageData(0,0,S,S).data; texture.flipY = false; texture.anisotropy = 8;
  return { texture,at(x,z) { const i = 4*(Math.round((z/SIZE+0.5)*S)*S+Math.round((x/SIZE+0.5)*S)); return [data[i]/255,data[i+1]/255,data[i+2]/255]; } };
}

// Walls of brick under stucco, the way in, windows that are only painted light, and a cornice all around.
function house({ stock,scene }) {
  const deep = -BACK, mid = BACK/2, h = TALL; stock.at();
  for (const s of [-1,1]) { stock.box('plaster',[s*(W-0.2),h/2,mid],[0.4,h,deep],OCHRE); stock.box('plaster',[s*(W+DOOR.half)/2,h/2,-T/2],[W-DOOR.half,h,T],OCHRE); for (let z=-5;z>BACK+2;z-=5.6) { stock.box('plaster',[s*(W+0.06),h/2,z],[0.14,h,0.7],WHITE); if (z>-24) stock.box('high',[s*(W+0.01),FLOOR+4.6,z-2.8],[0.03,3.4,1.9],'#ffffff'); } }
  stock.box('plaster',[0,(h+FLOOR+DOOR.tall)/2,-T/2],[2*DOOR.half,h-FLOOR-DOOR.tall,T],OCHRE); stock.box('plaster',[0,h/2,BACK-0.2],[2*W,h,0.4],OCHRE); stock.box('roof',[0,h+0.02,mid],[2*W-0.1,0.12,deep-0.1],'#4a4742');
  // The part of the cornice and of the base that goes round, and the higher box over the stage.
  for (const [y,out,tall] of [[h-0.1,0.42,0.22],[h-0.36,0.24,0.3],[h+0.2,0.12,0.4]]) { stock.box('plaster',[0,y,0.0],[2*(W+out),tall,2*out],WHITE); for (const s of [-1,1]) stock.box('plaster',[s*W,y,mid],[2*out,tall,deep],WHITE); }
  for (const s of [-1,1]) stock.box('plaster',[s*(W+0.05),0.45,mid],[0.2,0.9,deep],'#8f897d'); for (const s of [-1,1]) stock.box('plaster',[s*(W-0.45),0.45,0.05],[1.1,0.9,0.2],'#8f897d'); stock.box('plaster',[0,h+1.5,BACK+3],[17,3,6],'#b3a27c');
  // Tall windows of the foyer, two on each side of the door, and small ones over them.
  for (const x of [-6.65,-3.42,3.42,6.65]) {
    stock.box('warm',[x,FLOOR+2.15,0.02],[1.7,3,0.03],'#ffffff'); stock.box('high',[x,6.05,0.02],[1.5,1.15,0.03],'#ffffff');
    for (const [y,w,tall] of [[FLOOR+2.15,1.7,3],[6.05,1.5,1.15]]) { for (const s of [-1,1]) stock.box('plaster',[x+s*(w/2+0.08),y,0.05],[0.18,tall+0.3,0.12],WHITE); stock.box('plaster',[x,y+tall/2+0.1,0.06],[w+0.5,0.2,0.16],WHITE); stock.box('concrete',[x,y-tall/2-0.05,0.1],[w+0.4,0.09,0.26],'#a19b8d'); }
  }
  stock.box('high',[0,6.05,0.02],[1.5,1.15,0.03],'#ffffff'); stock.box('plaster',[0,FLOOR+DOOR.tall+0.12,0.08],[2.6,0.24,0.24],WHITE); for (const s of [-1,1]) stock.box('plaster',[s*(DOOR.half+0.16),FLOOR+DOOR.tall/2,0.06],[0.32,DOOR.tall,0.18],WHITE);
  // Both leaves of the door stand open towards the foyer, held by a brick each.
  for (const s of [-1,1]) { stock.box('doorpaint',[s*(DOOR.half+0.02),FLOOR+DOOR.tall/2,-T-0.46],[0.05,DOOR.tall-0.04,0.9],'#6b412a'); stock.box('warm',[s*(DOOR.half-0.01),FLOOR+1.55,-T-0.46],[0.012,1.4,0.6],'#ffffff'); stock.box('brick',[s*(DOOR.half-0.1),FLOOR+0.05,-T-0.84],[0.2,0.09,0.1],'#a4624a'); }
}

// Six columns with a gable, and the steps up to them.
function porch(kit) {
  const { stock } = kit, top = 6.85, out = PORCH.deep, mid = out/2; stock.at();
  stock.box('concrete',[0,FLOOR/2,mid],[2*PORCH.half,FLOOR,out],'#a59f92'); for (let i=0;i<STEPS.count-1;i++) { const y = FLOOR*(STEPS.count-1-i)/STEPS.count, z = STEPS.from+STEPS.run*(i+0.5); stock.box('concrete',[0,y/2,z],[2*STEPS.half,y,STEPS.run+0.02],i%2 ? '#9c968a' : '#a8a295'); }
  for (const s of [-1,1]) { stock.box('plaster',[s*(STEPS.half+PORCH.half)/2,0.55,2.6],[PORCH.half-STEPS.half,1.1,4.8],'#a9a190'); stock.box('concrete',[s*(STEPS.half+PORCH.half)/2,1.13,2.6],[PORCH.half-STEPS.half+0.12,0.08,4.92],'#a19b8d'); }
  for (const { x,z,r } of COLUMNS) { stock.box('plaster',[x,FLOOR+0.09,z],[2.35*r,0.18,2.35*r],WHITE); stock.add('column','plaster',[x,(FLOOR+0.18+top)/2,z],[2*r,top-FLOOR-0.18,2*r],WHITE); stock.box('plaster',[x,top-0.05,z],[2.4*r,0.14,2.4*r],WHITE); }
  stock.box('plaster',[0,top+0.36,mid+0.02],[2*PORCH.half-0.4,0.75,out-0.1],WHITE); stock.box('plaster',[0,top+0.8,mid+0.1],[2*PORCH.half+0.3,0.16,out+0.4],WHITE); stock.add('gable','plaster',[0,top+0.88,mid],[2*PORCH.half+0.2,2.1,out-0.2],OCHRE);
  const slope = Math.atan2(2.1,PORCH.half+0.1), long = Math.hypot(2.1,PORCH.half+0.1)+0.25; for (const s of [-1,1]) stock.box('plaster',[s*(PORCH.half+0.1)/2,top+2.02,mid+0.12],[long,0.2,out+0.44],WHITE,[0,0,-s*slope]);
  // The sheaf and the lyre in the gable, whitewashed so often that one has to know them.
  stock.add('ring','plaster',[0,top+1.68,out-0.08],[1.35,1.35,0.3],WHITE); for (const s of [-1,1]) { stock.bar('plaster',[s*0.1,top+1.35,out-0.06],[s*0.27,top+2.02,out-0.06],0.07,WHITE,'tube'); stock.bar('plaster',[s*0.55,top+1.05,out-0.08],[s*1.9,top+1.3,out-0.08],0.12,WHITE); } stock.bar('plaster',[-0.28,top+2.0,out-0.06],[0.28,top+2.0,out-0.06],0.06,WHITE,'tube');
  board(kit,[0,top+0.36,out-0.02],[12.5,0.6],(c,w,h)=>{ c.fillStyle = WHITE; c.fillRect(0,0,w,h); c.fillStyle = '#7a5a3a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '30px'; c.font = font(h*0.8); c.fillText('CASA DE CULTURĂ',w/2,h*0.55,w*0.96); },{ dots:160 });
  // Two lanterns on the wall, and a string of painted bulbs from column to column.
  for (const s of [-1,1]) { stock.box('metal',[s*5.03,FLOOR+3.55,0.16],[0.06,0.5,0.3],'#2c2b29'); stock.add('ball','bulb',[s*5.03,FLOOR+3.35,0.34],[0.26,0.32,0.26],'#fff0d2',undefined,[LINE,0,0,0]); }
  let n = 0; COLUMNS.slice(1).forEach((b,i)=>{ const a = COLUMNS[i], many = Math.round((b.x-a.x)/0.36); let last; for (let k=0;k<=many;k++) { const t = k/many, p = [a.x+(b.x-a.x)*t,top-0.55-1.1*t*(1-t),out-0.05]; if (last) stock.bar('tar',last,p,0.012,'#141312'); if (k && k<many) stock.add('ball','string',[p[0],p[1]-0.05,p[2]],[0.06,0.085,0.06],'#ffffff',undefined,[n%4,n++,0,0]); last = p; } });
}

// The letters, as somebody bent them from glass: strokes in a box one high, as points and arcs [x, y, radius, from, to].
const arc = (x,y,rx,ry,from,to) => Array.from({ length:13 },(_,i)=>{ const a = (from+(to-from)*i/12)*Math.PI; return [x+rx*Math.cos(a),y+ry*Math.sin(a)]; });
const GLYPHS = { D:[[[0,0],[0,1],...arc(0.16,0.5,0.42,0.5,0.5,-0.5),[0,0]]],I:[[[0.05,0],[0.05,1]]],S:[[...arc(0.29,0.75,0.27,0.25,0.15,1.5),...arc(0.29,0.25,0.29,0.25,0.5,-0.85)]],C:[arc(0.34,0.5,0.34,0.5,0.28,1.72)],O:[arc(0.36,0.5,0.36,0.5,0.5,2.5)],T:[[[0,1],[0.6,1]],[[0.3,1],[0.3,0]]],E:[[[0.5,1],[0,1],[0,0],[0.5,0]],[[0,0.52],[0.42,0.52]]],A:[[[0,0],[0.32,1],[0.64,0]],[[0.11,0.33],[0.53,0.33]]] };
const WIDE = { D:0.6,I:0.12,S:0.58,C:0.6,O:0.72,T:0.6,E:0.52,A:0.64 };
export const NEON = 'DISCOTECA';
function neon(scene) {
  const high = 1, gap = 0.17, tubes = [], long = [...NEON].reduce((n,c)=>n+WIDE[c]*high+gap,-gap), y = 5.05, z = PORCH.deep-0.06; let x = -long/2;
  for (const c of NEON) { for (const line of GLYPHS[c]) { const path = new THREE.CurvePath(), points = line.map(([a,b])=>new THREE.Vector3(x+a*high,y+b*high,z)); for (let i=1;i<points.length;i++) if (points[i].distanceTo(points[i-1])>1e-4) path.add(new THREE.LineCurve3(points[i-1],points[i])); tubes.push(new THREE.TubeGeometry(path,Math.max(6,2*line.length+6),0.032,6)); } x += WIDE[c]*high+gap; }
  const sign = new THREE.Mesh(mergeGeometries(tubes),more().neon); sign.name = 'neon'; scene.add(sign);
  // The frame it is tied to, from one column to the other.
  const stock = new Stock({ metal:surface({ rough:0.5,metal:0.4,age:'paint *= 0.7+0.4*cloud(at*5.0);' }) }); for (const up of [y+0.12,y+high-0.12]) stock.bar('metal',[-long/2-0.25,up,z-0.07],[long/2+0.25,up,z-0.07],0.035,'#3a3936'); for (let k=0;k<=8;k++) stock.bar('metal',[-long/2+long*k/8,y-0.05,z-0.07],[-long/2+long*k/8,y+high+0.05,z-0.07],0.025,'#3a3936'); stock.build(scene);
}

function square(kit) {
  const { stock,scene } = kit, { x,z,step,half,tall,seat } = PLINTH; stock.at();
  // Granite in two steps and a block, with the holes of the letters and of what stood on it.
  stock.box('concrete',[x,seat/2,z],[step,seat,step],'#8b8379'); stock.box('concrete',[x,seat+0.16,z],[step-0.95,0.32,step-0.95],'#7d766d'); stock.box('concrete',[x,seat+0.32+tall/2,z],[2*half,tall,2*half],'#6e5a52'); stock.box('concrete',[x,seat+0.36+tall,z],[2*half+0.24,0.16,2*half+0.24],'#7d6a60'); for (const s of [-1,1]) stock.bar('metal',[x+s*0.3,seat+tall+0.4,z],[x+s*0.28,seat+tall+0.62,z+0.03],0.035,'#5a3a24');
  board(kit,[x,seat+1.55,z+half+0.012],[1.2,0.5],(c,w,h)=>{ c.fillStyle = '#6e5a52'; c.fillRect(0,0,w,h); c.fillStyle = '#4c3d37'; const pick = seeded(7); for (let i=0;i<5;i++) for (const [a,b] of [[0.12,0.3],[0.12,0.72],[0.82,0.5]]) { c.beginPath(); c.arc(w*(0.1+0.17*i+0.12*a),h*b+4*pick(),h*0.026,0,7); c.fill(); } });
  for (const p of POSTS) { stock.add('cone','concrete',[p.x,3.5,p.z],[0.26,7,0.26],'#a5a094'); stock.bar('metal',[p.x,6.8,p.z],[p.x,7.1,p.z-1.2],0.06,'#6e6b63'); stock.box('metal',[p.x,7.11,p.z-1.2],[0.32,0.14,0.42],'#77746c'); stock.add('ball','bulb',[p.x,7.01,p.z-1.2],[0.24,0.16,0.3],'#fff0d2',undefined,[LINE,0,0,0]); }
  for (const b of BENCHES) { stock.at(b.x,b.z,b.turn); PROPS.bench.draw(stock,PROPS.bench.colour); } stock.at(); bin(stock,-4.7,20.6); bin(stock,9.4,3.6); bin(stock,-9.4,6.4);
  for (const { x,z,turn,colour } of PARKED) { const car = saloon(colour); car.position.set(x,0,z); car.rotation.y = turn; scene.add(car); }
  // The board with what is on. It was painted in the room of the Young Naturalists, with everything they had.
  stock.at(BOARD.x,BOARD.z,BOARD.turn); for (const s of [-1,1]) stock.bar('oldpaint',[s*(BOARD.w/2+0.06),0,0],[s*(BOARD.w/2+0.06),2.75,0],0.09,'#4f6b58','tube'); stock.box('oldpaint',[0,1.75,-0.03],[BOARD.w,1.7,0.05],'#4f6b58'); stock.box('metal',[0,2.76,0.06],[BOARD.w+0.4,0.04,0.4],'#6d6a62',[0.18,0,0]);
  board(kit,[0,1.75,0.004],[BOARD.w-0.12,1.58],poster,{ dots:340,rough:0.95,lit:0.42,line:LINE }); stock.box('metal',[0,2.7,0.2],[1.5,0.05,0.09],'#4c4a45'); stock.box('bulb',[0,2.672,0.2],[1.4,0.015,0.05],'#fff0d2',undefined,[LINE,0,0,0]);
  for (const s of [-1,1]) { stock.at(); for (let x=W+0.1;x<W+5.8;x+=0.13) stock.bar('oldpaint',[s*x,0.08,-0.05],[s*x,1.65,-0.05],0.018,'#3f4a44'); for (const y of [0.2,1.5]) stock.bar('oldpaint',[s*W,y,-0.05],[s*(W+5.9),y,-0.05],0.035,'#3f4a44'); }
  const pick = seeded(41); for (let i=0;i<70;i++) { const x = -9+18*pick(), z = 3.6+22*pick()**1.4; stock.box(pick()<0.5 ? 'paint' : 'linen',[x,z<5 ? FLOOR+0.012-FLOOR*Math.max(0,Math.ceil((z-STEPS.from)/STEPS.run))/STEPS.count : 0.014,z],pick()<0.6 ? [0.07,0.006,0.012] : [0.05+0.1*pick(),0.004,0.04+0.08*pick()],['#c9c2ac','#b9742f','#a3271c','#d8d3c6'][i%4],[0,6*pick(),0]); }
}
function poster(c,w,h) {
  const pick = seeded(1995), text = (t,x,y,px,ink,tilt = 0,face = '"Marker Felt","Comic Sans MS","Segoe Print",cursive') => { c.save(); c.translate(x*w,y*h); c.rotate(tilt); c.font = `700 ${px*h}px ${face}`; c.lineWidth = px*h*0.12; c.strokeStyle = '#17131c'; c.strokeText(t,0,0); c.fillStyle = ink; c.fillText(t,0,0); c.restore(); };
  const sky = c.createLinearGradient(0,0,w,h); sky.addColorStop(0,'#2b1b52'); sky.addColorStop(0.55,'#6d1f5c'); sky.addColorStop(1,'#a8322f'); c.fillStyle = sky; c.fillRect(0,0,w,h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (let i=0;i<11;i++) { c.fillStyle = ['#e8c33a30','#3fc7c930','#e0559a30'][i%3]; c.beginPath(); c.moveTo(0.5*w,0.16*h); const a = 0.28*i+0.15; c.lineTo(0.5*w+1.5*w*Math.cos(a),0.16*h+1.5*w*Math.sin(a)); c.lineTo(0.5*w+1.5*w*Math.cos(a+0.14),0.16*h+1.5*w*Math.sin(a+0.14)); c.fill(); }
  c.fillStyle = '#d9dde2'; c.beginPath(); c.arc(0.5*w,0.15*h,0.11*h,0,7); c.fill(); c.strokeStyle = '#59606b'; c.lineWidth = 0.006*h; for (let i=-3;i<=3;i++) { c.beginPath(); c.ellipse(0.5*w,0.15*h,Math.abs(i)*0.035*h,0.11*h,0,0,7); c.stroke(); c.beginPath(); c.moveTo(0.5*w-0.11*h,(0.15+i*0.03)*h); c.lineTo(0.5*w+0.11*h,(0.15+i*0.03)*h); c.stroke(); }
  for (let i=0;i<26;i++) { const x = pick()*w, y = pick()*0.4*h, r = (0.008+0.014*pick())*h; c.fillStyle = '#f2e6b8'; c.beginPath(); for (let k=0;k<8;k++) c.lineTo(x+(k%2 ? 0.35 : 1)*r*Math.cos(k*Math.PI/4),y+(k%2 ? 0.35 : 1)*r*Math.sin(k*Math.PI/4)); c.fill(); }
  text('DISCOTECA',0.5,0.43,0.21,'#ffe14a',-0.035); text('ДИСКОТЕКА',0.5,0.6,0.1,'#6fe3e0',0.012); text('vineri și sîmbătă',0.5,0.75,0.12,'#f4efe2'); text('de la ora 20',0.5,0.89,0.11,'#ff9ac2',0.01);
}

// A round dance under the sun, in pieces of glass and tile, with a vine around it.
function mosaic(c,w,h) {
  const pick = seeded(1974), n = 84, m = Math.round(n*h/w), small = document.createElement('canvas'); small.width = n; small.height = m; const s = small.getContext('2d',{ willReadFrequently:true });
  s.fillStyle = '#2f5d7c'; s.fillRect(0,0,n,m); for (let i=0;i<24;i++) { s.fillStyle = i%2 ? '#d9a23c' : '#c56a2c'; s.beginPath(); s.moveTo(n/2,m*0.36); s.arc(n/2,m*0.36,n,i*Math.PI/12,(i+1)*Math.PI/12); s.fill(); } s.fillStyle = '#f0d27a'; s.beginPath(); s.arc(n/2,m*0.36,11,0,7); s.fill(); s.fillStyle = '#4c7a45'; s.beginPath(); s.ellipse(n/2,m*1.08,n*0.62,m*0.3,0,0,7); s.fill();
  // He, she, he, she, he: hand in hand, and one foot in the air.
  for (let i=0;i<5;i++) { const x = n*(0.16+0.17*i), y = m*0.44+(i%2)*1.5, her = i%2; s.lineWidth = 2; s.strokeStyle = '#efe6d2'; if (i<4) { s.beginPath(); s.moveTo(x+2,y+7); s.lineTo(x+n*0.085,y+3); s.lineTo(x+n*0.17-2,y+7); s.stroke(); } s.fillStyle = '#e2b48c'; s.fillRect(x-2,y-1,4,5); s.fillStyle = her ? '#a5342c' : '#2a2320'; s.fillRect(x-2.5,y-3,5,3); s.fillStyle = '#efe6d2'; s.fillRect(x-3,y+4,6,9); s.fillStyle = her ? '#1f1c1c' : '#a5342c'; s.fillRect(x-3,y+12,6,2);
    if (her) { s.fillStyle = '#7a1f2c'; s.beginPath(); s.moveTo(x-3,y+14); s.lineTo(x+3,y+14); s.lineTo(x+7,y+25); s.lineTo(x-7,y+25); s.fill(); } else { s.strokeStyle = '#efe6d2'; s.lineWidth = 2.4; s.beginPath(); s.moveTo(x-1.5,y+14); s.lineTo(x-2,y+27); s.moveTo(x+1.5,y+14); s.lineTo(x+5,y+20); s.lineTo(x+4,y+25); s.stroke(); } }
  for (const y of [2,m-3]) for (let x=1;x<n;x+=6) { s.fillStyle = '#35613a'; s.fillRect(x,y-1,4,3); s.fillStyle = '#5a2a5e'; s.fillRect(x+4,y,2,2); }
  const { data } = s.getImageData(0,0,n,m), k = w/n; c.fillStyle = '#8d877a'; c.fillRect(0,0,w,h); for (let j=0;j<m;j++) for (let i=0;i<n;i++) { if (pick()<0.012) continue; const q = 4*(j*n+i), v = 0.78+0.4*pick(); c.fillStyle = `rgb(${data[q]*v},${data[q+1]*v},${data[q+2]*v})`; c.save(); c.translate((i+0.5)*k,(j+0.5)*k); c.rotate(0.24*(pick()-0.5)); c.fillRect(-0.44*k,-0.44*k,0.86*k,0.86*k); c.restore(); }
}

// Tiles, oil paint to the shoulder, a counter for coats, and two ways into the hall behind curtains.
function foyer(kit) {
  const { stock } = kit, { half:R,near:N,far:F,tall:H } = FOYER, y = FLOOR, mid = (N+F)/2, deep = N-F; stock.at(0,0,0,y);
  stock.box('tiles',[0,-0.05,mid],[2*R,0.1,deep+0.9],'#a89a86'); stock.box('ceiling',[0,H+0.05,mid],[2*R,0.1,deep],'#cfc8b6'); for (const s of [-1,1]) { stock.box('inwall',[s*(R-0.01),H/2,mid],[0.04,H,deep],'#d8cdb0'); stock.box('inwall',[s*(R+DOOR.half)/2,H/2,N-0.01],[R-DOOR.half,H,0.04],'#d8cdb0'); }
  stock.box('inwall',[0,(H+DOOR.tall)/2,N-0.01],[2*DOOR.half,H-DOOR.tall,0.04],'#d8cdb0'); let from = -R; for (const p of [...PASSAGES,{ x:R,half:0 }]) { const to = p.x-p.half; stock.box('inwall',[(from+to)/2,H/2,F-0.2],[to-from,H,0.4],'#d8cdb0'); from = p.x+p.half; if (p.half) stock.box('inwall',[p.x,(H+p.tall)/2,F-0.2],[2*p.half,H-p.tall,0.4],'#d8cdb0'); }
  for (const { x,half,tall } of PASSAGES) {
    for (const s of [-1,1]) { stock.box('inwood',[x+s*(half+0.07),tall/2,F+0.03],[0.14,tall,0.08],'#6a4428'); stock.add('folds','velvet',[x+s*(half-0.2),tall/2+0.02,F-0.2],[0.42,tall-0.04,0.12],'#6e1420'); } stock.box('inwood',[x,tall+0.07,F+0.03],[2*half+0.28,0.14,0.08],'#6a4428');
    board(kit,[x,tall+0.42,F+0.012],[1.3,0.34],(c,w,h)=>{ c.fillStyle = '#5a1a20'; c.fillRect(0,0,w,h); c.fillStyle = '#e6d9ae'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '8px'; c.font = font(h*0.62); c.fillText('SALA',w/2,h*0.54); },{ lit:0.5,line:SHOP });
  }
  // Three glass bowls hang from the ceiling, and one of them has been dark for years.
  for (const [x,on] of [[-5,SHOP],[0,SHOP],[5,15]]) { stock.bar('metal',[x,H,mid],[x,H-0.75,mid],0.025,'#8d8d86'); stock.add('ball','bowl',[x,H-0.85,mid],[0.52,0.3,0.52],'#ffffff',undefined,[on,0,0,0]); }
  // The coats: a counter with a flap, and behind it as many as there are people in the hall.
  const { x,near,far,d } = CLOAKS, long = near-far, cz = (near+far)/2; stock.box('inwood',[x,0.5,cz],[d-0.12,1,long],'#6a4428'); stock.box('inwood',[x-0.03,1.03,cz],[d,0.05,long+0.1],'#8a5a34'); stock.box('inwall',[8,H/2,far-0.4],[3.4,H,0.08],'#d8cdb0');
  const pick = seeded(812), tones = ['#26407c','#33343c','#4a3b30','#6e1f2c','#4c5238','#1c1816','#7a4a28','#5a3f6b','#2f5a52','#7d8790']; for (const [rail,n] of [[8.3,16],[9.1,17]]) { stock.bar('metal',[rail,1.75,near-0.2],[rail,1.75,far-0.1],0.03,'#8d8d86','tube'); for (const s of [near-0.2,cz,far-0.1]) stock.bar('metal',[rail,0,s],[rail,1.75,s],0.03,'#8d8d86','tube'); for (let i=0;i<n;i++) { const h = 0.85+0.3*pick(), tone = tones[Math.floor(pick()*tones.length)], cx = rail+0.04*(pick()-0.5), z = near-0.35-(long-0.4)*i/n; stock.add('coat','wool',[cx,1.68-h/2,z],[0.5,h,0.17],tone,[0,0.12*(pick()-0.5),0.03*(pick()-0.5)]); } }
  board(kit,[8,2.75,far-0.35],[1.7,0.34],(c,w,h)=>{ c.fillStyle = '#d9d3c3'; c.fillRect(0,0,w,h); c.fillStyle = '#23262d'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '6px'; c.font = font(h*0.58); c.fillText('GARDEROBĂ',w/2,h*0.54,w*0.94); });
  // A radiator, the mosaic that every house of culture was given when it opened, and what one can learn here on a weekday.
  for (let i=0;i<14;i++) stock.box('inpaint',[-R+0.14,0.42,-1.6-0.075*i],[0.12,0.6,0.055],'#cfc9ba'); for (const s of [-1,1]) stock.box('inwood',[s*2.13,2.05,F+0.02],[0.07,2.52,0.06],'#4a2c1a'); for (const s of [-1,1]) stock.box('inwood',[0,2.05+s*1.23,F+0.02],[4.33,0.07,0.06],'#4a2c1a'); board(kit,[0,2.05,F+0.015],[4.2,2.4],mosaic,{ dots:170,rough:0.35 });
  board(kit,[3.5,1.95,F+0.015],[1.5,1.1],(c,w,h)=>{ c.fillStyle = '#7a2a22'; c.fillRect(0,0,w,h); c.fillStyle = '#efe6cf'; for (let i=0;i<8;i++) { c.fillRect(w*(0.06+0.235*(i%4)),h*(0.26+0.36*(i>>2)),w*0.19,h*0.3); } c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(h*0.13); c.fillText('CERCURI',w/2,h*0.14); c.fillStyle = '#23262d'; c.font = font(h*0.05); ['dansuri','teatru','șah','cusut','acordeon','radio','foto','naturaliști'].forEach((t,i)=>c.fillText(t,w*(0.155+0.235*(i%4)),h*(0.41+0.36*(i>>2)))); });
  stock.at();
}
