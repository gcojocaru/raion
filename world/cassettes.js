// The cassettes of the bazaar: on a rack of three steps with their covers to the customer, more of them in boxes, and behind the rack the player on which one hears them. What is on them is in tapes.js, and what the player plays ../tape-deck.js says.
// All that is printed is in one picture: the covers and the cassettes are photographs, and the prices and what stands on the backs is written here.
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { TAPES } from './stall-goods.js';

// In metres: the case as it stands, and the cassette.
const CASE = [0.07,0.109,0.017], TAPE = [0.1004,0.0638,0.0116], PI = Math.PI, WHITE = '#ffffff';
// The shell of each and the colour of its label. Behind the little door of the player at home one sees no more than these.
export const LOOKS = { tape_metal:['#1d1b18','#8a1210'],tape_techno:['#1d1b18','#d86a78'],tape_italia:['#1d1b18','#3ad0c0'],tape_popsa:['#1d1b18','#7d8a3a'],tape_rap:['#1d1b18','#d07a1c'],tape_blank:['#1d1b18','#38aedd'] };
const WIDE = 2048, HIGH = 1024, SPINES = 12, cells = new Map();
TAPES.forEach(({ id },i)=>{ cells.set(id,[8+328*i,8,320,480]); cells.set('face '+id,[8+328*i,500,320,204]); cells.set('price '+id,[8+184*i,716,176,120]); }); for (let i=0;i<SPINES;i++) cells.set('spine'+i,[1124+456*(i%2),716+50*Math.floor(i/2),440,44]); cells.set('scale',[8,850,560,70]); cells.set('box',[580,850,520,150]);
const part = id => { const [x,y,w,h] = cells.get(id); return [x/WIDE,1-(y+h)/HIGH,w/WIDE,h/HIGH]; };
const HAND = '"Segoe Print","Bradley Hand","Comic Sans MS","Marker Felt",cursive';

function painted() {
  const canvas = document.createElement('canvas'); canvas.width = WIDE; canvas.height = HIGH; const c = canvas.getContext('2d'); let n = 95; const random = () => (n = (n*16807)%2147483647)/2147483647;
  c.fillStyle = '#ffffff'; c.fillRect(0,0,WIDE,HIGH);
  const at = (id,draw) => { const [x,y,w,h] = cells.get(id); c.save(); c.translate(x,y); c.beginPath(); c.rect(-3,-3,w+6,h+6); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineCap = c.lineJoin = 'round'; draw(w,h); c.restore(); };
  const fill = (tone,x,y,w,h) => { c.fillStyle = tone; c.fillRect(x,y,w,h); }, all = tone => fill(tone,-3,-3,700,700), line = (tone,wide,from,to) => { c.strokeStyle = tone; c.lineWidth = wide; c.beginPath(); c.moveTo(...from); c.lineTo(...to); c.stroke(); };
  const text = (says,x,y,size,tone,how = 900,wide) => { c.fillStyle = tone; c.font = typeof how==='number' ? font(size,how) : how.replace('#',size+'px'); c.fillText(says,x,y,wide); };

  // What stands on the backs: ours, and what he has in the boxes for whoever has time. Nobody famous.
  [['METAL 95',0],['TECHNO IBIZA',1],['ITALIA HITURI',2],['Nunta lu’ văru-meu',3],['RAP MIX',4],['C-60',5],['ПОПСА 95',1],['Hituri de vară',2],['ДИСКОТЕКА 95',0],['Nunta Cojușna, 2/2',3],['Lambada (rar)',4],['nu șterge!!!',5]].forEach(([says,i],n)=>at('spine'+n,(w,h)=>{ const [ground,ink] = [['#141416','#e8dcb0'],['#7a1ca0','#ffffff'],['#f4efe0','#b3261e'],['#ece6d2','#1d3f8a'],['#b0441f','#ffffff'],['#e9ebec','#1b2a5a']][i]; all(ground); fill(ink,0,0,26,h+4); c.textAlign = 'left'; text(says,42,h/2+1,27,ink,i===3 || n>10 ? `700 # ${HAND}` : 800,w-60); }));
  TAPES.forEach(({ id,lei })=>at('price '+id,(w,h)=>{ all('#b99a68'); for (let x=0;x<w;x+=7) fill('#0000000e',x,0,2,h); c.translate(w/2,h/2); c.rotate(0.08*(random()-0.5)); text(lei,-26,4,92,'#1b1a22',900); text('lei',38,20,40,'#1b1a22',800); }));
  at('scale',(w,h)=>{ all('#0d0e10'); for (const [y,from,tone] of [[18,88,'#d8d3c6'],[46,540,'#d8b25a']]) { line(tone,2,[70,y],[w-20,y]); for (let i=0;i<9;i++) { line(tone,2,[80+54*i,y-7],[80+54*i,y]); text(String(Math.round(from+(from>100 ? 130 : 2.4)*i)),80+54*i,y+12,14,tone,700); } } text('FM',34,22,20,'#d8d3c6',800); text('AM',34,50,20,'#d8b25a',800); fill('#e8391c',212,2,4,h-4); });
  at('box',(w,h)=>{ all('#efe8d2'); c.save(); c.translate(w/2,h/2); c.rotate(-0.02); text('ORIGINALE*',0,-22,62,'#b3261e',900,w-30); text('*aproape',0,38,38,'#1b1a22',`700 # ${HAND}`); c.restore(); });
  const map = new THREE.CanvasTexture(canvas); map.anisotropy = 16;
  // The covers and the cassettes are photographs and come a moment later (../textures/README.md).
  new THREE.ImageLoader().load(new URL('../textures/cassettes.webp',import.meta.url).href,photo=>{ c.drawImage(photo,0,0); map.needsUpdate = true; },undefined,()=>console.error('No picture of the cassettes')); return map;
}

// `extra` of a part is its place in the picture. Under the lid of a case it shines, and paper does not.
export function tapeMaterials(make = surface) {
  const tapes = { value:painted() }, of = rough => make({ rough,extra:true,uniforms:{ tapes },declare:'uniform sampler2D tapes;',age:'paint *= pow(texture2D(tapes,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2));' });
  return { cover:of(0.13),paper:of(0.75) };
}
export const TAPE_SHAPES = { sheet:() => new THREE.PlaneGeometry(1,1),coin:() => new THREE.CylinderGeometry(0.5,0.5,1,40) };

// Whatever is laid out leaning: `to` puts a point of the thing, from the middle of its foot, where it is.
const placed = ([x,y,z],turn,lean) => { const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(lean,turn,0,'YXZ')).setPosition(x,y,z), e = new THREE.Euler().setFromRotationMatrix(m), v = new THREE.Vector3(); return { to:(...p) => v.set(...p).applyMatrix4(m).toArray(),turned:[e.x,e.y,e.z] }; };
// One case, its cover in front and its name on the left edge.
export function drawCase(stock,ware,at,turn = 0,lean = 0) {
  const { to,turned } = placed(at,turn,lean), [w,h,d] = CASE; stock.box('enamel',to(0,h/2,0),[w,h,d],ware.id==='tape_italia' || ware.id==='tape_blank' ? '#c9ced2' : '#1c1d20',turned); stock.add('sheet','cover',to(0.0022,h/2,d/2+0.0006),[w-0.0065,h-0.006,1],WHITE,turned,part(ware.id));
}
export function drawCassette(stock,ware,at,turn = 0,lean = 0) { const { to,turned } = placed(at,turn,lean), [w,h,d] = TAPE; stock.box('enamel',to(0,h/2,0),[w,h,d],LOOKS[ware.id][0],turned); stock.add('sheet','paper',to(0,h/2,d/2+0.0005),[w,h,1],WHITE,turned,part('face '+ware.id)); }

// What turns and shakes in a player, for the one on the stall and the one in flat 79 (flat.js): two hubs, two loudspeakers, and the cassette behind the little door, which `face` draws. All in metres from the middle of its foot.
export function works(materials,shapes,Stock,{ hubs,hub = 0.0062,cones = [],cone,face,ids = TAPES.map(t=>t.id) }) {
  const root = new THREE.Group(), made = draw => { const g = new THREE.Group(), s = new Stock(materials,shapes); draw(s); s.build(g); root.add(g); return g; }, inside = Object.fromEntries(ids.map(id=>[id,made(s=>face(s,TAPES.find(t=>t.id===id)))]));
  const wheels = hubs.map(at=>{ const g = made(s=>{ s.add('tube','enamel',[0,0,0],[2.6*hub,0.0016,2.6*hub],'#efece2',[PI/2,0,0]); s.add('tube','enamel',[0,0,0.0006],[1.7*hub,0.0016,1.7*hub],'#0c0c0e',[PI/2,0,0]); for (let i=0;i<3;i++) s.box('enamel',[0,0,0.0013],[2*hub,0.32*hub,0.001],'#efece2',[0,0,i*PI/3]); }); g.position.set(...at); return g; });
  const shake = cones.map(at=>{ const g = made(s=>cone(s)); g.position.set(...at); return g; }); let angle = 0;
  // `plays` is the id of the cassette or null, `far` how much of it has run, 0 to 1, and `loud` how loud it is right now. A full reel turns slowly.
  return { root,step(delta,{ plays = null,far = 0,loud = 0,speed = 1 } = {}) {
    for (const id in inside) inside[id].visible = id===plays; angle += delta*speed; wheels.forEach((g,i)=>{ g.visible = !!plays; g.rotation.z -= delta*speed*(i ? 2.1+2.6*(1-far) : 2.1+2.6*far); }); for (const g of shake) g.scale.set(1+0.02*loud,1+0.02*loud,1+0.5*loud);
  } };
}

// The player of the stall stands behind the rack on a box, so that one sees it from wherever one chooses. A black one with two loudspeakers in rings of chrome, the only one at the bazaar that is not for sale.
export const PLAYER = { x:-0.46,up:0.12,z:-0.33 }; const SIZE = [0.6,0.25,0.13], CONE = [0.197,0.098,SIZE[2]/2+0.004];
function drawPlayer(stock,y) {
  const [w,h,d] = SIZE, at = (x,up,z) => [PLAYER.x+x,y+PLAYER.up+up,PLAYER.z+z], f = d/2, dark = '#1b1c1f', chrome = '#c2c3c0', disc = (x,up,z,r,tone,material = 'enamel') => stock.add('coin',material,at(x,up,z),[2*r,0.008,2*r],tone,[PI/2,0,0]);
  stock.box('cardboard',at(0,-PLAYER.up/2,0.02),[0.66,PLAYER.up,0.24],'#a98a5c');
  stock.box('enamel',at(0,h/2+0.008,0),[w,h,d],dark); stock.box('enamel',at(0,h+0.012,0),[w-0.01,0.012,d-0.014],'#3a3c40'); for (const x of [-0.24,0.24]) stock.box('rubber',at(x,0.004,0),[0.06,0.01,0.1],'#0c0c0d');
  for (const e of [-1,1]) { disc(e*CONE[0],CONE[1],f+0.001,0.088,chrome); disc(e*CONE[0],CONE[1],f+0.003,0.081,'#0c0c0d','rubber'); disc(e*0.26,0.222,f+0.001,0.021,chrome); disc(e*0.26,0.222,f+0.003,0.016,'#101113','rubber'); stock.box('enamel',at(e*0.29,h+0.05,-0.02),[0.012,0.09,0.02],chrome); }
  stock.box('enamel',at(0,0.225,f),[0.42,0.036,0.006],chrome); stock.add('sheet','cover',at(0,0.225,f+0.0036),[0.41,0.029,1],WHITE,[0,0,0],part('scale'));
  // The door with the cassette in it, the keys below, and the lamp that says it runs.
  stock.box('enamel',at(0,0.128,f),[0.142,0.104,0.006],'#7d8084'); stock.box('enamel',at(0,0.128,f+0.0015),[0.126,0.088,0.006],'#0b0b0d'); for (let k=0;k<6;k++) stock.box('enamel',at(-0.055+0.022*k,0.05,f+0.006),[0.018,0.022,0.014],k===1 ? '#a3271c' : chrome); stock.add('ball','enamel',at(0.09,0.186,f+0.004),[0.008,0.008,0.006],'#e8391c');
  for (const [x,r] of [[-0.09,0.012],[-0.09,0.0085]]) disc(x,r>0.01 ? 0.15 : 0.11,f+0.006,r,chrome); stock.bar('enamel',at(-0.29,h+0.09,-0.02),at(0.29,h+0.09,-0.02),0.02,dark,'tube'); stock.bar('enamel',at(0.25,h,-0.05),at(0.42,h+0.44,-0.07),0.005,'#b3b3ac');
}

// The whole stall. It answers with where each kind lies, for whoever looks at the goods (../kiosk.js). `close`, because there is much to read. What the player does is in `deck`, which ../tape-deck.js fills.
export function layTapes(stock,{ y,back },pick) {
  const STEP = 0.262, x = i => -1.13+STEP*i, rows = [[0.175,0.008],[0.045,0.07],[-0.085,0.132]], left = [3,3,3,2,1,3], middle = (x(0)+x(5))/2, turn = much => much*(pick()-0.5);
  // The rack: three boards, each a step higher.
  rows.forEach(([z,up],r)=>{ stock.box('wood',[middle,y+up/2,z],[6*STEP,Math.max(0.012,up),0.12],'#8c7050'); stock.box('wood',[middle,y+up+0.008,z+0.055],[6*STEP,0.016,0.008],'#6a5236'); });
  const wares = TAPES.map((ware,i)=>{
    // Of what everybody asks for there are only a few left. In front lies the cassette itself, out of its case.
    rows.forEach(([z,up],r)=>{ if (r>=left[i]) return; for (const a of [-1,0,1]) if (left[i]>2 || r<left[i]-1 || a<1) drawCase(stock,ware,[x(i)+0.078*a+turn(0.006),y+up,z],turn(0.12),-0.3+turn(0.05)); });
    drawCassette(stock,ware,[x(i)-0.045,y+0.0065,0.375],turn(0.35),-1.45); stock.box('cardboard',[x(i)+0.072,y+0.03,0.36],[0.086,0.06,0.004],'#a98a5c',[-0.4,0,0]); stock.add('sheet','paper',[x(i)+0.072,y+0.0308,0.3622],[0.083,0.057,1],WHITE,[-0.4,0,0],part('price '+ware.id));
    return { id:ware.id,row:0,x:x(i),y:y+0.1,z:0.16,w:STEP*0.9,h:0.2,deep:0.52 };
  });
  drawPlayer(stock,y); stock.box('cardboard',[0.72,y+0.05,0.4],[0.33,0.1,0.004],'#a98a5c',[-0.3,0,0]); stock.add('sheet','paper',[0.72,y+0.051,0.4028],[0.32,0.093,1],WHITE,[-0.3,0,0],part('box'));
  // Three boxes with their backs up, for whoever has time, and packets of blank ones that nobody has opened.
  for (const [n,[bx,bz,many]] of [[0.72,0.24,20],[0.72,-0.08,19],[1.08,0.2,17]].entries()) { const w = 0.3, h = 0.075, d = 0.13+0.09; for (const s of [-1,1]) { stock.box('cardboard',[bx+s*w/2,y+h/2,bz],[0.005,h,d*0.62],'#a98a5c'); stock.box('cardboard',[bx,y+h/2,bz+s*d*0.31],[w,h,0.005],'#9b7e52'); }
    for (let i=0;i<many;i++) { const at = [bx-w/2+0.014+0.0172*i*(0.94+0.03*pick()),y+0.052+0.008*pick(),bz]; if (at[0]>bx+w/2-0.01) break; stock.box('enamel',at,[0.0155,0.07,0.109],pick()<0.6 ? '#1c1d20' : '#c9ced2',[0,turn(0.05),0]); stock.add('sheet','cover',[at[0],at[1]+0.0355,at[2]],[0.103,0.0145,1],WHITE,[-PI/2,0,PI/2],part('spine'+Math.floor(SPINES*pick()))); } }
  for (let k=0;k<3;k++) for (let i=0;i<4;i++) { const at = [1.02+0.075*i+turn(0.004),y+0.0088+0.0176*k,-0.16]; stock.box('enamel',at,[CASE[0],CASE[2],CASE[1]],'#c9ced2',[0,turn(0.05),0]); if (k===2) stock.add('sheet','cover',[at[0],at[1]+0.0092,at[2]],[CASE[0]-0.005,CASE[1]-0.005,1],WHITE,[-PI/2,0,0],part('tape_blank')); }
  // On the wall the same as on the cassettes, only larger.
  for (const [i,id] of ['tape_metal','tape_techno','tape_popsa','tape_italia'].entries()) { const at = -0.93+0.62*i; stock.add('sheet','paper',[at,1.62,back+0.004],[0.46,0.69,1],WHITE,[0,0,0.02*(i%2 ? 1 : -1)],part(id)); }
  const base = stock.base?.clone(), deck = { plays:null,far:0,loud:0,speed:1 };
  return Object.assign(wares,{ close:true,deck,live(root,Stock) {
    const f = SIZE[2]/2, one = works(stock.materials,stock.shapes,Stock,{ hubs:[[-0.0216,0.1317,f+0.0062],[0.0221,0.1317,f+0.0062]],cones:[-1,1].map(e=>[e*CONE[0],CONE[1],CONE[2]]),face:(s,ware)=>s.add('sheet','paper',[0,0.1285,f+0.005],[TAPE[0],TAPE[1],1],WHITE,[0,0,0],part('face '+ware.id)),
      cone:s=>{ s.add('cone','rubber',[0,0,0.004],[0.146,0.016,0.146],'#2a2b2f',[-PI/2,0,0]); s.add('ball','enamel',[0,0,0.006],[0.052,0.052,0.03],'#8d8f92'); } });
    one.root.applyMatrix4(base.multiply(new THREE.Matrix4().setPosition(PLAYER.x,y+PLAYER.up,PLAYER.z))); root.add(one.root); return delta => one.step(delta,deck);
  } });
}
