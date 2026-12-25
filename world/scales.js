// The scales on the counter of the shop, as every shop had them: the goods on a steel tray, the weights on a small plate, and between them the head with its dial, on which a red needle shows the grams that the weights leave over.
// The cat (cat.js) lies on the tray. Everything looks along +z at the customers, and stands on the board of the counter, whose height is `on`.
import * as THREE from 'three';
import { board, font } from './board.js';
import { skin, round, soft, joined } from './fittings.js';
import { SCALES } from './shop-plan.js';

const { tray,neck,plate,top } = SCALES, PIVOT = 0.22, FRONT = 0.0402, REACH = 0.415, OPEN = 0.46, SWING = 0.36, GRAMS = 1000;
// The needle for so many grams, from left to right.
export const swing = grams => SWING*(2*Math.min(1,Math.max(0,grams/GRAMS))-1);
// Two weights of two kilos stand across from the cat, and the needle shows the rest of it.
export const WEIGHTS = [2000,2000], CAT = 4380, REST = CAT-WEIGHTS.reduce((a,b)=>a+b,0);

const at = (r,t) => [r*Math.sin(t),PIVOT+r*Math.cos(t)];
// A piece of a ring around the pivot of the needle, with its corners cut a little.
function sector(near,far,wide,kind = THREE.Shape) {
  const s = new kind(), c = 0.012, a = c/far, b = c/near; s.moveTo(...at(near+c,-wide)); s.lineTo(...at(far-c,-wide)); s.lineTo(...at(far,a-wide)); for (let i=1;i<=20;i++) s.lineTo(...at(far,(a-wide)*(1-i/10)));
  s.lineTo(...at(far-c,wide)); s.lineTo(...at(near+c,wide)); s.lineTo(...at(near,wide-b)); for (let i=1;i<=12;i++) s.lineTo(...at(near,(wide-b)*(1-i/6))); s.closePath(); return s;
}
// The head: a neck that opens like a fan.
function head() {
  const s = new THREE.Shape(), w = 0.05, from = PIVOT+w/Math.tan(OPEN); s.moveTo(-w,0.09); s.lineTo(-w,from); s.lineTo(...at(REACH-0.03,-OPEN)); s.quadraticCurveTo(...at(REACH,-OPEN),...at(REACH,0.07-OPEN));
  for (let i=1;i<=20;i++) s.lineTo(...at(REACH,(0.07-OPEN)*(1-i/10))); s.quadraticCurveTo(...at(REACH,OPEN),...at(REACH-0.03,OPEN)); s.lineTo(w,from); s.lineTo(w,0.09); s.closePath();
  return new THREE.ExtrudeGeometry(s,{ depth:0.066,bevelSize:0.007,bevelThickness:0.007,bevelSegments:3,curveSegments:6 }).translate(0,0,-0.033);
}
const NEAR = 0.268, FAR = 0.398, WIDE = 0.41, LOW = PIVOT+NEAR*Math.cos(WIDE), HIGH = PIVOT+FAR, ACROSS = 2*FAR*Math.sin(WIDE);
function rim() { const s = sector(NEAR-0.008,FAR+0.007,WIDE+0.024); s.holes.push(sector(NEAR,FAR,WIDE,THREE.Path)); return new THREE.ExtrudeGeometry(s,{ depth:0.008,bevelSize:0.0015,bevelThickness:0.0015,bevelSegments:1 }); }
// The same piece as a flat sheet: the dial, and the glass before it.
function face() {
  const g = new THREE.ShapeGeometry(sector(NEAR,FAR,WIDE)).translate(0,-(LOW+HIGH)/2,0), { position:p,uv } = g.attributes; for (let i=0;i<p.count;i++) uv.setXY(i,p.getX(i)/ACROSS+0.5,p.getY(i)/(HIGH-LOW)+0.5); return g;
}
export const SCALE_SHAPES = {
  // Everything that is painted, on the board of the counter: the body, the head on its neck, and a collar around that.
  scaleBody:joined([skin([[0.014,0.332,0.152,0.03],[0.02,0.342,0.162,0.036],[0.06,0.346,0.166,0.038],[0.082,0.34,0.16,0.036],[0.096,0.322,0.142,0.03],[0.1,0.3,0.12,0.025]])],[head,neck],[soft(0.15,0.03,0.11,0.02,0.008),neck,0.108]),scaleFace:face,
  // The steel: the tray and the plate, whose edges are turned down, and the frame of the dial.
  scaleSteel:joined([skin([[-0.012,0.189,0.184,0.04],[-0.012,0.1965,0.1915,0.045],[-0.003,0.1975,0.1925,0.046],[0,0.193,0.188,0.043],[-0.0012,0.186,0.181,0.04]]),tray,top],[round([[-0.012,0.085],[-0.011,0.092],[-0.002,0.0925],[0,0.09],[-0.0012,0.084]]),plate,top],[rim,neck,0,FRONT]),
  // A weight as high as it is said to be, with a button to lift it by.
  weight:round([[0,0.33],[0.012,0.35],[0.7,0.35],[0.735,0.335],[0.75,0.3],[0.752,0.14],[0.79,0.105],[0.85,0.105],[0.885,0.15],[0.93,0.185],[0.97,0.175],[1,0.1]])
};
// How high a weight of so many grams is. All of them are cut from the same steel.
const tall = grams => 0.0826*Math.cbrt(grams/1000);
const weight = (stock,[x,y,z],grams) => { const h = tall(grams); stock.add('weight','nickel',[x,y,z],[h,h,h],'#c9c1a8'); };

function dial(c,w,h) {
  const k = w/ACROSS, spot = (r,t) => [w/2+k*r*Math.sin(t),k*(HIGH-PIVOT-r*Math.cos(t))], line = (a,b,t,thick) => { c.lineWidth = k*thick; c.beginPath(); c.moveTo(...spot(a,t)); c.lineTo(...spot(b,t)); c.stroke(); };
  c.fillStyle = '#e9e2cb'; c.fillRect(0,0,w,h); c.strokeStyle = c.fillStyle = '#1d1f24'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let g=0;g<=GRAMS;g+=10) line(FAR-0.012,FAR-0.012-(g%100 ? g%50 ? 0.009 : 0.014 : 0.02),swing(g),g%50 ? 0.0007 : 0.0014);
  c.lineWidth = k*0.0012; c.beginPath(); c.arc(...spot(0,0),k*(FAR-0.012),-Math.PI/2-SWING,-Math.PI/2+SWING); c.stroke();
  const write = (text,r,t,size,weight = 700) => { c.save(); c.translate(...spot(r,t)); c.rotate(t); c.font = font(k*size,weight); c.fillText(text,0,0); c.restore(); };
  for (let g=0;g<=GRAMS;g+=200) write(g,FAR-0.042,swing(g)-(g===GRAMS ? 0.012 : 0),0.0145);
  write('г',FAR-0.064,0,0.017); c.fillStyle = '#8d2a20'; write('10 кг',NEAR+0.03,0,0.013); c.fillStyle = '#1d1f24'; write('ГОСТ',NEAR+0.022,-0.27,0.009,500); write('1983 г.',NEAR+0.022,0.27,0.009,500);
}

export function scales(to,on) {
  const { stock } = to, paint = '#c3cdc9';
  for (const x of [-0.27,0.27]) for (const z of [-0.11,0.11]) stock.add('tube','metal',[x,on+0.009,z],[0.034,0.018,0.034],'#22211f');
  stock.add('scaleBody','shell',[0,on,0],[1,1,1],paint); stock.add('scaleSteel','steel',[0,on,0],[1,1,1],'#a9b1b4');
  for (const x of [tray-0.12,tray+0.12,plate]) stock.add('tube','metal',[x,on+0.112,0],[0.03,0.03,0.03],'#6d6c66');
  // The dial, the needle before it, and the glass in its frame.
  board(to,[neck,on+(LOW+HIGH)/2,FRONT+0.0008],[ACROSS,HIGH-LOW],dial,{ rough:0.6,dots:2400,shape:face });
  const t = swing(REST), [x,y] = at((NEAR+FAR)/2-0.004,t); stock.box('enamel',[neck+x,on+y,FRONT+0.004],[0.0024,FAR-NEAR-0.012,0.0008],'#b3221a',[0,0,-t]);
  stock.add('scaleFace','clear',[neck,on+(LOW+HIGH)/2,FRONT+0.0075],[1,1,1],'#a9b5b5');
  WEIGHTS.forEach((grams,i)=>weight(stock,[plate+0.041*(i ? 1 : -1),on+top-0.001,0.012*(i ? -1 : 1)],grams));
  // The others stand in their block of wood beside it, where two holes are empty.
  const [bx,bz] = SCALES.block; stock.box('wood',[bx,on+0.013,bz],[0.232,0.026,0.15],'#8a6238');
  for (const [x,z,grams] of [[-0.075,-0.033,0],[0.003,-0.033,0],[0.075,-0.033,1000],[-0.083,0.042,500],[-0.028,0.042,200],[0.022,0.042,200],[0.07,0.042,100]]) if (grams) weight(stock,[bx+x,on+0.02,bz+z],grams); else stock.add('tube','fur',[bx+x,on+0.0262,bz+z],[0.075,0.001,0.075],'#1d140c');
}
