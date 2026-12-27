// What the carpets of the bazaar show, each drawn once: plush with deer, roses on black, and a small one with diamonds. The deer are drawn anew for every night (`deer`), because by morning they stand a little differently (../carpets.js).
import { makeTex } from './world-kit.js';

export const DEER = [1100,730], ROSES = [1100,730], RUG = [560,300];
const path = (c,points) => { const n = points.length; c.beginPath(); for (let i=0;i<n;i++) { const [p,q,r,s] = [-1,0,1,2].map(k=>points[(i+k+n)%n]); if (!i) c.moveTo(...q); c.bezierCurveTo(q[0]+(r[0]-p[0])/6,q[1]+(r[1]-p[1])/6,r[0]-(s[0]-q[0])/6,r[1]-(s[1]-q[1])/6,...r); } c.closePath(); };
const disc = (c,x,y,rx,ry,tone,turn = 0) => { c.fillStyle = tone; c.beginPath(); c.ellipse(x,y,rx,ry,turn,0,7); c.fill(); };
// Something long that gets thinner, along its points: [x, y, how wide].
function limb(c,points,tone) { c.fillStyle = tone; c.strokeStyle = tone; for (let i=1;i<points.length;i++) { const [a,b,u] = points[i-1], [x,y,v] = points[i], far = Math.hypot(x-a,y-b) || 1, nx = -(y-b)/far/2, ny = (x-a)/far/2; c.beginPath(); c.moveTo(a+nx*u,b+ny*u); c.lineTo(x+nx*v,y+ny*v); c.lineTo(x-nx*v,y-ny*v); c.lineTo(a-nx*u,b-ny*u); c.fill(); disc(c,a,b,u/2,u/2,tone); disc(c,x,y,v/2,v/2,tone); } }

// --- Deer ---
const COAT = { back:'#4a2a14',side:'#8a5526',light:'#b98343',belly:'#dcb977',dark:'#24140b' };
// One of them, looking to the left: `size` from the hoof to the back, `horns` for the stag, `eats` how far the head is down, 0 to 1, `turns` looks back over the shoulder, and `step` is where the legs are.
function animal(c,{ x,y,size,left = true,horns = false,eats = 0,turns = false,step = 0,spots = false }) {
  c.save(); c.translate(x,y); c.scale((left ? 1 : -1)*size,size);
  const legs = (tone,off) => { for (const [at,back,k] of [[-0.42,false,1],[0.43,true,-1]]) { const s = 0.09*Math.sin(step+off+(back ? 1.7 : 0))*k, knee = back ? 0.07 : -0.03; limb(c,[[at+off*0.05,-0.62,back ? 0.27 : 0.2],[at+off*0.05+knee+0.5*s,-0.36,0.095],[at+off*0.05+s+(back ? 0.02 : -0.01),-0.05,0.052],[at+off*0.05+s-0.035,0,0.06]],tone); } };
  legs(COAT.dark,1.2);
  const body = [[-0.62,-0.86],[-0.5,-1.0],[-0.15,-0.99],[0.2,-1.0],[0.5,-1.02],[0.66,-0.86],[0.64,-0.62],[0.42,-0.55],[0.1,-0.5],[-0.25,-0.47],[-0.52,-0.52],[-0.63,-0.68]];
  path(c,body); c.fillStyle = COAT.side; c.fill(); c.save(); path(c,body); c.clip(); disc(c,0.05,-1.06,0.75,0.2,COAT.back,0.02); disc(c,0,-0.45,0.62,0.11,COAT.belly); disc(c,0.5,-0.76,0.15,0.17,COAT.light); disc(c,-0.42,-0.7,0.14,0.18,COAT.light); disc(c,0.56,-0.8,0.1,0.13,COAT.side); disc(c,-0.46,-0.74,0.09,0.13,COAT.side); if (spots) for (let i=0;i<13;i++) disc(c,-0.42+0.075*i,-0.86+0.085*(i%3),0.022,0.022,COAT.belly); c.restore();
  disc(c,0.68,-0.82,0.05,0.1,COAT.belly,-0.3); disc(c,0.7,-0.86,0.035,0.09,COAT.back,-0.3); legs(COAT.side,0);
  // From the shoulders to the head, up or down in the grass.
  const up = [-0.8,-1.38], low = [-1.02,-0.2], hx = up[0]+(low[0]-up[0])*eats, hy = up[1]+(low[1]-up[1])*eats, way = turns ? -1 : 1, mx = -0.74-0.12*eats, my = -1.1+0.36*eats;
  limb(c,[[-0.45,-0.8,0.42],[mx,my,0.25],[hx+0.03,hy+0.02,0.17]],COAT.side); limb(c,[[-0.5,-0.7,0.18],[mx-0.06,my+0.07,0.12],[hx-0.01,hy+0.07,0.07]],COAT.light); limb(c,[[-0.36,-0.95,0.09],[mx+0.1,my-0.03,0.05],[hx+0.09,hy-0.02,0.03]],COAT.back);
  c.save(); c.translate(hx,hy); c.scale(way,1); c.rotate(-0.95*eats); if (horns) for (const [tone,dx] of [[COAT.dark,0.08],['#c9a15a',0]]) { limb(c,[[0.03+dx,-0.08,0.05],[0.16+dx,-0.32,0.042],[0.1+dx,-0.62,0.032],[-0.08+dx,-0.84,0.014]],tone); for (const [a,b,p,q] of [[0.08,-0.17,-0.17,-0.29],[0.16,-0.34,-0.11,-0.52],[0.13,-0.5,0.32,-0.72],[0.08,-0.66,0.2,-0.9]]) limb(c,[[a+dx,b,0.034],[(a+p)/2+dx,(b+q)/2+0.03,0.028],[p+dx,q,0.012]],tone); }
  disc(c,0.13,-0.08,0.1,0.035,COAT.back,-0.45); disc(c,0.13,-0.075,0.07,0.018,COAT.belly,-0.45); path(c,[[0.1,-0.06],[0.02,-0.12],[-0.12,-0.07],[-0.28,0.05],[-0.29,0.1],[-0.22,0.12],[-0.06,0.1],[0.08,0.09]]); c.fillStyle = COAT.side; c.fill(); disc(c,-0.2,0.09,0.08,0.026,COAT.belly,-0.35); disc(c,-0.29,0.07,0.024,0.028,COAT.dark); disc(c,-0.06,-0.02,0.024,0.02,COAT.dark); disc(c,-0.066,-0.027,0.007,0.007,'#fff2d0'); c.restore(); c.restore();
}
// Where everybody stands on each night: the stag, his two, and the small one. Nobody goes far.
const HERD = [
  [{ x:620,y:556,size:172,horns:true },{ x:330,y:588,size:135,left:false,eats:1 },{ x:860,y:592,size:128,eats:0.92,step:1 },{ x:500,y:604,size:78,left:false,spots:true,step:2 }],
  [{ x:628,y:562,size:172,horns:true,turns:true },{ x:350,y:590,size:135,left:false,step:1.4 },{ x:838,y:592,size:128,eats:1,step:2 },{ x:520,y:604,size:78,left:false,spots:true,eats:1 }],
  [{ x:606,y:565,size:172,horns:true,eats:0.95,step:0.8 },{ x:330,y:588,size:135,left:false,turns:true },{ x:826,y:590,size:128,step:0.6 },{ x:884,y:612,size:78,spots:true,step:1 }],
  [{ x:590,y:563,size:172,horns:true,step:1.6 },{ x:356,y:588,size:135,eats:1 },{ x:838,y:590,size:128,left:false,step:2.2 },{ x:742,y:614,size:78,spots:true,eats:0.6 }],
  [{ x:655,y:560,size:172,horns:true,left:false },{ x:372,y:586,size:135,left:false },{ x:842,y:592,size:128,left:false,eats:1 },{ x:470,y:606,size:78,left:false,spots:true,turns:true }]
];
export const NIGHTS = HERD.length;
function deer(c,w,h,night = 0) {
  let n = 77; const random = () => (n = (n*16807)%2147483647)/2147483647, X = 74, Y = 70, box = (inset,tone) => { c.fillStyle = tone; c.fillRect(inset,inset,w-2*inset,h-2*inset); };
  box(0,'#17100b'); box(10,'#7a2a1c'); box(18,'#1c2a1e'); box(60,'#c79b4b'); box(66,'#17100b');
  c.save(); c.beginPath(); c.rect(X,Y,w-2*X,h-2*Y); c.clip();
  const sky = c.createLinearGradient(0,Y,0,430); for (const [at,tone] of [[0,'#b98a45'],[0.55,'#dcb56b'],[1,'#ecd49a']]) sky.addColorStop(at,tone); c.fillStyle = sky; c.fillRect(0,0,w,h); disc(c,300,205,46,46,'#f4e3b0');
  for (const [i,y,tall,tone] of [[0,330,120,'#8f8a58'],[1,372,90,'#6d7446']]) { c.fillStyle = tone; c.beginPath(); c.moveTo(0,h); for (let x=0;x<=w;x+=20) c.lineTo(x,y-tall*Math.abs(Math.sin(0.0043*x+1.2*i+0.4))*(0.75+0.25*Math.sin(0.021*x+i))); c.lineTo(w,h); c.fill(); }
  // The far wood, the water with the light in it, and the bank.
  const fir = (x,y,tall,tone,lit) => { for (let k=0;k<5;k++) { const t = k/5, wide = tall*(0.1+0.2*t), top = y-tall+tall*0.17*k; c.fillStyle = tone; c.beginPath(); c.moveTo(x,top); c.lineTo(x+wide,top+tall*0.3); c.lineTo(x-wide,top+tall*0.3); c.fill(); if (lit) { c.fillStyle = lit; c.beginPath(); c.moveTo(x,top); c.lineTo(x-wide*0.3,top+tall*0.29); c.lineTo(x-wide,top+tall*0.3); c.fill(); } } };
  for (let i=0;i<34;i++) fir(60+30*i+14*random(),424,54+42*random(),i%2 ? '#4a5a34' : '#3d4d2e');
  c.fillStyle = '#8fa08a'; c.fillRect(0,420,w,90); for (let i=0;i<46;i++) { c.fillStyle = i%3 ? '#c9c79a' : '#5f7560'; c.fillRect(w*random(),424+82*random(),40+90*random(),3); }
  c.fillStyle = '#55642f'; c.beginPath(); c.moveTo(0,h); c.lineTo(0,478); for (let x=0;x<=w;x+=20) c.lineTo(x,492+16*Math.sin(0.009*x+0.6)+4*Math.sin(0.05*x)); c.lineTo(w,h); c.fill(); c.fillStyle = '#3c4c25'; c.beginPath(); c.moveTo(0,h); for (let x=0;x<=w;x+=20) c.lineTo(x,585+14*Math.sin(0.011*x+2)); c.lineTo(w,h); c.fill();
  for (const [x,y,tall] of [[968,560,390],[1020,610,300],[905,520,230]]) fir(x,y,tall,'#1f3020','#33482a');
  // An old birch on the left, with its leaves over the picture.
  limb(c,[[150,640,58],[142,420,44],[170,220,34],[158,60,28]],'#d9cda8'); limb(c,[[168,640,20],[160,420,14],[186,220,10],[172,60,8]],'#a89a72'); for (let i=0;i<15;i++) { c.fillStyle = '#33271a'; c.fillRect(126+30*random(),100+520*random(),10+16*random(),5); } limb(c,[[162,250,18],[250,170,11],[340,130,5]],'#cbbd94'); limb(c,[[164,170,14],[110,120,8],[80,110,4]],'#cbbd94');
  for (let i=0;i<150;i++) { const a = random(), x = 70+300*a*random()+30*random(), y = 66+(120-70*a)*random(); disc(c,x,y,12,6,['#7d8a36','#a99a3a','#c98a2c','#5b6b2c'][i%4],3*random()); }
  for (const one of [...HERD[night%NIGHTS]].sort((a,b)=>a.y-b.y)) { disc(c,one.x,one.y+2,0.8*one.size,0.06*one.size,'#2b371b'); animal(c,one); }
  for (let i=0;i<210;i++) { const x = w*random(), y = 596+70*random(), tall = 10+20*random(); limb(c,[[x,y,3.4],[x+8*(random()-0.5),y-tall,1]],i%3 ? '#6f7f38' : '#93954a'); } for (let i=0;i<26;i++) disc(c,90+920*random(),606+46*random(),5,5,i%2 ? '#c4543a' : '#e6cf8e');
  c.restore();
  // Roses all around, on dark green.
  const rose = (x,y,r) => { for (const a of [0.6,2.7,4.6]) disc(c,x+1.05*r*Math.cos(a),y+1.05*r*Math.sin(a),0.62*r,0.27*r,'#5d7a3e',a); disc(c,x,y,r,r,'#7a2a1c'); disc(c,x-0.1*r,y-0.1*r,0.76*r,0.76*r,'#a8452c'); disc(c,x+0.08*r,y,0.46*r,0.46*r,'#d07a4a'); disc(c,x,y,0.2*r,0.2*r,'#7a2a1c'); };
  const [nx,ny] = [16,11]; for (let i=0;i<nx;i++) for (const y of [39,h-39]) rose(39+(w-78)*i/(nx-1),y,13); for (let i=1;i<ny-1;i++) for (const x of [39,w-39]) rose(x,39+(h-78)*i/(ny-1),13);
}

// --- What is knotted by count, so everything has steps: drawn small, and every point a knot ---
function knotted(c,w,h,fine,draw) { const small = document.createElement('canvas'); small.width = Math.round(w/fine); small.height = Math.round(h/fine); const s = small.getContext('2d',{ willReadFrequently:true }); draw(s,small.width,small.height); const got = s.getImageData(0,0,small.width,small.height)?.data; if (!got) return; for (let y=0;y<small.height;y++) for (let x=0;x<small.width;x++) { const i = 4*(y*small.width+x), q = v => 17*Math.round(v/17); c.fillStyle = `rgb(${q(got[i])},${q(got[i+1])},${q(got[i+2])})`; c.fillRect(x*fine,y*fine,fine+0.5,fine+0.5); } }
const roses = (c,w,h) => knotted(c,w,h,4,(s,W,H)=>{
  s.fillStyle = '#100d0e'; s.fillRect(0,0,W,H); const leaf = (x,y,a,long,tone = '#3f7a3c') => { disc(s,x+Math.cos(a)*long/2,y+Math.sin(a)*long/2,long/2,long*0.2,tone,a); disc(s,x+Math.cos(a)*long*0.55,y+Math.sin(a)*long*0.55,long*0.34,long*0.07,'#8fb25a',a); };
  const rose = (x,y,r,[dark,mid,light,pale]) => { for (let k=0;k<7;k++) disc(s,x+0.62*r*Math.cos(0.9*k),y+0.62*r*Math.sin(0.9*k),0.5*r,0.44*r,k%2 ? dark : mid,0.9*k); for (let k=0;k<5;k++) disc(s,x+0.4*r*Math.cos(1.26*k+0.5),y+0.4*r*Math.sin(1.26*k+0.5),0.36*r,0.3*r,k%2 ? mid : light,1.26*k); disc(s,x-0.04*r,y-0.06*r,0.32*r,0.3*r,light); disc(s,x-0.05*r,y-0.08*r,0.19*r,0.17*r,pale); disc(s,x,y-0.04*r,0.09*r,0.08*r,dark); }, RED = ['#7c1420','#b3202e','#dc4a4a','#f29a8c'], PINK = ['#a13a5e','#d0668a','#eb9cb2','#f8d3d8'], GOLD = ['#a8691c','#d8982c','#f0c050','#fae39a'];
  // A great bunch in the middle, a garland around it and one in every corner.
  const cx = W/2, cy = H/2; for (let k=0;k<14;k++) leaf(cx+20*Math.cos(0.45*k),cy+14*Math.sin(0.45*k),0.45*k,k%2 ? 34 : 27); rose(cx-17,cy-8,17,RED); rose(cx+18,cy-7,16,PINK); rose(cx,cy+13,17,RED); rose(cx,cy-20,10,GOLD); for (const e of [-1,1]) rose(cx+e*33,cy+11,9,GOLD);
  for (let k=0;k<30;k++) { const a = 2*Math.PI*k/30, x = cx+80*Math.cos(a), y = cy+53*Math.sin(a); leaf(x,y,a+1.9,11); leaf(x,y,a-1.2,10,'#2f5f3a'); if (k%3===0) rose(x,y,7.5,[RED,PINK,GOLD,PINK][(k/3)%4]); }
  for (const e of [-1,1]) for (const f of [-1,1]) { const x = cx+e*(W/2-32), y = cy+f*(H/2-30); for (const a of [0.2,1.5,2.9,4.1,5.2]) leaf(x,y,a,19); rose(x,y,11,RED); rose(x-e*12,y+f*6,6.5,GOLD); rose(x+e*3,y-f*13,6.5,PINK); }
  const line = (d,tone,t) => { s.fillStyle = tone; s.fillRect(d,d,W-2*d,t); s.fillRect(d,H-d-t,W-2*d,t); s.fillRect(d,d,t,H-2*d); s.fillRect(W-d-t,d,t,H-2*d); }; line(0,'#7c1420',2); line(4,'#d8982c',1); line(13,'#d8982c',1); for (let i=0;i<34;i++) for (const y of [9,H-9]) disc(s,9+(W-18)*i/33,y,2,2,i%2 ? '#dc4a4a' : '#8fb25a'); for (let i=1;i<21;i++) for (const x of [9,W-9]) disc(s,x,9+(H-18)*i/21,2,2,i%2 ? '#dc4a4a' : '#8fb25a');
});
const rug = (c,w,h) => knotted(c,w,h,5,(s,W,H)=>{
  s.fillStyle = '#7f2320'; s.fillRect(0,0,W,H); const rhomb = (x,y,r,tone,wide = 1) => { s.fillStyle = tone; for (let j=-r;j<=r;j++) { const a = Math.round((r-Math.abs(j))*wide); s.fillRect(x-a,y+j,2*a+1,1); } };
  for (const [x,tones] of [[W*0.2,['#16202c','#d9b45a','#2f5a48','#e2d3ac']],[W*0.5,['#e2d3ac','#16202c','#b8482c','#d9b45a']],[W*0.8,['#16202c','#d9b45a','#2f5a48','#e2d3ac']]]) tones.forEach((tone,i)=>rhomb(Math.round(x),Math.round(H/2),[22,18,12,5][i],tone,0.72));
  s.fillStyle = '#16202c'; for (const x of [0,W-6]) s.fillRect(x,0,6,H); for (let y=0;y<H;y+=6) for (const x of [2,W-4]) { s.fillStyle = y%12 ? '#d9b45a' : '#e2d3ac'; s.fillRect(x,y+1,2,3); } for (const y of [1,H-3]) { s.fillStyle = '#d9b45a'; for (let x=9;x<W-9;x+=4) s.fillRect(x,y,2,2); }
});

const DRAWN = { deer:[DEER,deer],roses:[ROSES,roses],rug:[RUG,rug] }, done = {};
export const LOOKS = Object.keys(DRAWN);
export const carpetWeave = name => done[name] ??= Object.assign(makeTex(...DRAWN[name][0],DRAWN[name][1]),{ generateMipmaps:true });
// The deer as they stand after so many nights, on a texture of their own, for the wall at home. `at` draws them anew.
export function restless() { let now = -1; const canvas = document.createElement('canvas'); [canvas.width,canvas.height] = DEER; const c = canvas.getContext('2d'); return { canvas,draw(night) { if (night===now) return false; now = night; deer(c,...DEER,night); return true; } }; }
