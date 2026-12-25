// What is woven or printed on the cloth of chapter 2, drawn once and used twice: rolled up on the shelf of the shop (shop.js), and spread out in flat 79 (flat.js).
import { makeTex } from './world-kit.js';

// The Persian from Ungheni: a border of rosettes, a red field full of small flowers, and a stepped medallion.
const CARPET = [1100,700], RUG = { red:'#7d1f1b',dark:'#3c0f12',blue:'#1d2a48',sand:'#c9a868',cream:'#e2d3ac',green:'#40583a' }, carpet = (c,w,h) => {
  const box = (inset,tone) => { c.fillStyle = tone; c.fillRect(inset,inset,w-2*inset,h-2*inset); }, turned = (x,y,r,tone) => { c.fillStyle = tone; c.beginPath(); for (const [i,j] of [[0,-1],[1,0],[0,1],[-1,0]]) c.lineTo(x+i*r,y+j*r); c.fill(); };
  const rosette = (x,y,r,a,b) => { c.fillStyle = a; for (let k=0;k<8;k++) { const t = k*Math.PI/4; c.beginPath(); c.arc(x+0.62*r*Math.cos(t),y+0.62*r*Math.sin(t),0.36*r,0,7); c.fill(); } c.fillStyle = b; c.beginPath(); c.arc(x,y,0.4*r,0,7); c.fill(); };
  box(0,RUG.dark); box(12,RUG.sand); box(20,RUG.blue); box(104,RUG.sand); box(112,RUG.dark); box(126,RUG.cream); box(132,RUG.red);
  for (let i=0;i<14;i++) for (const y of [62,h-62]) { const x = 62+(w-124)*i/13; rosette(x,y,27,i%2 ? RUG.red : RUG.cream,i%2 ? RUG.cream : RUG.sand); } for (let i=1;i<8;i++) for (const x of [62,w-62]) rosette(x,62+(h-124)*i/8,27,i%2 ? RUG.red : RUG.cream,i%2 ? RUG.cream : RUG.sand);
  for (let i=0;i<13;i++) for (let j=0;j<7;j++) { const x = 180+(w-360)*i/12, y = 176+(h-352)*j/6; if ((i+j)%2) turned(x,y,9,RUG.sand); else rosette(x,y,13,RUG.green,RUG.cream); }
  // Every corner has a quarter of what is in the middle.
  c.save(); c.beginPath(); c.rect(132,132,w-264,h-264); c.clip(); for (const [x,y,k] of [[w/2,h/2,1],[132,132,0.72],[w-132,132,0.72],[132,h-132,0.72],[w-132,h-132,0.72]]) [[210,RUG.cream],[200,RUG.blue],[150,RUG.sand],[142,RUG.dark],[96,RUG.cream],[88,RUG.red]].forEach(([r,tone])=>{ c.fillStyle = tone; for (let s=0;s<8;s++) { const a = k*r*(1-s/8), b = k*r*(s+1)/8*0.82; c.fillRect(x-a,y-b,2*a,2*b); } });
  c.restore(); rosette(w/2,h/2,46,RUG.cream,RUG.blue);
};
// A runner in stripes across, off a loom at home.
const RUNNER = [256,1024], runner = (c,w,h) => { const tones = ['#8f231c','#1c1a18','#2f6b4a','#d9b45a','#8f231c','#e2d3ac','#3a4c7c','#1c1a18']; for (let y=0,i=0;y<h;i++) { const d = [34,8,22,10,40,8,26,8][i%8]; c.fillStyle = tones[i%8]; c.fillRect(0,y,w,d); y += d; } };
// Oilcloth in red checks, with a cherry in every white one.
const CHECKS = [760,480], checks = (c,w,h) => { c.fillStyle = '#e9e3d2'; c.fillRect(0,0,w,h); const n = 40; for (let i=0;i*n<w;i++) for (let j=0;j*n<h;j++) { c.fillStyle = i%2 && j%2 ? '#a8271f' : i%2 || j%2 ? '#d1796c' : '#e9e3d2'; c.fillRect(i*n,j*n,n,n); if (!(i%2 || j%2)) { c.fillStyle = '#a8271f'; for (const e of [-1,1]) { c.beginPath(); c.arc(i*n+20+6*e,j*n+25,4.5,0,7); c.fill(); } c.strokeStyle = '#3f6b2c'; c.lineWidth = 2; c.beginPath(); c.moveTo(i*n+14,j*n+22); c.lineTo(i*n+21,j*n+9); c.lineTo(i*n+26,j*n+22); c.stroke(); } } };
// The tiger of every sofa: his face on the back of it, between his own stripes, and more of them on the seat.
const TIGER = [1500,500], tigerFur = (c,w,h,from = 0) => {
  c.fillStyle = '#2a1a10'; c.fillRect(0,0,w,h); c.fillStyle = '#b9651b'; c.fillRect(26,26,w-52,h-52); const shade = c.createLinearGradient(0,0,w,0); for (const [at,tone] of [[0,'#5a2f12cc'],[0.3,'#e08c3600'],[0.7,'#e08c3600'],[1,'#5a2f12cc']]) shade.addColorStop(at,tone); c.fillStyle = shade; c.fillRect(26,26,w-52,h-52);
  c.save(); c.beginPath(); c.rect(26,26,w-52,h-52); c.clip(); c.fillStyle = '#1a110b';
  for (const e of [-1,1]) for (let i=from;i<11;i++) for (const up of [0,1]) { const x = w/2+e*(30+i*68), y = up ? h : 0, long = (up ? -1 : 1)*h*(0.42+0.13*((i*5+up*3)%4)/3), bend = e*(26+9*((i*3)%4)); c.beginPath(); c.moveTo(x-17,y); c.quadraticCurveTo(x+bend,y+long*0.5,x+bend*0.4,y+long); c.quadraticCurveTo(x+bend+20,y+long*0.45,x+19,y); c.fill(); }
  c.restore();
}, tigerFace = (c,w,h) => {
  tigerFur(c,w,h,2); const x = w/2, y = h/2+16, oval = (dx,dy,rx,ry,tone,turn = 0) => { for (const e of dx ? [-1,1] : [1]) { c.fillStyle = tone; c.beginPath(); c.ellipse(x+e*dx,y+dy,rx,ry,e*turn,0,7); c.fill(); } };
  oval(142,-160,52,50,'#1a110b'); oval(140,-154,34,32,'#e9d9bd'); oval(0,0,206,204,'#d67d27'); oval(130,82,78,84,'#efe2c8',0.4); oval(82,-68,44,22,'#e2c493',0.25); oval(0,130,98,66,'#efe2c8'); oval(44,88,56,44,'#f6ecd6');
  c.fillStyle = '#1a110b'; const stripe = (dx,dy,long,wide,turn) => { for (const e of dx ? [-1,1] : [1]) { c.save(); c.translate(x+e*dx,y+dy); c.rotate(e*turn); c.beginPath(); c.moveTo(-long,0); c.quadraticCurveTo(0,-wide,long,0); c.quadraticCurveTo(0,wide,-long,0); c.fill(); c.restore(); } };
  stripe(0,-168,30,12,Math.PI/2); for (const [dx,dy,long,wide,turn] of [[36,-172,40,13,-1.2],[34,-128,46,13,-0.45],[74,-150,42,13,-0.9],[30,-98,34,10,-0.3],[172,-54,46,15,0.35],[182,-6,46,15,0.1],[176,42,44,14,-0.15],[158,88,42,13,-0.45],[126,130,38,12,-0.75]]) stripe(dx,dy,long,wide,turn);
  // The eyes under their dark rims, the nose, and whiskers.
  oval(80,-34,38,20,'#1a110b',-0.28); oval(80,-34,27,13,'#d9a92f',-0.28); oval(76,-33,8,11,'#120c08'); oval(73,-38,3,3,'#fff8e6'); oval(40,20,16,56,'#c26d20',0.12);
  c.fillStyle = '#b5564c'; c.beginPath(); c.moveTo(x-40,y+46); c.quadraticCurveTo(x,y+32,x+40,y+46); c.quadraticCurveTo(x+18,y+82,x,y+84); c.quadraticCurveTo(x-18,y+82,x-40,y+46); c.fill();
  c.strokeStyle = '#1a110b'; c.lineWidth = 7; c.beginPath(); c.moveTo(x,y+84); c.lineTo(x,y+110); for (const e of [-1,1]) { c.moveTo(x,y+110); c.quadraticCurveTo(x+e*34,y+138,x+e*74,y+116); } c.stroke(); for (let i=0;i<4;i++) for (const j of [0,1,2]) oval(46+16*i,84+13*j,3.5,3.5,'#1a110b');
  c.strokeStyle = '#fbf4e2'; c.lineWidth = 3; for (const e of [-1,1]) for (const j of [0,1,2]) { c.beginPath(); c.moveTo(x+e*70,y+88+12*j); c.quadraticCurveTo(x+e*160,y+72+22*j,x+e*236,y+92+30*j); c.stroke(); }
};
const DRAWN = { carpet:[CARPET,carpet],runner:[RUNNER,runner],checks:[CHECKS,checks],tiger:[TIGER,tigerFace],fur:[TIGER,tigerFur] }, done = {};
export const weave = name => done[name] ??= Object.assign(makeTex(...DRAWN[name][0],DRAWN[name][1]),{ generateMipmaps:true });
