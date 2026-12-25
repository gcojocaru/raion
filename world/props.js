// Things that can be put anywhere in the yard. Each one is drawn around its own middle. `places.js` says where they stand,
// and the editor (tools/editor.js) offers whatever is listed here.
import * as THREE from 'three';
import { Stock, surface } from './stock.js';
import { saloon } from './street.js';
import { seeded } from './geom.js';
import { ROW } from './depot-plan.js';

const red = '#a8392b', blue = '#2f5f86', yellow = '#c79a2e', green = '#4c7350';

export function crate(stock,x,y,z,turn) {
  for (let k=0;k<3;k++) for (const s of [-1,1]) stock.box('wood',[x+s*0.2*Math.sin(turn),y+0.06+0.1*k,z+s*0.2*Math.cos(turn)],[0.56,0.08,0.015],'#9a7a50',[0,turn,0]);
  for (let k=0;k<2;k++) for (const s of [-1,1]) stock.box('wood',[x+s*0.27*Math.cos(turn),y+0.08+0.14*k,z-s*0.27*Math.sin(turn)],[0.015,0.1,0.4],'#8c6d45',[0,turn,0]);
}
export function bin(stock,x,z) { stock.add('cone','oldpaint',[x,0.4,z],[0.42,0.62,0.42],'#4b5f58',[Math.PI,0,0]); stock.add('tube','metal',[x,0.05,z],[0.2,0.1,0.2],'#55524c'); }
// The height, the paint and the front of each garage of a row, from the left. The depot behind three of the first row has the same paint inside (depot.js).
const rowOf = (count,seed) => { const pick = seeded(seed); return Array.from({ length:count },()=>({ h:2.25+0.18*pick(),tone:['#5d6b52','#7a4a33','#6d7276','#4f6468','#8a6a42','#7b7567'][Math.floor(pick()*6)],f:2.75+0.15*pick() })); };
export const GARAGES = rowOf(ROW.count,8);
// A row of garages of sheet iron around the middle, the doors along +z. Gives back where a crow can sit above each door, [across, high, ahead].
export function garages(stock,count,seed) {
  const roofs = [];
  for (const [i,{ h,tone,f }] of rowOf(count,seed).entries()) {
    const x = (i-(count-1)/2)*ROW.wide;
    stock.box('sheet',[x,h/2,f-2.8],[3.05,h,5.5],tone); stock.box('oldpaint',[x,h+0.05,f-2.75],[3.14,0.1,5.7],'#4a4640',[0.02,0,0]); roofs.push([x,h+0.05,f-0.2]);
    for (const s of [-1,1]) { stock.box('sheet',[x+s*0.66,h/2-0.02,f+0.0],[1.28,h-0.2,0.07],tone);
      // Angle iron welded around each leaf and across it, and hinges as thick as a wrist.
      const tall = h-0.24, mid = h/2-0.02; for (const e of [-1,1]) stock.box('metal',[x+s*0.66+e*0.605,mid,f+0.045],[0.05,tall,0.02],'#4b4841'); for (const y of [mid-tall/2+0.025,mid,mid+tall/2-0.025]) stock.box('metal',[x+s*0.66,y,f+0.044],[1.2,0.05,0.02],'#4b4841');
      for (const y of [0.42,h-0.46]) { stock.bar('metal',[x+s*1.315,y-0.09,f+0.06],[x+s*1.315,y+0.09,f+0.06],0.05,'#3d3a35','tube'); stock.box('metal',[x+s*1.2,y,f+0.058],[0.2,0.06,0.012],'#3d3a35'); }
      for (let k=0;k<5;k++) stock.box('tar',[x+s*0.66+(k-2)*0.05,h-0.5,f+0.036],[0.022,0.09,0.003],'#0b0a09');
    }
    // A bar across both leaves, and the padlock under half a tin against the rain.
    stock.box('metal',[x,1.12,f+0.066],[0.52,0.05,0.012],'#3a3733'); stock.box('metal',[x+0.12,1.03,f+0.085],[0.075,0.07,0.03],'#6a5d3c'); stock.add('ring','metal',[x+0.12,1.085,f+0.085],[0.075,0.09,0.05],'#77746c'); stock.box('metal',[x+0.12,1.15,f+0.09],[0.15,0.01,0.06],'#6d6a62',[0.3,0,0]);
  }
  return roofs;
}

function bench(stock,tone) {
  for (const s of [-0.7,0.7]) stock.box('concrete',[s,0.21,0],[0.12,0.42,0.42],'#8d887d');
  for (let k=0;k<3;k++) stock.box('wood',[0,0.45,-0.15+0.15*k],[1.9,0.045,0.12],tone);
  for (const s of [-0.7,0.7]) stock.bar('oldpaint',[s,0.4,-0.2],[s,0.95,-0.32],0.05,'#4a4742');
  for (let k=0;k<2;k++) stock.box('wood',[0,0.68+0.18*k,-0.255-0.04*k],[1.9,0.12,0.035],tone,[-0.21,0,0]);
}

function swings(stock) {
  for (const s of [-1,1]) for (const d of [-1,1]) stock.bar('oldpaint',[1.7*s,0,0.75*d],[1.7*s,2.3,0],0.07,blue,'tube');
  stock.bar('oldpaint',[-1.7,2.3,0],[1.7,2.3,0],0.07,blue,'tube');
}
// The two seats hang on chains and turn about the bar (see play.js). What moves takes its grain from its own faces, or it would swim.
export const SWING = { bar:2.28,seat:0.5,at:[-0.75,0.75] };
function seats() {
  const all = new THREE.Group(), long = SWING.bar-SWING.seat, mesh = (shape,look) => { const m = new THREE.Mesh(shape,surface(look)); m.castShadow = m.receiveShadow = true; return m; };
  all.name = 'seats'; all.userData.seats = SWING.at.map(x=>{
    const seat = new THREE.Group(); seat.position.set(x,SWING.bar,0); all.add(seat);
    for (const s of [-0.27,0.27]) seat.add(mesh(new THREE.CylinderGeometry(0.009,0.009,long,6).translate(s,-long/2,0),{ rough:0.5,metal:0.55,color:'#6b665c',age:'paint *= 0.75+0.35*step(0.4,fract(vFace.y*60.0));' }));
    seat.add(mesh(new THREE.BoxGeometry(0.62,0.04,0.24).translate(0,-long-0.02,0),{ rough:0.8,color:red,age:`at = vFace*vec2(0.62,0.24); paint *= 0.7+0.5*grain(at*vec2(4.0,90.0));
      paint = mix(paint,vec3(0.19,0.15,0.11)*(0.6+0.7*grain(at*vec2(4.0,120.0))),smoothstep(0.45,0.6,cloud(at*vec2(6.0,14.0))));` }));
    return seat;
  });
  return all;
}

function slide(stock) {
  for (const s of [-0.3,0.3]) { stock.bar('oldpaint',[s,0,-1.3],[s,2.6,-0.75],0.05,red,'tube'); stock.bar('oldpaint',[s,1.75,-0.8],[s*1.1,0.22,2.2],0.05,yellow,'tube'); stock.bar('oldpaint',[s,0,-0.1],[s,1.4,-0.1],0.05,red,'tube'); }
  for (let k=0;k<6;k++) stock.bar('oldpaint',[-0.3,0.28*(k+1),-1.3+0.059*(k+1)],[0.3,0.28*(k+1),-1.3+0.059*(k+1)],0.03,red);
  stock.box('metal',[0,0.97,0.7],[0.58,0.02,3.38],'#a5a49c',[0.47,0,0]);
}

// A painted globe to climb.
function globe(stock) {
  for (let k=0;k<6;k++) for (let i=0;i<8;i++) { const p = i => { const a = Math.PI*(0.02+0.118*i), b = k*Math.PI/6; return [1.5*Math.cos(a)*Math.cos(b),1.5*Math.sin(a),1.5*Math.cos(a)*Math.sin(b)]; }; stock.bar('oldpaint',p(i),p(i+1),0.04,[red,yellow,blue][k%3]); }
  for (const y of [0.55,1.05,1.36]) for (let i=0;i<14;i++) { const r = Math.sqrt(2.25-y*y), a = i*Math.PI/7; stock.bar('oldpaint',[r*Math.cos(a),y,r*Math.sin(a)],[r*Math.cos(a+Math.PI/7),y,r*Math.sin(a+Math.PI/7)],0.035,green); }
}

// The sandpit under its mushroom.
function sandpit(stock) {
  for (const [x,z,w,d] of [[0,-1.3,2.8,0.22],[0,1.3,2.8,0.22],[-1.3,0,0.22,2.6],[1.3,0,0.22,2.6]]) stock.box('wood',[x,0.14,z],[w,0.28,d],x ? blue : red);
  stock.box('roof',[0,0.09,0],[2.4,0.1,2.4],'#a58d62'); stock.bar('oldpaint',[0,0,0],[0,2.1,0],0.13,'#d6cfbd','tube');
  stock.add('ball','oldpaint',[0,2.05,0],[2.1,0.7,2.1],red); for (let i=0;i<9;i++) stock.add('ball','oldpaint',[0.75*Math.cos(2.4*i)*(0.5+0.05*i),2.32-0.012*i,0.75*Math.sin(2.4*i)*(0.5+0.05*i)],[0.2,0.09,0.2],'#d9d3c3');
}

// Old tyres, half buried and painted.
function tyres(stock) { for (let i=0;i<9;i++) stock.add('ring','rubber',[-4+1.02*i,0.06,0.25*Math.sin(i)],[0.72,0.72,0.72],['#8c3a30','#b59a45','#3e5f78','#b7b2a4'][i%4]); }

// The frame for beating carpets.
function carpet(stock) {
  for (const s of [-1.6,1.6]) stock.bar('oldpaint',[s,0,0],[s,2.1,0],0.08,'#5e6b6d','tube'); stock.bar('oldpaint',[-1.6,2.1,0],[1.6,2.1,0],0.07,'#5e6b6d','tube');
}
// The carpet itself is one sheet over the bar, the long side in front. `userData.hang(push)` moves it: `push(x,h)` is how far it is off
// its place at x, h metres below the bar.
export const CARPET = { x:0.1,bar:2.1,front:1.62,back:0.7 };
function sheet(colour,materials) {
  const { x:middle,bar,front,back } = CARPET, r = 0.05, over = Math.PI*r, long = front+over+back, g = new THREE.PlaneGeometry(2.3,long,28,44), at = g.attributes.position, all = new THREE.Group(), rest = [];
  for (let i=0;i<at.count;i++) {
    const s = at.getY(i)+long/2-front, turn = Math.min(Math.PI,Math.max(0,s/r)), h = s<0 ? -s : Math.max(0,s-over);
    at.setXYZ(i,at.getX(i)+middle,bar-h+r*Math.sin(turn),r*Math.cos(turn)); rest.push([at.getX(i),h,at.getZ(i)]);
  }
  const mesh = new THREE.Mesh(g,materials.carpet); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; all.add(mesh); all.name = 'carpet';
  all.userData.hang = push => { rest.forEach(([x,h,z],i)=>at.setZ(i,z+push(x,h))); at.needsUpdate = true; g.computeVertexNormals(); };
  g.computeVertexNormals(); return all;
}

function washing(stock) {
  const pick = seeded(19);
  for (const s of [-4,4]) { stock.bar('oldpaint',[s,0,0],[s,2.15,0],0.09,'#6b6f63','tube'); stock.bar('oldpaint',[s,2.1,-0.75],[s,2.1,0.75],0.06,'#6b6f63','tube'); }
  for (const d of [-0.65,0.65]) { stock.bar('metal',[-4,2.12,d],[0,2.03,d],0.01,'#8b887f'); stock.bar('metal',[0,2.03,d],[4,2.12,d],0.01,'#8b887f'); }
  for (let at=-3.5;at<3;) { const w = 0.5+1.2*pick(), h = 0.6+0.85*pick(), d = pick()<0.5 ? -0.65 : 0.65; stock.add('cloth','linen',[at+w/2,2.05-h/2,d],[w,h,0.02],['#d8d5ca','#b9c4cb','#d6cdb4','#b98f88','#cfd2cf'][Math.floor(pick()*5)],[0.06*(pick()-0.5),0,0.01],[pick(),1,0,0]); at += w+0.15+0.6*pick(); }
}

// A motor out of its car, on a crate, in the oil it has lost.
function motor(stock) {
  stock.add('tube','tar',[0.12,0.004,0.1],[0.95,0.008,0.7],'#12100e'); crate(stock,0,0,0,0);
  stock.box('metal',[0,0.47,0],[0.5,0.3,0.28],'#565a5b'); stock.box('metal',[0,0.655,0],[0.47,0.08,0.22],'#7c7d78'); stock.box('oldpaint',[0,0.73,0],[0.42,0.08,0.15],'#7a3326');
  stock.add('tube','metal',[-0.28,0.45,0],[0.2,0.05,0.2],'#4a4b48',[0,0,Math.PI/2]); stock.add('tube','metal',[-0.28,0.64,0.02],[0.11,0.05,0.11],'#4a4b48',[0,0,Math.PI/2]);
  for (let k=0;k<4;k++) { const x = -0.165+0.11*k; stock.add('thin','oldpaint',[x,0.69,0.125],[0.022,0.09,0.022],'#d8d2c2',[0.5,0,0]); stock.bar('metal',[x,0.62,-0.11],[x*0.5,0.45,-0.2],0.04,'#5b3a2a'); }
  stock.bar('metal',[-0.1,0.45,-0.2],[0.3,0.4,-0.2],0.055,'#5b3a2a'); stock.add('tube','oldpaint',[0.16,0.42,0.19],[0.1,0.13,0.1],'#b5652a',[Math.PI/2,0,0]);
}

// A table for dominoes between two benches, all of it on pipes let into the ground. The last game is still on it.
function table(stock,tone) {
  stock.box('wood',[0,0.755,0],[1.5,0.045,0.78],tone); for (const s of [-0.6,0.6]) { stock.bar('oldpaint',[s,0,0],[s,0.74,0],0.06,'#4a4742','tube'); stock.bar('oldpaint',[s,0.72,-0.34],[s,0.72,0.34],0.035,'#4a4742'); }
  for (const s of [-0.74,0.74]) { stock.box('wood',[0,0.45,s],[1.5,0.045,0.26],tone); for (const e of [-0.55,0.55]) stock.bar('oldpaint',[e,0,s],[e,0.44,s],0.05,'#4a4742','tube'); }
  let [x,z,way] = [-0.42,0.08,0]; for (let k=0;k<13;k++) { if (k===5 || k===9) { way += Math.PI/2; z -= 0.03; } x += 0.062*Math.cos(way); z -= 0.062*Math.sin(way); stock.box('roof',[x,0.784,z],[0.052,0.011,0.026],'#d3cebf',[0,way+(k%4===2 ? Math.PI/2 : 0),0]); }
  for (const [u,w,t] of [[0.34,0.2,0.4],[0.4,0.16,1.3],[0.31,0.13,2.2],[0.46,0.22,0.9]]) stock.box('roof',[u,0.784,w],[0.052,0.011,0.026],'#1c1b1a',[0,t,0]);
  // The tin for the ends, and a glass that nobody has taken home.
  stock.add('tube','metal',[-0.5,0.805,-0.2],[0.085,0.055,0.085],'#8d8a7f'); stock.add('tube','tar',[-0.5,0.834,-0.2],[0.076,0.004,0.076],'#3a3632'); stock.add('tube','metal',[0.56,0.82,-0.17],[0.062,0.085,0.062],'#b4b8b6');
}

// In November everybody pickles: a barrel with a stone on its lid, and the cabbages that still have to go in.
function cabbages(stock) {
  const pick = seeded(1112), x = -0.62, head = (x,y,z) => { const w = 0.2+0.05*pick(); stock.add('ball','roof',[x,y,z],[w,0.82*w,w],['#95a478','#a5ae8a','#83966a','#aeb394'][Math.floor(4*pick())],[pick(),6*pick(),pick()]); for (let k=0;k<3;k++) { const t = 2.1*k+pick(); stock.add('ball','roof',[x+0.4*w*Math.sin(t),y-0.17*w,z+0.4*w*Math.cos(t)],[1.05*w,0.03,0.95*w],['#71865a','#7f9166','#64794e'][k],[1.05,t,0]); } };
  for (let k=0;k<15;k++) { const t = k*Math.PI/7.5; stock.box('wood',[x+0.285*Math.sin(t),0.42,0.285*Math.cos(t)],[0.123,0.84,0.03],['#7c5f3c','#73573a','#856843'][k%3],[0,t,0]); }
  for (const y of [0.1,0.42,0.74]) stock.add('tube','metal',[x,y,0],[0.625,0.04,0.625],'#5a564d'); for (let k=0;k<4;k++) stock.box('wood',[x-0.18+0.12*k,0.82,0],[0.117,0.03,k%3 ? 0.53 : 0.4],'#9a8058'); stock.add('ball','roof',[x+0.03,0.92,0],[0.3,0.2,0.24],'#7d7a72',[0,0.5,0.1]);
  crate(stock,0.12,0,0.02,0.08); crate(stock,0.72,0,-0.06,-0.12); crate(stock,0.13,0.33,0,0.2);
  for (const [x,y,z] of [[-0.03,0.42,0.08],[0.24,0.42,-0.05],[0.1,0.56,0.02],[0.58,0.18,-0.12],[0.83,0.18,0.02],[0.7,0.32,-0.05],[0.5,0.11,0.42],[0.76,0.11,0.5],[1.12,0.1,0.2]]) head(x,y,z);
  // A basin of what is cut already, and the plank with the knife in it that does it.
  stock.add('tube','oldpaint',[-0.12,0.09,0.56],[0.5,0.18,0.5],'#c9cdd0'); stock.add('ball','roof',[-0.12,0.18,0.56],[0.46,0.11,0.46],'#c3c4a6'); stock.box('wood',[-0.02,0.24,0.52],[0.13,0.02,0.52],'#a08c5e',[0.1,0.7,0]); stock.box('metal',[-0.02,0.254,0.52],[0.1,0.006,0.03],'#a7a59c',[0.1,1,0]);
}

// Bald tyres that somebody still wants to do something with.
function pile(stock) { for (let k=0;k<3;k++) stock.add('ring','rubber',[0.05*Math.sin(k*4),0.09+0.17*k,0],[0.72,0.72,0.66],'#24221f',[Math.PI/2+0.04*Math.sin(k*5),0,k]); }

// A car that is not driven in winter, under a tarpaulin. `draw` is what holds it down, `model` the cloth.
const COVER = { long:4.35,wide:1.8 };
function weights(stock) { for (const [x,z,t] of [[-1.5,1.02,0.2],[0.2,1.06,-0.1],[1.6,1,0.4],[-1.1,-1.04,0.1],[0.9,-1.03,-0.3],[2.36,0.3,1.4],[-2.36,-0.2,1.7]]) stock.box('concrete',[x,0.05,z],[0.25,0.1,0.12],'#8d877b',[0,t,0]); for (const x of [-1.35,1.35]) for (const s of [-0.72,0.72]) stock.add('tube','tar',[x,0.3,s],[0.6,0.18,0.6],'#211f1d',[Math.PI/2,0,0]); }
function cover(colour) {
  const N = 48, M = 34, g = new THREE.PlaneGeometry(1,1,N,M), p = g.attributes.position, soft = (a,b,t) => { t = Math.min(1,Math.max(0,(t-a)/(b-a))); return t*t*(3-2*t); }, { long,wide } = COVER;
  for (let j=0;j<=M;j++) for (let i=0;i<=N;i++) {
    // Along the car the cloth goes over the bonnet, the roof and the boot, and across it down both sides to a hem that hangs in folds.
    const u = 2*i/N-1, v = 2*j/M-1, end = Math.max(0,(Math.abs(u)-0.86)/0.14), side = Math.max(0,(Math.abs(v)-0.55)/0.45), roof = 0.8+0.1*(1-u*u)+0.52*soft(-0.62,-0.34,u)*(1-soft(0.28,0.62,u)), down = Math.max(side,end), hem = 0.13+0.05*Math.sin(9*u+4*v)+0.03*Math.sin(23*u);
    const top = roof-0.05*(v/0.55)**2*(side ? 0 : 1)-0.02*Math.sin(11*u)*Math.sin(5*v), y = top+(hem-top)*down**1.15, fold = down*(0.045*Math.sin(17*u+3*v)+0.03*Math.sin(31*u+1)+0.035*Math.sin(15*v)), lean = 1-0.13*soft(0.85,1.3,y);
    p.setXYZ(j*(N+1)+i,(Math.min(0.86,Math.abs(u))/0.86*0.94+0.06*end+fold*0.3*end)*Math.sign(u)*long/2,y,(Math.min(0.55,Math.abs(v))/0.55*0.88*lean+0.12*side+fold*side)*Math.sign(v)*wide/2);
  }
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g,surface({ rough:0.72,color:colour,side:THREE.DoubleSide,age:`at = vFace*vec2(4.9,3.4); float crease = abs(grain(at*vec2(2.2,3.1))-0.5); paint *= 0.72+0.42*cloud(at*1.7); paint *= 1.0-0.35*smoothstep(0.05,0.0,crease);
    paint = mix(paint,vec3(0.07,0.055,0.04),0.6*smoothstep(0.55,0.72,cloud(at*0.8+5.0))); vec2 patch3 = abs(vFace-vec2(0.63,0.6)); if (max(patch3.x*4.9,patch3.y*3.4)<0.22) paint *= vec3(0.75,0.9,1.15); rough = mix(rough,0.35,wet*smoothstep(0.5,0.65,cloud(at*1.1+2.0)));` }));
  mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'cover'; return mesh;
}

// `draw` goes into the shared batches, `model` makes an object of its own, for what moves. Some have both. Only those with a `colour` can be repainted.
// Posts between 0.2 and 0.6 wide count as trees (see `crowns` in district.js).
export const PROPS = {
  bench:{ label:'Bench',colour:'#4b6b55',draw:bench,solids:[{ x:0,z:0,w:1.9,d:0.6,seat:true }] },
  bin:{ label:'Bin',draw:stock=>bin(stock,0,0),solids:[{ x:0,z:0,r:0.2 }] },
  crate:{ label:'Crate',draw:stock=>crate(stock,0,0,0,0),solids:[{ x:0,z:0,w:0.56,d:0.4 }] },
  car:{ label:'Car',colour:'#b9ac8a',model:saloon,solids:[{ x:0,z:0,w:4.2,d:1.7 }] },
  swings:{ label:'Swings',draw:swings,model:seats,solids:[{ x:0,z:0,w:3.6,d:1 }] },
  slide:{ label:'Slide',draw:slide,solids:[{ x:-0.11,z:0.63,w:0.9,d:3.6 }] },
  globe:{ label:'Climbing globe',draw:globe,solids:[{ x:0,z:0,r:1.5 }] },
  sandpit:{ label:'Sandpit',draw:sandpit,solids:[{ x:0,z:0,w:2.9,d:2.9 }] },
  tyres:{ label:'Row of tyres',draw:tyres,solids:[{ x:0,z:0,w:9,d:0.4 }] },
  carpet:{ label:'Carpet frame',draw:carpet,model:sheet,solids:[{ x:0,z:0,w:3.4,d:0.3 }] },
  washing:{ label:'Washing line',draw:washing,solids:[{ x:-4,z:0,r:0.15 },{ x:4,z:0,r:0.15 }] },
  motor:{ label:'Motor on a crate',draw:motor,solids:[{ x:0,z:0,w:0.6,d:0.45 }] },
  table:{ label:'Domino table',colour:'#5b6f52',draw:table,solids:[{ x:0,z:0,w:1.5,d:0.78 },{ x:0,z:-0.74,w:1.5,d:0.26 },{ x:0,z:0.74,w:1.5,d:0.26 }] },
  cabbages:{ label:'Cabbages and a barrel',draw:cabbages,solids:[{ x:0.15,z:0.05,w:2,d:0.8 }] },
  pile:{ label:'Pile of tyres',draw:pile,solids:[{ x:0,z:0,r:0.36 }] },
  covered:{ label:'Car under a tarpaulin',colour:'#6a6b52',draw:weights,model:cover,solids:[{ x:0,z:0,w:4.4,d:1.9 }] }
};

// What a prop blocks, in the yard's own coordinates.
export function footprint({ kind,x,z,turn }) {
  const c = Math.cos(turn), n = Math.sin(turn);
  return PROPS[kind].solids.map(s=>({ ...s,x:x+c*s.x+n*s.z,z:z-n*s.x+c*s.z,turn }));
}

// Where someone sits on the bench nearest to them, if there is one within reach: against its back, looking away from it.
export function seatNear(solids,x,z) {
  let best = null, reach = 1.3;
  for (const b of solids) if (b.seat) {
    const c = Math.cos(b.turn), n = Math.sin(b.turn), dx = x-b.x, dz = z-b.z, along = Math.max(-0.7,Math.min(0.7,c*dx-n*dz)), far = Math.hypot(c*dx-n*dz-along,n*dx+c*dz);
    if (far<reach) { reach = far; best = { x:b.x+c*along-0.07*n,z:b.z-n*along-0.07*c,turn:Math.atan2(-n,-c) }; }
  }
  return best;
}

// Shows a list of props. `loose` gives each its own object to be picked up and moved; otherwise they share batches.
export function createProps(scene,materials,solids) {
  const objects = new Map(); let mine = [];
  function remove(id) {
    const o = objects.get(id); if (!o) return;
    o.traverse(m=>{ if (!m.isMesh) return; m.geometry.dispose(); if (m.isInstancedMesh) m.dispose(); else m.material.dispose(); });
    o.removeFromParent(); objects.delete(id);
  }
  function put(id,object,look) { remove(id); object.userData.look = look; scene.add(object); objects.set(id,object); return object; }
  function show(list,loose = false) {
    list = list.filter(p=>PROPS[p.kind] || console.warn('No such prop:',p.kind));
    for (const s of mine) solids.splice(solids.indexOf(s),1);
    solids.push(...mine = list.flatMap(footprint));
    const shared = new Stock(materials), keep = new Set(['shared']);
    for (const { id,kind,x,z,turn,colour = PROPS[kind].colour } of list) {
      const { draw,model } = PROPS[kind], own = draw && loose, look = kind+colour+!!own;
      if (draw && !loose) { draw(shared.at(x,z,turn),colour); if (!model) continue; }
      let o = objects.get(id); keep.add(id);
      if (o?.userData.look!==look) {
        o = model?.(colour,materials) ?? new THREE.Group(); if (own) { const stock = new Stock(materials); draw(stock,colour); stock.build(o); }
        put(id,o,look);
      }
      o.position.set(x,0,z); o.rotation.y = turn;
    }
    for (const id of [...objects.keys()]) if (!keep.has(id)) remove(id);
    const batch = new THREE.Group(); shared.build(batch); put('shared',batch);
  }
  return { objects,show };
}
