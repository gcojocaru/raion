// The toys of the bazaar, as tin, rubber and plastic from China and what was left of the factories at home. Each stands on 0 around the middle and looks along +z, whether on the stall, on the sill of flat 79 or before the camera of ../tools/pockets-studio.js.
// Faces, wings, windows and what is printed on a box are in one picture, drawn here. What has no place in it is plain.
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { BRICK, TOYS } from './stall-goods.js';
import { CASE, drawCase, drawScreen } from '../brick-case.js';
import { GAMES } from '../brick-rules.js';

const GOODS = [...TOYS,BRICK]; // What lies on the stall, from the left.
export const BALL = 0.14, CAR = [0.16,0.062,0.064];
const WIDE = 2048, HIGH = 1024, cells = new Map(), PI = Math.PI;
// In rows: name, width, height. The corner at the lower left stays white, for what is plain.
{ let x = 8, y = 8, high = 0; for (const [id,w,h] of [['ball',512,256],['chick',512,256],['roly',496,256],['hen',384,192],['hood',512,256],['girl',384,192],['tin',512,256],['brick',250,450],['back',200,400],['side',88,400],['brand',256,96],['load',256,160],...GOODS.map(t=>[t.id,176,120])]) { if (x+w+8>WIDE) { x = 8; y += high+8; high = 0; } cells.set(id,[x,y,w,h]); x += w+8; high = Math.max(high,h); } if (y+high>HIGH-24) throw new Error('the picture of the toys is full'); }
const part = id => { const [x,y,w,h] = cells.get(id); return [x/WIDE,1-(y+h)/HIGH,w/WIDE,h/HIGH]; };

function painted() {
  const canvas = document.createElement('canvas'); canvas.width = WIDE; canvas.height = HIGH; const c = canvas.getContext('2d'); let n = 41; const random = () => (n = (n*16807)%2147483647)/2147483647;
  c.fillStyle = '#ffffff'; c.fillRect(0,0,WIDE,HIGH);
  const at = (id,draw) => { const [x,y,w,h] = cells.get(id); c.save(); c.translate(x,y); c.beginPath(); c.rect(-3,-3,w+6,h+6); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineCap = 'round'; draw(w,h); c.restore(); };
  const fill = (tone,x,y,w,h) => { c.fillStyle = tone; c.fillRect(x,y,w,h); }, spot = (tone,x,y,rx,ry = rx,turn = 0) => { c.fillStyle = tone; c.beginPath(); c.ellipse(x,y,rx,ry,turn,0,7); c.fill(); }, line = (tone,wide,...points) => { c.strokeStyle = tone; c.lineWidth = wide; c.beginPath(); points.forEach((p,i)=>p.length===4 ? c.quadraticCurveTo(...p) : c[i ? 'lineTo' : 'moveTo'](...p)); c.stroke(); };
  const flower = (x,y,r,tone,heart = '#f2c230') => { for (let i=0;i<5;i++) spot(tone,x+0.62*r*Math.cos(i*2*PI/5),y+0.62*r*Math.sin(i*2*PI/5),0.45*r); spot(heart,x,y,0.34*r); };
  // What is round is drawn unrolled: the front is a quarter of the way along, and its left and right side are at the edge and in the middle.
  at('ball',(w,h)=>{ fill('#c22a22',-3,-3,w+6,h/2+3); fill('#24509a',-3,h/2,w+6,h/2+6); fill('#f1ece0',-3,h/2-27,w+6,54); fill('#2f8a4c',-3,h/2-5,w+6,10); for (let i=0;i<90;i++) spot('#00000012',w*random(),h*random(),2+7*random(),2); });
  const feathers = (w,h,tone) => { for (let j=0;j<9;j++) for (let i=0;i<24;i++) { const x = (i+j%2/2)*w/24, y = 20+j*h/9; c.strokeStyle = tone; c.lineWidth = 2; c.beginPath(); c.arc(x,y,9,0.2,PI-0.2); c.stroke(); } };
  at('chick',(w,h)=>{ fill('#f0b52c',-3,-3,w+6,h+6); fill('#e58a1e',-3,h*0.72,w+6,h); feathers(w,h,'#c9781a66');
    for (const x of [0,w/2,w]) { for (const [tone,rx,ry] of [['#7a1d14',66,44],['#c9341f',60,38],['#e9b335',40,24]]) spot(tone,x,h*0.5,rx,ry); for (let k=-2;k<=2;k++) line('#7a1d14',3,[x-34,h*0.5+k*9],[x+34,h*0.5+k*7]); } for (let i=0;i<3;i++) spot('#c9341f',w/4+26*(i-1),h*0.52+(i%2 ? 18 : 0),7); });
  at('hen',(w,h)=>{ fill('#f0b52c',-3,-3,w+6,h+6); feathers(w,h,'#c9781a55'); for (const s of [-1,1]) { const x = w/4+46*s; spot('#fff8e6',x,h*0.42,17,20); spot('#1a1614',x,h*0.42,10,13); spot('#ffffff',x-3,h*0.38,4); spot('#e0572b99',x+7*s,h*0.62,13,9); } });
  at('roly',(w,h)=>{ fill('#c4201c',-3,-3,w+6,h+6); fill('#8f1512',-3,h*0.8,w+6,h); spot('#e8b73a',w/4,h*0.47,66,76); spot('#f6efdf',w/4,h*0.47,60,70); for (const [x,y,r,tone] of [[0,-6,26,'#d3322a'],[-32,30,15,'#2c5fa0'],[31,32,15,'#e08a24'],[-28,-40,13,'#e08a24'],[29,-42,13,'#2c5fa0']]) flower(w/4+x,h*0.47+y,r,tone); for (const s of [-1,1]) line('#2f7a4a',4,[w/4,h*0.47+18],[w/4+16*s,h*0.47+40,w/4+8*s,h*0.47+58]); for (let i=0;i<16;i++) spot('#e8b73a',i*w/16+15,h*0.88,5); });
  const face = (x,y,r,lash) => { for (const s of [-1,1]) { spot('#ffffff',x+s*0.42*r,y-0.05*r,0.2*r,0.25*r); spot('#2b5fa8',x+s*0.41*r,y-0.02*r,0.14*r,0.2*r); spot('#15110f',x+s*0.41*r,y-0.01*r,0.08*r,0.13*r); spot('#ffffff',x+s*0.41*r-0.05*r,y-0.09*r,0.045*r); for (let k=0;k<3;k++) line('#1a1210',0.035*r,[x+s*(0.3+0.13*k)*r,y-0.27*r],[x+s*(0.3+0.17*k)*r,y-(0.27+lash)*r]); line('#6a3b1e',0.045*r,[x+s*0.24*r,y-0.5*r],[x+s*0.42*r,y-0.6*r,x+s*0.6*r,y-0.48*r]); spot('#e8786a77',x+s*0.6*r,y+0.32*r,0.17*r,0.12*r); }
    line('#b8574a',0.035*r,[x-0.04*r,y+0.22*r],[x,y+0.26*r,x+0.04*r,y+0.22*r]); line('#c0211f',0.075*r,[x-0.17*r,y+0.44*r],[x,y+0.58*r,x+0.17*r,y+0.44*r]); };
  at('hood',(w,h)=>{ fill('#c4201c',-3,-3,w+6,h+6); spot('#e8b73a',w/4,h*0.53,80,86); spot('#f2c9a4',w/4,h*0.54,73,79); c.save(); c.beginPath(); c.ellipse(w/4,h*0.54,73,79,0,0,7); c.clip(); for (const [x,r] of [[-26,40],[26,40]]) spot('#5a2f16',w/4+x,h*0.27,r,26); c.restore(); face(w/4,h*0.58,74,0.1); flower(w/4,h*0.1,17,'#f6efdf'); });
  at('girl',(w,h)=>{ fill('#eec09a',-3,-3,w+6,h+6); face(w/4,h*0.52,60,0.16); });
  // The tin of the car: its side below, and what one sees from above over it, the front to the right.
  at('tin',(w,h)=>{ const X = m => (m/CAR[0]+0.5)*w, Y = m => h-(m/CAR[2])*h/2, shape = (tone,points) => { c.fillStyle = tone; c.beginPath(); points.forEach(([x,y],i)=>c[i ? 'lineTo' : 'moveTo'](X(x),Y(y))); c.fill(); };
    shape('#22303a',[[-0.044,0.043],[-0.034,0.0575],[-0.013,0.0575],[-0.013,0.043]]); shape('#22303a',[[-0.009,0.043],[-0.009,0.0575],[0.0105,0.0575],[0.0275,0.043]]); shape('#6d8896',[[-0.03,0.0575],[-0.023,0.0575],[-0.031,0.043],[-0.038,0.043]]); shape('#6d8896',[[0,0.0575],[0.005,0.0575],[0.012,0.043],[0.006,0.043]]);
    fill('#fff6d8',0,Y(0.034),w,5); fill('#00000055',0,Y(0.0165),w,4); for (const x of [-0.045,-0.011,0.031]) line('#00000088',2.5,[X(x),Y(0.041)],[X(x),Y(0.018)]); fill('#00000088',X(-0.006),Y(0.0375),14,3); spot('#f6efdf',X(0.011),Y(0.0265),22); c.fillStyle = '#1b1a22'; c.font = font(36,900); c.fillText('8',X(0.011),Y(0.026)); for (const x of [-0.048,0.048]) spot('#1c1b1a',X(x),Y(0.013),45,38);
    fill('#ffd24a',X(0.072),Y(0.031),26,14); fill('#ffffff',X(-0.08),Y(0.031),20,14); fill('#ffffff',0,-3,w,h/2+2);
    fill('#22303a',X(0.0125),10,X(0.033)-X(0.0125),h/2-20); fill('#22303a',X(-0.049),12,X(-0.036)-X(-0.049),h/2-24); for (const y of [h/4-15,h/4+7]) fill('#fff6d8',0,y,w,8); for (const x of [0.012,0.0335,-0.0355,-0.05]) line('#00000066',2,[X(x),6],[X(x),h/2-6]); for (const y of [20,h/2-20]) spot('#ffd24a',X(0.077),y,8); });
  const pink = (w,h) => { const g = c.createLinearGradient(0,0,0,h); g.addColorStop(0,'#f7a8cf'); g.addColorStop(1,'#d92f86'); c.fillStyle = g; c.fillRect(-3,-3,w+6,h+6); };
  at('back',(w,h)=>{ pink(w,h); c.save(); c.translate(w/2,h*0.42); for (let i=0;i<14;i++) { c.rotate(PI/7); c.fillStyle = '#ffffff30'; c.beginPath(); c.moveTo(0,0); c.lineTo(-34,-420); c.lineTo(34,-420); c.fill(); } c.restore(); for (let i=0;i<16;i++) flower(w*random(),h*(0.1+0.88*random()),9+9*random(),i%2 ? '#ffffff' : '#ffd9ec'); });
  at('side',(w,h)=>{ pink(w,h); c.translate(w/2,h/2); c.rotate(-PI/2); c.fillStyle = '#ffffff'; c.font = `italic 700 74px Georgia,"Liberation Serif",serif`; c.fillText('Barby',0,4); });
  at('brand',(w,h)=>{ fill('#d92f86',-3,-3,w+6,h+6); c.font = `italic 700 78px Georgia,"Liberation Serif",serif`; c.lineWidth = 8; c.strokeStyle = '#8c1250'; c.strokeText('Barby',w/2-6,h*0.44); c.fillStyle = '#ffffff'; c.fillText('Barby',w/2-6,h*0.44); c.font = font(15,700); c.fillText('FASHION DOL · MADE IN CHINA',w/2,h*0.87); });
  at('load',(w,h)=>{ fill('#1f4f93',-3,-3,w+6,h+6); fill('#f2c230',-3,h*0.72,w+6,h); c.save(); c.translate(w*0.5,h*0.44); for (let i=0;i<6;i++) line('#ffffff66',5,[-w*0.46,-40+15*i],[-w*0.2,-40+15*i]); c.fillStyle = '#d3261f'; c.beginPath(); for (const [i,[x,y]] of [[-74,18],[-74,-6],[-48,-10],[-32,-34],[18,-34],[42,-8],[78,0],[80,18]].entries()) c[i ? 'lineTo' : 'moveTo'](x,y); c.fill(); fill('#cfe3ee',-28,-27,22,17); fill('#cfe3ee',0,-27,20,17); for (const x of [-46,46]) { spot('#1b1a1a',x,20,15); spot('#d8d8d2',x,20,7); } c.restore(); c.fillStyle = '#b01f1a'; c.font = font(30,900); c.fillText('SUPER CAR',w/2,h*0.87); });
  at('brick',(w,h)=>{ c.scale(w/CASE[0],h/CASE[1]); drawCase(c); const [race] = GAMES; drawScreen(c,{ cells:race.cells(race.still()),name:race.name,number:1,best:9999 }); });
  // The price, with a felt pen on the lid of a box, as at the jeans.
  GOODS.forEach(({ id,lei })=>at(id,(w,h)=>{ fill('#b99a68',-3,-3,w+6,h+6); for (let x=0;x<w;x+=7) fill('#0000000e',x,0,2,h); c.translate(w/2,h/2); c.rotate(0.08*(random()-0.5)); c.fillStyle = '#1b1a22'; c.font = font(lei>9 ? 76 : 92,900); c.fillText(lei,lei>9 ? -30 : -26,4); c.font = font(lei>9 ? 34 : 40,800); c.fillText('lei',lei>9 ? 48 : 38,20); }));
  const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; return map;
}

// `make` builds a surface as the place needs it: outdoors, or in the light of the lamps of the flat. `extra` of a part is its place in the picture.
export function toyMaterials(make = surface) {
  const toys = { value:painted() }, of = (rough,age = '') => make({ rough,extra:true,uniforms:{ toys },declare:'uniform sampler2D toys;',age:`paint *= pow(texture2D(toys,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2)); ${age}` });
  return { toy:of(0.34),plush:of(0.9,'paint *= 0.88+0.2*cloud(vFace*vec2(30.0,6.0));') };
}
// The tin of the car, pressed in one piece. From the side the lower half of its picture lies on it, and from elsewhere the upper one.
function tin() {
  const [L,H,W] = [CAR[0],CAR[2],CAR[1]], s = new THREE.Shape(); [[-0.077,0.012],[-0.077,0.0365],[-0.052,0.0395],[-0.036,0.058],[0.012,0.058],[0.034,0.0395],[0.07,0.035],[0.077,0.029],[0.077,0.012]].forEach((p,i)=>s[i ? 'lineTo' : 'moveTo'](...p));
  const g = new THREE.ExtrudeGeometry(s,{ depth:W-0.008,bevelThickness:0.004,bevelSize:0.003,bevelSegments:2 }).translate(0,0,-(W-0.008)/2), p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)/L+0.5,Math.abs(n.getZ(i))>0.75 ? 0.5*p.getY(i)/H : 0.5+0.5*(p.getZ(i)/W+0.5)); return g;
}
const skirt = around => () => new THREE.LatheGeometry([[0.13,0.5],[0.17,0.36],[0.3,0.05],[0.44,-0.32],[0.5,-0.5],[0.42,-0.47]].reverse().map(p=>new THREE.Vector2(...p)),around);
export const TOY_SHAPES = { tin,globe:() => new THREE.SphereGeometry(0.5,18,12),skirt:skirt(18),hoop:() => new THREE.TorusGeometry(0.36,0.14,8,22) };
// On the stall there are dozens of them, and nobody sees one from as close as at home.
export const STALL_SHAPES = { tin,globe:() => new THREE.SphereGeometry(0.5,13,8),skirt:skirt(10),hoop:() => new THREE.TorusGeometry(0.36,0.14,4,14),net:() => new THREE.CylinderGeometry(0.5,0.5,1,3,1,true) };

const RED = '#c4201c', WHITE = '#ffffff', INK = '#1c1b1a', SKIN = '#eec09a', GOLD = '#e0b13a';
// How something is drawn at x, y, z, turned about its own middle, and leaning back by `tilt`. `stock` is put back where it was.
const seated = draw => (stock,[x,y,z] = [0,0,0],turn = 0,look = 0,tilt = 0) => { const was = stock.base.clone(); stock.base.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(tilt,turn,0,'YXZ')).setPosition(x,y,z)); draw(stock,look); stock.base.copy(was); };
const DRESSES = ['#e0468f','#4f86c9','#f2e6c8','#a83a9c'], PAINTS = ['#d6261f','#f0b72a','#2f6fc0','#2f8f4e'];

export const DRAW = {
  // Yellow tin, and a key in its side.
  toy_chicken:seated(s=>{
    s.add('globe','toy',[0,0.045,-0.004],[0.06,0.054,0.078],WHITE,[-0.22,0,0],part('chick')); s.add('globe','toy',[0,0.08,0.026],[0.038,0.037,0.037],WHITE,undefined,part('hen')); s.add('cone','toy',[0,0.077,0.05],[0.013,0.017,0.011],'#e0641c',[PI/2,0,0]);
    for (const [y,z,r] of [[0.1,0.034,0.012],[0.103,0.025,0.014],[0.099,0.016,0.012]]) s.add('ball','toy',[0,y,z],[0.006,r,r],RED); s.add('ball','toy',[0,0.065,0.043],[0.006,0.012,0.008],RED); for (const e of [-1,0,1]) s.add('ball','toy',[0.007*e,0.068,-0.044],[0.008,0.034,0.016],e ? '#e58a1e' : RED,[-0.7,0,0]);
    for (const e of [-1,1]) { s.bar('toy',[0.012*e,0.004,0.004],[0.012*e,0.025,0],0.005,'#e0641c'); s.box('toy',[0.013*e,0.003,0.01],[0.014,0.006,0.03],'#e0641c'); }
  }),
  toy_key:seated(s=>{ s.bar('metal',[0,0,0],[0.02,0,0],0.005,'#b4b4ad'); for (const e of [-1,1]) s.add('hoop','metal',[0.024,0.008*e,0],[0.016,0.019,0.012],'#b4b4ad',[0,PI/2,0]); }),
  toy_ball:seated(s=>s.add('globe','toy',[0,BALL/2,0],[BALL,BALL,BALL],WHITE,[0.35,0,0.42],part('ball'))),
  // It drives along +z.
  toy_car:seated((s,look)=>{
    s.add('tin','toy',[0,0,0],[1,1,1],PAINTS[look%4],[0,-PI/2,0],part('tin')); for (const z of [0.077,-0.077]) s.box('metal',[0,0.0165,z],[0.056,0.005,0.007],'#c9c9c2');
    for (const z of [-0.048,0.048]) for (const e of [-1,1]) { s.add('tube','plush',[0.0285*e,0.0125,z],[0.025,0.01,0.025],INK,[0,0,PI/2]); s.add('tube','metal',[0.0336*e,0.0125,z],[0.013,0.002,0.013],'#c9c9c2',[0,0,PI/2]); }
  }),
  // Heavy at the bottom, and it rings when it rocks.
  toy_roly:seated(s=>{ s.add('globe','toy',[0,0.05,0],[0.104,0.1,0.104],WHITE,undefined,part('roly')); s.add('globe','toy',[0,0.12,0],[0.07,0.068,0.068],WHITE,undefined,part('hood')); for (const e of [-1,1]) s.add('ball','toy',[0.045*e,0.083,0.012],[0.028,0.028,0.028],RED); s.add('ball','toy',[0,0.156,0],[0.014,0.01,0.014],GOLD); }),
  // In its box, which is most of the price.
  toy_doll:seated((s,look)=>{
    const w = 0.15, h = 0.32, d = 0.07, box = '#d92f86', dress = DRESSES[look%4]; s.box('toy',[0,h/2,-d/2],[w,h,0.003],WHITE,undefined,part('back')); for (const e of [-1,1]) { s.box('toy',[e*w/2,h/2,0],[0.003,h,d],WHITE,undefined,part('side')); s.box('toy',[e*(w/2-0.006),h/2,d/2],[0.012,h,0.003],box); }
    for (const y of [0.0015,h]) s.box('toy',[0,y,0],[w,0.003,d],box); s.box('toy',[0,h-0.027,d/2+0.001],[w,0.054,0.003],WHITE,undefined,part('brand')); s.box('toy',[0,0.008,d/2],[w,0.016,0.003],box);
    for (const e of [-1,1]) { s.bar('toy',[0.011*e,0.012,0.004],[0.013*e,0.12,0],0.013,SKIN); s.box('toy',[0.011*e,0.012,0.009],[0.012,0.01,0.026],box); s.bar('toy',[0.02*e,0.202,0],[0.04*e,0.165,0.006],0.0095,SKIN); s.bar('toy',[0.04*e,0.165,0.006],[0.034*e,0.13,0.016],0.0085,SKIN); }
    s.add('skirt','plush',[0,0.12,0],[0.096,0.104,0.056],dress); s.add('skirt','plush',[0,0.185,0],[0.042,-0.036,0.028],dress); s.box('toy',[0,0.169,0],[0.03,0.006,0.024],GOLD); s.bar('toy',[0,0.2,0],[0,0.222,0],0.012,SKIN); s.add('globe','toy',[0,0.236,0.002],[0.036,0.043,0.037],WHITE,undefined,part('girl'));
    const hair = ['#f0cf6a','#f0cf6a','#7a4a22','#f0cf6a'][look%4]; s.add('ball','plush',[0,0.243,-0.005],[0.046,0.044,0.036],hair); s.add('ball','plush',[0,0.21,-0.016],[0.058,0.094,0.024],hair); for (const e of [-1,1]) s.add('ball','plush',[0.02*e,0.225,0],[0.014,0.062,0.018],hair);
  }),
  // Its buttons and its screen are printed on it.
  toy_brick:seated(s=>{ const [w,h,d] = [0.088,0.158,0.022]; s.box('toy',[0,h/2,-0.001],[w,h,d],'#1c5f5c'); s.box('toy',[0,h/2,d/2],[w-0.002,h-0.002,0.002],WHITE,undefined,part('brick')); })
};
// The box in which a car comes.
const carton = seated(s=>s.box('toy',[0,0.045,0],[0.18,0.09,0.09],WHITE,undefined,part('load')));

// Wound up: three quick pecks, and then it looks around. How far it leans forward at the time `t`, 0 to 1.
export const peck = t => { const u = t%2.1; return u<1.2 ? Math.abs(Math.sin(u*PI/0.4))**0.7 : 0; };
// One that can move, with the key that turns as the spring runs down.
export function windUp(materials,shapes,Stock) {
  const root = new THREE.Group(), hen = new THREE.Group(), key = new THREE.Group(); hen.name = 'chicken'; for (const [g,draw] of [[hen,DRAW.toy_chicken],[key,DRAW.toy_key]]) { const s = new Stock(materials,shapes); draw(s); s.build(g); } key.position.set(0.027,0.046,-0.004); hen.add(key); root.add(hen);
  return { root,step(t,on = 1) { const lean = on*peck(t); hen.rotation.x = 0.62*lean; hen.position.set(0,0.004*Math.abs(Math.sin(t*15))*on,0); key.rotation.x = -5*t; } };
}

// All of them in the flat, each a group of its own. `show` says which are there and how they stand (../toys-home.js), and `put` gives a place in the world for a point of the plan and a height.
export function toysAtHome(materials,shapes,Stock,put,{ sill,high }) {
  const root = new THREE.Group(), all = {}, one = id => { const g = new THREE.Group(), s = new Stock(materials,shapes); DRAW[id](s); s.build(g); return g; }, axis = new THREE.Vector3(), more = new THREE.Quaternion(), chicken = windUp(materials,shapes,Stock);
  for (const { id } of TOYS) { const g = all[id] = id==='toy_chicken' ? chicken.root : id==='toy_ball' ? new THREE.Group() : one(id); g.name = id; g.visible = false; if (sill[id]) { g.position.set(...put(sill[id],high)); g.rotation.y = { toy_chicken:0.35,toy_roly:-0.1,toy_doll:-0.25 }[id]; } root.add(g); }
  // The ball turns about its middle, and the roly-poly rocks about the middle of its belly and rolls along.
  const ball = one('toy_ball'); ball.children.forEach(m=>m.position.y -= BALL/2); all.toy_ball.add(ball);
  return { root,
    turn(da,db) { const far = Math.hypot(da,db); if (far>1e-5) ball.quaternion.premultiply(more.setFromAxisAngle(axis.set(-db/far,0,-da/far),far/(BALL/2))); },
    show(ids,{ ball:b,car,time,wound,lean }) {
      for (const id in all) all[id].visible = ids.includes(id); all.toy_ball.position.set(...put(b,0)); all.toy_ball.position.y += BALL/2; all.toy_car.position.set(...put(car,0)); all.toy_car.rotation.y = car.way>0 ? 0 : PI;
      chicken.step(time,wound); const roly = all.toy_roly, [x,y,z] = put(sill.toy_roly,high); roly.rotation.z = lean; roly.position.set(x+0.05*Math.sin(lean)-0.05*lean,y+0.05*(1-Math.cos(lean)),z);
    } };
}

// The whole stall. It answers with where each kind lies, and `live` puts the one in that moves (bazaar.js).
export function layToys(stock,{ w,y },pick) {
  const wide = w/GOODS.length, x = i => (i-2.5)*wide*0.97, turn = () => 0.5*(pick()-0.5), wares = GOODS.map((ware,i)=>({ id:ware.id,row:0,x:x(i),y:y+[0.09,0.15,0.09,0.11,0.17,0.1][i],z:0.01,w:wide*0.9,h:[0.17,0.27,0.17,0.2,0.32,0.18][i],deep:0.64 }));
  for (const [a,b] of [[0.085,0.13],[0.01,-0.05],[-0.09,-0.14],[0.1,-0.17]]) DRAW.toy_chicken(stock,[x(0)+a,y,b],2*turn()); DRAW.toy_key(stock,[x(0)+0.112,y+0.046,0.13]);
  // The balls lie in a basin.
  stock.add('cone','enamel',[x(1),y+0.045,-0.02],[0.275,0.09,0.275],'#e9e6dc',[PI,0,0]); stock.add('hoop','enamel',[x(1),y+0.09,-0.02],[0.285,0.285,0.05],'#2f5fa0',[PI/2,0,0]);
  for (const [a,b,up] of [[-0.069,-0.058,0.066],[0.071,-0.055,0.066],[0.002,0.062,0.066],[0.002,-0.02,0.178]]) stock.add('globe','toy',[x(1)+a,y+up+BALL/2,b-0.01],[BALL,BALL,BALL],WHITE,[3*pick(),6*pick(),pick()],part('ball'));
  for (let i=0;i<6;i++) DRAW.toy_car(stock,[x(2)+(i%3-1)*0.088,y,i<3 ? 0.13 : -0.05],0.4+0.25*turn(),i); for (const up of [0,0.09]) carton(stock,[x(2)+0.1*up,y+up,-0.22],0.3*turn());
  for (const [a,b] of [[-0.07,0.11],[0.055,0.13],[-0.015,-0.03],[0.085,-0.12],[-0.09,-0.16]]) DRAW.toy_roly(stock,[x(3)+a,y,b],turn());
  for (const [i,[a,b]] of [[-0.074,-0.15],[0.08,-0.16],[0,0.03]].entries()) DRAW.toy_doll(stock,[x(4)+a,y,b],0.15*turn(),i);
  // Two lean on a third box, and one lies before them.
  stock.box('cardboard',[x(5),y+0.05,-0.18],[0.24,0.1,0.13],'#a98a5c'); for (const a of [-0.062,0.06]) DRAW.toy_brick(stock,[x(5)+a,y+0.006,-0.045],0.3*turn(),0,-0.42); DRAW.toy_brick(stock,[x(5)+0.01,y+0.012,0.19],0.5*turn(),0,-1.3);
  GOODS.forEach(({ id },i)=>{ stock.box('cardboard',[x(i),y+0.034,0.3],[0.1,0.068,0.004],'#a98a5c',[-0.45,0,0]); stock.box('toy',[x(i),y+0.0352,0.3032],[0.096,0.065,0.001],WHITE,[-0.45,0,0],part(id)); });
  // One more dozen of balls hangs in a net from a pipe, so that children see it from the gate.
  const [px,pz,top] = [w/2-0.03,-0.3,1.72], [nx,nz] = [px-0.02,pz+0.24]; stock.bar('oldpaint',[px,0,pz],[px,top,pz],0.035,'#6f7a7c','tube'); stock.bar('oldpaint',[px,top-0.02,pz],[nx,top-0.02,nz],0.025,'#6f7a7c','tube'); stock.bar('cloth',[nx,top-0.03,nz],[nx,1.5,nz],0.01,'#3a7a52');
  for (const [k,[a,up,b]] of [[0,0.98,0],[-0.068,1.09,0.03],[0.066,1.11,-0.03],[0.01,1.21,0.05],[-0.01,1.24,-0.07],[0,1.35,0]].entries()) stock.add('globe','toy',[nx+a,up,nz+b],[BALL,BALL,BALL],WHITE,[k,2.4*k,1.3*k],part('ball'));
  const rows = [[0.9,0.02],[0.93,0.075],[1.02,0.13],[1.13,0.152],[1.25,0.15],[1.36,0.105],[1.44,0.05],[1.5,0.008]], knot = (j,i) => { const a = (i+j/2)*PI/4; return [nx+rows[j][1]*Math.cos(a),rows[j][0],nz+rows[j][1]*Math.sin(a)]; };
  for (let j=0;j<rows.length-1;j++) for (let i=0;i<8;i++) for (const e of [0,-1]) stock.bar('cloth',knot(j,i),knot(j+1,i+e),0.004,'#3a7a52','net');
  const base = stock.base?.clone(); return Object.assign(wares,{ live(root,Stock) { const one = windUp(stock.materials,stock.shapes,Stock); let t = 0; one.root.applyMatrix4(base.multiply(new THREE.Matrix4().makeRotationY(0.25).setPosition(x(0)-0.055,y,0.15))); root.add(one.root); return delta => one.step(t += delta); } });
}
