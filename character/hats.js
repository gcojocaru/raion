// What people wear on their heads. Each hat is drawn on the skull of runner-head.js, in millimetres from eye level, and human-hair.js
// moves it to the scalp, as it does with the hair. The hair under one lies flat (`cap` in runner-hair.js).
import * as THREE from 'three';
import { sharedTex } from './canvas-texture.js';
import { joinNormals, section } from './runner-head.js';
import { seeded } from './seeded.js';

const { smoothstep:smooth, lerp } = THREE.MathUtils, TAU = 2*Math.PI, TOP = 122, N = 96;
// By the angle from the forehead, 0 to π: the height of a rim at the front, over the ear and at the nape.
const line = (front,side,back) => a => a<1.6 ? lerp(front,side,smooth(a,0.5,1.5)) : lerp(side,back,smooth(a,1.7,2.7));

// A shell over the head from `rim` up. `pad` is how far it stands off the skull at each share of the way up, and `rise` how much of that is height.
function shell(rim,pad,{ rows = 26,rise = pad,move = () => [0,0,0],from = 0,to = 1 } = {}) {
  const at = [], uv = [], index = [];
  for (let j=-1;j<=rows;j++) for (let i=0;i<=N;i++) {
    // The first row is the lining, so the edge has a thickness.
    const a = TAU*i/N-Math.PI, side = Math.abs(a), t = lerp(from,to,Math.max(0,j)/rows), up = Math.PI/2*t, low = rim(side);
    const y = low+(TOP-low)*Math.sin(up), [w,front,back] = section(Math.max(y,-90)), out = j<0 ? 1 : pad(t,a);
    const [mx,my,mz] = move(t,a), flat = Math.cos(up);
    at.push(((w+out*flat)*Math.sin(a)+mx)/1000,(y+(j<0 ? 0 : rise(t,a))*Math.sin(up)+my)/1000,((back-front-(front+back)*Math.cos(a))/2-out*flat*Math.cos(a)+mz)/1000);
    uv.push(i/N,t);
    if (j>=0 && i) { const k = at.length/3-1, d = k-N-1; index.push(d-1,d,k-1,k-1,d,k); }
  }
  const g = new THREE.BufferGeometry().setIndex(index);
  g.setAttribute('position',new THREE.Float32BufferAttribute(at,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.userData.seam = N;
  return g;
}
const piece = (g,x = 0,y = 0,z = 0) => g.translate(x,y,z).scale(0.001,0.001,0.001);

// A stiff peak in front, `reach` millimetres long.
function peak(y,reach,wide,drop) {
  const g = new THREE.BoxGeometry(2,3.4,1,32,1,6), p = g.attributes.position;
  for (let i=0;i<p.count;i++) {
    const x = Math.sin(p.getX(i)*Math.PI/2), t = 0.5-p.getZ(i), arc = Math.sqrt(1-x*x);
    p.setXYZ(i,wide*x*(1-0.05*t),y+p.getY(i)-15*x*x-drop*t*t,lerp(-88+66*x*x,-96-reach*arc+8*x*x,t));
  }
  return piece(g);
}

// What each is cut from.
const SHAPES = {
  beanie:() => {
    const rim = line(44,8,-20), cuff = t => 8.5+4.5*smooth(0.3-t,0,0.03);
    return [['knit',shell(rim,cuff,{ rise:t=>cuff(t)+9*smooth(t,0.5,1) })]];
  },
  'flat cap':() => {
    // Wide and low, pulled forward over the peak.
    const rim = line(58,36,14), pad = (t,a) => 6+17*Math.sin(Math.PI*t**0.8)**0.8*(1+0.35*Math.cos(a));
    return [['tweed',shell(rim,pad,{ rise:()=>5,move:(t,a)=>[0,-7*Math.sin(Math.PI*t)*Math.cos(a),-9*smooth(t,0.1,0.8)] })],['tweed',peak(61,34,74,13)]];
  },
  'leather cap':() => {
    // Eight wedges and a button, fuller than the one of tweed.
    const rim = line(54,35,14), pad = (t,a) => 7+22*Math.sin(Math.PI*t**0.75)**0.7*(1+0.2*Math.cos(a))-1.6*Math.abs(Math.cos(4*a))**14*Math.sin(Math.PI*t);
    return [['hide',shell(rim,pad,{ rise:t=>6+3*Math.sin(Math.PI*t),move:(t,a)=>[0,-6*Math.sin(Math.PI*t)*Math.cos(a),-7*smooth(t,0.1,0.8)] })],['peel',peak(62,36,74,14)],['peel',piece(new THREE.SphereGeometry(6,14,8).scale(1,0.5,1),0,132,-1)]];
  },
  beret:() => {
    const rim = line(62,34,12), pad = (t,a) => 4+34*smooth(t,0.02,0.3)*(1-0.55*smooth(t,0.45,1));
    return [['felt',shell(rim,pad,{ rise:()=>7,move:(t,a)=>[14*smooth(t,0.05,0.5),-17*smooth(t,0.05,0.5)*(1-smooth(t,0.5,1))*Math.sin(a),0] })],
      ['felt',piece(new THREE.CylinderGeometry(1.8,2.2,11,8),10,132,8)]];
  },
  cushma:() => {
    // Lambskin, tall, with a dent pressed into the crown.
    const rim = line(49,24,2), pad = t => 9+5*smooth(t,0,0.12);
    return [['lamb',shell(rim,pad,{ rows:34,rise:t=>50*smooth(t,0.1,0.75)-15*smooth(t,0.72,1),move:(t,a)=>[24*Math.sin(a)*smooth(t,0.35,0.7)*(1-smooth(t,0.7,1)),0,-20*Math.cos(a)*smooth(t,0.35,0.7)*(1-smooth(t,0.7,1))] })]];
  },
  ushanka:() => {
    // A cloth crown, a flap of fur in front and the two for the ears tied up over it.
    const rim = line(50,10,-14), high = (a) => lerp(0.62,0.74,smooth(Math.abs(a),0.6,1.4)), round = t => Math.sqrt(Math.max(0,Math.sin(Math.PI*Math.min(1,t))));
    return [['felt',shell(rim,()=>13,{ rise:()=>15 })],['fur',shell(rim,(t,a)=>14+13*round((t+0.02)/high(a)),{ to:0.72,rise:()=>4 })]];
  },
  headscarf:() => {
    // Tight over the forehead, down in front of the ears, tied under the chin and loose at the nape.
    const rim = a => a<1.42 ? lerp(74,-84,smooth(a,0.78,1.42)) : lerp(-84,-70,smooth(a,1.6,2.6));
    const pad = (t,a) => { const s = Math.abs(a), ear = Math.exp(-(((s-1.8)/0.38)**2))*Math.sin(Math.PI*Math.min(1,t+0.2)), back = smooth(s,1.7,2.8);
      return 6+3*smooth(t,0,0.2)+18*ear+back*(14*(1-t)+9*Math.sin(Math.PI*t))+(1+1.4*back)*Math.sin(8*s+6*t)*(1-t); };
    // The point of the cloth hangs down the back, over the collar.
    const point = new THREE.PlaneGeometry(2,1,40,16), at = point.attributes.position;
    for (let i=0;i<at.count;i++) {
      const u = at.getX(i), v = 0.5-at.getY(i), b = 1.4*u, low = 34+62*(1-Math.abs(u))**0.8, out = 5*Math.sin(11*u)*v;
      at.setXYZ(i,(66+out)*Math.sin(b),-50-low*v,(57+36*v**0.7+out)*Math.cos(b)-4); point.attributes.uv.setXY(i,u/6,v/5);
    }
    const knot = side => new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[62,-70,-20],[46,-98,-42],[20,-116,-62],[0,-120,-68]].map(([x,y,z])=>new THREE.Vector3(side*x,y,z))),18,8.5,9);
    const tail = side => new THREE.ConeGeometry(11,52,9).scale(1,1,0.42).rotateZ(side*0.42).translate(side*13,-143,-72);
    return [['cotton',shell(rim,pad,{ rows:40,rise:()=>8 })],['cotton',piece(point)],...[-1,1].flatMap(s=>[['cotton',piece(knot(s))],['cotton',piece(tail(s))]]),['cotton',piece(new THREE.SphereGeometry(12,14,10).scale(1.15,0.85,0.8),0,-121,-71)]];
  }
};
// The parts of a hat as [cloth,geometry], without a page to draw on.
export const hatShapes = hat => SHAPES[hat]?.() ?? [];

const speckled = (ctx,w,h,random,many,tones,draw) => { for (let i=0;i<many;i++) { ctx.fillStyle = ctx.strokeStyle = tones[Math.floor(random()*tones.length)]; draw(random()*w,random()*h,random); } };
const grained = (ctx,w,h,random) => { ctx.fillStyle = '#c8c8c8'; ctx.fillRect(0,0,w,h); speckled(ctx,w,h,random,2600,['#fff4','#0002','#0003'],(x,y,r)=>{ ctx.beginPath(); ctx.arc(x,y,1+2.5*r(),6*r(),6*r()+3); ctx.stroke(); }); };
// Each cloth in black and white: the colour of the hat shines through. `lumps` also stand out.
const CLOTHS = {
  knit:{ repeat:[5,2],lumps:1.6,draw(ctx,w,h) { for (let x=0;x<w;x+=16) { const g = ctx.createLinearGradient(x,0,x+16,0); g.addColorStop(0,'#555'); g.addColorStop(0.5,'#fff'); g.addColorStop(1,'#555'); ctx.fillStyle = g; ctx.fillRect(x,0,16,h); ctx.strokeStyle = '#0005'; ctx.beginPath(); for (let y=0;y<h;y+=8) { ctx.moveTo(x+1,y); ctx.lineTo(x+8,y+6); ctx.lineTo(x+15,y); } ctx.stroke(); } } },
  tweed:{ repeat:[7,3],lumps:0.5,draw(ctx,w,h,random) { ctx.fillStyle = '#c4c4c4'; ctx.fillRect(0,0,w,h); ctx.lineWidth = 3; for (let x=0;x<w;x+=16) for (let y=-16;y<h;y+=8) { const s = x%32 ? 8 : -8; ctx.strokeStyle = random()<0.12 ? '#fff' : '#6d6d6d'; ctx.beginPath(); ctx.moveTo(x,y+8-s/2); ctx.lineTo(x+16,y+8+s/2); ctx.stroke(); } } },
  // The first once around for each of its wedges, with the seam, and the second for what is of one piece.
  hide:{ repeat:[8,1],lumps:2,rough:0.42,draw(ctx,w,h,random) { grained(ctx,w,h,random); ctx.fillStyle = '#4a4a4a'; ctx.fillRect(w/2-2,0,4,h); ctx.fillStyle = '#8a8a8a'; for (const x of [-9,9]) for (let y=0;y<h;y+=7) ctx.fillRect(w/2+x,y,2,4); } },
  peel:{ repeat:[2,1],lumps:1.2,rough:0.36,draw(ctx,w,h,random) { grained(ctx,w,h,random); } },
  felt:{ repeat:[4,2],lumps:0.3,draw(ctx,w,h,random) { ctx.fillStyle = '#d6d6d6'; ctx.fillRect(0,0,w,h); speckled(ctx,w,h,random,5000,['#fff5','#0002','#0003'],(x,y,r)=>ctx.fillRect(x,y,1+5*r(),1)); } },
  lamb:{ repeat:[5,3],lumps:5,draw(ctx,w,h,random) { ctx.fillStyle = '#4a4a4a'; ctx.fillRect(0,0,w,h); ctx.lineWidth = 3; speckled(ctx,w,h,random,900,['#fff','#ddd','#aaa','#777'],(x,y,r)=>{ ctx.beginPath(); const from = 6.28*r(); ctx.arc(x,y,3+6*r(),from,from+4.4); ctx.stroke(); }); } },
  fur:{ repeat:[5,2],lumps:4,draw(ctx,w,h,random) { ctx.fillStyle = '#6a6a6a'; ctx.fillRect(0,0,w,h); ctx.lineWidth = 1.3; speckled(ctx,w,h,random,5200,['#fff','#ccc','#999','#555','#333'],(x,y,r)=>{ ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+4*r()-2,y+7,x+9*r()-4.5,y+10+9*r()); ctx.stroke(); }); } },
  cotton:{ repeat:[3,2],lumps:0.25,colours:true,draw(ctx,w,h,random) {
    ctx.fillStyle = '#fff'; ctx.fillRect(0,0,w,h);
    speckled(ctx,w,h,random,46,['#b3202a','#c65a6d','#d9a13a','#e8dcc0'],(x,y,r)=>{
      const size = 7+9*r(), turn = 6.28*r(), tone = ctx.fillStyle;
      ctx.fillStyle = '#27402a'; for (const s of [0,2.4]) { ctx.beginPath(); ctx.ellipse(x+1.5*size*Math.cos(turn+s),y+1.5*size*Math.sin(turn+s),size,size*0.36,turn+s,0,7); ctx.fill(); }
      ctx.fillStyle = tone; for (let k=0;k<5;k++) { ctx.beginPath(); ctx.arc(x+0.62*size*Math.cos(turn+k*1.257),y+0.62*size*Math.sin(turn+k*1.257),size*0.5,0,7); ctx.fill(); }
      ctx.fillStyle = '#e9c65a'; ctx.beginPath(); ctx.arc(x,y,size*0.3,0,7); ctx.fill();
    });
  } }
};
function cloth(kind,colour) {
  const { repeat,lumps,draw,rough = 0.96 } = CLOTHS[kind], tex = srgb => { const t = sharedTex('hat '+kind,256,256,(ctx,w,h)=>draw(ctx,w,h,seeded(97)),srgb); t.repeat.set(...repeat); return t; };
  return new THREE.MeshStandardMaterial({ color:colour,map:tex(true),bumpMap:tex(false),bumpScale:lumps,roughness:rough,side:THREE.DoubleSide });
}

// Puts a hat on. `refit` moves a geometry from the drawn skull to this head.
export function wearHat({ hat,hatColour },refit,mesh,head) {
  const cloths = {};
  for (const [kind,g] of hatShapes(hat)) {
    const worn = mesh(head,refit(g),cloths[kind] ??= cloth(kind,hat==='ushanka' && kind==='fur' ? '#5b4532' : hatColour)); worn.name = 'hat';
    g.computeVertexNormals(); if (g.userData.seam) joinNormals(g,g.userData.seam,g.userData.seam+1);
  }
}
