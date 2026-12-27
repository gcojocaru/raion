// The carpets of the bazaar (carpet-weaves.js draws what they show): the stall with two for the wall and a small one, the roll that goes to the gate on somebody's shoulder (../carry.js), and the stuff they are of at home, where a finger leaves a line in the pile (../carpets.js).
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { carpetWeave } from './carpet-weaves.js';
import { CARPETS, CARPET_RUG } from './stall-goods.js';
import { LEANS, ROLL } from './carry-plan.js';

// --- What is written, and what one sees at the end of a roll ---
const SIZE = [512,256], LABELS = { deer:[0,0,150,112],roses:[170,0,150,112],rug:[340,0,150,112],end:[0,120,128,128] }, part = id => { const [x,y,w,h] = LABELS[id]; return [x/SIZE[0],1-(y+h)/SIZE[1],w/SIZE[0],h/SIZE[1]]; }; let papers = null;
function written() {
  if (papers) return papers; const canvas = document.createElement('canvas'); [canvas.width,canvas.height] = SIZE; const c = canvas.getContext('2d'); c.textAlign = 'center'; c.textBaseline = 'middle';
  for (const { look,lei } of [...CARPETS,CARPET_RUG]) { const [x,y,w,h] = LABELS[look], wide = lei>9; c.fillStyle = '#e2dccb'; c.fillRect(x-2,y-2,w+4,h+4); c.fillStyle = '#a3271c'; c.font = font(84,900); c.fillText(lei,x+w/2-26,y+h/2+4,wide ? 80 : 60); c.font = font(34,900); c.fillText('lei',x+w/2+44,y+h/2+20); }
  // Turn after turn: the pile and the back of it.
  const [x,y,w] = LABELS.end, m = x+w/2, n = y+w/2; c.fillStyle = '#3a2016'; c.fillRect(x-2,y-2,w+4,w+4); c.lineWidth = 5; for (const [off,tone] of [[0,'#c9a878'],[0.5,'#8c3a26']]) { c.strokeStyle = tone; c.beginPath(); for (let t=0;t<=6;t+=0.02) { const r = 5+(t+off)*9.2, a = 2*Math.PI*t; c.lineTo(m+r*Math.cos(a),n+r*Math.sin(a)); } c.stroke(); }
  papers = new THREE.CanvasTexture(canvas); papers.anisotropy = 8; return papers;
}
// Where in the picture a piece is, as [u, v, wide, high].
const WHOLE = [0,0,1,1], PILE = 'paint *= 0.86+0.2*cloud(at*5.0); paint *= 0.93+0.14*grain(at*260.0);', shows = look => ({ rough:1,extra:true,side:THREE.DoubleSide,uniforms:{ marks:{ value:carpetWeave(look) } },declare:'uniform sampler2D marks;',age:`paint = texture2D(marks,vExtra.xy+vFace*vExtra.zw).rgb; if (!gl_FrontFacing) paint = vec3(0.36,0.29,0.19); ${PILE} glow = 0.16*paint;` });
export const carpetMaterials = (make = surface) => ({
  carpetdeer:make(shows('deer')),carpetroses:make(shows('roses')),carpetrug:make(shows('rug')),
  // The back of a rolled one: the knots in rows, and a shadow of what is inside.
  carpetback:make({ rough:1,age:'vec2 knots = abs(fract(at*46.0)-0.5); paint *= 0.72+0.34*smoothstep(0.08,0.34,min(knots.x,knots.y)); paint *= 0.72+0.5*cloud(at*vec2(9.0,4.0)); paint = mix(paint,vec3(0.09,0.05,0.04),0.35*smoothstep(0.55,0.75,cloud(at*13.0)));' }),
  carpetlabel:make({ rough:0.95,extra:true,side:THREE.DoubleSide,uniforms:{ papers:{ value:written() } },declare:'uniform sampler2D papers;',age:'paint *= pow(texture2D(papers,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2))*(0.86+0.16*cloud(at*9.0));' })
});
// The same at home. `nap` is how the pile lies after a finger went through it: brighter one way, darker the other, and in the middle nobody touched it.
export const napped = (make,look,uniforms,declare,more,map = carpetWeave(look)) => make({ map:'wool_boucle.jpg',normal:'wool_boucle_nor.jpg',size:0.3,depth:0.9,rough:1,uniforms:{ ...uniforms,marks:{ value:map } },declare:'uniform sampler2D marks; '+declare,age:`${more}paint = texture2D(marks,vFace).rgb*mix(1.0,dot(paint,vec3(0.33)),0.06)*(0.94+0.14*cloud(at*3.0))*(0.93+0.14*grain(at*210.0)); ${uniforms.nap ? 'if (abs(n3.x)>0.5) { float lies = texture2D(nap,vFace).r*2.0-1.0; paint *= 1.0+(lies>0.0 ? 1.9 : 0.85)*lies; paint += vec3(0.14,0.125,0.085)*max(0.0,lies); }' : ''}` });

// --- Shapes ---
// The roll as it lies on a shoulder, front to -z, its ends a little lower than the middle, with a piece of the last turn that has come loose.
const sag = z => -0.045*(z/1.3)**2, LONG = ROLL.front+ROLL.rear;
function load() {
  const g = new THREE.CylinderGeometry(ROLL.r,ROLL.r,LONG,20,16,true).rotateX(Math.PI/2).translate(0,0,(ROLL.rear-ROLL.front)/2), p = g.attributes.position; for (let i=0;i<p.count;i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(y,x), k = 1+0.05*((a+Math.PI)/(2*Math.PI))+0.012*Math.sin(3*a+7*z); p.setXYZ(i,x*k,y*k*0.96+sag(z),z); } g.computeVertexNormals(); return g;
}
export const CARPET_SHAPES = { 'carpet-face':() => new THREE.PlaneGeometry(1,1),'carpet-load':load,'carpet-end':() => new THREE.CircleGeometry(ROLL.r*1.02,20) };
export const TONE = '#8a4a34';
export function rolledUp(stock,tone = TONE) {
  stock.add('carpet-load','carpetback',[0,0,0],[1,1,1],tone); for (const [z,turn] of [[-ROLL.front,Math.PI],[ROLL.rear,0]]) stock.add('carpet-end','carpetlabel',[0,sag(z),z],[1,1,1],'#ffffff',[0,turn,0],part('end'));
  for (const z of [-0.72,0.35,1.2]) stock.add('tube','cloth',[0,sag(z),z],[ROLL.r*2.14,0.014,ROLL.r*2.1],'#d9cdb0',[Math.PI/2,0,0]);
}

// --- The stall ---
// Each kind has its roll with the end over the counter, so that one sees what is on it, and behind him hang the two large ones. `live` puts up the long roll that somebody has bought already.
export function layCarpets(stock,{ y,back },pick) {
  const wares = [], price = (look,x) => { stock.box('cardboard',[x,y+0.05,0.415],[0.156,0.116,0.004],'#a98a5c',[-0.3,0,0]); stock.add('carpet-face','carpetlabel',[x,y+0.051,0.4185],[0.148,0.11,1],'#ffffff',[-0.3,0,0],part(look)); };
  for (const [{ id,look },x,wide,tone] of [[CARPETS[0],-1.1,1.08,'#7a5a36'],[CARPETS[1],0.08,1.08,'#3d2a2c'],[CARPET_RUG,1.16,0.86,'#7f3a2c']]) {
    const thick = look==='rug' ? 0.12 : 0.2; stock.bar('carpetback',[x-wide/2,y+thick/2,0.02],[x+wide/2,y+thick/2,0.02],thick,tone,'tube'); for (const e of [-1,1]) stock.add('carpet-end','carpetlabel',[x+e*(wide/2+0.001),y+thick/2,0.02],[thick/2/ROLL.r,thick/2/ROLL.r,1],'#ffffff',[0,e*Math.PI/2,0],part('end'));
    // The lower part of the picture, from the roll to the edge and over it.
    const down = look==='rug' ? 0.5 : 0.62, over = 0.34, u = 0; stock.add('carpet-face','carpet'+look,[x,y+0.012,0.24],[wide,0.45,1],'#ffffff',[-Math.PI/2,0,0],[u,down*0.52,1,down*0.48]); stock.add('carpet-face','carpet'+look,[x,y+0.012-over/2,0.479],[wide,over,1],'#ffffff',[0,0,0],[u,0,1,down*0.52]); for (let i=0;i<14;i++) stock.box('cloth',[x-wide/2+wide*(i+0.5)/14,y-over-0.012,0.479],[0.018,0.045,0.006],'#d9cdb0');
    price(look,x+wide/2-0.12); wares.push({ id,row:0,x,y:y+0.1,z:0.16,w:wide,h:0.22,deep:0.56 });
  }
  ['deer','roses'].forEach((look,i)=>stock.add('carpet-face','carpet'+look,[i ? 0.86 : -0.86,1.5,back+0.03],[1.6,1.06,1],'#ffffff',[0,0,0],WHOLE));
  for (const [x,z,tone] of [[-0.5,-0.3,'#5a3a2a'],[0.62,-0.29,'#2f4a3a']]) stock.bar('carpetback',[x-0.62,y+0.1,z],[x+0.62,y+0.1,z],0.2+0.02*pick(),tone,'tube');
  wares.live = (root,Stock) => { const g = wares.load = new THREE.Group(), s = new Stock(stock.materials,CARPET_SHAPES); g.name = 'carpet for the gate'; rolledUp(s); s.build(g); lean(g); root.add(g); return () => {}; };
  return wares;
}
// Upright at the end of the counter, its long part up, against the pole.
const UP = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2+0.09,0,0)); export const leaning = { at:[LEANS.x,ROLL.front+0.06,LEANS.z-0.1],turn:UP }; export const lean = g => { g.position.set(...leaning.at); g.quaternion.copy(UP); };
