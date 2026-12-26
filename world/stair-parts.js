// The heavier pieces of the stairwell at true size, and what is written and pinned on its walls. Nothing here knows where it hangs (stairwell.js).
import * as THREE from 'three';
import { FLIGHT, RISE, HALF } from './stair-plan.js';
import { FITTINGS } from './fittings.js';
import { font } from './board.js';
import { seeded } from './geom.js';

// How wide the two flights are: the one from the door to the flats, and the one to the window.
export const WIDE = { up:HALF+FLIGHT.right-0.065,back:HALF-FLIGHT.right-0.065 };
// One flight cast in a single piece: steps with a rounded edge above, a smooth slope below. It climbs towards -z from its lower edge, and `uv` says in metres how far it is to the nearer side and along the run.
// Thirty years of feet have worn the edges down in the middle.
const NOSE = 0.02, THICK = 0.16, WORN = 0.009;
export const march = wide => () => {
  const { count,run,rise } = FLIGHT, shape = new THREE.Shape().moveTo(0,-THICK).lineTo(0,0), r = 0.018;
  for (let i=0;i<count;i++) {
    const d = i*run, h = (i+1)*rise; shape.lineTo(d,h-0.045); shape.lineTo(d-NOSE,h-0.038);
    for (let k=0;k<=4;k++) { const t = k*Math.PI/8; shape.lineTo(d-NOSE+r-r*Math.cos(t),h-r+r*Math.sin(t)); }
    shape.lineTo(d+0.09,h); shape.lineTo(d+run,h);
  }
  shape.lineTo(count*run,RISE-THICK); shape.closePath();
  const g = new THREE.ExtrudeGeometry(shape,{ depth:wide,steps:12,bevelEnabled:false }), at = g.attributes.position, uv = g.attributes.uv;
  for (let i=0;i<at.count;i++) {
    const d = at.getX(i), h = at.getY(i), across = at.getZ(i)-wide/2, step = Math.round(d/run), top = (step+1)*rise;
    if (step<count && Math.abs(d-step*run)<0.05 && h>top-0.03) at.setY(i,h-WORN*Math.exp(-((across/(0.24*wide))**2))*(1-(2*across/wide)**2));
    uv.setXY(i,wide/2-Math.abs(across),d);
  }
  // From (along, up, across) to (across, up, back).
  g.applyMatrix4(new THREE.Matrix4().set(0,0,1,-wide/2,0,1,0,0,-1,0,0,0,0,0,0,1)); g.computeVertexNormals(); return g;
};

// Bottles and jars, closed below, standing on the floor.
const turned = points => () => new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),18);
export const PARTS = {
  marchUp:march(WIDE.up),marchBack:march(WIDE.back),rib:FITTINGS.rib,
  sheet:() => new THREE.PlaneGeometry(1,1),
  bottle:turned([[0,0],[0.034,0],[0.036,0.006],[0.036,0.15],[0.03,0.185],[0.0145,0.215],[0.0135,0.262],[0.0165,0.264],[0.0165,0.275],[0.012,0.276]]),
  jar:turned([[0,0],[0.07,0],[0.077,0.01],[0.077,0.18],[0.066,0.212],[0.044,0.226],[0.044,0.244],[0.047,0.246]]),
  lid:turned([[0,0.012],[0.049,0.012],[0.05,0.01],[0.05,0]]),
  pail:turned([[0,0.004],[0.1,0.004],[0.102,0],[0.142,0.27],[0.147,0.272],[0.147,0.279],[0.139,0.277],[0.099,0.012],[0,0.012]])
};

// Everything on paper or in chalk is in one picture. Where each piece is in it: [left, top, width, height] in pixels, and how wide it hangs, in metres.
export const SHEET = 1024;
export const PAPERS = {
  chute:{ at:[0,0,256,340],wide:0.21 },gas:{ at:[256,0,256,340],wide:0.21 },bulb:{ at:[512,0,256,340],wide:0.2 },pram:{ at:[768,0,256,200],wide:0.17 },
  meters:{ at:[768,200,256,256],wide:0.3 },volt:{ at:[768,456,128,128],wide:0.11 },
  tsoi:{ at:[0,340,384,190],wide:0.85 },zimbru:{ at:[384,340,384,130],wide:0.72 },heart:{ at:[384,470,256,200],wide:0.42 },smoke:{ at:[0,530,384,240],wide:0.58 },
  noughts:{ at:[640,584,200,200],wide:0.26 },tally:{ at:[840,584,184,100],wide:0.24 },cat:{ at:[640,784,200,200],wide:0.3 },disco:{ at:[0,770,384,120],wide:0.6 }
};
// Letters for walls, as the strokes of a hand on a grid four wide and six high. The width comes first. Fonts for handwriting differ from one computer to the next, and few have both alphabets.
const B = [4,[0,6,0,0,2.6,0.3,3.2,1.5,2.4,2.8,0,3,3,3.4,3.7,4.6,2.9,5.8,0,6]], O = [4,[2,0,0.4,1.4,0.2,4,1.7,6,3.5,4.8,3.8,2,2.2,0,1.6,0.2]], A = [4,[0,6,2,0,4,6],[0.7,4,3.3,3.9]], T = [4,[0,0,4,0.1],[2,0,2.1,6]], BREVE = [1,-1.7,2,-1,3,-1.8];
const STROKES = { A,B,O,T,'0':O,'В':B,'О':O,'Ă':[...A,BREVE],'Ț':[...T,[2.4,7,1.8,8.2]],D:[4,[0,6,0,0,2.4,0.4,3.8,3,2.4,5.7,0,6]],E:[3.6,[3.4,0,0,0.1,0,6,3.6,5.9],[0,3,2.6,2.9]],F:[3.4,[3.4,0,0,0.1,0.1,6],[0,3,2.5,2.9]],I:[0.6,[0.3,0,0.3,6]],
  M:[5,[0,6,0.5,0,2.5,3.8,4.4,0,5,6]],N:[4,[0,6,0,0,3.8,6,3.9,0]],R:[4,[0,6,0,0,2.8,0.3,3.3,1.7,2.4,3,0,3.2,3.8,6]],U:[4,[0,0,0.2,4.5,1.6,6,3.2,5.4,3.9,4,4,0]],Z:[4,[0,0.3,4,0,0.2,6,4.2,5.8]],'1':[1.6,[0,1.5,1.5,0,1.5,6]],
  'Ц':[4.4,[0,0,0.1,6,4.3,6,4.3,7.4],[3.5,0,3.5,6]],'И':[3.8,[0,0,0.1,6,3.6,0,3.7,6]],'Й':[3.8,[0,0,0.1,6,3.6,0,3.7,6],BREVE],'Ж':[5,[2.5,0,2.4,6],[0,0,2.4,3,0,6],[5,0,2.4,3,5,6]],
  '+':[3,[1.5,1.6,1.5,4.6],[0,3.1,3,3.1]],'!':[0.6,[0.3,0,0.3,4.2],[0.3,5.8,0.3,6]],'?':[3,[0,1,1.3,0,2.9,1.2,1.4,3,1.4,4.2],[1.4,5.8,1.4,6]],'’':[0.6,[0.4,0,0,1.4]],',':[0.6,[0.4,5.6,0,7]],' ':[2] };
// Writes with the pen that is set, no letter quite like the one before it. `size` is the height of a letter.
function scrawl(c,text,x,y,size,seed = 1) {
  const pick = seeded(seed), k = size/6; let along = x;
  for (const letter of text) {
    const [wide,...strokes] = STROKES[letter], lift = 0.7*(pick()-0.5), lean = 0.1*(pick()-0.5);
    for (const s of strokes) { c.beginPath(); for (let i=0;i<s.length;i+=2) c.lineTo(along+k*(s[i]-lean*s[i+1]+0.2*(pick()-0.5)),y+k*(s[i+1]+lift+0.2*(pick()-0.5))); c.stroke(); }
    along += k*(wide+1.5);
  }
}
export const writable = text => [...text].every(letter=>STROKES[letter]);
export const WRITTEN = ['ЦОЙ','ЖИВ','ZIMBRU','M+D','NU FUMAȚI!','DA’ UNDE?','AFARĂ, MĂI','10 B E TARE'];
export const HAND = '"Segoe Print","Bradley Hand","Comic Sans MS",cursive', TYPED = '"Courier New",Courier,monospace';
export function drawPapers(c) {
  const on = (name,draw) => { const [x,y,w,h] = PAPERS[name].at; c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); c.translate(x,y); draw(w,h); c.restore(); };
  const lines = (list,x,y,step) => list.forEach((s,i)=>c.fillText(s,x,y+i*step));
  const page = (tone,name,draw) => on(name,(w,h)=>{ c.fillStyle = tone; c.fillRect(3,3,w-6,h-6); c.fillStyle = 'rgba(90,60,20,0.13)'; c.fillRect(3,h*0.5,w-6,2); draw(w,h);
    // Drawing pins, with a little rust around them.
    for (const x of [16,w-16]) { c.fillStyle = 'rgba(120,60,20,0.5)'; c.beginPath(); c.arc(x,15,8,0,7); c.fill(); c.fillStyle = '#6e675a'; c.beginPath(); c.arc(x,14,5,0,7); c.fill(); } });
  c.clearRect(0,0,SHEET,SHEET); c.textBaseline = 'alphabetic';
  page('#e9e0c6','chute',w=>{ c.fillStyle = '#26221d'; c.textAlign = 'center'; c.font = `700 27px ${TYPED}`; lines(['STIMAȚI','LOCATARI!'],w/2,62,30); c.font = `700 19px ${TYPED}`; lines(['Nu aruncați sticle','și moloz în','conducta de gunoi.','Se înfundă la','etajul trei.'],w/2,138,27); c.font = `16px ${TYPED}`; c.fillText('Administrația',w/2,302); });
  page('#ddd3b4','gas',()=>{ c.fillStyle = '#26221d'; c.textAlign = 'left'; c.font = `700 21px ${TYPED}`; lines(['Datornici','la gaz:'],24,58,26); c.font = `19px ${TYPED}`; lines(['ap. 88 . . 14,60','ap. 93 . . 22,15','ap. 97 . .  9,40','ap. 101 .  31,00','ap. 104 .  17,85'],24,126,29);
    // One of them has crossed themselves out.
    c.strokeStyle = '#22408c'; c.lineWidth = 4; c.beginPath(); for (let k=0;k<9;k++) c.lineTo(24+k*24,(k%2 ? 170 : 184)); c.stroke(); c.fillStyle = '#22408c'; c.font = `700 23px ${HAND}`; c.fillText('am plătit!!',72,304); });
  page('#f0ead8','bulb',w=>{ c.fillStyle = '#2b3f86'; c.textAlign = 'center'; c.font = `700 25px ${HAND}`; lines(['Cine a luat','becul de la','etajul cinci','să-l pună','la loc!'],w/2,70,38); c.font = `700 22px ${HAND}`; c.fillStyle = '#8c2a26'; c.fillText('Se știe cine.',w/2,290); });
  page('#e4dcc6','pram',w=>{ c.fillStyle = '#26221d'; c.textAlign = 'center'; c.font = `700 25px ${HAND}`; lines(['Vînd cărucior.','Stare bună.','ap. 96'],w/2,64,38); c.strokeStyle = '#26221d'; c.lineWidth = 1; for (let k=1;k<6;k++) { c.beginPath(); c.moveTo(w*k/6,160); c.lineTo(w*k/6,200); c.stroke(); } });
  // Four meters behind their little panes.
  on('meters',()=>{ c.fillStyle = '#15130f'; c.fillRect(0,0,256,256); for (let k=0;k<4;k++) { const x = 8+(k%2)*124, y = 8+(k>>1)*124; c.fillStyle = '#d5d0bf'; c.fillRect(x+6,y+10,104,92); c.fillStyle = '#17140f'; c.fillRect(x+18,y+22,80,24); c.fillStyle = '#eee9da'; c.textAlign = 'center'; c.font = `700 21px ${TYPED}`; c.fillText(['03817','11264','07095','02548'][k],x+58,y+41); c.fillStyle = '#8f8b7e'; c.fillRect(x+18,y+62,80,7); c.fillStyle = '#a02a20'; c.fillRect(x+34+17*k,y+62,8,7); c.fillStyle = '#3b382f'; c.font = font(13); c.fillText('kWh  220 V',x+58,y+90); } });
  on('volt',(w,h)=>{ c.fillStyle = '#1b1712'; c.beginPath(); c.moveTo(w/2,6); c.lineTo(w-4,h-10); c.lineTo(4,h-10); c.fill(); c.fillStyle = '#d6a92c'; c.beginPath(); c.moveTo(w/2,20); c.lineTo(w-17,h-17); c.lineTo(17,h-17); c.fill(); c.fillStyle = '#1b1712'; c.beginPath(); [[70,38],[48,78],[62,78],[54,106],[82,68],[67,68],[78,38]].forEach(p=>c.lineTo(...p)); c.fill(); });
  // By hand: a felt pen, chalk, a nail, burnt matches.
  const pen = (tone,wide) => { c.strokeStyle = c.fillStyle = tone; c.lineWidth = wide; c.lineCap = c.lineJoin = 'round'; }, path = (...points) => { c.beginPath(); points.forEach(p=>c.lineTo(...p)); c.stroke(); };
  const [tsoi,lives,club,pair,ban,where,out,tenth] = WRITTEN;
  on('tsoi',()=>{ pen('#17191d',9); scrawl(c,tsoi,20,44,64,3); scrawl(c,lives,212,62,56,5); path([18,136],[184,126]); });
  on('zimbru',()=>{ pen('#e4dfce',7); scrawl(c,club,18,24,60,7); path([14,108],[190,100],[330,106]); });
  on('heart',()=>{ pen('#8f2722',7); c.beginPath(); c.moveTo(128,178); c.bezierCurveTo(-10,90,50,6,128,62); c.bezierCurveTo(206,6,266,90,128,178); c.stroke(); c.lineWidth = 5; scrawl(c,pair,78,84,34,9); });
  // Three hands, one under the other.
  on('smoke',()=>{ pen('#8f2722',7); scrawl(c,ban,12,22,40,11); pen('#22408c',4); scrawl(c,where,120,104,28,13); pen('#26221d',5); scrawl(c,out,24,172,32,17); });
  on('noughts',()=>{ pen('#e6e1d0',5); path([70,14],[66,186]); path([132,12],[134,188]); path([12,70],[190,66]); path([10,132],[188,136]); for (const [x,y] of [[38,38],[100,100],[160,162],[40,160]]) { path([x-17,y-17],[x+17,y+17]); path([x+17,y-17],[x-17,y+17]); } for (const [x,y] of [[100,36],[160,40],[38,100]]) { c.beginPath(); c.arc(x,y,19,0,6.4); c.stroke(); } path([14,16],[188,186]); });
  on('tally',()=>{ pen('#e6e1d0',5); for (let k=0;k<3;k++) { for (let i=0;i<4;i++) path([14+k*58+i*10,20],[11+k*58+i*10,78]); if (k<2) path([4+k*58,66],[54+k*58,30]); } });
  on('cat',()=>{ pen('#17191d',5); c.beginPath(); c.arc(100,110,56,0,7); c.stroke(); path([52,80],[50,26],[84,58]); path([118,58],[152,26],[148,80]); for (const x of [80,120]) { c.beginPath(); c.arc(x,100,7,0,7); c.fill(); } path([92,122],[100,128],[108,122]); for (const s of [-1,1]) for (const k of [-1,1]) path([100+s*30,126+k*3],[100+s*84,126+k*13]); });
  on('disco',()=>{ pen('#e4dfce',6); scrawl(c,tenth,14,34,42,19); });
}
