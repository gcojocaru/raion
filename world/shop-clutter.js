// What fills the shop without being for sale. The goods of the story run out, and then there is only seaweed (goods.js), so everything here is either seaweed, empty, or somebody else's: the locked case of the consignment opens at ten.
import { board, font } from './board.js';
import { crate } from './props.js';
import { seeded } from './geom.js';
import { GOODS } from './goods.js';
import { ROOM, COUNTER, SHELF, RACK, COOLER, CASE, EMPTIES } from './shop-plan.js';
import { DOOR } from './race-plan.js';

const { left:L,right:R,far:F,near:N,height:Y } = ROOM, INK = '#23262e';
// A sheet of paper on a wall, its lines one under the other. The first is `head` times as large as the others.
function paper(to,at,[w,h],lines,{ turn = 0,tone = '#d8cba4',ink = INK,head = 1.5 } = {}) {
  board(to,at,[w,h],(c,W,H)=>{
    c.fillStyle = tone; c.fillRect(0,0,W,H); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    const step = H/(lines.length+head-0.4); lines.forEach((line,i)=>{ const px = step*(i ? 0.72 : 0.72*head), weight = i ? 500 : 700; c.font = font(px,weight); c.font = font(px*Math.min(1,W*0.9/c.measureText(line).width),weight); c.fillText(line,W/2,i ? step*(head+i-0.2) : step*(head/2+0.1)); });
  },{ turn,rough:0.95,dots:Math.min(900,1000/w) });
}
// November 1995, a Wednesday to begin with. Somebody has crossed out what is over: it is the 21st.
function calendar(to,at,turn) {
  board(to,at,[0.42,0.56],(c,W,H)=>{
    c.fillStyle = '#ebe5d3'; c.fillRect(0,0,W,H); c.fillStyle = '#2f6b4a'; c.fillRect(0,0,W,H*0.42); c.fillStyle = '#d9b45a'; c.beginPath(); c.arc(W*0.72,H*0.13,H*0.06,0,7); c.fill(); c.fillStyle = '#1f4a34'; c.beginPath(); c.moveTo(0,H*0.42); c.lineTo(W*0.3,H*0.16); c.lineTo(W*0.55,H*0.34); c.lineTo(W*0.78,H*0.22); c.lineTo(W,H*0.42); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#a3271c'; c.font = font(H*0.07); c.fillText('NOIEMBRIE 1995',W/2,H*0.48,W*0.9);
    for (let d=1;d<=30;d++) { const n = d+1, x = W*(0.11+0.13*(n%7)), y = H*(0.58+0.085*Math.floor(n/7)); c.fillStyle = n%7===6 ? '#a3271c' : INK; c.font = font(H*0.05,500); c.fillText(d,x,y); if (d<21) { c.strokeStyle = '#2d4a8d'; c.lineWidth = 2; c.beginPath(); c.moveTo(x-W*0.04,y+H*0.02); c.lineTo(x+W*0.04,y-H*0.02); c.stroke(); } }
  },{ turn,rough:0.6,dots:900 });
}
const carton = (stock,[x,y,z],[w,h,d],turn = 0,tone = '#a98658') => { stock.box('white',[x,y+h/2,z],[w,h,d],tone,[0,turn,0]); stock.box('white',[x,y+h+0.001,z],[w*0.99,0.003,0.05],'#cdbb8c',[0,turn,0]); };
const can = (stock,x,y,z) => stock.add('tube','can',[x,y+0.044,z],[0.1,0.088,0.1]);

// The consignment: what came in bags from Turkey and Poland, behind glass. Colours only, the names on such packets belong to somebody.
function consignment(to) {
  const { stock } = to, { x,z,w,d } = CASE, pick = seeded(95), any = list => list[Math.floor(pick()*list.length)], base = 0.72, top = 1.9, frame = '#7a5636';
  const BRIGHT = ['#d8261c','#e8b71e','#1f5fb5','#2c9a4b','#e2661b','#c22a7a','#f0ece0'];
  stock.at(x,z,0,Y); stock.box('doorpaint',[0,base/2,0],[w,base,d],'#6f8a86'); stock.box('wood',[0,top,0],[w+0.04,0.04,d+0.02],frame); stock.box('white',[0,(base+top)/2,-d/2+0.01],[w,top-base,0.02],'#cfcabd');
  for (const e of [-1,0,1]) stock.box('wood',[e*(w/2-0.02),(base+top)/2,d/2-0.02],[0.04,top-base,0.04],frame);
  for (const e of [-1,1]) { stock.box('clear',[e*w/4,(base+top)/2,d/2-0.005],[w/2-0.05,top-base-0.03,0.006],'#a9b5b5'); stock.box('clear',[e*(w/2-0.004),(base+top)/2,0],[0.006,top-base-0.03,d-0.08],'#a9b5b5'); }
  const row = (y,step,put) => { for (let at=-w/2+0.14;at<w/2-0.1;at+=step) { put(at,y+0.012); stock.box('white',[at,y+0.03,d/2-0.06],[0.055,0.036,0.003],'#f3ecd2',[-0.25,0,0]); } };
  for (const y of [base,1.12,1.5]) stock.box('wood',[0,y,0],[w-0.04,0.02,d-0.05],'#a78358');
  // Drinks of every colour there is, in plastic.
  row(base,0.145,(at,y)=>{ const tone = any(['#e2661b','#2c9a4b','#d8261c','#e8b71e','#3a1d12']); for (const back of [-0.1,0.05]) { stock.add('tube','bottle',[at,y+0.12,back],[0.088,0.24,0.088],tone); stock.add('tube','bottle',[at,y+0.265,back],[0.034,0.05,0.034],tone); stock.add('tube','enamel',[at,y+0.295,back],[0.036,0.018,0.036],any(BRIGHT)); } });
  // Open boxes of chewing gum and of chocolate, each with its lid standing up behind it.
  row(1.12,0.235,(at,y)=>{ const tone = any(BRIGHT), other = any(BRIGHT); stock.box('enamel',[at,y+0.03,0],[0.19,0.06,0.2],tone); stock.box('enamel',[at,y+0.12,-0.105],[0.19,0.13,0.006],tone,[-0.15,0,0]); stock.box('enamel',[at,y+0.125,-0.1],[0.12,0.05,0.006],other,[-0.15,0,0]);
    for (let i=0;i<5;i++) for (let j=0;j<4;j++) stock.box('enamel',[at-0.07+0.035*i,y+0.064,-0.07+0.046*j],[0.03,0.014,0.04],pick()<0.75 ? other : '#f0ece0',[0,0.3*(pick()-0.5),0]); });
  // Shampoo, soap, cigarettes, and three of those games with falling bricks.
  row(1.5,0.2,(at,y)=>{ const tone = any(BRIGHT), kind = pick();
    if (kind<0.4) for (const e of [-0.04,0.04]) { stock.add('tube','enamel',[at+e,y+0.085,-0.02],[0.058,0.17,0.04],tone); stock.add('tube','enamel',[at+e,y+0.185,-0.02],[0.028,0.03,0.028],'#f0ece0'); }
    else if (kind<0.75) for (let i=0;i<4;i++) for (const e of [-0.032,0.032]) { stock.box('enamel',[at+e,y+0.012+0.0235*i,0],[0.056,0.022,0.086],i%2 ? tone : '#f0ece0'); stock.box('enamel',[at+e,y+0.012+0.0235*i,0.03],[0.0565,0.0225,0.027],i%2 ? '#e8b71e' : tone); }
    else { stock.box('enamel',[at,y+0.085,-0.02],[0.085,0.17,0.022],'#2b2d33',[-0.2,0,0]); stock.box('enamel',[at,y+0.113,-0.012],[0.06,0.075,0.02],'#9aa583',[-0.2,0,0]); for (let i=0;i<3;i++) stock.add('ball','enamel',[at-0.022+0.022*i,y+0.045,0.0],[0.016,0.016,0.012],'#e8b71e'); } });
  stock.box('metal',[0,1.3,d/2+0.012],[0.05,0.045,0.02],'#8d8d86'); for (const e of [-1,1]) stock.bar('metal',[0.016*e,1.32,d/2+0.012],[0.016*e,1.355,d/2+0.012],0.006,'#b5b5ae'); stock.bar('metal',[-0.016,1.355,d/2+0.012],[0.016,1.355,d/2+0.012],0.006,'#b5b5ae');
  paper(to,[0,2.2,-d/2+0.015],[1.5,0.32],['CONSIGNAȚIE'],{ tone:'#8d2a20',ink:'#efe6cf',head:1.3 }); paper(to,[0.62,1.72,d/2+0.004],[0.3,0.15],['Deschis de la 10','Nu bateți în sticlă']);
}

export function clutter(to) {
  const { stock } = to, pick = seeded(21); consignment(to); stock.at(0,0,0,Y);
  // Seaweed, wherever nothing else will ever stand: along the top, and at the end by the wall. Between it the cartons that it came in.
  for (let z=12.35;z<19.1;z+=0.108) if ((z<14 || z>15.2) && (z<16.7 || z>17.7)) for (let r=0;r<2;r++) { can(stock,SHELF.x-0.1+0.11*r,2.315,z); if (pick()<0.6) can(stock,SHELF.x-0.1+0.11*r,2.403,z); }
  for (let z=12.35;z<13.55;z+=0.108) for (let r=0;r<2;r++) can(stock,SHELF.x-0.1+0.11*r,1.865,z);
  for (const [y,z,w,h,d,turn] of [[2.315,14.35,0.34,0.3,0.44,0.06],[2.315,14.85,0.32,0.24,0.4,-0.08],[2.315,17.2,0.34,0.34,0.5,0.04],[0.365,12.7,0.34,0.3,0.5,0.03],[0.365,13.3,0.33,0.26,0.44,-0.05],[0.365,14.6,0.34,0.32,0.52,0],[0.365,16.2,0.32,0.24,0.46,0.07],[0.365,17.9,0.34,0.3,0.5,-0.04]]) carton(stock,[SHELF.x-0.02,y,z],[w,h,d],turn,pick()<0.5 ? '#a98658' : '#957349');
  // The name of each thing stays on the shelf when the thing itself is gone.
  const edge = SHELF.x-0.232; for (const [id,y,z] of [['carpet',1.82,14.3],['runner',1.82,15.7],['cloth',1.82,17.1],['blanket',1.82,18.5],['kilo',1.32,15.6],['coffee',1.32,16.1],['tin_taken',1.32,17],['thermos',1.32,18],['legs',0.82,17.1],['oil',0.82,15.7],['pasta',0.82,18.7]])
    paper(to,[edge,y,z],[id==='legs' ? 0.42 : 0.24,0.085],[GOODS.find(g=>g.id===id).name],{ turn:-Math.PI/2,tone:'#f1ead2',ink:'#26407c' });
  for (const [y,z] of [[1.82,12.95],[1.32,13.1],[0.82,13.75]]) paper(to,[edge,y,z],[0.34,0.085],['Varză de mare'],{ turn:-Math.PI/2,tone:'#f1ead2',ink:'#26407c' });
  // On the counter: wrapping paper with its string, the weights of the scales, and tea in a glass.
  const { x:cx } = COUNTER, on = 0.98; for (let i=0;i<4;i++) stock.box('white',[cx,on+0.006+0.011*i,15.35],[0.36,0.01,0.48],'#b39a6c',[0,0.05*(pick()-0.5)*4,0]); stock.add('ball','fur',[cx+0.02,on+0.085,15.3],[0.085,0.075,0.085],'#c2a870'); stock.bar('fur',[cx+0.02,on+0.05,15.3],[cx-0.2,on+0.046,15.48],0.005,'#c2a870');
  for (let i=0;i<5;i++) { const s = 0.062-0.009*i; stock.add('tube','metal',[cx-0.1,on+s*0.55,18.98+0.065*i],[s,s*1.1,s],'#b08d3e'); stock.add('ball','metal',[cx-0.1,on+s*1.25,18.98+0.065*i],[s*0.5,s*0.5,s*0.5],'#b08d3e'); }
  stock.add('tube','enamel',[cx+0.1,on+0.045,17.35],[0.062,0.09,0.062],'#7a3a14'); stock.add('tube','metal',[cx+0.1,on+0.03,17.35],[0.068,0.05,0.068],'#a9a9a2');
  // Bottles that were brought back, in their crates. Behind the door what is needed for the floor, and cardboard against the mud.
  for (const [dx,y,r] of [[-0.31,0,0.03],[0.31,0,-0.04],[-0.28,0.31,-0.05]]) { crate(stock,EMPTIES.x+dx,y,EMPTIES.z,r); for (let i=0;i<5;i++) for (let j=0;j<3;j++) if (pick()<0.8) { const at = [EMPTIES.x+dx-0.2+0.1*i,EMPTIES.z-0.12+0.12*j], tone = pick()<0.7 ? '#2f4a24' : '#5a3310'; stock.add('tube','glassware',[at[0],y+0.13,at[1]],[0.07,0.2,0.07],tone); stock.add('tube','glassware',[at[0],y+0.27,at[1]],[0.028,0.1,0.028],tone); } }
  stock.box('white',[L+0.62,0.004,DOOR.z],[1.1,0.006,1.5],'#86683f',[0,0.05,0]); stock.box('white',[L+1.45,0.004,DOOR.z+0.25],[0.8,0.006,1.05],'#7a5d38',[0,-0.22,0]);
  stock.add('tube','metal',[L+0.28,0.14,N-0.3],[0.3,0.28,0.3],'#8f918d'); stock.add('tube','metal',[L+0.28,0.281,N-0.3],[0.27,0.004,0.27],'#2a2723'); stock.bar('wood',[L+0.5,0.05,N-0.2],[L+0.12,1.5,N-0.05],0.026,'#a5825a'); stock.box('fur',[L+0.5,0.05,N-0.2],[0.34,0.08,0.09],'#8a7a55',[0,0.35,0]);
  // Papers. What is painted is older than the leu, and what is written by hand is by Iurii.
  const facing = -Math.PI/2; paper(to,[R-0.012,2.86,SHELF.z],[4.4,0.3],['PRODUSE ALIMENTARE · ПРОДУКТЫ'],{ turn:facing,tone:'#2d4a6d',ink:'#e4dfd0',head:1.2 });
  paper(to,[R-0.012,1.95,21.1],[0.62,0.42],['Pe datorie nu dăm','Nici vecinilor'],{ turn:facing }); calendar(to,[R-0.012,1.95,20.25],facing);
  paper(to,[COOLER.x-0.02,1.62,COOLER.z],[0.66,0.34],['Nu răcește','Se repară din aprilie'],{ turn:facing }); stock.box('wood',[COOLER.x+0.01,1.42,COOLER.z],[0.02,0.42,0.03],'#a5825a');
  paper(to,[RACK.x,2.2,N-0.012],[0.72,0.4],['Pîine nu-i','Nu întrebați'],{ turn:Math.PI }); paper(to,[45.7,1.9,N-0.012],[0.6,0.4],['Sticle primim','joi, curate'],{ turn:Math.PI });
  paper(to,[L+0.012,1.95,18.65],[0.5,0.36],['Cupoane','nu primim'],{ turn:Math.PI/2,head:1.1 });
}
