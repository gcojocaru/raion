// The neighbourhood: two housing blocks, a shop, garages, a playground and the paths people have worn between them.
// x runs along the long block to the right, z towards the road.
import * as THREE from 'three';
import { Stock, surface, snowy } from './stock.js';
import { makeMaterials, groundMaterial } from './materials.js';
import { ENTRY, BACK, HALF, stairAt } from './stair-plan.js';
import { stairwell } from './stairwell.js';
import { block, horizon } from './blocks.js';
import { renderRoadsideTrees } from './roadside-trees.js';
import { flowUniforms, makeTex } from './world-kit.js';
import { seeded } from './geom.js';
import { flow } from './light.js';
import { SHELTER } from './fall.js';
import { board, font } from './board.js';
import { STREET, STAIRS, SHOP, DEAD, FAILING } from './power.js';
import { cars, trolleyLine } from './street.js';

const SIZE = 170;
export const YARD = { left:-49,right:55,far:-23.6,near:45,floorAt:stairAt,farAt:x=>Math.abs(x-ENTRY.x)<HALF ? ENTRY.z-BACK : YARD.far };
// Where the residents stand, with the way each one looks.
export const START = [1.5,4.5];

export function buildDistrict(scene) {
  const stock = new Stock(makeMaterials()), solids = [], doors = [], lamps = [], kit = { stock,solids,doors,lamps,scene };
  block(kit,{ x:0,z:-30,sections:4,floors:9,tone:'#aaa294',seed:77,line:STAIRS });
  block(kit,{ x:-58,z:12,turn:Math.PI/2,sections:4,floors:5,tone:'#cbb98f',seed:31,line:STAIRS+4,brick:true });
  block(kit,{ x:70,z:4,turn:-Math.PI/2,sections:4,floors:9,tone:'#a9a396',seed:203,line:STAIRS+8 });
  const lamp = stairwell(kit);
  horizon(stock); shop(kit); garages(kit); playground(kit); yard(kit); cars(kit); const trolley = trolleyLine(kit); vines(kit);
  const ways = plan(doors,solids), trees = plant(scene,solids);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(SIZE,SIZE).rotateX(-Math.PI/2),groundMaterial(ways.texture,SIZE));
  ground.name = 'ground'; ground.receiveShadow = true;
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(1200,1200).rotateX(-Math.PI/2),snowy(new THREE.MeshStandardMaterial({ color:'#4b4a3c',roughness:1 })));
  beyond.position.y = -0.06; scene.add(ground,beyond);
  stock.build(scene); grass(scene,ways,solids); const meadow = turf(scene,ways), leaves = fallen(scene,ways,solids), smoke = plumes(scene);
  // `trolley` is where the trolleybus is and how fast it goes.
  // Under the crowns the leaves lie thick.
  const crowns = solids.filter(s=>s.r>0.2 && s.r<0.6);
  return { solids,doors,lamps,lamp,ground:(x,z)=>ways.at(x,z),leafy:(x,z)=>crowns.some(c=>Math.hypot(c.x-x,c.z-z)<4.5),trolley:null,step(delta,camera) {
    flowUniforms.flowTime.value += delta; flowUniforms.flowWind.value = Math.min(1,flow.wind.value*(1.17+0.83*Math.sin(flow.now.value*0.21))); flow.blown.value += delta*1.85*flow.wind.value;
    trees.forEach(update=>update(camera.position.x,camera.position.z)); leaves(camera); smoke(camera); meadow(camera); this.trolley = trolley(flow.now.value+22);
  } };
}

// The plan of the ground, drawn from above: red for asphalt, green for worn earth, blue for concrete slabs.
function plan(doors,solids) {
  const S = 1536, canvas = document.createElement('canvas'); canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d',{ willReadFrequently:true }), k = S/SIZE;
  ctx.fillRect(0,0,S,S); ctx.setTransform(k,0,0,k,S/2,S/2); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const line = (colour,w,d,blur = 0) => { ctx.filter = blur ? `blur(${blur}px)` : 'none'; ctx.strokeStyle = colour; ctx.lineWidth = w; ctx.stroke(new Path2D(d)); };
  const R = '#f00', G = '#0f0', B = '#00f';
  line(R,5.4,'M-85 -14.5 H60 M29.5 -14 V48 M-46.5 -14 V48 M-85 48 H85'); line(R,3.4,'M-85 47 H85 M-85 50 H85');
  line(B,2,'M-36 -20.8 H36 M50.5 -30 V42 M-49.5 -14 V42',0);
  ctx.fillStyle = B; ctx.filter = 'none'; ctx.fillRect(33.4,4.5,5.4,25);
  for (const [x,z] of doors) { ctx.fillStyle = B; if (Math.abs(z+23)<2) ctx.fillRect(x-1.3,z,2.6,6.5); }
  // A concrete apron keeps the rain off the foundations.
  for (const s of solids) if (s.tall && s.w>5) { ctx.save(); ctx.translate(s.x,s.z); ctx.rotate(-s.turn); ctx.fillStyle = B; ctx.fillRect(-s.w/2-0.7,-s.d/2-0.7,s.w+1.4,s.d+1.4); ctx.restore(); }
  line(G,1.5,'M-24 -12 C-10 -4 14 -2 27 13 M-2 -12 C-6 6 -22 18 -44 24 M10 -12 C8 8 4 26 14 46 M27 17 C10 20 -18 10 -44 2 M-26 34 C-14 28 -2 24 8 27',3);
  line(G,0.7,'M-34 -12 C-30 4 -24 10 -16 12 M20 -12 C22 -4 25 2 27 10',2);
  ctx.filter = 'blur(6px)'; ctx.fillStyle = G; for (const [x,z,a,b] of [[-14,12,9,6.5],[-28,36,16,4.5],[1,4,3,2],[16,29,3.5,3]]) { ctx.beginPath(); ctx.ellipse(x,z,a,b,0,0,7); ctx.fill(); }
  const texture = new THREE.CanvasTexture(canvas); texture.flipY = false; texture.anisotropy = 8;
  const data = ctx.getImageData(0,0,S,S).data;
  // How bare the ground is at a point: nothing grows on asphalt.
  return { texture,at(x,z) { const i = 4*(Math.round((z/SIZE+0.5)*S)*S+Math.round((x/SIZE+0.5)*S)); return [data[i]/255,data[i+1]/255,data[i+2]/255]; } };
}

function shop(kit) {
  const { stock,solids,lamps } = kit, pick = seeded(61), X = 44, Z = 17, turn = -Math.PI/2, W = 23, D = 10, H = 4.1, f = D/2;
  stock.at(X,Z,turn); solids.push({ x:X,z:Z,w:W,d:D,turn,tall:true });
  // The front wall is built around three wide windows and a door.
  const gaps = [[-8.2,4.6],[-2.6,4.6],[7.8,4.6]], door = 3.1, low = 1.05, top = 3.05;
  stock.box('brick',[0,H/2,-0.35],[W,H,D-0.7],'#c4ae84'); stock.box('brick',[0,(top+H)/2,f-0.18],[W,H-top,0.36],'#c4ae84');
  let at = -W/2; const pillars = [];
  for (const [c,w] of [...gaps,[door,2]].sort((a,b)=>a[0]-b[0])) { pillars.push([(at+c-w/2)/2,c-w/2-at]); at = c+w/2; }
  pillars.push([(at+W/2)/2,W/2-at]);
  for (const [x,w] of pillars) { stock.box('brick',[x,(low+top)/2,f-0.18],[w,top-low,0.36],'#c4ae84'); stock.box('plaster',[x,low/2,f-0.16],[w,low,0.38],'#c2561f'); }
  for (const [x,w] of gaps) {
    stock.box('plaster',[x,low/2,f-0.16],[w,low,0.38],'#c2561f'); stock.box('concrete',[x,low+0.02,f+0.02],[w+0.1,0.06,0.5],'#a19b8d');
    stock.box('pane',[x,(low+top)/2,f-0.3],[w,top-low,0.02],'#ffffff',undefined,[pick(),4+10*SHOP,w,top-low]);
    // Shelves of bottles stand right behind the bars, as in every shop that spring.
    for (let r=0;r<2;r++) {
      stock.box('wood',[x,low+0.12+0.78*r,f-0.2],[w-0.15,0.03,0.17],'#a78358');
      for (let b=-w/2+0.2;b<w/2-0.15;b+=0.11+0.035*pick()) if (pick()<0.88) {
        const c = ['#2f4a24','#5a3310','#c9d2cc','#7a1f14','#d2a23c','#16351f'][Math.floor(pick()*6)], h = 0.24+0.1*pick(), y = low+0.14+0.78*r;
        stock.add('thin','glassware',[x+b,y+h/2,f-0.2],[0.075,h,0.075],c,undefined,[pick(),0,0,0]); stock.add('thin','glassware',[x+b,y+h+0.05,f-0.2],[0.028,0.12,0.028],c,undefined,[pick(),0,0,0]);
      }
    }
    for (let b=-w/2+0.12;b<w/2;b+=0.19) stock.bar('oldpaint',[x+b,low+0.05,f-0.06],[x+b,top-0.02,f-0.06],0.016,'#d8d4c8');
    for (const y of [low+0.35,low+1.02,top-0.35]) stock.bar('oldpaint',[x-w/2,y,f-0.06],[x+w/2,y,f-0.06],0.022,'#d8d4c8');
  }
  // White double door, one leaf standing open on the dark.
  stock.box('tar',[door,top/2,f-0.32],[2,top,0.04],'#080706');
  stock.box('oldpaint',[door-0.5,1.18,f-0.1],[0.98,2.3,0.06],'#d9d3c3'); stock.box('oldpaint',[door+0.98,1.18,f+0.36],[0.06,2.3,0.92],'#d9d3c3');
  stock.box('pane',[door,2.68,f-0.12],[1.96,0.66,0.05],'#ffffff',undefined,[0.4,4+10*SHOP,1.96,0.66]);
  stock.box('concrete',[door,0.09,f+0.9],[4,0.18,1.8],'#9a9487'); stock.box('concrete',[door,0.045,f+1.95],[4.6,0.09,0.5],'#8f897d');
  // A white canopy along the front carries the name.
  stock.box('plaster',[0,H-0.1,f+0.75],[W+0.8,0.52,1.7],'#d7d2c4'); stock.box('metal',[0,H+0.19,-0.1],[W+0.9,0.06,D+3.4],'#77746b');
  for (const x of [-10.8,-5.4,0.2,5.2,10.8]) stock.bar('oldpaint',[x,0,f+1.4],[x,H-0.35,f+1.4],0.1,'#cfc9ba');
  board(kit,[-2.2,H+0.72,f+1.2],[9.4,1.02],(c,w,h)=>{ c.fillStyle = '#d9d3c4'; c.fillRect(0,0,w,h); c.fillStyle = '#a3271c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '14px'; c.font = font(h*0.66); c.fillText('ALIMENTARA',w*0.33,h*0.54,w*0.6); c.letterSpacing = '6px'; c.font = font(h*0.46); c.fillText('ПРОДУКТЫ',w*0.82,h*0.55,w*0.31); },{ lit:0.62,line:SHOP });
  stock.box('metal',[-2.2,H+0.72,f+1.13],[9.5,1.1,0.1],'#8a857a');
  board(kit,[door,3.3,f+0.03],[1.7,0.4],(c,w,h)=>{ c.fillStyle = '#2d4a6d'; c.fillRect(0,0,w,h); c.fillStyle = '#e4dfd0'; c.font = font(h*0.7); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PÎINE · ХЛЕБ',w/2,h*0.55,w*0.9); });
  board(kit,[5.02,1.75,f+0.02],[0.62,0.86],(c,w,h)=>{ c.fillStyle = '#e2dcc8'; c.fillRect(0,0,w,h); c.fillStyle = '#25211c'; c.textAlign = 'center'; c.font = font(h*0.12); c.fillText('MAGAZIN nr. 14',w/2,h*0.17,w*0.9); c.font = font(h*0.1,400); ['8 – 19','pauza · обед','13 – 14','închis duminică','выходной вс.'].forEach((t,i)=>c.fillText(t,w/2,h*(0.34+0.135*i),w*0.85)); });
  // Notices, some of them half torn away.
  for (let i=0;i<13;i++) stock.box('linen',[(i%2 ? 1.75 : -5.35)+(pick()-0.5)*0.55,1.3+0.95*pick(),f+0.012+0.002*i],[0.16+0.1*pick(),0.12+0.16*pick(),0.004],['#ddd6c2','#cfc7ae','#d9d3c8'][i%3],[0,0,(pick()-0.5)*0.35],[0.1,0,0,0]);
  for (const x of [-8,0,8]) { stock.box('metal',[x,H-0.4,f+0.9],[0.9,0.09,0.16],'#c9c6bd'); stock.box('bulb',[x,H-0.46,f+0.9],[0.8,0.03,0.1],'#eef3e4',undefined,[SHOP,0,0,0]); }
  // Crates by the wall, a bin, a sack of something.
  for (const [x,y,r] of [[-11.9,0,0.1],[-11.9,0.33,-0.05],[-11.1,0,0.3],[-11.95,0.66,0.2]]) crate(stock,x,y,f+0.6,r);
  bin(stock,1.2,f+0.8);
  const spot = [X-f-1.6,3.5,Z,SHOP]; lamps.push(spot);
}
function crate(stock,x,y,z,turn) {
  for (let k=0;k<3;k++) for (const s of [-1,1]) stock.box('wood',[x+s*0.2*Math.sin(turn),y+0.06+0.1*k,z+s*0.2*Math.cos(turn)],[0.56,0.08,0.015],'#9a7a50',[0,turn,0]);
  for (let k=0;k<2;k++) for (const s of [-1,1]) stock.box('wood',[x+s*0.27*Math.cos(turn),y+0.08+0.14*k,z-s*0.27*Math.sin(turn)],[0.015,0.1,0.4],'#8c6d45',[0,turn,0]);
}
function bin(stock,x,z) { stock.add('cone','oldpaint',[x,0.4,z],[0.42,0.62,0.42],'#4b5f58',[Math.PI,0,0]); stock.add('tube','metal',[x,0.05,z],[0.2,0.1,0.2],'#55524c'); }

function garages({ stock,solids }) {
  const pick = seeded(8), tones = ['#5d6b52','#7a4a33','#6d7276','#4f6468','#8a6a42','#7b7567'];
  stock.at(-31,40.6,Math.PI); solids.push({ x:-31,z:40.6,w:25,d:5.6,turn:0,tall:true });
  for (let i=0;i<8;i++) {
    const x = (i-3.5)*3.12, h = 2.25+0.18*pick(), tone = tones[Math.floor(pick()*6)], f = 2.75+0.15*pick();
    stock.box('sheet',[x,h/2,f-2.8],[3.05,h,5.5],tone); stock.box('oldpaint',[x,h+0.05,f-2.75],[3.14,0.1,5.7],'#4a4640',[0.02,0,0]);
    for (const s of [-1,1]) { stock.box('sheet',[x+s*0.66,h/2-0.02,f+0.0],[1.28,h-0.2,0.07],tone); for (const y of [0.45,h-0.5]) stock.box('metal',[x+s*1.2,y,f+0.05],[0.16,0.1,0.05],'#3d3a35'); }
    stock.box('metal',[x+0.05,1.05,f+0.06],[0.24,0.2,0.05],'#3a3733');
  }
}

function playground({ stock,solids }) {
  const red = '#a8392b', blue = '#2f5f86', yellow = '#c79a2e', green = '#4c7350';
  // Swings.
  stock.at(-19,11,0.35);
  for (const s of [-1,1]) for (const d of [-1,1]) stock.bar('oldpaint',[1.7*s,0,0.75*d],[1.7*s,2.3,0],0.07,blue,'tube');
  stock.bar('oldpaint',[-1.7,2.3,0],[1.7,2.3,0],0.07,blue,'tube');
  for (const [x,lean] of [[-0.75,0.12],[0.75,-0.05]]) { for (const s of [-0.22,0.22]) stock.bar('metal',[x+s,2.28,0],[x+s,0.5,lean],0.018,'#6b665c'); stock.box('wood',[x,0.48,lean],[0.52,0.04,0.2],red); }
  solids.push({ x:-19,z:11,w:3.6,d:1,turn:0.35 });
  // The slide.
  stock.at(-11,15.5,-0.5);
  for (const s of [-0.3,0.3]) { stock.bar('oldpaint',[s,0,-1.3],[s,2.6,-0.75],0.05,red,'tube'); stock.bar('oldpaint',[s,1.75,-0.8],[s*1.1,0.22,2.2],0.05,yellow,'tube'); stock.bar('oldpaint',[s,0,-0.1],[s,1.4,-0.1],0.05,red,'tube'); }
  for (let k=0;k<6;k++) stock.bar('oldpaint',[-0.3,0.28*(k+1),-1.3+0.059*(k+1)],[0.3,0.28*(k+1),-1.3+0.059*(k+1)],0.03,red);
  stock.box('metal',[0,0.97,0.7],[0.58,0.02,3.38],'#a5a49c',[0.47,0,0]); solids.push({ x:-11.4,z:16,w:0.9,d:3.6,turn:-0.5 });
  // A painted globe to climb.
  stock.at(-9,7.6);
  for (let k=0;k<6;k++) for (let i=0;i<8;i++) { const p = i => { const a = Math.PI*(0.02+0.118*i), b = k*Math.PI/6; return [1.5*Math.cos(a)*Math.cos(b),1.5*Math.sin(a),1.5*Math.cos(a)*Math.sin(b)]; }; stock.bar('oldpaint',p(i),p(i+1),0.04,[red,yellow,blue][k%3]); }
  for (const y of [0.55,1.05,1.36]) for (let i=0;i<14;i++) { const r = Math.sqrt(2.25-y*y), a = i*Math.PI/7; stock.bar('oldpaint',[r*Math.cos(a),y,r*Math.sin(a)],[r*Math.cos(a+Math.PI/7),y,r*Math.sin(a+Math.PI/7)],0.035,green); }
  solids.push({ x:-9,z:7.6,r:1.5 });
  // The sandpit under its mushroom.
  stock.at(-15,6.2,0.2);
  for (const [x,z,w,d] of [[0,-1.3,2.8,0.22],[0,1.3,2.8,0.22],[-1.3,0,0.22,2.6],[1.3,0,0.22,2.6]]) stock.box('wood',[x,0.14,z],[w,0.28,d],x ? blue : red);
  stock.box('roof',[0,0.09,0],[2.4,0.1,2.4],'#a58d62'); stock.bar('oldpaint',[0,0,0],[0,2.1,0],0.13,'#d6cfbd','tube');
  stock.add('ball','oldpaint',[0,2.05,0],[2.1,0.7,2.1],red); for (let i=0;i<9;i++) stock.add('ball','oldpaint',[0.75*Math.cos(2.4*i)*(0.5+0.05*i),2.32-0.012*i,0.75*Math.sin(2.4*i)*(0.5+0.05*i)],[0.2,0.09,0.2],'#d9d3c3');
  solids.push({ x:-15,z:6.2,w:2.9,d:2.9,turn:0.2 });
  // Old tyres, half buried and painted.
  stock.at(); for (let i=0;i<9;i++) stock.add('ring','rubber',[-22+1.02*i,0.06,18.6+0.25*Math.sin(i)],[0.72,0.72,0.72],['#8c3a30','#b59a45','#3e5f78','#b7b2a4'][i%4]);
  solids.push({ x:-18,z:18.6,w:9,d:0.4,turn:0 });
}

function bench({ stock,solids },x,z,turn,tone = '#4b6b55') {
  stock.at(x,z,turn);
  for (const s of [-0.7,0.7]) stock.box('concrete',[s,0.21,0],[0.12,0.42,0.42],'#8d887d');
  for (let k=0;k<3;k++) stock.box('wood',[0,0.45,-0.15+0.15*k],[1.9,0.045,0.12],tone);
  for (const s of [-0.7,0.7]) stock.bar('oldpaint',[s,0.4,-0.2],[s,0.95,-0.32],0.05,'#4a4742');
  for (let k=0;k<2;k++) stock.box('wood',[0,0.68+0.18*k,-0.255-0.04*k],[1.9,0.12,0.035],tone,[-0.21,0,0]);
  solids.push({ x,z,w:1.9,d:0.6,turn });
}

function yard(kit) {
  const { stock,solids,doors,lamps } = kit;
  // Kerbs along the drives.
  stock.at(); const kerb = (x,z,w,d) => { for (let i=0,n=Math.round(Math.max(w,d)/1.5);i<n;i++) if ((i*7919)%23) stock.box('concrete',[x+(w>d ? (i+0.5-n/2)*1.5 : 0),0.06,z+(w>d ? 0 : (i+0.5-n/2)*1.5)],[w>d ? 1.47 : 0.15,0.14,w>d ? 0.15 : 1.47],'#a09a8d',[0,0.01*((i*37)%5-2),0]); };
  kerb(-8,-17.4,66,0.1); kerb(-8.5,-11.7,69,0.1); kerb(26.7,17,0.1,54); kerb(32.4,-3,0.1,14); kerb(32.4,36,0.1,13); kerb(-43.6,16,0.1,55); kerb(-9,44.6,68,0.1);
  // Benches and flower beds at the stairwells, fenced with a low green rail.
  doors.forEach(([x,z],i)=>{
    if (Math.abs(z+23)>2) return;
    bench(kit,x-2.6,z+1.9,Math.PI/2); if (i%2) bench(kit,x+2.6,z+1.9,-Math.PI/2,'#6b4a35');
    stock.at(); const from = x+3.4, to = x+13.5, near = -18.6;
    for (let b=from;b<=to+0.1;b+=1.44) stock.bar('oldpaint',[b,0,near],[b,0.55,near],0.045,'#4d7156');
    for (const y of [0.28,0.53]) stock.bar('oldpaint',[from,y,near],[to,y,near],0.03,'#4d7156');
    solids.push({ x:(from+to)/2,z:near,w:to-from,d:0.1,turn:0 }); bin(stock,x+2.1,z+4);
  });
  // The frame for beating carpets, and washing lines.
  stock.at(10,16,0.25); for (const s of [-1.6,1.6]) stock.bar('oldpaint',[s,0,0],[s,2.1,0],0.08,'#5e6b6d','tube'); stock.bar('oldpaint',[-1.6,2.1,0],[1.6,2.1,0],0.07,'#5e6b6d','tube');
  stock.box('carpet',[0.1,1.27,0.05],[2.3,1.66,0.03],'#6e1713',[0.03,0,0],[0,0,0,0]); stock.box('carpet',[0.1,1.75,-0.06],[2.3,0.72,0.03],'#6e1713',[-0.05,0,0],[0,0,0,0]);
  solids.push({ x:10,z:16,w:3.4,d:0.3,turn:0.25 });
  stock.at(17,29,-0.15); const pick = seeded(19);
  for (const s of [-4,4]) { stock.bar('oldpaint',[s,0,0],[s,2.15,0],0.09,'#6b6f63','tube'); stock.bar('oldpaint',[s,2.1,-0.75],[s,2.1,0.75],0.06,'#6b6f63','tube'); }
  for (const d of [-0.65,0.65]) { stock.bar('metal',[-4,2.12,d],[0,2.03,d],0.01,'#8b887f'); stock.bar('metal',[0,2.03,d],[4,2.12,d],0.01,'#8b887f'); }
  for (let at=-3.5;at<3;) { const w = 0.5+1.2*pick(), h = 0.6+0.85*pick(), d = pick()<0.5 ? -0.65 : 0.65; stock.box('linen',[at+w/2,2.05-h/2,d],[w,h,0.02],['#d8d5ca','#b9c4cb','#d6cdb4','#b98f88','#cfd2cf'][Math.floor(pick()*5)],[0.06*(pick()-0.5),0,0.01],[pick(),0,0,0]); at += w+0.15+0.6*pick(); }
  for (const s of [-1,1]) solids.push({ x:17+s*3.95,z:29+s*0.6,r:0.15 });
  bench(kit,-7,19.5,Math.PI,'#6b4a35'); bench(kit,2.5,24,0.5); bench(kit,-24,8,Math.PI/2);
  // Concrete lamp posts, with wires sagging between them.
  const posts = [[-30,-10.6],[-6,-10.6],[18,-10.6],[33.2,34],[-42.6,14],[8,43.6],[-22,43.6]];
  // Two of them died years ago and one is about to.
  const lines = [STREET,DEAD,FAILING,STREET,DEAD,STREET,STREET];
  stock.at(); const heads = posts.map(([x,z],i)=>{
    stock.add('cone','concrete',[x,3.6,z],[0.26,7.2,0.26],'#a5a094'); solids.push({ x,z,r:0.16 });
    const side = i===3 ? [-1,0] : i===4 ? [-1,0] : i>4 ? [0,1] : [0,-1], hx = x+1.35*side[0], hz = z+1.35*side[1];
    stock.bar('metal',[x,6.9,z],[hx,7.35,hz],0.06,'#6e6b63'); stock.box('metal',[hx,7.36,hz],[0.32,0.14,0.42],'#77746c'); stock.add('ball','bulb',[hx,7.26,hz],[0.24,0.16,0.3],'#fff0d2',undefined,[lines[i],0,0,0]);
    lamps.push([hx,7.1,hz,lines[i]]); return [x,7,z];
  });
  for (const [a,b] of [[0,1],[1,2],[2,3],[0,4],[3,5],[5,6],[4,6]]) for (const o of [0,0.3]) {
    let last; for (let i=0;i<=10;i++) { const t = i/10, p = heads[a].map((v,d)=>v+(heads[b][d]-v)*t); p[1] -= o+4*0.75*t*(1-t); if (last) stock.bar('tar',last,p,0.016,'#1c1b1a'); last = p; }
  }
  // A heating main on concrete feet, wrapped in tin, and rubbish bins behind a low wall.
  stock.at(-39.5,-4); for (const s of [0,0.62]) stock.bar('sheet',[s,0.75,-7],[s,0.75,20],0.46,'#8f8d86','tube'); for (let z=-6;z<20;z+=4) stock.box('concrete',[0.3,0.25,z],[1.4,0.5,0.35],'#8a857a');
  solids.push({ x:-39.2,z:2.5,w:1.5,d:27.4,turn:0 });
  stock.at(38,38,Math.PI); stock.box('plaster',[0,0.7,-1.2],[7,1.4,0.2],'#9d978a'); for (const s of [-3.5,3.5]) stock.box('plaster',[s,0.7,0],[0.2,1.4,2.4],'#9d978a');
  for (const [x,t] of [[-2,0.06],[0.1,-0.1],[2.1,0.03]]) { stock.box('oldpaint',[x,0.62,-0.2],[1.5,1,1.05],'#3f5a4c',[0,t,0]); stock.box('metal',[x,1.14,-0.2],[1.6,0.05,1.15],'#3b3a36',[0.05,t,0]); }
  solids.push({ x:38,z:38,w:7.2,d:2.8,turn:0 });
}

function plant(scene,solids) {
  const wear = m => snowy(m,0.5), ground = () => 0, birchBark = makeTex(128,256,(c,w,h)=>{
    const pick = seeded(3); c.fillStyle = '#cfcac0'; c.fillRect(0,0,w,h);
    for (let i=0;i<90;i++) { c.fillStyle = `rgba(30,26,24,${0.35+0.6*pick()})`; const x = pick()*w, y = pick()*h, r = 2+13*pick()**2; for (const o of [-w,0,w]) { c.beginPath(); c.ellipse(x+o,y,r,0.5+1.7*pick(),0.12*(pick()-0.5),0,7); c.fill(); } }
  });
  // [x, z, size, model, width]: tall poplars by the blocks, broad crowns in the yard, one dark spruce. By November only the spruce is green.
  const poplars = [[-34,-9.2,2.1],[-23,-9.4,1.9],[-12.5,-9,2.2],[24,-9.3,2],[-41.5,22,2],[-41.8,31,1.8],[34.5,-8,1.9],[-14,43,2],[22,42.6,2.1],[-2,42.8,1.8]].map(([x,z,s])=>[x,z,s,2,0.5]);
  const others = [[-27,3,1.25,2,1],[-5,27,1.35,2,1.1],[20,3,1.2,2,1],[4,34,1.15,2,1],[-31,20,1.3,2,1.1],[22,22.5,1.05,2,0.9],[35.5,1.5,1.3,1,0.9],[-22,27,1.4,1,0.9],[-1,12,1.05,2,0.8],
    [-76,-32,1.6,2,1],[46,-24,1.7,2,1],[-52,-34,1.8,2,0.9],[52,44,1.5,2,1],[-60,54,1.7,2,1],[-30,56,1.6,2,1],[0,57,1.5,2,1],[30,56,1.8,2,1],[66,58,1.6,2,1]];
  const birches = [[13.5,8,1.15],[15.2,10.4,1],[12.4,11.2,1.05],[-30,12,1.1],[-32,14.5,1.2],[6,20.5,1.1],[-3.5,-8.6,1.2],[8.5,-8.4,1.1]].map(([x,z,s])=>[x,z,s,2,0.62]);
  for (const [x,z,s] of [...poplars,...others,...birches]) solids.push({ x,z,r:0.2*s });
  return [renderRoadsideTrees(scene,[...poplars,...others],ground,wear,60),renderRoadsideTrees(scene,birches,ground,wear,60,birchBark)];
}

// Tufts of dry grass, thicker away from the paths.
function grass(scene,ways,solids) {
  const pick = seeded(1999), blades = 9, pos = [], normal = [];
  for (let i=0;i<blades;i++) {
    const a = i*2.4, r = 0.02+0.07*pick(), x = r*Math.cos(a), z = r*Math.sin(a), h = 0.09+0.13*pick(), lean = 0.03+0.07*pick(), w = 0.0065;
    const tip = [x+lean*Math.cos(a),h,z+lean*Math.sin(a)], b = a+Math.PI/2;
    pos.push(x-w*Math.cos(b),0,z-w*Math.sin(b),x+w*Math.cos(b),0,z+w*Math.sin(b),...tip); for (let k=0;k<3;k++) normal.push(0.3*Math.cos(a),0.9,0.3*Math.sin(a));
  }
  const g = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3)).setAttribute('normal',new THREE.Float32BufferAttribute(normal,3));
  const material = new THREE.MeshStandardMaterial({ roughness:0.95,side:THREE.DoubleSide }), count = 32000;
  material.onBeforeCompile = shader => { Object.assign(shader.uniforms,{ now:flow.now,wind:flow.wind }); shader.vertexShader = 'uniform float now, wind; varying float vUp;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vUp = position.y; transformed.xz += position.y*position.y*vec2(1.6,0.7)*(0.4+2.0*wind)*sin(now*1.7+instanceMatrix[3].x*1.3+instanceMatrix[3].z*0.9);`);
    shader.fragmentShader = 'varying float vUp;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb *= 0.45+3.8*vUp;').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;'); };
  const mesh = new THREE.InstancedMesh(g,snowy(material,0.7),count), m = new THREE.Object3D(), c = new THREE.Color(); let n = 0;
  for (let tries=0;tries<160000 && n<count;tries++) {
    const x = -44+84*pick(), z = -23+72*pick(), [r,d,b] = ways.at(x,z);
    if (r+b>0.05 || pick()<d*1.6 || solids.some(s=>s.w>2.5 && s.tall && Math.abs(x-s.x)<(s.turn ? s.d : s.w)/2 && Math.abs(z-s.z)<(s.turn ? s.w : s.d)/2)) continue;
    const thick = Math.sin(x*0.31+2*Math.sin(z*0.17))*Math.sin(z*0.37); if (pick()>0.75+0.5*thick) continue;
    m.position.set(x,0,z); m.rotation.y = 6.3*pick(); m.scale.setScalar(0.4+0.75*pick()**1.6); m.updateMatrix(); mesh.setMatrixAt(n,m.matrix);
    mesh.setColorAt(n++,c.set(['#7d7551','#696848','#8f8560','#575a3c'][Math.floor(pick()*4)]));
  }
  mesh.count = n; mesh.receiveShadow = true; mesh.name = 'grass'; scene.add(mesh);
}

// Close to the camera the turf is thick. One small patch of it moves along with the camera, and the plan of the ground
// says where it may grow.
function turf(scene,ways) {
  const pick = seeded(77), R = 10, count = 30000, pos = [], normal = [];
  for (let i=0;i<5;i++) { const a = i*2.4+pick(), r = 0.035*pick(), x = r*Math.cos(a), z = r*Math.sin(a), h = 0.05+0.075*pick(), lean = 0.02+0.05*pick(), b = a+Math.PI/2, w = 0.0045; pos.push(x-w*Math.cos(b),0,z-w*Math.sin(b),x+w*Math.cos(b),0,z+w*Math.sin(b),x+lean*Math.cos(a),h,z+lean*Math.sin(a)); for (let k=0;k<3;k++) normal.push(0.2*Math.cos(a),0.95,0.2*Math.sin(a)); }
  const g = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3)).setAttribute('normal',new THREE.Float32BufferAttribute(normal,3)), material = new THREE.MeshStandardMaterial({ roughness:0.95,side:THREE.DoubleSide }), around = { value:new THREE.Vector2() };
  material.onBeforeCompile = shader => { Object.assign(shader.uniforms,{ now:flow.now,wind:flow.wind,around,plan:{ value:ways.texture } });
    shader.vertexShader = 'uniform float now, wind; uniform vec2 around; uniform sampler2D plan; varying float vUp; varying vec2 vWhere;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      vec2 seat = instanceMatrix[3].xz, where = mod(seat-around+${R}.0,${2*R}.0)-${R}.0+around; vec4 what = texture2D(plan,where/${SIZE}.0+0.5);
      float thick = 0.5+0.5*sin(where.x*0.9+2.0*sin(where.y*0.6))*sin(where.y*1.1), turn = seat.x*37.0, c = cos(turn), s = sin(turn);
      float tall = (0.5+0.8*fract(seat.y*7.3))*(0.55+0.6*thick)*(1.0-smoothstep(0.03,0.12,what.r+what.b))*(1.0-smoothstep(0.08,0.5,what.g+0.2*fract(seat.x*3.7)))*smoothstep(${R}.0,${R*0.62},distance(where,around));
      vec3 transformed = position*tall; transformed.xz = mat2(c,s,-s,c)*transformed.xz; vUp = position.y; vWhere = where;
      transformed.xz += where-seat+transformed.y*transformed.y*vec2(2.2,0.9)*(0.4+2.0*wind)*sin(now*1.7+where.x*1.3+where.y*0.9);`);
    shader.fragmentShader = 'varying float vUp; varying vec2 vWhere;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb *= (0.62+7.5*vUp)*(0.85+0.2*sin(vWhere.x*0.7)*sin(vWhere.y*0.5));').replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal *= faceDirection;'); };
  const mesh = new THREE.InstancedMesh(g,snowy(material,0.6),count), m = new THREE.Matrix4(), c = new THREE.Color();
  for (let n=0;n<count;n++) { mesh.setMatrixAt(n,m.makeTranslation(2*R*pick(),0,2*R*pick())); mesh.setColorAt(n,c.set(['#716b4b','#5d6040','#857b57','#50543a','#7a6e4c'][Math.floor(pick()*5)])); }
  mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.name = 'turf'; scene.add(mesh);
  return camera => { const d = new THREE.Vector3(); camera.getWorldDirection(d); around.value.set(camera.position.x+d.x*6,camera.position.z+d.z*6); };
}

// A leaf is heart-shaped, folded along its middle and curled at the tip.
function leaf() {
  const rim = [[0,0.052,0.006],[0.017,0.03,0.008],[0.032,0.004,0.011],[0.029,-0.02,0.009],[0.013,-0.034,0.005],[0,-0.028,0],[-0.013,-0.034,0.006],[-0.03,-0.02,0.013],[-0.031,0.006,0.012],[-0.016,0.031,0.007]];
  const g = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,...rim.flatMap(([x,z,y])=>[x,y,z])],3)).setIndex(rim.flatMap((_,i)=>[0,1+i,1+(i+1)%rim.length])); g.computeVertexNormals(); return g;
}

// People on the ground floor grow grapes on a frame of pipes and wire in front of their windows. [x, z, turn, width]
function vines({ scene,stock,solids }) {
  const pick = seeded(1812), tones = ['#5a4a2c','#6b5530','#4d3a26','#5f3a22','#4a3226','#54492f'].map(v=>new THREE.Color(v)), leaves = [], m = new THREE.Object3D(), base = new THREE.Matrix4();
  for (const [x,z,turn,w] of [[-51.95,-3,Math.PI/2,5.4],[-51.95,12,Math.PI/2,5.6],[-51.95,27,Math.PI/2,5.4],[-19.5,-23.95,0,5],[16.5,-23.95,0,5]]) {
    const deep = 1.35, high = 2.7; stock.at(x,z,turn); base.copy(stock.base);
    for (const e of [-1,0,1]) { stock.bar('oldpaint',[e*w/2,0,deep],[e*w/2,high,deep],0.05,'#4d6a6b','tube'); stock.bar('oldpaint',[e*w/2,high,deep],[e*w/2,high+0.25,0.05],0.04,'#4d6a6b','tube'); solids.push({ x:x+Math.cos(turn)*e*w/2+Math.sin(turn)*deep,z:z-Math.sin(turn)*e*w/2+Math.cos(turn)*deep,r:0.05 }); }
    for (let k=0;k<4;k++) stock.bar('metal',[-w/2,high+0.08*k,deep-0.42*k],[w/2,high+0.08*k,deep-0.42*k],0.012,'#6b675e');
    for (const y of [0.9,1.8]) stock.bar('metal',[-w/2,y,deep],[w/2,y,deep],0.01,'#6b675e');
    for (const e of [-0.92,-0.1,0.75]) { let at = [e*w/2,0,deep-0.08]; for (let k=1;k<=6;k++) { const next = [e*w/2+0.13*Math.sin(k*1.9+e*7),k*high/6,deep-0.05+0.05*Math.cos(k*2.3)]; stock.bar('wood',at,next,0.05-0.004*k,'#4a382a'); at = next; } }
    for (let i=0;i<210;i++) {
      const u = pick()-0.5, roof = pick()<0.62, t = pick(), clump = 0.5+0.5*Math.sin(u*w*2.1+x+z), y = roof ? high+0.27*t+0.1*(pick()-0.3) : high-(0.35+1.7*clump)*pick()**1.5;
      m.position.set(u*w*1.06,y,roof ? deep*(1.08-t) : deep+0.16*(pick()-0.4)); m.rotation.set((roof ? 0.2 : 1.05)+0.8*(pick()-0.5),6.3*pick(),0.8*(pick()-0.5)); m.scale.setScalar(1.25+1.1*pick()); m.updateMatrix(); leaves.push([base.clone().multiply(m.matrix),tones[Math.floor(6*pick()**1.4)]]);
    }
  }
  const mesh = new THREE.InstancedMesh(leaf(),snowy(new THREE.MeshStandardMaterial({ roughness:0.8,side:THREE.DoubleSide }),0.8),leaves.length); leaves.forEach(([at,tone],i)=>{ mesh.setMatrixAt(i,at); mesh.setColorAt(i,tone); });
  mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'vines'; scene.add(mesh);
}

// Leaves on the ground, and a few still coming down around the camera.
function fallen(scene,ways,solids) {
  const pick = seeded(404), tones = ['#6e5227','#5b3a1e','#4a2c18','#7d6633','#3f2c1b','#5f4a26'].map(v=>new THREE.Color(v));
  const g = leaf();
  const material = new THREE.MeshStandardMaterial({ roughness:0.8,side:THREE.DoubleSide }), count = 15000, m = new THREE.Object3D();
  const lying = new THREE.InstancedMesh(g,snowy(material.clone(),0.35),count);
  const crowns = solids.filter(s=>s.r>0.2 && s.r<0.6);
  for (let n=0;n<count;n++) {
    let x, z;
    if (pick()<0.72) { const t = crowns[Math.floor(pick()*crowns.length)], a = 6.283*pick(), r = 4.6*Math.sqrt(pick())*(1+pick()); x = t.x+r*Math.cos(a)+1.2; z = t.z+r*Math.sin(a); } else { x = -48+90*pick(); z = -23+72*pick(); }
    m.position.set(x,0.012+0.01*pick(),z); m.rotation.set(0.5*(pick()-0.5),6.3*pick(),0.5*(pick()-0.5)); m.scale.setScalar(0.7+0.75*pick()); m.updateMatrix();
    lying.setMatrixAt(n,m.matrix); lying.setColorAt(n,tones[Math.floor(pick()*6)]);
  }
  lying.receiveShadow = true; lying.name = 'leaves'; scene.add(lying);
  const air = material.clone(), falling = new THREE.InstancedMesh(g,air,14), box = { value:new THREE.Vector3() };
  air.onBeforeCompile = shader => { Object.assign(shader.uniforms,{ now:flow.now,blown:flow.blown,around:box }); shader.vertexShader = SHELTER+'uniform float now, blown; uniform vec3 around;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    vec3 seat = instanceMatrix[3].xyz; float spin = now*(1.3+fract(seat.x)*2.2)+seat.z; mat2 r1 = mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
    vec3 transformed = position; transformed.xy = r1*transformed.xy; transformed.yz = r1*transformed.yz;
    vec3 drift = seat+vec3(blown+0.5*sin(now*1.1+seat.y*3.0),-now*(0.55+0.4*fract(seat.y)),0.45*sin(now*0.9+seat.x));
    drift = mod(drift-around+vec3(16.0,0.0,16.0),vec3(32.0,9.0,32.0))-vec3(16.0,0.0,16.0)+vec3(around.x,0.0,around.z);
    // Collapse all vertices of a sheltered leaf together, even when seen from the yard.
    if (sheltered(drift)) transformed = vec3(0.0);
    transformed += drift-seat;`); };
  for (let n=0;n<14;n++) { falling.setMatrixAt(n,m.matrix.makeTranslation(32*pick(),9*pick(),32*pick())); falling.setColorAt(n,tones[Math.floor(pick()*6)]); }
  falling.frustumCulled = false; falling.name = 'falling_leaves'; scene.add(falling);
  return camera => box.value.set(camera.position.x,0,camera.position.z);
}

// Smoke from the power station leans with the wind.
function plumes(scene) {
  const material = new THREE.ShaderMaterial({ transparent:true,depthWrite:false,fog:false,uniforms:{ now:flow.now,dusk:flow.dusk,haze:flow.haze },vertexShader:'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
    fragmentShader:`uniform float now, dusk, haze; varying vec2 vUv;
    float hash2(vec2 p) { p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
    float grain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y); }
    void main() { float t = vUv.x, mid = 0.12+0.62*pow(t,0.55), wide = 0.025+0.24*t; vec2 p = vec2(t*7.0-now*0.12,vUv.y*5.0);
      float v = 0.5*grain(p)+0.25*grain(p*2.1-now*0.05)+0.15*grain(p*4.3)+0.1*grain(p*8.7);
      float a = smoothstep(1.0,0.15,abs(vUv.y-mid)/wide+1.3*(v-0.45))*(1.0-smoothstep(0.35,1.0,t))*smoothstep(0.0,0.015,t);
      gl_FragColor = vec4(mix(vec3(0.60,0.585,0.555),vec3(0.13,0.155,0.185),dusk)*(0.8+0.45*v),0.82*a*(1.0-smoothstep(0.12,0.6,haze))); }` });
  const list = [[-208,80,-142],[-180,80,-172]].map(p=>{ const mesh = new THREE.Mesh(new THREE.PlaneGeometry(130,60).translate(64,20,0),material); mesh.position.set(...p); mesh.name = 'smoke'; scene.add(mesh); return mesh; });
  return camera => list.forEach(mesh=>{ mesh.rotation.y = Math.atan2(camera.position.x-mesh.position.x,camera.position.z-mesh.position.z); });
}
