// What is for sale at the bazaar, by the `goods` of a stall in bazaar-plan.js. Each is laid out on a top of `w` by `d` metres at the height `y`, around its middle. Customers stand along +z, and `back` is where the sheet behind the seller hangs, if there is one.
import * as THREE from 'three';
import { crate } from './props.js';
import { thermos, glasses, roll } from './wares.js';

const flat = (points,thick = 1) => new THREE.ExtrudeGeometry(new THREE.Shape(points.map(p=>new THREE.Vector2(...p))),{ depth:thick,bevelEnabled:false }).translate(0,0,-thick/2);
// Clothes on a line and shoes on a table, one by one by one. A shoe points along +x and stands on 0.
export const GOODS_SHAPES = {
  trousers:() => flat([[-0.4,0.5],[0.4,0.5],[0.5,-0.5],[0.1,-0.5],[0,0.12],[-0.1,-0.5],[-0.5,-0.5]]),
  jacket:() => flat([[-0.12,0.5],[0.12,0.5],[0.32,0.42],[0.5,-0.3],[0.36,-0.36],[0.28,0.05],[0.29,-0.5],[-0.29,-0.5],[-0.28,0.05],[-0.36,-0.36],[-0.5,-0.3],[-0.32,0.42]]),
  shoe:() => flat([[-0.5,0],[0.46,0],[0.5,0.22],[0.4,0.42],[0.12,0.6],[-0.08,0.95],[-0.42,1],[-0.5,0.7]]),
  cornet:() => new THREE.ConeGeometry(0.5,1,10,1,true).rotateX(Math.PI)
};

const any = (list,pick) => list[Math.floor(pick()*list.length)];
// Round things in a pile with a square foot, `n` along each side.
function pile(stock,x,y,z,n,size,tones,pick,squash = 0.92) { for (let k=0;k<n;k++) for (let i=0;i<n-k;i++) for (let j=0;j<n-k;j++) stock.add('ball','fruit',[x+(i-(n-k-1)/2)*size*0.96,y+size*(0.46+0.72*k),z+(j-(n-k-1)/2)*size*0.96],[size,size*squash,size],any(tones,pick),[pick(),6*pick(),0]); }
// Whatever is loose, heaped up in a crate or a sack: a layer that hides what is under it.
function loose(stock,x,y,z,w,d,size,tones,pick) { for (let a=-w/2+size/2;a<=w/2-size/2+0.001;a+=size*0.9) for (let b=-d/2+size/2;b<=d/2-size/2+0.001;b+=size*0.9) stock.add('ball','fruit',[x+a+0.2*size*(pick()-0.5),y+0.5*size*pick(),z+b+0.2*size*(pick()-0.5)],[size,size*0.9,size],any(tones,pick),[pick(),6*pick(),pick()]); }
export function sack(stock,x,z,tones,size,pick) { stock.add('tube','linen',[x,0.27,z],[0.46,0.54,0.4],'#a8926a'); stock.add('ring','linen',[x,0.54,z],[0.52,0.46,0.3],'#b39c74',[Math.PI/2,0,0]); loose(stock,x,0.53,z,0.3,0.26,size,tones,pick); }
export function bucket(stock,x,y,z,tone) { stock.add('cone','enamel',[x,y+0.14,z],[0.3,0.28,0.3],tone,[Math.PI,0,0]); stock.add('ring','metal',[x,y+0.28,z],[0.33,0.33,0.06],'#8d8d86',[Math.PI/2,0,0]); }
// A line behind the seller with something hung on it, close together. `hang` draws one at x.
function line(stock,back,w,step,hang) { stock.bar('metal',[-w/2,2.02,back],[w/2,2.02,back],0.012,'#6b675e'); let i = 0; for (let x=-w/2+step*0.6;x<w/2-step*0.4;x+=step) hang(x,i++); }
const garment = (stock,shape,material,[x,top,z],[w,h],tone,lean = 0,thick = 0.05) => stock.add(shape,material,[x,top-h/2,z],[w,h,thick],tone,[0,lean,0]);
function pair(stock,x,y,z,long,tone,sole,material = 'enamel',turn = -Math.PI/2) { for (const s of [-1,1]) { const c = Math.cos(turn), n = Math.sin(turn), dx = x+s*0.055*n, dz = z+s*0.055*c; stock.add('shoe',material,[dx,y+0.022,dz],[long,0.1,0.085],tone,[0,turn,0]); stock.box('enamel',[dx,y+0.012,dz],[long*1.03,0.026,0.095],sole,[0,turn,0]); } }
export function box(stock,x,y,z,[w,h,d],turn = 0) { stock.box('cardboard',[x,y+h/2,z],[w,h,d],'#a98a5c',[0,turn,0]); }
const books = ['#7a2a22','#2f4a5a','#4c5238','#8a6a2e','#3b3330','#b9b19c'], dyed = ['#a3271c','#26407c','#2f6b4a','#c79a2e','#6a3a6e','#1c1b1a','#d8d3c6'];

export const GOODS = {
  socks(stock,{ w,d,y,back },pick) {
    for (let i=0;i<4;i++) { const x = (i-1.5)*w/4; box(stock,x,y,0,[w/4-0.05,0.09,d-0.14]); for (let a=0;a<4;a++) for (let b=0;b<6;b++) stock.box('cloth',[x+(a-1.5)*0.125,y+0.095,(b-2.5)*0.115],[0.1,0.07,0.09],any(['#1f2124','#3b3f45','#5a4a3a','#7d7f80','#2b3a55','#cfc8b6'],pick),[0,0.3*(pick()-0.5),0]); }
    line(stock,back,w,0.13,x=>garment(stock,'shoe','cloth',[x,2,back],[0.1,0.3],any(['#1f2124','#5a4a3a','#cfc8b6','#7a2a22','#2b3a55'],pick)));
  },
  jeans(stock,{ w,d,y,back },pick) {
    const blue = ['#37506e','#26364d','#566f8c','#23262d','#6f8296'];
    for (let x=-w/2+0.27;x<w/2-0.1;x+=0.43) for (const z of [-0.2,0.19]) { const n = 3+Math.floor(5*pick()); for (let k=0;k<n;k++) stock.box('cloth',[x,y+0.022+0.043*k,z],[0.36,0.04,0.31],any(blue,pick),[0,0.14*(pick()-0.5),0]); }
    line(stock,back,w,0.42,x=>garment(stock,'trousers','cloth',[x,2,back],[0.42,1.05],any(blue,pick),0.2*(pick()-0.5)));
  },
  toys(stock,{ w,d,y },pick) {
    const bright = ['#c23a2a','#e0b030','#2f7a4a','#2c5fa0','#d97a9a'];
    for (let i=0;i<5;i++) stock.add('ball','enamel',[-w/2+0.16+0.17*i,y+0.08,-0.2],[0.16,0.16,0.16],bright[i]);
    for (let i=0;i<7;i++) { const x = -w/2+0.16+0.26*i, tone = any(bright,pick); stock.box('enamel',[x,y+0.045,0.22],[0.2,0.045,0.09],tone); stock.box('enamel',[x-0.01,y+0.085,0.22],[0.11,0.04,0.08],tone); for (const a of [-0.06,0.06]) for (const b of [-0.045,0.045]) stock.add('tube','rubber',[x+a,y+0.022,0.22+b],[0.044,0.014,0.044],'#1b1a19',[Math.PI/2,0,0]); }
    // Dolls, each in a wide skirt.
    for (let i=0;i<4;i++) { const x = 0.12+0.2*i; stock.add('cone','cloth',[x,y+0.1,-0.17],[0.16,0.2,0.16],bright[(i+2)%5]); stock.add('ball','enamel',[x,y+0.24,-0.17],[0.085,0.09,0.085],'#d9a98a'); stock.add('ball','cloth',[x,y+0.262,-0.182],[0.1,0.08,0.09],i%2 ? '#d9b84a' : '#4a2c18'); }
  },
  leather(stock,{ w,d,y,back },pick) {
    const hides = ['#1c1816','#3a2418','#1c1816','#5c2a1c','#2a2320'];
    for (let x=-w/2+0.3;x<w/2-0.2;x+=0.56) for (let k=0;k<3;k++) stock.box('leather',[x,y+0.035+0.06*k,0],[0.48,0.055,0.5],any(hides,pick),[0,0.12*(pick()-0.5),0]);
    line(stock,back,w,0.5,x=>garment(stock,'jacket','leather',[x,1.98,back],[0.78,0.78],any(hides,pick),0.5*(pick()-0.5),0.09));
    // Two more at the edge of the roof, for whoever comes along the street.
    for (const x of [-w/2+0.2,w/2-0.2]) garment(stock,'jacket','leather',[x,2.02,-0.6],[0.78,0.78],any(hides,pick),Math.PI/2,0.09);
  },
  flowers(stock,{ w,d,y },pick) {
    for (let i=0;i<5;i++) { const x = (i-2)*0.38, z = 0.12*(i%2), tone = ['#e8e2d0','#d9b030','#a03a5a','#c9702a','#8a4a86'][i]; bucket(stock,x,y,z,['#d8d2c2','#2c5fa0','#8d8d86','#a3271c','#d8d2c2'][i]);
      for (let k=0;k<16;k++) { const a = 2.4*k, r = 0.045*Math.sqrt(k), top = [x+1.2*r*Math.cos(a),y+0.62+0.14*pick()-0.5*r,z+1.2*r*Math.sin(a)]; stock.bar('fruit',[x+0.4*r*Math.cos(a),y+0.2,z+0.4*r*Math.sin(a)],top,0.012,'#3f5a30'); stock.add('ball','petals',top,[0.12,0.075,0.12],tone); } }
  },
  apples(stock,{ w,d,y },pick) {
    const red = ['#9a2a1e','#b5432a','#8a2320'], green = ['#a9a83a','#8f9a3a','#b9a845']; pile(stock,-1.2,y,0,5,0.085,red,pick); pile(stock,-0.65,y,0.05,5,0.085,green,pick); pile(stock,-0.1,y,0,4,0.095,['#c9962e','#b98a35'],pick);
    // Nuts, and grapes that have waited too long.
    stock.box('enamel',[0.5,y+0.02,0],[0.5,0.04,0.42],'#d8d2c2'); loose(stock,0.5,y+0.05,0,0.46,0.38,0.04,['#8a6a42','#7a5a36'],pick); for (let k=0;k<70;k++) { const u = k/70, a = 2.4*k; stock.add('ball','fruit',[1.15+0.3*(u-0.5)+0.09*Math.cos(a)*(1.2-u),y+0.03+0.09*pick()*(1.2-u),0.1*Math.sin(a)*(1.3-u)],[0.028,0.028,0.028],'#3a2440'); }
    for (const [x,z,r] of [[-1.1,0.1,0],[-0.4,0.15,0.1],[0.4,0.1,-0.06]]) { crate(stock,x,0,z+0.75,r); loose(stock,x,0.27,z+0.75,0.5,0.36,0.085,x<-0.5 ? red : green,pick); }
  },
  potatoes(stock,{ w,d,y },pick) {
    const earth = ['#8a6a48','#7a5c3e','#9a7a54'], onion = ['#a8662a','#8f4f22','#b5783a']; pile(stock,-1.1,y,0,5,0.09,earth,pick,0.75); pile(stock,-0.45,y,0,5,0.09,earth,pick,0.75); bucket(stock,0.1,y,0.05,'#8d9a9a'); loose(stock,0.1,y+0.27,0.05,0.26,0.24,0.085,earth,pick); pile(stock,0.65,y,0,5,0.08,onion,pick);
    // Onions and garlic in braids.
    for (let b=0;b<4;b++) for (let k=0;k<9;k++) stock.add('ball','fruit',[1.05+0.14*b+0.035*(k%2 ? 1 : -1),1.95-0.075*k,0.1],[0.07,0.075,0.07],b%2 ? '#cfc4b0' : any(onion,pick));
    for (const x of [-1.2,-0.6,0.9]) sack(stock,x,0.78,x>0 ? onion : earth,0.085,pick);
  },
  cabbage(stock,{ w,d,y },pick) {
    const green = ['#8fa36a','#a3b27a','#7f9560']; pile(stock,-0.95,y,0,3,0.25,green,pick,0.85); for (let i=0;i<9;i++) stock.add('cone','fruit',[-0.2+0.055*i,y+0.045,0.05*(i%2)],[0.05,0.24,0.05],'#c9682a',[Math.PI/2,0,0.2*(pick()-0.5)]); pile(stock,0.6,y,0,4,0.11,['#5a1f2a','#6a2430'],pick); pile(stock,1.2,y,0,3,0.13,['#e0d8c0','#cfc4a8'],pick,0.8);
    // Pumpkins on the ground, and what has fallen off the cabbages.
    for (const [x,z,s] of [[-1.2,0.72,0.42],[-0.7,0.8,0.34],[1.1,0.75,0.4]]) { for (let k=0;k<6;k++) stock.add('ball','fruit',[x+0.2*s*Math.cos(k*1.047),0.36*s,z+0.2*s*Math.sin(k*1.047)],[0.62*s,0.74*s,0.62*s],'#b9702c'); stock.bar('wood',[x,0.7*s,z],[x+0.02,0.88*s,z],0.03,'#5a4a30'); }
    for (let i=0;i<14;i++) stock.add('ball','fruit',[2.6*(pick()-0.5),0.012,0.75+0.7*pick()],[0.13+0.08*pick(),0.018,0.11],any(green,pick),[0.1,6*pick(),0.1]);
  },
  jars(stock,{ w,d,y },pick) {
    for (let i=0;i<8;i++) for (const z of [-0.24,-0.06]) { const x = -1.45+0.18*i, tone = ['#5a6a2a','#a33a22','#7f8a3a','#c98a4a'][Math.floor(i/2)]; stock.add('tube','jar',[x,y+0.12,z],[0.15,0.24,0.15],tone); stock.add('tube','metal',[x,y+0.255,z],[0.095,0.03,0.095],'#b3aa8e'); }
    // Oil in bottles that held something else, then cheese in blocks on a tray, and more of it in a pot.
    for (let i=0;i<9;i++) { const x = -1.42+0.15*i; stock.add('tube','jar',[x,y+0.13,0.2],[0.085,0.26,0.085],'#c99a2a'); stock.add('tube','enamel',[x,y+0.275,0.2],[0.03,0.03,0.03],any(['#a3271c','#26407c','#d8d3c6'],pick)); }
    stock.box('enamel',[0.75,y+0.015,0],[0.75,0.03,0.55],'#d8d2c2'); for (let i=0;i<3;i++) for (let j=0;j<2;j++) for (let k=0;k<2-(i%2);k++) stock.box('enamel',[0.52+0.23*i,y+0.08+0.095*k,-0.12+0.24*j],[0.2,0.09,0.2],'#e3dfcc',[0,0.16*(pick()-0.5),0]);
    stock.add('tube','enamel',[1.4,y+0.12,-0.05],[0.32,0.24,0.32],'#4a6a8a'); stock.add('tube','enamel',[1.4,y+0.243,-0.05],[0.3,0.01,0.3],'#e3dfcc');
    for (const x of [-1,0.9]) { stock.add('tube','enamel',[x,0.3,0.75],[0.44,0.6,0.44],'#3a6a72'); stock.add('tube','fruit',[x,0.6,0.75],[0.4,0.02,0.4],'#6a7434'); }
  },
  sausages(stock,{ w,d,y,back },pick) {
    const meat = ['#6a2a1a','#7d3420','#582014']; for (let i=0;i<9;i++) stock.add('ring','fruit',[-1.05+0.26*i,1.86,0.12],[0.25,0.3,0.2],any(meat,pick),[0,0.5*(pick()-0.5),0]); stock.bar('metal',[-w/2,2,0.12],[w/2,2,0.12],0.02,'#6b675e');
    for (let k=0;k<3;k++) for (let i=0;i<7-k;i++) stock.bar('fruit',[-1.15,y+0.03+0.045*k,-0.3+0.055*i+0.027*k],[-0.62,y+0.03+0.045*k,-0.3+0.055*i+0.027*k],0.05,any(meat,pick),'tube'); stock.box('fruit',[-0.35,y+0.05,0],[0.22,0.1,0.34],'#d8bfae'); stock.box('wood',[-0.35,y,0],[0.42,0.03,0.5],'#a5825a');
    // The grill at the end, over coals.
    stock.box('metal',[GRILL[0],y+0.02,0],[0.86,0.05,0.52],'#2c2a27'); for (const z of [-0.25,0.25]) stock.box('metal',[GRILL[0],y+0.1,z],[0.86,0.14,0.02],'#2c2a27'); for (const x of [-0.42,0.42]) stock.box('metal',[GRILL[0]+x,y+0.1,0],[0.02,0.14,0.52],'#2c2a27');
    loose(stock,GRILL[0],y+0.06,0,0.8,0.46,0.06,['#26211e','#3a2a22'],pick); stock.box('ember',[GRILL[0],y+0.066,0],[0.8,0.01,0.46],'#ffffff'); for (let i=0;i<9;i++) { const x = GRILL[0]-0.36+0.09*i; stock.bar('metal',[x+0.045,y+0.17,-0.25],[x+0.045,y+0.17,0.25],0.006,'#8d8d86'); if (i<8) stock.bar('fruit',[x+0.02,y+0.195,-0.17],[x+0.02,y+0.195,0.15],0.042,any(meat,pick),'tube'); }
  },
  kitchen(stock,{ w,d,y },pick) {
    for (let i=0;i<5;i++) thermos(stock,[-1.35+0.17*i,y,-0.22]); for (let i=0;i<3;i++) glasses(stock,[-1.3+0.16*i,y,0.2]);
    for (const [x,s,tone] of [[-0.35,0.3,'#2456a6'],[0.02,0.26,'#a3271c'],[0.35,0.22,'#d8d2c2']]) { stock.add('tube','enamel',[x,y+s*0.36,-0.1],[s,s*0.72,s],tone); stock.add('ball','enamel',[x,y+s*0.73,-0.1],[s*1.03,s*0.2,s*1.03],tone); stock.add('ball','metal',[x,y+s*0.86,-0.1],[0.04,0.04,0.04],'#1c1b1a'); for (const e of [-1,1]) stock.box('metal',[x+e*s*0.55,y+s*0.55,-0.1],[0.05,0.014,0.08],'#1c1b1a'); }
    for (let k=0;k<6;k++) stock.add('cone','enamel',[0.95,y+0.09+0.03*k,0],[0.5,0.15,0.5],['#c23a2a','#2c5fa0','#e0b030','#2f7a4a'][k%4],[Math.PI,0,0]); for (let i=0;i<6;i++) stock.box('metal',[-0.55+0.13*i,y+0.008,0.28],[0.02,0.008,0.2],'#b3aa8e');
    for (const [x,tone] of [[-1.62,'#b59a5c'],[1.62,'#b59a5c'],[1.7,'#a3271c']]) { stock.bar('wood',[x,0.35,0.35],[x*0.98,1.5,0.2],0.028,'#a5825a'); stock.add('cone','linen',[x,0.2,0.36],[0.34,0.4,0.14],tone); }
  },
  cassettes(stock,{ w,d,y,back },pick) {
    // Three steps of them with the names up, and more in the boxes they came in.
    for (let r=0;r<3;r++) { stock.box('wood',[-0.35,y+0.05*r+0.02,0.26-0.24*r],[1.8,0.04+0.1*r,0.22],'#8c7050'); for (let i=0;i<15;i++) { const x = -1.18+0.118*i, up = y+0.045+0.1*r, z = 0.27-0.24*r, tone = any(dyed,pick); stock.box('enamel',[x,up+0.052,z],[0.108,0.07,0.016],tone,[-0.5,0,0]); stock.box('enamel',[x,up+0.064,z+0.0045],[0.085,0.018,0.014],'#e4dfd0',[-0.5,0,0]); } }
    for (let i=0;i<18;i++) stock.box('enamel',[0.7+0.019*i,y+0.035,-0.22],[0.017,0.07,0.108],any(dyed,pick));
    // What plays them, all day long.
    const x = 0.9, z = 0.1; stock.box('enamel',[x,y+0.12,z],[0.56,0.24,0.16],'#25282b'); stock.box('metal',[x,y+0.14,z+0.082],[0.16,0.13,0.01],'#8d8d86'); for (const e of [-1,1]) { stock.add('tube','metal',[x+e*0.18,y+0.11,z+0.082],[0.16,0.012,0.16],'#b3b3ac',[Math.PI/2,0,0]); stock.add('tube','rubber',[x+e*0.18,y+0.11,z+0.086],[0.135,0.012,0.135],'#141312',[Math.PI/2,0,0]); stock.bar('metal',[x+e*0.24,y+0.24,z],[x+e*0.24,y+0.31,z],0.018,'#8d8d86'); } stock.bar('metal',[x-0.24,y+0.31,z],[x+0.24,y+0.31,z],0.022,'#25282b'); stock.bar('metal',[x+0.2,y+0.24,z-0.05],[x+0.42,y+0.72,z-0.05],0.006,'#b3b3ac');
    for (let i=0;i<4;i++) { const at = -0.95+0.63*i; stock.box('linen',[at,1.55,back],[0.5,0.7,0.01],['#2a3550','#7a2a22','#1c1b1a','#b9a03a'][i]); for (const [up,w,h,z,tone] of [[1.47,0.42,0.24,0.004,'#141312'],[1.69,0.21,0.24,0.004,['#141312','#d9b84a','#4a2c18','#141312'][i]],[1.62,0.17,0.23,0.007,'#c99a7a']]) stock.add('ball','linen',[at,up,back+z],[w,h,0.012],tone); stock.box('linen',[at,1.3,back+0.012],[0.5,0.14,0.01],'#e4dfd0'); }
  },
  sneakers(stock,{ w,d,y,back },pick) {
    for (let r=0;r<2;r++) for (let i=0;i<8;i++) pair(stock,-1.36+0.38*i,y,0.24-0.36*r,0.28,any(['#d8d3c6','#d8d3c6','#1f2124','#2b3a55','#a3271c'],pick),'#e4dfd0','cloth'); for (let i=0;i<4;i++) for (let k=0;k<3+i%3;k++) box(stock,-1.2+0.4*i,0.62+0.125*k,back+0.2,[0.34,0.12,0.22],0.1*(pick()-0.5)); for (let i=0;i<4;i++) box(stock,-1.2+0.4*i,0,back+0.2,[0.38,0.62,0.3]);
    line(stock,back,w,0.36,x=>pair(stock,x,1.6,back+0.02,0.28,any(['#d8d3c6','#1f2124','#6a3a6e'],pick),'#e4dfd0','cloth',-Math.PI/2));
  },
  galoshes(stock,{ w,d,y },pick) { for (let r=0;r<2;r++) for (let i=0;i<6;i++) { const x = -0.78+0.31*i, z = 0.17-0.33*r; pair(stock,x,y,z,0.29,'#141312','#1d1b1a'); for (const s of [-1,1]) stock.box('cloth',[x-s*0.055,y+0.118,z+0.075],[0.05,0.012,0.09],'#8a2a2a'); } box(stock,-0.5,0,0.1,[0.5,0.32,0.4]); box(stock,0.45,0,0.05,[0.55,0.32,0.4],0.1); },
  tracksuits(stock,{ w,d,y,back },pick) {
    const loud = ['#1f7a72','#5a2f86','#c23a5a','#26407c','#d9a02a','#2f7a4a'];
    for (let x=-w/2+0.25;x<w/2-0.1;x+=0.4) for (const z of [-0.19,0.2]) for (let k=0;k<2+Math.floor(4*pick());k++) stock.box('cloth',[x,y+0.025+0.048*k,z],[0.33,0.045,0.3],any(loud,pick),[0,0.16*(pick()-0.5),0]);
    line(stock,back,w,0.62,(x,i)=>{ const a = loud[i%6], b = loud[(i+2)%6]; garment(stock,'jacket','cloth',[x,1.98,back],[0.8,0.66],a,0,0.06); stock.box('cloth',[x,1.72,back+0.004],[0.4,0.14,0.062],b); garment(stock,'trousers','cloth',[x,1.36,back+0.01],[0.36,0.9],a); });
    for (const x of [-w/2+0.2,w/2-0.2]) garment(stock,'jacket','cloth',[x,2.02,-0.5],[0.8,0.66],any(loud,pick),Math.PI/2,0.06);
  },
  batteries(stock,{ w,d,y },pick) {
    for (let i=0;i<3;i++) { box(stock,-0.72+0.3*i,y,0.14,[0.27,0.05,0.26]); for (let a=0;a<6;a++) for (let b=0;b<3;b++) stock.add('thin','enamel',[-0.83+0.3*i+0.043*a,y+0.06,0.06+0.08*b],[0.034,0.06,0.034],['#a3271c','#26407c','#c79a2e'][i],[Math.PI/2,0,0]); }
    for (let i=0;i<5;i++) { const x = 0.2+0.15*i; stock.bar('metal',[x,y+0.03,-0.02],[x,y+0.03,0.2],0.04,any(['#8d8d86','#a3271c','#1c1b1a'],pick),'tube'); stock.add('tube','metal',[x,y+0.035,0.22],[0.065,0.05,0.065],'#b3b3ac',[Math.PI/2,0,0]); }
    // Alarm clocks and calculators.
    for (let i=0;i<4;i++) { const x = -0.7+0.18*i; stock.add('tube','enamel',[x,y+0.075,-0.2],[0.12,0.05,0.12],any(dyed,pick),[Math.PI/2,0,0]); stock.add('tube','enamel',[x,y+0.075,-0.174],[0.1,0.004,0.1],'#e4dfd0',[Math.PI/2,0,0]); for (const [dx,dy] of [[0,0.02],[0.014,0]]) stock.bar('metal',[x,y+0.075,-0.17],[x+dx,y+0.075+dy,-0.17],0.005,'#141312'); }
    for (let i=0;i<5;i++) { const x = 0.18+0.14*i; stock.box('enamel',[x,y+0.01,-0.2],[0.09,0.015,0.15],'#25282b'); stock.box('metal',[x,y+0.019,-0.245],[0.07,0.004,0.03],'#7d8a6a'); stock.box('enamel',[x,y+0.019,-0.18],[0.066,0.004,0.075],'#b9b19c'); }
  },
  spares(stock,_,pick) {
    // Beside the car, for the other cars.
    for (let k=0;k<3;k++) stock.add('ring','rubber',[1.6,0.1+0.17*k,0.75],[0.62,0.62,0.62],'#1b1a19',[Math.PI/2,0,0]); box(stock,0.75,0,0.72,[0.5,0.3,0.36],0.1); for (let i=0;i<6;i++) stock.add('tube','metal',[0.6+0.07*i,0.33,0.72+0.06*(i%2)],[0.06,0.1,0.06],any(['#8d8d86','#b5652a','#4a4b48'],pick),[0.3,0,0.6]); stock.box('newsprint',[-0.2,0.008,0.75],[1,0.01,0.55],'#d6cfba'); for (let i=0;i<8;i++) stock.add(i%3 ? 'tube' : 'ring','metal',[-0.55+0.1*i,0.04,0.65+0.2*pick()],[0.09,0.05,0.09],any(['#6d6a62','#8d8d86','#4a4b48'],pick),i%3 ? [0,0,0] : [Math.PI/2,0,0]);
  },
  tools(stock,{ w,d,y },pick) {
    for (let i=0;i<9;i++) { const x = -1.05+0.14*i, long = 0.16+0.16*pick(); stock.bar('metal',[x,y+0.012,-0.3],[x+0.02,y+0.012,-0.3+long],0.018,'#5b5852'); stock.add(i%2 ? 'ring' : 'tube','metal',[x,y+0.014,-0.31],[0.05,i%2 ? 0.05 : 0.02,i%2 ? 0.03 : 0.05],'#6d6a62',i%2 ? [Math.PI/2,0,0] : [0,0,0]); if (i%3===0) stock.bar('enamel',[x+0.02,y+0.016,-0.3+long],[x+0.02,y+0.016,-0.18+long],0.03,'#a3271c'); }
    // Taps, bulbs of which nobody says that they work, a saw and a plane.
    for (let i=0;i<4;i++) { const x = 0.35+0.17*i; stock.bar('metal',[x,y+0.03,-0.25],[x,y+0.03,-0.1],0.03,'#b3aa8e','tube'); stock.bar('metal',[x,y+0.03,-0.17],[x,y+0.1,-0.17],0.02,'#b3aa8e','tube'); stock.box('metal',[x,y+0.105,-0.17],[0.07,0.012,0.014],'#8f866c'); }
    for (let i=0;i<9;i++) { const x = -1+0.085*i, z = 0.18+0.1*(i%2); stock.add('ball','jar',[x,y+0.03,z],[0.06,0.06,0.06],'#c9d2cc'); stock.add('thin','metal',[x,y+0.028,z+0.042],[0.026,0.04,0.026],'#8f866c',[Math.PI/2,0,0]); }
    stock.box('metal',[0.35,y+0.01,0.18],[0.55,0.006,0.12],'#7a756c',[0,0.1,0]); stock.box('wood',[0.02,y+0.02,0.2],[0.13,0.03,0.14],'#8a5a30',[0,0.1,0]); stock.box('wood',[0.88,y+0.04,0.2],[0.26,0.07,0.07],'#a5825a',[0,0.4,0]);
  },
  attic(stock,{ w,d,y },pick) {
    for (let n=0;n<4;n++) { let up = y; for (let k=0;k<3+n%3;k++) { const h = 0.02+0.025*pick(); stock.box('enamel',[-1+0.24*n,up+h/2,-0.22],[0.15,h,0.21],any(books,pick),[0,0.4*(pick()-0.5),0]); up += h; } }
    // Plates, a telephone, an old radio and a coffee set that lacks one cup.
    for (let k=0;k<6;k++) stock.add('tube','enamel',[0.1,y+0.008+0.012*k,-0.2],[0.24,0.008,0.24],'#d8d2c2'); stock.box('enamel',[0.45,y+0.05,-0.18],[0.2,0.09,0.2],'#7a1f1c'); stock.bar('enamel',[0.35,y+0.12,-0.2],[0.55,y+0.12,-0.2],0.045,'#7a1f1c','tube'); stock.add('tube','enamel',[0.45,y+0.098,-0.13],[0.11,0.012,0.11],'#d8d2c2');
    stock.box('wood',[0.92,y+0.13,-0.2],[0.42,0.26,0.18],'#5b3a22'); stock.box('linen',[0.85,y+0.14,-0.105],[0.22,0.18,0.012],'#a5916a'); stock.add('tube','enamel',[1.05,y+0.17,-0.105],[0.05,0.02,0.05],'#d8d2c2',[Math.PI/2,0,0]);
    for (let i=0;i<5;i++) { stock.add('tube','enamel',[-0.95+0.19*i,y+0.006,0.25],[0.12,0.01,0.12],'#c9d2cc'); stock.add('tube','enamel',[-0.95+0.19*i,y+0.04,0.25],[0.065,0.06,0.065],'#c9d2cc'); } stock.add('tube','enamel',[0.15,y+0.1,0.25],[0.1,0.2,0.1],'#c9d2cc'); for (let i=0;i<3;i++) stock.add('cone','jar',[0.45+0.2*i,y+0.12,0.25],[0.13,0.24,0.13],'#b9cdd2',[Math.PI,0,0]);
  },
  seeds(stock,_,pick) { for (const x of [-0.3,0.3]) { sack(stock,x,0,['#1d1b1a','#2f2b28'],0.035,pick); stock.add('tube','jar',[x,0.6,0],[0.07,0.1,0.07],'#b9cdd2'); } for (let i=0;i<4;i++) stock.add('cornet','newsprint',[-0.12+0.08*i,0.42,0.33],[0.09,0.2,0.09],'#d6cfba'); box(stock,0,0,0.33,[0.5,0.33,0.24]); },
  carpets(stock,{ w,d,y,back },pick) {
    for (const [x,z,k] of [[0,-0.3,0],[0,0,0],[0,0.3,0],[0,-0.15,1],[0,0.15,1]]) stock.bar(['cloth','cloth'][k],[-1.3+x,y+0.14+0.24*k,z],[1.3+x,y+0.14+0.24*k,z],0.27,['#7a1f1c','#3b2a4a','#2f4a3a'][Math.abs(Math.round(10*z+k))%3],'tube');
    for (const e of [-1.302,1.302]) for (const [z,k] of [[-0.3,0],[0,0],[0.3,0],[-0.15,1],[0.15,1]]) for (let r=0;r<3;r++) stock.add('tube','cloth',[e+0.002*Math.sign(e)*r,y+0.14+0.24*k,z],[0.2-0.07*r,0.004,0.2-0.07*r],['#c8a25a','#7a1f1c','#1f2a44'][r],[0,0,Math.PI/2]);
    for (const x of [-0.86,0.86]) stock.box(x<0 ? 'persian' : 'tiger',[x,1.52,back+0.02],x<0 ? [1.6,1.02,0.016] : [1.6,1,0.016]);
  },
  oilcloth(stock,{ w,d,y,back },pick) {
    const tones = ['#a3271c','#2f6b4a','#26407c','#c79a2e','#8a4a86','#d8d2bd']; for (let i=0;i<6;i++) { const z = -0.32+0.13*i; stock.bar('plaid',[-1.2,y+0.07,z],[1.05-0.15*(i%2),y+0.07,z],0.125,tones[i],'tube'); stock.bar('cardboard',[-1.24,y+0.07,z],[1.12,y+0.07,z],0.04,'#a98a5c','tube'); }
    for (let i=0;i<4;i++) stock.box('plaid',[-1.08+0.72*i,1.36,back],[0.66,1.3,0.012],tones[(i*2+1)%6]);
  },
  // Behind the bars of the kiosk: cigarettes, gum, chocolate and what stands beside it in bottles. All the names are left to the imagination.
  packets(stock,{ w },pick) {
    for (let r=0;r<4;r++) { const y = 1.02+0.3*r; stock.box('wood',[0,y-0.012,0.18],[w-0.2,0.02,0.24],'#a5825a'); for (let x=-w/2+0.16;x<w/2-0.14;) { const kind = pick(), tone = any(['#a3271c','#d8d3c6','#26407c','#c79a2e','#2f7a4a','#d97a9a','#1c1b1a'],pick);
      if (kind<0.5) { const n = 2+Math.floor(3*pick()); for (let k=0;k<n;k++) { stock.box('enamel',[x+0.03,y+0.045+0.09*k*(k<2),0.2-0.03*k],[0.056,0.088,0.024],tone); stock.box('enamel',[x+0.03,y+0.055+0.09*k*(k<2),0.214-0.03*k],[0.05,0.026,0.004],'#e4dfd0'); } x += 0.068; }
      else if (kind<0.78) { stock.box('enamel',[x+0.08,y+0.03,0.2],[0.15,0.06,0.1],tone); stock.box('enamel',[x+0.08,y+0.062,0.2],[0.12,0.006,0.07],'#e4dfd0'); x += 0.17; }
      else { stock.add('tube','glassware',[x+0.04,y+0.1,0.2],[0.07,0.2,0.07],any(['#2f4a24','#5a3310','#c9702a','#c9d2cc'],pick)); stock.add('thin','glassware',[x+0.04,y+0.23,0.2],[0.026,0.07,0.026],'#2f4a24'); x += 0.09; } } }
  },
  money() {},
  // Newspapers one over the other behind the glass, magazines on the ledge, and the day before yesterday's at the side.
  press(stock,{ w },pick) {
    for (let r=0;r<3;r++) for (let i=0;i<9;i++) { const x = -w/2+0.28+(w-0.56)*i/8, y = 1.14+0.4*r, wide = 0.27+0.06*pick(); stock.box('newsprint',[x,y,0.12+0.012*(i%2)],[wide,0.36,0.006],any(['#d6cfba','#c9c2ac','#dcd7c8'],pick),[-0.08,0,0.04*(pick()-0.5)]); stock.box('enamel',[x,y+0.135,0.128+0.012*(i%2)],[wide*0.86,0.055,0.006],any(['#1c1b1a','#a3271c','#1c1b1a','#26407c'],pick),[-0.08,0,0]); if (pick()<0.6) stock.box('linen',[x+0.04*(pick()-0.5),y-0.03,0.128+0.012*(i%2)],[0.12,0.13,0.006],'#7d7a72',[-0.08,0,0]); }
    for (let i=0;i<8;i++) stock.box('enamel',[-w/2+0.34+(w-0.68)*i/7,0.965+0.01*(i%3),0.5],[0.2,0.012+0.02*(i%3),0.16],any(['#a3271c','#2c5fa0','#c79a2e','#d97a9a','#2f7a4a','#d8d3c6'],pick),[0,0.2*(pick()-0.5),0]); for (const s of [-1,1]) for (let k=0;k<3;k++) stock.box('newsprint',[s*(w/2+0.012),1.75-0.42*k,-0.35-0.5*(k%2)],[0.42,0.34,0.008],'#cfc8b2',[0,Math.PI/2,0]);
  },
  boxes(stock,{ w },pick) { for (let i=0;i<4;i++) for (let k=0;k<4;k++) { const deep = -0.35-0.35*pick(); if (k<3 || pick()<0.6) box(stock,-0.84+0.56*i,0.16+0.46*k,deep,[0.54,0.44,0.46],0.08*(pick()-0.5)); } for (const [x,z,n] of [[-0.95,0.7,2],[-0.4,0.78,1]]) for (let k=0;k<n;k++) box(stock,x,0.42*k,z,[0.5,0.42,0.44],0.12*k); for (let k=0;k<3;k++) stock.box('linen',[0.45,0.1+0.17*k,0.75],[0.72,0.18,0.42],'#cfc8b6',[0.03,0.08*k,0]); }
};
// Where the sausages are grilled at their stall, along its counter: the smoke goes up from there (bazaar.js).
export const GRILL = [0.75,1];
