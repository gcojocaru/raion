// The stall of the woman with the tracksuits: the suits on hangers and folded on the counter, the line of chalk where a run begins, and the cardboard on the post (../lap.js). What is sewn and printed on each suit is drawn once, here, in its own colours. On the hero the same is drawn in GLSL (character/cloth.js).
import * as THREE from 'three';
import { surface } from './stock.js';
import { font } from './board.js';
import { lying, solid } from './leather.js';
import { SUITS } from './stall-goods.js';
import { LINE, seconds } from './lap-plan.js';

// In metres: the front or the back of a jacket, a sleeve laid flat, and the trousers. In the picture each suit has a row of its own, and beside the rows are the labels.
const PANEL = [0.5,0.66], SLEEVE = [0.26,0.56], LEGS = [0.5,1.02], SCALE = 640, SIZE = 2048, ROW = 682, px = v => Math.round(v*SCALE);
const PARTS = { front:[8,8,...PANEL],back:[348,8,...PANEL],sleeve:[688,8,...SLEEVE],legs:[870,8,...LEGS] }, cells = new Map([['record',[1230,8,512,336]],...SUITS.map(({ id },i)=>[id,[1230+190*i,360,176,120]]),['tag',[1760,8,120,180]]]);
const part = id => { const [x,y,w,h] = cells.get(id); return [x/SIZE,1-(y+h)/SIZE,w/SIZE,h/SIZE]; }, mix = (a,b,t) => a+(b-a)*t, soft = (a,b,v) => { const t = Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); };
// Where a point of a part is in the picture, as the shapes keep it: metres from its middle and down from its top.
const on = (name,u,y) => { const [x,top,w] = PARTS[name]; return [(x+px(w/2+u))/SIZE,(top+px(y))/SIZE]; };

const WHITE = '#ded9cd', PINK = '#cf3f78', TURQUOISE = '#12938d';
function sew(c,{ id,dye },random) {
  const both = draw => { for (const s of [-1,1]) draw(s); }, trace = points => { c.beginPath(); points.forEach((p,i)=>p.length===4 ? c.quadraticCurveTo(...p) : c[i ? 'lineTo' : 'moveTo'](...p)); }, line = (points,wide,tone) => { c.lineWidth = wide; c.strokeStyle = tone; trace(points); c.stroke(); }, fill = (points,tone) => { c.fillStyle = tone; trace(points); c.closePath(); c.fill(); };
  const soften = (much,draw) => { c.filter = `blur(${much}px)`; draw(); c.filter = 'none'; }, seam = points => { line(points,0.005,'#00000040'); line(points.map(p=>p.map((v,i)=>i%2 ? v+0.004 : v)),0.0025,'#ffffff20'); };
  const area = (name,draw) => { const [x,y,w,h] = PARTS[name]; c.save(); c.beginPath(); c.rect(x-5,y-5,px(w)+10,px(h)+10); c.clip(); c.fillStyle = dye; c.fillRect(x-5,y-5,px(w)+10,px(h)+10); c.translate(x+px(w)/2,y); c.scale(SCALE,SCALE); c.lineJoin = c.lineCap = 'round'; draw(w,h); c.restore(); };
  // Silk is creased all over and shines in every crease, and a knit only gives where it hangs.
  const silk = id==='suit_parachute', creases = (n,w,y0,y1) => { for (let i=0;i<n*(silk ? 5 : 1);i++) { const x = (random()-0.5)*w, y = mix(y0,y1,random()), l = (silk ? 0.05 : 0.12)*(0.5+random()), a = silk ? 6.28*random() : 0.5*(random()-0.5), way = [[x,y],[x+0.5*l*Math.cos(a),y+0.5*l*Math.sin(a)+0.012*(random()-0.5),x+l*Math.cos(a),y+l*Math.sin(a)]]; soften(silk ? 1 : 3,()=>{ line(way,silk ? 0.004 : 0.012,'#0000003a'); line(way.map(p=>p.map((v,i)=>i%2 ? v+0.006 : v)),silk ? 0.004 : 0.01,silk ? '#ffffff48' : '#ffffff16'); }); } };
  const round = (w,h) => soften(9,()=>both(s=>line([[s*w/2,0],[s*w/2,h]],0.06,'#00000050'))), rib = (w,y0,y1) => { fill([[-w,y0],[w,y0],[w,y1],[-w,y1]],'#00000030'); for (let x=-w;x<w;x+=0.007) line([[x,y0],[x,y1]],0.0026,'#00000050'); };
  const zip = (y0,y1) => { line([[0,y0],[0,y1]],0.013,'#00000060'); c.lineCap = 'butt'; c.setLineDash([0.004,0.003]); line([[0,y0],[0,y1]],0.007,'#c9c7c0'); c.setLineDash([]); c.lineCap = 'round'; line([[0,y0],[0.003,y0+0.03]],0.008,'#d8d6cf'); };
  // The yoke of the silk one, down to a point in the middle.
  const yoke = w => { const edge = [[-w/2,0.24],[0,0.42],[w/2,0.24]]; fill([[-w/2,0],...edge,[w/2,0]],TURQUOISE); line(edge,0.013,PINK); };
  const letters = (says,y,size,tone,wide) => { c.save(); c.translate(0,y); c.scale(1/SCALE,1/SCALE); c.fillStyle = tone; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(size*SCALE,900); c.fillText(says,0,0,wide*SCALE); c.restore(); };
  const leaves = (x,y,k) => { c.fillStyle = WHITE; for (let i=0;i<4;i++) { c.save(); c.translate(x,y); c.rotate(-0.84+0.56*i); c.beginPath(); c.ellipse(0,-0.014*k,0.005*k,0.013*k,0,0,7); c.fill(); c.restore(); } line([[x-0.022*k,y-0.006*k],[x+0.022*k,y-0.006*k]],0.002*k,dye); line([[x-0.018*k,y+0.006*k],[x+0.018*k,y+0.006*k]],0.005*k,WHITE); c.save(); c.translate(x,y+0.02*k); c.scale(1/SCALE,1/SCALE); c.fillStyle = WHITE; c.textAlign = 'center'; c.font = font(0.015*k*SCALE,900); c.fillText('abibas',0,0.006*SCALE); c.restore(); };
  area('front',(w,h)=>{ if (silk) yoke(w); creases(14,w,0.15,0.58); round(w,h); if (id==='suit_abibas') leaves(0.105,0.19,1.5); zip(0.05,0.6); both(s=>{ seam([[s*0.17,0.02],[s*0.155,0.15,s*0.23,0.25]]); seam([[s*0.115,0.44],[s*0.165,0.56]]); }); rib(w/2,0.595,0.66); });
  area('back',(w,h)=>{ if (silk) yoke(w); creases(14,w,0.15,0.58); round(w,h); if (id==='suit_cccp') letters('СССР',0.27,0.15,WHITE,0.35); both(s=>seam([[s*0.17,0.02],[s*0.155,0.15,s*0.23,0.25]])); rib(w/2,0.595,0.66); });
  // A sleeve and a leg show their outside in the middle, or at the edge.
  area('sleeve',(w,h)=>{ if (silk) { fill([[-w/2,0],[w/2,0],[w/2,0.3],[0,0.2],[-w/2,0.3]],TURQUOISE); line([[-w/2,0.3],[0,0.2],[w/2,0.3]],0.013,PINK); } creases(9,w,0.05,0.5); if (id==='suit_abibas') for (const x of [-0.033,-0.011,0.011,0.033]) line([[x,0],[x,h-0.06]],0.011,WHITE); if (id==='suit_cccp') both(s=>line([[s*0.014,0],[s*0.014,h-0.06]],0.009,WHITE)); round(w,h); rib(w/2,h-0.06,h); });
  area('legs',(w,h)=>{ both(s=>{ if (silk) { fill([[s*0.205,0],[s*0.18,h],[s*0.26,h],[s*0.26,0]],TURQUOISE); line([[s*0.205,0],[s*0.18,h]],0.012,PINK); } if (id==='suit_abibas') for (const x of [0,0.021]) line([[s*(0.236-x),0.05],[s*(0.218-x),h]],0.011,WHITE); if (id==='suit_cccp') line([[s*0.225,0.05],[s*0.207,h]],0.012,WHITE); }); creases(16,w,0.12,0.98); soften(7,()=>{ line([[0,0.27],[0,h]],0.05,'#00000070'); both(s=>line([[s*0.25,0],[s*0.23,h]],0.03,'#00000040')); }); rib(w/2,0,0.04); line([[-0.02,0.03],[-0.03,0.1]],0.006,WHITE); line([[0.02,0.03],[0.026,0.11]],0.006,WHITE); });
}

// The cardboard: at first the place she came in, long ago, and later the best time of whoever has her stopwatch.
let drawn = null;
export function writeRecord(best) {
  if (!drawn) return; const { c,map } = drawn, [x,y,w,h] = cells.get('record'), text = (says,at,size,tone) => { c.font = font(size,900); c.fillStyle = tone; c.fillText(says,w/2,at,w-40); };
  c.save(); c.translate(x,y); c.beginPath(); c.rect(-3,-3,w+6,h+6); c.clip(); c.fillStyle = '#b99a68'; c.fillRect(-3,-3,w+6,h+6); c.fillStyle = '#0000000e'; for (let k=0;k<w;k+=9) c.fillRect(k,0,3,h); c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(w/2,h/2); c.rotate(-0.025); c.translate(-w/2,-h/2);
  if (best) { text('RECORD',62,70,'#1b1a22'); text(seconds(best)+' s',168,116,'#a3271c'); text('pînă la hală și înapoi',274,44,'#1b1a22'); } else { text('800 METRI',84,84,'#1b1a22'); text('LOCU’ II',206,104,'#a3271c'); } c.restore(); map.needsUpdate = true;
}
function painted() {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIZE; const c = canvas.getContext('2d'); let n = 53; const random = () => (n = (n*16807)%2147483647)/2147483647;
  SUITS.forEach((suit,i)=>{ c.save(); c.translate(0,ROW*i); sew(c,suit,random); c.restore(); });
  const at = (id,draw) => { const [x,y,w,h] = cells.get(id); c.save(); c.translate(x,y); c.beginPath(); c.rect(-3,-3,w+6,h+6); c.clip(); c.textAlign = 'center'; c.textBaseline = 'middle'; draw(w,h); c.restore(); }, text = (says,x,y,size,tone,wide) => { c.fillStyle = tone; c.font = font(size,900); c.fillText(says,x,y,wide); };
  at('tag',(w,h)=>{ c.fillStyle = '#e8e2d0'; c.fillRect(-3,-3,w+6,h+6); c.fillStyle = '#3a2a1c'; c.beginPath(); c.arc(w/2,18,7,0,7); c.fill(); text('XL',w/2,74,62,'#a3271c'); text('MĂRIME',w/2,122,24,'#1b1a22',w-14); text('UNIVERSALĂ',w/2,150,20,'#1b1a22',w-14); });
  SUITS.forEach(({ id,lei })=>at(id,(w,h)=>{ c.fillStyle = '#b99a68'; c.fillRect(-3,-3,w+6,h+6); c.fillStyle = '#0000000e'; for (let x=0;x<w;x+=7) c.fillRect(x,0,2,h); c.translate(w/2,h/2); c.rotate(0.07*(random()-0.5)); text(lei,-24,4,88,'#1b1a22'); text('lei',50,18,38,'#1b1a22'); }));
  const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; drawn = { c,map }; writeRecord(); return map;
}
// `extra` of a suit is its row in the picture and whether it shines. Of a label it is its place there.
export const suitMaterials = () => {
  const suits = { value:painted() }, declare = 'uniform sampler2D suits;', uniforms = { suits };
  return {
    suit:surface({ rough:0.7,extra:true,uniforms,declare,age:`paint *= pow(texture2D(suits,vec2(vFace.x,1.0-vExtra.x-vFace.y)).rgb,vec3(2.2))*(0.86+0.2*cloud(at*11.0)); rough = mix(0.84,0.34+0.2*cloud(at*43.0),vExtra.y); ripple = mix(0.07,0.5,vExtra.y)*(vec2(cloud(at*vec2(31.0,43.0)),cloud(at.yx*vec2(37.0,29.0)))-0.5);` }),
    suitlabel:surface({ rough:0.85,extra:true,uniforms,declare,age:'paint *= pow(texture2D(suits,vExtra.xy+vFace*vExtra.zw).rgb,vec3(2.2))*(0.86+0.18*cloud(at*9.0));' }),
    // It has not stuck to every stone.
    chalk:surface({ rough:0.95,side:THREE.DoubleSide,age:'float edge = 1.0-smoothstep(0.32,0.5,abs(vFace.y-0.5)+0.12*cloud(at*7.0)); if (cloud(at*38.0)+0.35*cloud(at*5.0)>0.42+0.36*edge) discard; paint *= 0.8+0.2*cloud(at*60.0);' })
  };
};

// --- Shapes, in metres, and light ones: there are many of them and the street is full ---
const side = y => y<0.06 ? mix(0.07,0.2,(y/0.06)**0.8) : y<0.25 ? mix(0.2,0.236,soft(0.06,0.25,y)) : y<0.57 ? 0.236 : mix(0.236,0.2,soft(0.57,0.61,y)), deepAt = y => mix(0.03,0.05,soft(0,0.18,y))-0.012*soft(0.57,0.62,y);
function top() {
  const rows = [0,0.03,0.09,0.22,0.4,0.56,0.61,0.66], shell = s => ({ rows:7,cols:6,flip:s<0,at(i,j) { const y = rows[Math.round(7*j)], a = Math.PI*(1-i), x = side(y)*Math.cos(a); return [x,-y,s*(Math.sin(a)**0.7*deepAt(y)+0.005*Math.sin(33*x+8*y)*Math.sin(a)*soft(0.2,0.5,y)),...on(s<0 ? 'back' : 'front',s*x,y)]; } });
  const arm = s => ({ rows:4,cols:6,flip:s<0,at(i,t) { const a = 2*Math.PI*i+Math.PI, r = mix(0.076,0.055,t**0.7)*(t>0.9 ? 0.78 : 1), x = 0.185+0.095*Math.sin(Math.min(1,1.5*t)*Math.PI/2), peak = 1-0.72*soft(0.12,0,t); return [s*(x+r*0.82*peak*Math.cos(a)),-(0.05+0.555*t)+0.03*Math.cos(a)*-soft(0.2,0,t),0.004+0.03*t*t+r*0.86*Math.sin(a)*mix(0.8,1,t),...on('sleeve',SLEEVE[0]*(((i+0.5)%1)-0.5)*0.96,SLEEVE[1]*t)]; } });
  // The collar stands.
  const neck = { rows:1,cols:8,flip:true,at(i,j) { const turn = mix(-0.8*Math.PI,0.8*Math.PI,i); return [(0.07+0.006*j)*Math.sin(turn),-0.012+0.05*j-0.03*Math.max(0,-Math.cos(turn)),-(0.043+0.004*j)*Math.cos(turn)+0.004,...on('back',0.36*(i-0.5),0.07-0.05*j)]; } };
  return solid([shell(1),shell(-1),arm(1),arm(-1),neck]);
}
// Over the bar of the hanger: both legs from the waist down, one before the other a little.
const legs = () => solid([-1,1].map(s=>({ rows:4,cols:6,at(i,j) { const y = LEGS[1]*[0,0.16,0.3,0.65,1][Math.round(4*j)], a = -2*Math.PI*i, out = mix(0.2,0.238,soft(0,0.22,y))-0.012*soft(0.4,1,y), inner = mix(0.002,0.03,soft(0.27,1,y)), u = (out+inner)/2+(out-inner)/2*Math.cos(a); return [s*u,-y,s*0.008+0.034*Math.sin(a)*s,...on('legs',s*u,y)]; },flip:true })));
const folded = (name,[w,h],y0) => () => lying((u,v)=>on(name,(u-0.5)*w,y0+(1-v)*h),6);
// The jacket lies with its collar away from whoever buys, and the trousers are folded over twice, so that one sees the outside of one leg, which looks like that of a sleeve.
export const SUIT_SHAPES = { 'suit-top':top,'suit-legs':legs,'suit-front':folded('front',[0.4,0.42],0.02),'suit-back':folded('back',[0.4,0.42],0.07),'suit-slip':() => lying((u,v)=>on('sleeve',0.17*(u-0.5),0.12+0.34*(1-v)),6),'suit-face':() => new THREE.PlaneGeometry(1,1) };

const looks = ware => [ROW*SUITS.indexOf(ware)/SIZE,+(ware.id==='suit_parachute'),0,0], label = (stock,id,at,[w,h],turn) => stock.add('suit-face','suitlabel',at,[w,h,1],'#ffffff',turn,part(id));
// A suit on its hanger at the height `y`, looking along +z before it is turned.
export function hangSuit(stock,ware,[x,y,z],turn,tagged) {
  const c = Math.cos(turn), s = Math.sin(turn), to = (a,up,b) => [x+c*a+s*b,y+up,z-s*a+c*b], look = looks(ware); stock.bar('metal',to(0,0.004,0),to(0,-0.075,0),0.005,'#8d8d86'); for (const e of [-1,1]) stock.bar('wood',to(0,-0.075,0),to(e*0.075,-0.092,0),0.022,'#a5825a');
  stock.add('suit-legs','suit',to(0,-0.6,-0.004),[0.92,1,1],'#ffffff',[0,turn,0],look); stock.add('suit-top','suit',to(0,-0.085,0),[1,1,1],'#ffffff',[0,turn,0],look); if (tagged) label(stock,'tag',to(0.15,-0.36,0.07),[0.05,0.075],[0,turn,0.15]);
}
// One folded, jacket and trousers side by side, on `n-1` more of its kind. Says how high the pile is.
export function foldSuits(stock,ware,x,y,z,n,pick) {
  let up = y; const look = looks(ware), shape = ware.id==='suit_cccp' ? 'suit-back' : 'suit-front'; for (let k=0;k<n;k++) { const high = 0.04+0.006*pick(), turn = 0.1*(pick()-0.5); stock.add(shape,'suit',[x-0.13,up-0.003,z],[0.4,high,0.39],'#ffffff',[0,turn,0],look); stock.add('suit-slip','suit',[x+0.2,up-0.003,z+0.01],[0.2,high*0.86,0.35],'#ffffff',[0,-turn,0],look); up += high-0.005; } return up-y;
}

// The whole stall. It answers with where each suit lies, for whoever looks at the goods (../kiosk.js). `record` is the best time there is, in seconds.
export function layTracksuits(stock,{ w,y,back,record },pick) {
  const wide = w/SUITS.length, [silk,stripes,country] = SUITS, wares = SUITS.map((ware,i)=>{
    const x = (i-1)*wide*0.985, high = foldSuits(stock,ware,x,y,-0.19,3,pick); foldSuits(stock,ware,x,y,0.18,1,pick);
    stock.box('cardboard',[x-0.12,y+0.04,0.415],[0.118,0.08,0.004],'#a98a5c',[-0.3,0,0]); label(stock,ware.id,[x-0.12,y+0.041,0.4185],[0.114,0.077],[-0.3,0,0]); return { id:ware.id,row:0,x,y:y+high/2,z:0.02,w:0.72,h:high,deep:0.8 };
  });
  // Behind her nothing hangs. The letters look at whoever comes, and at each side of the roof one more hangs for whoever comes along the street.
  stock.bar('metal',[-w/2,2.03,back+0.05],[w/2,2.03,back+0.05],0.022,'#6b675e','tube'); for (const [ware,x,turn] of [[silk,-1.28,0.1],[stripes,-0.72,-0.08],[country,0.72,Math.PI+0.1],[silk,1.28,-0.06]]) hangSuit(stock,ware,[x,2.03,back+0.08],turn,turn<3);
  hangSuit(stock,country,[-w/2,2.2,-0.62],Math.PI/2); hangSuit(stock,stripes,[w/2,2.2,-0.62],Math.PI/2,true);
  // The cardboard is pinned to the cloth before the counter, on the side where she runs, and the chalk goes across the street there.
  stock.box('cardboard',[-w/2+0.42,0.56,0.478],[0.5,0.33,0.006],'#a98a5c',[0,0,0.03]); label(stock,'record',[-w/2+0.42,0.56,0.482],[0.494,0.324],[0,0,0.03]); stock.add('suit-face','chalk',[...LINE.local.slice(0,1),0.0145,LINE.local[1]],[LINE.long,0.075,1],'#d8d5cc',[-Math.PI/2,0,Math.PI/2]);
  writeRecord(record); return wares;
}
