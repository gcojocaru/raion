// What stands around at the bazaar besides the stalls, by the `kind` in THINGS (bazaar-plan.js): the cart, the pump, the scales, what is piled up behind the counters, and what the pavement before the gate has. Each is drawn around its own middle and looks along +z.
import * as THREE from 'three';
import { board, font } from './board.js';
import { bin, crate } from './props.js';
import { box, bucket, sack } from './bazaar-goods.js';
import { Stock } from './stock.js';
import { hang } from './jeans.js';
import { STALL_WARES } from './stall-goods.js';
import { CARTON } from './bazaar-plan.js';

// Wheels: a tyre as thin as that of a bicycle, and one of wood.
export const THINGS_SHAPES = { hoop:() => new THREE.TorusGeometry(0.48,0.02,5,26),wheel:() => new THREE.TorusGeometry(0.45,0.05,5,20) };
// A sheet on a string: folds that are deeper at the hem than where it is tied.
function pleats() {
  const g = new THREE.PlaneGeometry(1,1,72,6), p = g.attributes.position; for (let i=0;i<p.count;i++) { const u = p.getX(i)+0.5, v = 0.5-p.getY(i); p.setZ(i,(0.32+0.2*v)*Math.sin(2*Math.PI*8*u+0.7*Math.sin(5*u)+0.5*v)); } g.computeVertexNormals(); return g;
}
const any = (list,pick) => list[Math.floor(pick()*list.length)], PLAID = ['#26407c','#a3271c','#2f6b4a'], SACK = ['#a8926a','#b39c74','#97835c'];

// What somebody has written on a piece of cardboard with a brush, or had painted.
const hand = px => `700 ${px}px "Marker Felt","Comic Sans MS","Segoe Print",cursive`;
export function sign(kit,text,[x,y,z],[w,h],{ ground = '#b99a69',ink = '#1d1a17',turn = 0,face = hand,backed = 'cardboard' } = {}) {
  const c = Math.cos(turn), s = Math.sin(turn); kit.stock.box(backed,[x-0.008*s,y,z-0.008*c],[w,h,0.012],ground,[0,turn,0]);
  board(kit,[x,y,z],[w,h],(c,W,H)=>{ c.fillStyle = ground; c.fillRect(0,0,W,H); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; let px = H*0.72; c.font = face(px); px *= Math.min(1,W*0.88/c.measureText(text).width); c.font = face(px); c.fillText(text,W/2,H*0.53); },{ turn,dots:420,rough:0.9 });
}
// Paper on a board. Each is [x, y, width, height, colour, lines], in shares of the board, and hangs a little askew.
function papers(kit,at,[w,h],ground,list,pick) {
  board(kit,at,[w,h],(c,W,H)=>{
    c.fillStyle = ground; c.fillRect(0,0,W,H); c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [x,y,wide,high,tone,ink,...lines] of list) {
      const pw = wide*W, ph = high*H; c.save(); c.translate(x*W,y*H); c.rotate(0.07*(pick()-0.5)); c.fillStyle = tone; c.fillRect(-pw/2,-ph/2,pw,ph); c.fillStyle = ink; const step = ph/(lines.length+0.6);
      lines.forEach((text,i)=>{ let px = step*0.8; c.font = font(px); px *= Math.min(1,pw*0.86/c.measureText(text).width); c.font = font(px); c.fillText(text,0,-ph/2+step*(i+0.8)); }); c.restore();
    }
  },{ dots:380,rough:0.92 });
}
// A bag of checks, with its handles laid over it, and a full sack that lies.
function bag(stock,x,y,z,[w,h,d],turn,tone) { const c = Math.cos(turn), s = Math.sin(turn); stock.box('plaid',[x,y+h/2,z],[w,h,d],tone,[0,turn,0]); stock.box('metal',[x,y+h+0.004,z],[w*0.94,0.008,0.012],'#8d8d86',[0,turn,0]); for (const e of [-1,1]) stock.bar('cloth',[x-0.15*c+e*0.07*s,y+h+0.012,z+0.15*s+e*0.07*c],[x+0.15*c+e*0.07*s,y+h+0.012,z-0.15*s+e*0.07*c],0.024,'#26262a'); }
const lying = (stock,x,y,z,turn,pick) => stock.add('ball','linen',[x,y+0.12,z],[0.86,0.27,0.5],any(SACK,pick),[0,turn,0.05*(pick()-0.5)]);
function pumpkin(stock,x,y,z,s,tone) { for (let k=0;k<6;k++) stock.add('ball','fruit',[x+0.2*s*Math.cos(k*1.047),y+0.36*s,z+0.2*s*Math.sin(k*1.047)],[0.62*s,0.74*s,0.62*s],tone); stock.bar('wood',[x,y+0.66*s,z],[x+0.03,y+0.86*s,z],0.03,'#5a4a30'); }
function barrel(stock,x,z,tone,lid) { stock.add('tube','wood',[x,0.42,z],[0.54,0.84,0.54],tone); for (const [y,w] of [[0.1,0.555],[0.3,0.565],[0.56,0.565],[0.76,0.555]]) stock.add('tube','metal',[x,y,z],[w,0.035,w],'#4b4841'); stock.add('tube','wood',[x,0.85,z],[0.46,0.03,0.46],lid); }
function chair(stock,x,y,z,turn) { const at = (a,b,c) => [x+a*Math.cos(turn)+c*Math.sin(turn),y+b,z-a*Math.sin(turn)+c*Math.cos(turn)]; for (const a of [-0.18,0.18]) { stock.bar('wood',at(a,0,0.18),at(a,0.44,0.17),0.035,'#6b412a'); stock.bar('wood',at(a,0,-0.18),at(a,0.92,-0.22),0.035,'#6b412a'); } stock.box('cloth',at(0,0.46,0),[0.42,0.05,0.42],'#7a3a34',[0,turn,0]); for (const b of [0.68,0.86]) stock.bar('wood',at(-0.18,b,-0.2),at(0.18,b,-0.2),0.05,'#6b412a'); }
const pool = (stock,list) => { for (const [x,z,w,d,turn] of list) stock.add('tube','water',[x,0.008,z],[w,0.006,d],'#34383a',[0,turn,0]); };

export const DRAW = {
  // What was in the bag of chapter 3, by its flags: a bag of checks behind a sheet on the ground, and each of the `things` in a place of its own.
  loot({ stock },{ things }) {
    stock.box('plaid',[0,0.012,0],[1.7,0.008,0.95],'#26407c'); bag(stock,0.62,0,-0.22,[0.5,0.36,0.3],0.12,'#a8392b');
    const lay = { loot_dura() { for (let i=0;i<4;i++) for (let k=0;k<3;k++) stock.add('thin','enamel',[-0.72+0.05*i,0.05,0.2+0.085*k],[0.036,0.07,0.036],'#c98a2e',[Math.PI/2,0,0]); },loot_blank() { for (let i=0;i<10;i++) stock.box('enamel',[-0.36+0.012*(i%2),0.024+0.0175*i,0.3],[0.11,0.016,0.07],i%2 ? '#e4dfd0' : '#c9c2ac'); },
      loot_calc() { stock.box('enamel',[-0.1,0.03,0.3],[0.1,0.018,0.16],'#b4ae9e',[0,0.2,0]); stock.box('enamel',[-0.11,0.041,0.26],[0.075,0.004,0.035],'#4d5a45',[0,0.2,0]); },loot_game() { stock.box('enamel',[0.14,0.03,0.3],[0.09,0.022,0.17],'#cfcabc',[0,-0.15,0]); stock.box('enamel',[0.147,0.043,0.265],[0.07,0.004,0.07],'#2f362a',[0,-0.15,0]); },
      loot_karate() { stock.box('enamel',[0.42,0.032,0.32],[0.19,0.026,0.105],'#1c1b1f',[0,0.3,0]); stock.box('enamel',[0.42,0.046,0.34],[0.16,0.003,0.04],'#c23a2f',[0,0.3,0]); },loot_dryer() { stock.bar('enamel',[0,0.08,-0.15],[0.2,0.08,-0.2],0.09,'#b5543c','tube'); stock.bar('enamel',[0.03,0.04,-0.14],[0.06,0.03,0.02],0.04,'#b5543c','tube'); stock.add('tube','metal',[0.215,0.08,-0.204],[0.075,0.03,0.075],'#33343c',[0,0.25,Math.PI/2]); },
      // Blue in front and silver at the side, with an orange button, and its headphones with black foam.
      loot_walkman() { const at = (x,y,z) => [-0.06+x*0.97+z*0.25,y,0.1-x*0.25+z*0.97], turn = [0,0.25,0]; stock.box('enamel',at(-0.012,0.034,0),[0.07,0.03,0.135],'#2f5f9e',turn); stock.box('metal',at(0.035,0.034,0),[0.024,0.031,0.135],'#b9bbbc',turn); stock.box('enamel',at(-0.016,0.0495,0.004),[0.036,0.002,0.076],'#17181c',turn);
        for (const z of [-0.016,0.024]) stock.add('tube','enamel',at(-0.013,0.051,z),[0.016,0.002,0.016],'#d8d4c8'); stock.box('enamel',at(-0.016,0.0506,-0.052),[0.04,0.001,0.007],'#e8e6df',turn); stock.box('enamel',at(-0.02,0.036,-0.071),[0.018,0.014,0.01],'#e0761f',turn);
        for (const x of [0.06,0.17]) { stock.add('tube','cloth',[x,0.032,0.11],[0.056,0.022,0.056],'#141416'); stock.add('tube','metal',[x,0.045,0.11],[0.03,0.004,0.03],'#b3b3ac'); } for (const [a,b] of [[[0.06,0.11],[0.075,0.05]],[[0.075,0.05],[0.115,0.028]],[[0.115,0.028],[0.155,0.05]],[[0.155,0.05],[0.17,0.11]]]) stock.bar('metal',[a[0],0.036,a[1]],[b[0],0.036,b[1]],0.006,'#b3b3ac'); stock.bar('cloth',[0,0.022,0.17],[0.06,0.022,0.13],0.005,'#1c1b1f'); },
      loot_telly() { stock.box('enamel',[-0.45,0.19,-0.18],[0.42,0.34,0.3],'#6b2a20'); stock.box('water',[-0.5,0.2,-0.028],[0.27,0.24,0.008],'#3c4648'); for (const y of [0.27,0.18]) stock.add('tube','enamel',[-0.3,y,-0.024],[0.05,0.02,0.05],'#d3cdbc',[Math.PI/2,0,0]); for (const e of [-1,1]) stock.bar('metal',[-0.45,0.36,-0.2],[-0.45+0.2*e,0.68,-0.22],0.007,'#a9a9a2'); } };
    for (const id of things) lay[id]?.();
  },
  // The right galoshes of the second shift, in the crate in which the factory paid them.
  rights({ stock }) { for (const z of [-0.24,0.24]) stock.box('wood',[0,0.17,z],[0.9,0.32,0.03],'#8c6d45'); for (const x of [-0.45,0.45]) stock.box('wood',[x,0.17,0],[0.03,0.32,0.5],'#7d6446'); stock.box('wood',[0,0.03,0],[0.9,0.03,0.48],'#7d6446'); for (let i=0;i<8;i++) for (const z of [-0.12,0.12]) stock.add('shoe','rubber',[-0.36+0.103*i,0.25+0.03*(i%3),z],[0.27,0.13,0.095],'#17161a',[0,Math.PI/2+0.25*((i*7)%5-2)/2,0.12*(i%2)]); },
  // The box of a cart on wooden wheels, with straw and what has grown on the edge of the maize.
  cart(kit,{ sign:text },pick) {
    const { stock } = kit, plank = ['#7d6446','#8c7050','#6f5a3e'];
    for (const x of [-1.05,1.05]) { stock.bar('wood',[x,0.42,-0.7],[x,0.42,0.7],0.09,'#5a4630'); for (const z of [-0.72,0.72]) { stock.add('wheel','wood',[x,0.42,z],[0.84,0.84,0.9],'#5f4a32'); stock.add('hoop','metal',[x,0.42,z],[0.87,0.87,1.6],'#4b4841'); stock.add('tube','wood',[x,0.42,z],[0.16,0.16,0.16],'#4f3c28',[Math.PI/2,0,0]); for (let k=0;k<5;k++) { const a = k*Math.PI/5+0.2*x; stock.bar('wood',[x-0.38*Math.cos(a),0.42-0.38*Math.sin(a),z],[x+0.38*Math.cos(a),0.42+0.38*Math.sin(a),z],0.035,'#6f5a3e'); } } }
    stock.box('wood',[0,0.7,0],[3.2,0.06,1.05],plank[0]); for (const s of [-1,1]) { for (let k=0;k<3;k++) stock.box('wood',[0,0.8+0.155*k,s*(0.55+0.045*k)],[3.3,0.14,0.025],plank[k],[s*0.28,0,0]); for (const x of [-1.4,0,1.4]) stock.bar('wood',[x,0.66,s*0.55],[x,1.24,s*0.72],0.05,plank[2]); stock.box('wood',[s*1.6,0.93,0],[0.03,0.44,1.14],plank[1]); }
    stock.box('linen',[0,0.92,0],[3.1,0.14,1.1],'#a08a4e'); for (let k=0;k<110;k++) { const x = 3.1*(pick()-0.5), z = 1.2*(pick()-0.5), a = 6.28*pick(); stock.bar('linen',[x,0.98,z],[x+0.24*Math.cos(a),1.03+0.12*pick(),z+0.24*Math.sin(a)],0.012,any(['#b39a55','#9c8547','#c2ab68'],pick)); }
    for (const [x,z,s] of [[-1.15,0.22,0.46],[-0.72,-0.2,0.52],[-0.35,0.25,0.4],[0.05,-0.12,0.5],[0.45,0.24,0.44],[0.82,-0.2,0.48],[1.2,0.16,0.42]]) pumpkin(stock,x,0.98,z,s,any(['#b9702c','#c4803a','#a86a34'],pick)); pumpkin(stock,1.95,0,0.62,0.44,'#b9702c'); pumpkin(stock,-1.95,0,0.5,0.38,'#c4803a');
    sign(kit,text,[0,0.98,0.735],[1.1,0.3],{});
  },
  // Beside its other end lie the shafts and the bow that belongs over the neck of the horse.
  shafts({ stock }) { for (const z of [-0.38,0.38]) stock.bar('wood',[-1,0.6,z*0.9],[0.95,0.05,z],0.075,'#6f5a3e','tube'); stock.add('wheel','wood',[0.55,0.02,0.02],[0.62,1.3,0.9],'#5a4630',[0,0.5,0]); },
  // Who does not believe the sellers weighs it once more here.
  weigh(kit,{ sign:text }) {
    const { stock } = kit; stock.box('wood',[0,0.76,0],[1.15,0.045,0.62],'#7d6446'); for (const x of [-0.5,0.5]) for (const z of [-0.24,0.24]) stock.box('wood',[x,0.37,z],[0.06,0.74,0.06],'#6a5236'); stock.box('linen',[0,0.785,0],[1.17,0.008,0.64],'#5f7260');
    stock.box('oldpaint',[0,0.9,-0.02],[0.5,0.2,0.3],'#6f8a94'); for (const x of [-0.2,0.2]) { stock.bar('metal',[x,1,-0.02],[x,1.07,-0.02],0.03,'#8d8d86'); stock.add('tube','metal',[x,1.08,-0.02],[0.32,0.022,0.32],'#b3b3ac'); } stock.box('oldpaint',[0,1.2,-0.06],[0.12,0.44,0.08],'#6f8a94'); stock.add('tube','oldpaint',[0,1.44,-0.05],[0.36,0.08,0.36],'#6f8a94',[Math.PI/2,0,0]); stock.add('tube','enamel',[0,1.44,-0.006],[0.31,0.01,0.31],'#e4dfd0',[Math.PI/2,0,0]); stock.bar('enamel',[0,1.42,0.004],[0.05,1.56,0.004],0.009,'#a3271c');
    for (let i=0;i<4;i++) stock.add('tube','metal',[0.32+0.075*i,0.79+0.03+0.008*(3-i),0.18],[0.06-0.008*i,0.075-0.012*i,0.06-0.008*i],'#8f866c'); sign(kit,text,[0,1.85,-0.6],[1.7,0.3],{ ground:'#d9d3c3',ink:'#1f3f6a',face:px=>font(px),backed:'metal' });
  },
  notices(kit,{ sign:text },pick) {
    const { stock } = kit; stock.box('wood',[0,1.42,-0.02],[2.5,1.34,0.05],'#6a5236'); sign(kit,text,[0,2.18,0.012],[2.5,0.24],{ ground:'#2d4a6d',ink:'#e4dfd0',face:px=>font(px),backed:'metal' });
    const white = '#dcd7c8', words = [['VÎND','frigider','mare, merge'],['CUMPĂR','dolari, mărci'],['SCHIMB','2 odăi pe 3'],['MEDITAȚII','engleză'],['VÎND','garaj'],['S-a pierdut','cîne roșcat'],['КУПЛЮ','часы, ордена'],['REPAR','televizoare','la domiciliu'],['VÎND','mobilă'],['Caut de lucru']];
    papers(kit,[0,1.42,0.01],[2.4,1.24],'#8a7350',words.map((lines,i)=>[0.1+0.2*(i%5)+0.03*(pick()-0.5),(i<5 ? 0.27 : 0.74)+0.05*(pick()-0.5),0.14+0.04*pick(),0.3+0.12*pick(),any([white,white,'#d8cf9a','#c9d3d0'],pick),any(['#1d1a17','#1f2f6a','#7a1f1c'],pick),...lines]),pick);
  },
  // The pump of every old street: one leans on the lever and it comes.
  pump({ stock }) {
    pool(stock,[[0.05,0.5,1.5,0.9,0.2],[0.5,0.75,0.9,0.7,1],[-0.45,0.8,0.8,0.5,0.4]]); stock.box('concrete',[0,0.05,0.12],[0.8,0.1,0.95],'#8f897d'); stock.box('metal',[0,0.105,0.36],[0.42,0.012,0.36],'#3d3a35');
    stock.add('cone','oldpaint',[0,0.2,0],[0.34,0.22,0.34],'#2f5f86'); stock.add('tube','oldpaint',[0,0.62,0],[0.2,0.8,0.2],'#2f5f86'); stock.add('tube','oldpaint',[0,1.03,0],[0.27,0.06,0.27],'#2f5f86'); stock.add('ball','oldpaint',[0,1.06,0],[0.24,0.22,0.24],'#2f5f86'); stock.bar('oldpaint',[0,0.88,0.08],[0,0.88,0.3],0.07,'#2f5f86','tube'); stock.bar('oldpaint',[0,0.9,0.3],[0,0.78,0.33],0.07,'#2f5f86','tube'); stock.bar('metal',[0,1.02,-0.05],[0.16,0.72,-0.34],0.035,'#77746c','tube');
    bucket(stock,0,0.11,0.36,'#8d9a9a'); stock.add('tube','water',[0,0.35,0.36],[0.27,0.01,0.27],'#20262a');
  },
  bales({ stock },_,pick) { for (const [x,y,z,w] of [[-0.45,0,0,0.72],[0.38,0,0.04,0.78],[0,0.46,-0.02,0.7]]) bag(stock,x,y,z,[w,0.44+0.04*pick(),0.42],0.3*(pick()-0.5),any(PLAID,pick)); stock.add('ball','cloth',[0.62,0.2,0.32],[0.5,0.42,0.42],'#6a5a48'); stock.add('ball','cloth',[0.62,0.42,0.32],[0.13,0.12,0.13],'#6a5a48'); },
  boxes({ stock },_,pick) { for (let i=0;i<3;i++) { let y = 0; for (let k=0;k<2+(i+Math.floor(2*pick()))%3;k++) { const h = 0.34+0.14*pick(); box(stock,-0.54+0.54*i,y,0.05*(pick()-0.5),[0.5,h,0.46],0.12*(pick()-0.5)); y += h; } if (i===1) stock.add('sag','film',[0,y+0.03,0],[1.5,1.2,0.75],'#cfd6d8'); } box(stock,0.35,0,0.5,[0.46,0.06,0.6],0.4); },
  pallet({ stock },_,pick) { for (const z of [-0.42,0,0.42]) stock.box('wood',[0,0.05,z],[1.2,0.09,0.09],'#7d6446'); for (let k=0;k<6;k++) stock.box('wood',[-0.5+0.2*k,0.108,0],[0.13,0.022,1],'#8c7050'); for (let k=0;k<3;k++) for (const z of [-0.26,0.26]) lying(stock,0.12*(pick()-0.5)-(k%2 ? 0.02 : 0),0.12+0.2*k,z,0.1*(pick()-0.5),pick); stock.add('sag','awning',[0,0.86,0],[1.15,1.6,1.1],'#55614a',[0.03,0,0]); },
  // Coats on a rail that rolled once.
  rail({ stock },_,pick) { for (const x of [-0.75,0.75]) { stock.bar('metal',[x,0.05,0],[x,1.72,0],0.032,'#a9a9a2','tube'); stock.bar('metal',[x,0.05,-0.26],[x,0.05,0.26],0.032,'#a9a9a2','tube'); } stock.bar('metal',[-0.75,1.72,0],[0.75,1.72,0],0.032,'#a9a9a2','tube'); for (let i=0;i<9;i++) stock.add('jacket',i%3 ? 'cloth' : 'leather',[-0.62+0.155*i,1.2,0],[0.62,0.95,0.09],any(['#3b3f45','#5a4a3a','#4a2a26','#2b3a55','#6d6a62','#1c1816'],pick),[0,Math.PI/2+0.5*(pick()-0.5),0]); },
  // Empties that go back to the shop, one day.
  bottles({ stock },_,pick) { for (const [x,y] of [[-0.45,0],[0.12,0],[-0.45,0.31]]) { crate(stock,x,y,0,0); for (let a=0;a<5;a++) for (let b=0;b<3;b++) if (pick()<0.85) { const tone = any(['#2f4a24','#5a3310','#2f4a24','#8fa39c'],pick), at = [x-0.2+0.1*a,z(b)]; stock.add('thin','glassware',[at[0],y+0.16,at[1]],[0.07,0.2,0.07],tone); stock.add('thin','glassware',[at[0],y+0.3,at[1]],[0.028,0.09,0.028],tone); } } for (let k=0;k<4;k++) stock.bar('glassware',[0.5+0.09*k,0.04,-0.12],[0.52+0.09*k,0.04,0.12],0.07,'#2f4a24'); function z(b) { return -0.13+0.13*b; } },
  sacks({ stock },_,pick) { sack(stock,-0.55,0,['#8a6a48','#7a5c3e'],0.085,pick); sack(stock,-0.02,0.08,['#c9962e','#b98a35'],0.075,pick); lying(stock,0.55,0,-0.12,0.15,pick); lying(stock,0.5,0.2,-0.1,-0.1,pick); lying(stock,0.6,0,0.3,0.05,pick); },
  barrels({ stock }) { barrel(stock,-0.55,0,'#6f5a3e','#8c7050'); barrel(stock,0.05,-0.1,'#7d6446','#6a5236'); stock.add('ball','concrete',[0.05,0.92,-0.1],[0.26,0.16,0.22],'#8f897d'); stock.add('tube','enamel',[0.62,0.3,0.05],[0.5,0.6,0.5],'#3a6a72'); stock.add('tube','enamel',[0.62,0.61,0.05],[0.52,0.025,0.52],'#d8d2c2'); },
  crates({ stock },_,pick) { for (const [x,n] of [[-0.45,2+Math.floor(2*pick())],[0.15,3+Math.floor(2*pick())]]) for (let k=0;k<n;k++) crate(stock,x+0.04*(pick()-0.5),0.31*k,0,0.16*(pick()-0.5)); crate(stock,0.5,0,0.32,0.7); stock.box('newsprint',[0.5,0.03,0.32],[0.46,0.01,0.34],'#c9c2ac',[0,0.7,0]); },
  // For the grill at the front and the drum across the street.
  wood({ stock },_,pick) { for (let k=0;k<5;k++) for (let i=0;i<9-(k%2);i++) { const thick = 0.11+0.04*pick(); stock.bar('wood',[-0.6+0.15*i+0.075*(k%2),0.07+0.12*k,-0.22+0.05*pick()],[-0.6+0.15*i+0.075*(k%2),0.07+0.12*k,0.2+0.05*pick()],thick,any(['#6a5236','#7d6446','#8f7a58'],pick)); } for (const x of [-0.72,0.72]) stock.bar('wood',[x,0,0],[x,0.8,0],0.06,'#5a4630'); stock.add('tube','wood',[0.35,0.18,0.5],[0.34,0.36,0.34],'#6f5a3e'); stock.bar('wood',[0.35,0.4,0.5],[0.78,0.68,0.62],0.032,'#a5825a'); stock.box('metal',[0.33,0.4,0.49],[0.05,0.16,0.13],'#77746c',[0,0,-0.5]); },
  drum({ stock },_,pick) { stock.add('tube','metal',[0,0.45,0],[0.58,0.86,0.58],'#5a3a28'); for (const y of [0.04,0.32,0.6,0.87]) stock.add('tube','metal',[0,y,0],[0.605,0.03,0.605],'#6a4632'); stock.add('tube','ember',[0,0.885,0],[0.53,0.012,0.53],'#ffffff'); for (let k=0;k<7;k++) { const a = 0.9*k; stock.box('ember',[0.292*Math.cos(a),0.2,0.292*Math.sin(a)],[0.06,0.06,0.01],'#ffffff',[0,Math.PI/2-a,0]); } for (let k=0;k<5;k++) { const a = 1.3*k; stock.bar('wood',[0.1*Math.cos(a),0.8,0.1*Math.sin(a)],[0.24*Math.cos(a+0.6),1.08+0.12*pick(),0.24*Math.sin(a+0.6)],0.05,any(['#2c2622','#4a3a2a'],pick)); } },
  // Four pipes and a sheet, and cardboard under one's socks. Everybody in the row knows that nobody looks. The sheet in front hangs by itself, because it is drawn when somebody changes (../fitting.js).
  fitting(kit,{ x,z,turn }) {
    const { stock,scene } = kit, pipe = '#8d8d86', w = 0.48, d = 0.42, h = 1.92, tone = '#8a5a4a', hem = 0.24; for (const x of [-w,w]) for (const z of [-d,d]) stock.bar('metal',[x,0,z],[x,h,z],0.03,pipe,'tube'); for (const z of [-d,d]) stock.bar('metal',[-w,h,z],[w,h,z],0.024,pipe,'tube'); for (const x of [-w,w]) stock.bar('metal',[x,h,-d],[x,h,d],0.024,pipe,'tube');
    stock.box('linen',[0,1.08,-d],[2*w,1.62,0.012],tone); for (const x of [-w,w]) stock.box('linen',[x,1.08,0],[2*d,1.62,0.012],tone,[0,Math.PI/2,0]); stock.box('cardboard',[0.02,0.02,0.05],[0.9,0.012,0.8],'#a98a5c',[0,0.06,0]);
    // Somebody else's, left on the pipe.
    hang(stock,STALL_WARES[3],[w+0.05,h+0.03,0.02],false,Math.PI/2,1);
    const own = new Stock(stock.materials,{ pleats }), sheet = new THREE.Group(), whole = 2*w-0.02; own.add('pleats','linen',[whole/2,(h+hem)/2,0],[whole,h-hem,0.07],'#94645a'); own.build(sheet); scene.add(sheet);
    const place = (shut,sway = 0) => { sheet.matrixAutoUpdate = false; sheet.matrix.compose(new THREE.Vector3(-w+0.01,0,d+0.02),new THREE.Quaternion().setFromEuler(new THREE.Euler(0.012*sway,0,0)),new THREE.Vector3(0.24+0.76*shut,1,1.7-0.7*shut)).premultiply(kit.sheet); sheet.matrixWorldNeedsUpdate = true; };
    // `shut` is how far it is drawn, 0 to 1, and `sway` how whoever is behind it pushes against it, -1 to 1.
    kit.sheet = stock.base.clone(); kit.fitting = { x,z,turn,draw:place }; place(0);
  },
  mirror(kit,{ x,z,turn }) { const { stock } = kit; kit.mirror = { x,z,turn }; const lean = -0.16; stock.box('wood',[0,0.78,0],[0.56,1.5,0.03],'#6b412a',[lean,0,0]); stock.box('mirror',[0,0.783,0.018],[0.46,1.38,0.012],'#c4cccd',[lean,0,0]); stock.bar('wood',[0,1.3,-0.1],[0,0,-0.42],0.03,'#5a4630'); },
  // Two sides of a box on the wet asphalt, for whoever tries on shoes. Many have stood there today.
  carton(kit,{ x,z,turn }) { const { stock } = kit; kit.carton = { x,z,turn }; const [w,d,up] = CARTON; stock.box('cardboard',[0.1,0.005,0.05],[0.98,0.007,0.6],'#8f7348',[0,-0.3,0]); stock.box('cardboard',[0,up/2+0.004,0],[w,up-0.008,d],'#a98a5c'); },
  // One eats standing, from paper, with mustard.
  high({ stock }) { stock.add('tube','enamel',[0,1.06,0],[0.72,0.03,0.72],'#c9c2ac'); stock.bar('metal',[0,0.02,0],[0,1.05,0],0.06,'#8d8d86','tube'); stock.add('tube','metal',[0,0.02,0],[0.46,0.04,0.46],'#55524c'); for (const [x,z] of [[-0.12,0.16],[0.16,-0.1]]) { stock.box('newsprint',[x,1.08,z],[0.22,0.006,0.16],'#d6cfba',[0,0.4+x,0]); stock.bar('fruit',[x-0.07,1.1,z],[x+0.07,1.1,z+0.02],0.035,'#7d3420','tube'); stock.box('fruit',[x+0.02,1.1,z-0.05],[0.1,0.03,0.05],'#8a6a42',[0,0.5,0]); } stock.add('tube','jar',[-0.14,1.13,-0.14],[0.07,0.11,0.07],'#c99a2a'); for (const x of [0.02,0.2]) stock.add('tube','glassware',[x,1.12,0.2-0.3*x],[0.06,0.1,0.06],'#c9d2cc'); },
  // Two wheels, a frame that folds, and a bag tied to it: half the city lived from what came on such a thing.
  handcart({ stock },_,pick) { for (const x of [-0.17,0.17]) { stock.add('hoop','rubber',[x,0.11,-0.1],[0.22,0.22,1],'#1b1a19',[0,Math.PI/2,0]); stock.add('tube','metal',[x,0.11,-0.1],[0.15,0.015,0.15],'#8d8d86',[0,0,Math.PI/2]); stock.bar('metal',[x*0.85,0.1,-0.1],[x*0.85,1,-0.24],0.022,'#a9a9a2','tube'); stock.bar('metal',[x*0.85,0.06,-0.08],[x*0.85,0.05,0.2],0.022,'#a9a9a2','tube'); } stock.bar('metal',[-0.145,1,-0.24],[0.145,1,-0.24],0.026,'#1c1b1a','tube'); bag(stock,0,0.08,0.04,[0.44,0.56,0.26],0,any(PLAID,pick)); for (const y of [0.28,0.5]) stock.box('rubber',[0,y,0.03],[0.455,0.018,0.29],'#26262a'); },
  bin({ stock }) { bin(stock,0,0); },
  wc(kit,{ sign:text }) {
    const { stock } = kit; for (let k=0;k<9;k++) { const at = -0.6+0.15*k; stock.box('wood',[at,1.05,-0.6],[0.145,2.1,0.03],'#b9b2a0'); for (const s of [-1,1]) stock.box('wood',[s*0.66,1.05,at],[0.03,2.1,0.145],'#b9b2a0'); } for (const s of [-1,1]) stock.box('wood',[s*0.52,1.05,0.63],[0.28,2.1,0.03],'#b9b2a0'); stock.box('doorpaint',[0,0.98,0.64],[0.74,1.9,0.03],'#59674a'); stock.box('wood',[0,2.03,0.63],[1.3,0.16,0.03],'#b9b2a0');
    for (const y of [0.4,1.72]) stock.box('metal',[-0.22,y,0.66],[0.26,0.04,0.012],'#3d3a35'); stock.bar('metal',[0.28,1,0.65],[0.28,1,0.72],0.03,'#77746c'); stock.box('sheet',[0,2.24,0.02],[1.6,0.03,1.65],'#7d827f',[0.1,0,0]); sign(kit,text,[0,1.42,0.665],[0.34,0.22],{ ground:'#d9d3c3',ink:'#a3271c',face:px=>font(px),backed:'metal' });
  },
  dumpster({ stock },_,pick) {
    const tone = '#4b5f58'; stock.box('sheet',[0,0.12,0],[1.8,0.05,1],tone); for (const s of [-1,1]) { stock.box('sheet',[0,0.62,s*0.54],[1.9,0.98,0.04],tone,[s*0.08,0,0]); stock.box('sheet',[s*0.92,0.62,0],[0.04,0.98,1.06],tone); stock.box('metal',[0,1.12,s*0.58],[1.96,0.06,0.06],'#3d4a44'); stock.box('metal',[s*0.94,1.12,0],[0.06,0.06,1.16],'#3d4a44'); for (const z of [-0.36,0.36]) stock.add('tube','rubber',[s*0.7,0.07,z],[0.14,0.06,0.14],'#1b1a19',[Math.PI/2,0,0]); }
    stock.box('cardboard',[0,0.92,0],[1.75,0.2,0.98],'#8a7350'); for (let k=0;k<9;k++) stock.box('cardboard',[1.5*(pick()-0.5),1.08+0.12*pick(),0.7*(pick()-0.5)],[0.5,0.04+0.24*pick(),0.42],'#a98a5c',[0.7*(pick()-0.5),3*pick(),0.7*(pick()-0.5)]); for (let k=0;k<12;k++) stock.add('ball','fruit',[2.2*(pick()-0.5),0.03,0.75+0.3*pick()],[0.16,0.05,0.13],any(['#7f9560','#8fa36a','#6a5a3a'],pick),[0.1,6*pick(),0]); box(stock,-0.75,0,0.85,[0.5,0.3,0.4],0.3);
  },
  // Cast iron out of a house that is being torn down, a sink, and a tap for it.
  radiators({ stock },_,pick) { for (const [x,z,n,tone] of [[-0.36,-0.12,8,'#b9b2a0'],[0.36,-0.1,6,'#8a8578'],[-0.3,0.14,6,'#6d5a48']]) for (let k=0;k<n;k++) { const at = x+(k-(n-1)/2)*0.075; stock.box('oldpaint',[at,0.31,z],[0.055,0.56,0.13],tone,[-0.12,0,0]); for (const y of [0.08,0.54]) stock.add('tube','oldpaint',[at,y,z-0.05*(y-0.3)],[0.08,0.075,0.08],tone,[0,0,Math.PI/2]); } stock.add('cone','enamel',[0.5,0.13,0.24],[0.5,0.22,0.4],'#d8d2c2',[Math.PI,0,0]); stock.add('tube','enamel',[0.5,0.245,0.24],[0.4,0.012,0.3],'#a39d90'); stock.bar('metal',[0.36,0.27,0.24],[0.5,0.27+0.02*pick(),0.24],0.03,'#b3aa8e','tube'); },
  // Somebody is leaving, and sells the flat a piece at a time.
  furniture({ stock }) {
    stock.box('polish',[-0.75,0.98,-0.02],[1.16,1.88,0.54],'#5b2f1a'); for (const s of [-1,1]) stock.box('polish',[-0.75+s*0.285,1,0.262],[0.55,1.76,0.02],s<0 ? '#6a3a20' : '#5f331c'); stock.box('mirror',[-1.035,1.1,0.276],[0.36,1.3,0.008],'#c4cccd'); for (const s of [-1,1]) stock.add('ball','metal',[-0.75+s*0.04,0.98,0.29],[0.03,0.03,0.03],'#b3aa8e'); for (const x of [-1.24,-0.26]) stock.box('polish',[x,0.03,0.18],[0.06,0.07,0.06],'#2f1a10'); stock.box('cardboard',[-0.8,2.02,0],[0.7,0.2,0.4],'#a98a5c'); for (const [x,tone] of [[-1.1,'#8a4a34'],[-0.62,'#3f5f73']]) stock.box('leather',[x,2.21,0],[0.44,0.18,0.34],tone);
    // The television stands on its little table and has not been on since the summer.
    stock.box('polish',[0.42,0.44,-0.05],[0.72,0.04,0.44],'#5b3a22'); for (const x of [0.12,0.72]) for (const z of [-0.22,0.12]) stock.bar('wood',[x,0,z],[x,0.43,z],0.035,'#3f2818'); stock.box('polish',[0.42,0.72,-0.06],[0.7,0.5,0.4],'#4a2c18'); stock.box('enamel',[0.34,0.73,0.146],[0.48,0.4,0.014],'#2f3a38'); stock.box('metal',[0.66,0.73,0.146],[0.13,0.42,0.012],'#8f866c'); for (const y of [0.84,0.72]) stock.add('tube','enamel',[0.66,y,0.158],[0.07,0.03,0.07],'#1c1b1a',[Math.PI/2,0,0]); for (const s of [-1,1]) stock.bar('metal',[0.42,0.97,-0.06],[0.42+0.3*s,1.42,-0.1],0.008,'#b3b3ac');
    chair(stock,1.15,0,0.02,0.3); chair(stock,1.2,0.93,0.06,-2.5); stock.add('tube','metal',[0.02,0.02,0.24],[0.2,0.03,0.2],'#8f866c'); stock.bar('metal',[0.02,0,0.24],[0.02,1.34,0.24],0.02,'#8f866c','tube'); stock.add('cone','cloth',[0.02,1.42,0.24],[0.36,0.24,0.36],'#b9803a');
  },
  bicycle({ stock }) { const lean = 0.12, at = (x,y) => [x,y,-lean*y]; for (const x of [-0.52,0.52]) { stock.add('hoop','rubber',at(x,0.34),[0.68,0.68,1.1],'#1b1a19',[-lean,0,0]); for (let k=0;k<6;k++) { const a = k*Math.PI/6; stock.bar('metal',at(x-0.31*Math.cos(a),0.34-0.31*Math.sin(a)),at(x+0.31*Math.cos(a),0.34+0.31*Math.sin(a)),0.005,'#a9a9a2'); } } for (const [a,b] of [[[-0.52,0.34],[-0.05,0.3]],[[-0.52,0.34],[-0.18,0.78]],[[-0.05,0.3],[-0.2,0.88]],[[-0.05,0.3],[0.38,0.76]],[[-0.17,0.76],[0.36,0.82]],[[0.52,0.34],[0.34,0.95]]]) stock.bar('oldpaint',at(...a),at(...b),0.032,'#2f6b4a','tube'); stock.box('leather',at(-0.21,0.92),[0.26,0.06,0.15],'#3a2418'); stock.bar('metal',[0.32,0.97,-0.36],[0.32,0.97,0.14],0.024,'#a9a9a2','tube'); stock.add('tube','metal',at(-0.05,0.3),[0.18,0.02,0.18],'#6d6a62',[Math.PI/2,0,0]); },
  // Carpets and linoleum that nobody has unrolled today, against the fence.
  rolls({ stock },_,pick) { ['#7a1f1c','#3b2a4a','#a5825a','#2f4a3a','#8a6a42'].forEach((tone,i)=>{ const x = -0.5+0.25*i, high = 1.7+0.3*pick(), lean = 0.12*(pick()-0.5); stock.bar('cloth',[x,0.01,0.12],[x+lean,high,-0.22],0.2,tone,'tube'); stock.bar('newsprint',[x+lean*0.3,high*0.3,0.018],[x+lean*0.42,high*0.42,-0.022],0.21,'#c9c2ac','tube'); }); },
  posters(kit,_,pick) {
    const { stock } = kit; for (const x of [-0.72,0.72]) stock.bar('oldpaint',[x,0,-0.03],[x,2.25,-0.03],0.05,'#4f6b58','tube'); stock.box('wood',[0,1.45,-0.02],[1.5,1.5,0.04],'#6a5236'); stock.box('oldpaint',[0,2.24,0],[1.56,0.07,0.12],'#4f6b58');
    papers(kit,[0,1.45,0.004],[1.44,1.44],'#8f866c',[[0.27,0.33,0.48,0.6,'#c79a2e','#7a1f1c','VINERI','DISCOTECĂ','Casa de Cultură'],[0.76,0.27,0.42,0.46,'#d8d2c2','#1f3f6a','CIRCUL','CHIȘINĂU','ЦИРК'],[0.74,0.76,0.46,0.42,'#8a2f2a','#e4dfd0','MUZICĂ','POPULARĂ'],[0.26,0.81,0.44,0.28,'#c9d3d0','#1d1a17','ÎNCHIRIEM','casete video']],pick);
  },
  // A pipe has burst under the pavement. There are a hole, the earth from it, and a board against falling in.
  dug(kit,_,pick) {
    const { stock } = kit; stock.box('tar',[-0.55,0.012,0],[1.15,0.012,2.9],'#0b0a09'); for (const s of [-1,1]) stock.box('soil',[-0.55+s*0.6,0.03,0],[0.14,0.07,3],'#5a4632'); stock.bar('metal',[-0.62,0.03,-1.42],[-0.62,0.03,1.42],0.2,'#6a3f2a','tube'); stock.bar('metal',[-0.3,0.025,-1.42],[-0.3,0.025,1.42],0.11,'#5a4a40','tube'); stock.box('newsprint',[-0.62,0.05,0.4],[0.24,0.22,0.5],'#b9b19c');
    for (const [x,z,w,h,d] of [[0.9,-0.7,1.4,0.9,1.5],[1,0.5,1.5,1.3,1.6],[0.75,1.15,1.1,0.7,1.1],[0.7,-1.25,0.9,0.5,0.8],[0.45,0,0.9,0.5,1.2]]) stock.add('ball','soil',[x,0.04,z],[w,h,d],'#5a4632',[0,pick(),0]); for (let k=0;k<26;k++) stock.add('ball','soil',[0.2+1.3*pick(),0.04+0.04*pick(),-1.5+3*pick()],[0.16,0.12,0.14],'#4f3d2b',[pick(),6*pick(),0]);
    for (let k=0;k<5;k++) stock.box('concrete',[1.15+0.07*(k%2),0.34+0.07*k,1.05],[0.5,0.06,0.5],'#a39d90',[0.05*pick(),0.5*pick(),0.04]); stock.bar('wood',[0.95,0.55,0.1],[1.12,1.5,0.32],0.034,'#a5825a','tube'); stock.box('metal',[0.93,0.5,0.08],[0.2,0.26,0.02],'#6d6a62',[0.2,0.6,0]);
    // Red and white, on two trestles.
    for (const z of [-1.2,1.25]) for (const s of [-1,1]) stock.bar('wood',[-1.42+0.2*s,0,z],[-1.42,0.95,z],0.05,'#8c7050'); for (const y of [0.52,0.84]) for (let k=0;k<11;k++) stock.box('paint',[-1.44,y,-1.5+0.3*k],[0.03,0.15,0.298],k%2 ? '#d8d2c2' : '#a3271c'); stock.add('tube','metal',[-1.44,0.98,-0.3],[0.12,0.13,0.12],'#8a2f2a'); stock.add('ball','jar',[-1.44,1.07,-0.3],[0.1,0.11,0.1],'#c99a2a');
  }
};
