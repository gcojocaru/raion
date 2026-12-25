// What stands only in the other quarter (quarter.js): the building that was never finished and its crane, the boiler house and its pipes, the kiosks, the pitch, the pigeon loft, the rocket, the table for dominoes and the storks on a gable.
// `kit` is as in district.js. Whatever blocks the way goes into `solids`.
import { board, font } from './board.js';
import { crate } from './props.js';
import { scrawl } from './quarter-life.js';
import { seeded } from './geom.js';
import { SHOP, STREET } from './power.js';
import { TOP, plank } from './seats.js';

const plain = (c,w,h,ground,ink) => { c.fillStyle = ground; c.fillRect(0,0,w,h); c.fillStyle = ink; c.textAlign = 'center'; c.textBaseline = 'middle'; };
// Puts what blocks the way at `x`, `z` around the middle of something that is turned.
const blocks = (solids,X,Z,turn,list) => { const c = Math.cos(turn), n = Math.sin(turn); for (const s of list) solids.push({ turn,...s,x:X+c*s.x+n*s.z,z:Z-n*s.x+c*s.z }); };

// The frame of a block, `storey` metres from floor to floor: columns, slabs, and the first wall panels of the front. One can walk about on the ground floor.
export const SHELL = { x:22,z:-37,bays:6,bay:6,rows:[-5.7,0,5.7],storey:3,floors:4 };
export function shell({ stock,solids },{ x,z,bays,bay,rows,storey,floors } = SHELL) {
  const pick = seeded(1991), long = bays*bay, half = long/2, deep = rows.at(-1)-rows[0]+0.6, grey = () => ['#9d988c','#a5a094','#938e82'][Math.floor(3*pick())]; stock.at(x,z);
  // The upper floors were begun at the left, and got no further.
  const wide = f => f<3 ? long : f===3 ? 4*bay : 2*bay;
  stock.box('cast',[0,0.03,0],[long+1,0.06,deep+1],'#8a857a');
  for (let f=0;f<floors;f++) {
    const y = f*storey, w = wide(f+1), on = wide(f);
    for (let i=0;i*bay<=on;i++) for (const r of rows) stock.box('cast',[i*bay-half,y+storey/2-0.1,r],[0.4,storey-0.2,0.4],grey());
    for (let i=0;i*bay<w;i++) { stock.box('cast',[(i+0.5)*bay-half,y+storey-0.1,0],[bay-0.03,0.22,deep],grey()); for (const r of rows) stock.box('cast',[(i+0.5)*bay-half,y+storey-0.34,r],[bay-0.4,0.28,0.3],grey()); }
    // Rusty rods stick out of whatever still waited for the next floor.
    if (f===floors-1 || wide(f+2)<w) for (let i=0;i*bay<=w;i++) if (f===floors-1 || i*bay>wide(f+2)) for (const r of rows) for (const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) stock.bar('metal',[i*bay-half+0.13*a,y+storey,r+0.13*b],[i*bay-half+0.13*a+0.12*(pick()-0.5),y+storey+0.7+0.4*pick(),r+0.13*b+0.12*(pick()-0.5)],0.022,'#6a3f28');
  }
  for (let i=0;i<=bays;i++) for (const r of rows) solids.push({ x:x+i*bay-half,z:z+r,w:0.4,d:0.4,turn:0 });
  // Panels with holes for windows, as on every other block here. Some were already craned into place.
  const panel = (cx,y,hole) => {
    const f = rows.at(-1)+0.33, tone = grey(), H = storey-0.04, put = (dx,dy,w,h) => stock.box('cast',[cx+dx,y+dy,f],[w,h,0.24],tone); if (!hole) return put(0,H/2,bay-0.05,H);
    put(0,0.42,bay-0.05,0.84); put(0,(2.3+H)/2,bay-0.05,H-2.3); for (const [dx,w] of [[-2.58,0.8],[0,1.2],[2.58,0.8]]) put(dx,1.57,w,1.46);
  };
  for (const [f,list] of [[0,[0,1,4]],[1,[0,1,2,4]],[2,[0,1]],[3,[0]]]) for (const i of list) panel((i+0.5)*bay-half,f*storey+0.02,f+i>0);
  for (const i of [0,1,4]) solids.push({ x:x+(i+0.5)*bay-half,z:z+rows.at(-1)+0.33,w:bay,d:0.24,turn:0,tall:true });
  for (let f=0;f<3;f++) for (const s of [-1,1]) stock.box('cast',[-half-0.33,f*storey+storey/2,s*deep/4],[0.24,storey-0.04,deep/2-0.05],grey());
  solids.push({ x:x-half-0.33,z,w:0.24,d:deep,turn:0,tall:true });
}

// The tower crane has stood still since the money ran out. Its hook still hangs over the roof.
export function crane({ stock,solids },x,z,turn,high = 29) {
  const Y = '#a98a35', leg = 0.75, bar = (a,b,t = 0.07) => stock.bar('oldpaint',a,b,t,Y); stock.at(x,z,turn);
  stock.box('concrete',[0,0.3,0],[3.2,0.6,3.2],'#8d887c'); solids.push({ x,z,w:3.2,d:3.2,turn });
  // A lattice from one end to the other, `at(t,a,b)` being where its corner a, b is at the share t of its length.
  const lattice = (n,corners,at,t = 0.05) => { for (const c of corners) bar(at(0,...c),at(1,...c),2*t); for (let i=0;i<n;i++) corners.forEach((c,k)=>{ const d = corners[(k+1)%corners.length]; bar(at(i/n,...(i%2 ? c : d)),at((i+1)/n,...(i%2 ? d : c)),t); bar(at((i+1)/n,...c),at((i+1)/n,...d),t); }); };
  lattice(20,[[-1,-1],[1,-1],[1,1],[-1,1]],(t,a,b)=>[a*leg,0.6+t*high,b*leg]);
  const top = high+0.6, tip = top+4.2, reach = 26; stock.box('oldpaint',[0,top+0.15,0],[1.9,0.5,1.9],Y);
  lattice(18,[[0,-0.55],[0,0.55],[1,0]],(t,up,b)=>[0.6+t*reach,top+0.5+0.95*up,b],0.035); lattice(5,[[0,-0.55],[0,0.55]],(t,up,b)=>[-0.6-8*t,top+0.5,b],0.05);
  for (const s of [-1,1]) bar([s*0.7,top+0.4,0],[0,tip,0],0.1); for (const [dx,dy] of [[-8.2,0.5],[11,1.45],[23,1.45]]) stock.bar('metal',[0,tip,0],[dx,top+dy,0],0.045,'#3d3a35');
  for (let k=0;k<3;k++) stock.box('concrete',[-6.6-0.65*k,top-0.35,0],[0.55,1.7,1.2],'#8a857a');
  // The cabin, a trolley on the jib, and the rope.
  stock.box('oldpaint',[1.1,top-0.75,0.95],[1.5,1.7,1.1],'#8f9a8c'); stock.box('pane',[1.87,top-0.6,0.95],[0.04,1,0.95],'#ffffff',undefined,[0.3,0,0.95,1]); stock.box('metal',[15,top+0.36,0],[1.1,0.22,0.9],'#4b4841');
  for (const s of [-0.12,0.12]) stock.bar('tar',[15,top+0.3,s],[15,top-9,0.4*s],0.03,'#1c1b1a'); stock.box('oldpaint',[15,top-9.3,0],[0.3,0.7,0.2],Y); stock.add('ring','metal',[15,top-9.85,0],[0.42,0.5,0.4],'#4b4841');
}

// What is left lying about on the site, and the board that says when it will be ready.
export function site(kit) {
  const { stock,solids } = kit, pick = seeded(93);
  // Wall panels in a rack, slabs in a pile, bricks on their pallets, sand.
  stock.at(34,-27.6,0.08); for (let k=0;k<4;k++) stock.box('cast',[0,1.36,-0.5+0.42*k],[5.6,2.66,0.24],['#9d988c','#a5a094'][k%2],[0.1,0,0]); for (const s of [-2,2]) stock.box('wood',[s,0.06,0],[0.2,0.12,2.4],'#6b5a42'); solids.push({ x:34,z:-27.6,w:5.7,d:2.4,turn:0.08,tall:true });
  stock.at(14.6,-27.4,-0.1); for (let k=0;k<4;k++) { stock.box('cast',[0.1*(pick()-0.5),0.22+0.3*k,0.1*(pick()-0.5)],[5.4,0.22,1.7],'#98938a'); for (const s of [-1.8,1.8]) stock.box('wood',[s,0.07+0.3*k,0],[0.14,0.08,1.7],'#6b5a42'); } solids.push({ x:14.6,z:-27.4,w:5.5,d:1.8,turn:-0.1 });
  for (const [x,z,n] of [[39.4,-27.4,5],[40.9,-27.1,3]]) { stock.at(x,z,0.15*pick()); for (let k=0;k<n;k++) stock.box('brick',[0.03*(pick()-0.5),0.22+0.2*k,0],[1,0.19,1],'#a8674a'); stock.box('wood',[0,0.06,0],[1.1,0.12,1.1],'#6b5a42'); solids.push({ x,z,w:1.1,d:1.1,turn:0 }); }
  stock.at(24.4,-26.9).add('ball','earth',[0,0,0],[4.2,1.9,3],'#a08a60'); solids.push({ x:24.4,z:-26.9,w:3,d:2,turn:0 });
  // The hut of the watchman, on wheels. Nobody has seen him for a while either.
  stock.at(7.5,-27.8); stock.box('sheet',[0,1.65,0],[2.6,2.3,5.4],'#6f7d63'); stock.box('sheet',[0,2.86,0],[2.8,0.1,5.6],'#55524a'); for (const s of [-1,1]) for (const d of [-1.9,1.9]) stock.add('tube','rubber',[s*1.1,0.36,d],[0.72,0.24,0.72],'#1b1a19',[0,0,Math.PI/2]);
  stock.box('oldpaint',[1.32,1.55,1.6],[0.05,1.95,0.85],'#54614c'); stock.box('pane',[1.32,1.85,-1],[0.04,0.8,1.1],'#ffffff',undefined,[0.7,0,1.1,0.8]); stock.box('metal',[1.5,0.3,1.6],[0.5,0.06,0.9],'#55524a'); solids.push({ x:7.5,z:-27.8,w:2.7,d:5.5,turn:0,tall:true });
  stock.at(14.5,-24); for (const s of [-1.6,1.6]) stock.bar('oldpaint',[s,0,0.12],[s,3.5,0.12],0.09,'#5e6b6d','tube');
  board(kit,[0,2.55,0.2],[3.5,1.9],(c,w,h)=>{
    plain(c,w,h,'#d5cfbd','#23466b'); c.fillRect(0,0,w,h*0.24); c.fillStyle = '#e4dfd0'; c.font = font(h*0.14); c.fillText('ȘANTIER · СТРОЙКА',w/2,h*0.125,w*0.9);
    c.fillStyle = '#2a2824'; c.font = font(h*0.105); ['Bloc locativ cu 9 etaje, 72 apartamente','Beneficiar: Primăria mun. Chișinău'].forEach((t,i)=>c.fillText(t,w/2,h*(0.36+0.14*i),w*0.9));
    c.fillStyle = '#a3271c'; c.font = font(h*0.13); c.fillText('Se dă în exploatare: trim. IV 1991',w/2,h*0.68,w*0.9); c.fillStyle = '#5c584e'; c.font = font(h*0.075,500); c.fillText('Intrarea persoanelor străine este interzisă',w/2,h*0.87,w*0.9);
  });
  // Under it, on the fence, somebody who has waited for a flat since then knows better: at the Easter of the horses.
  scrawl(kit,[0,0.95,-0.02],[3.6,0.9],[['La Paștele cailor!','#1d1c1b',0.55,-0.04]],{ seed:5 });
}

// A fence of concrete panels with a pattern of bosses, from [x, z] to [x, z]. `gaps` are the numbers of those that are gone, and one of them `lies` in the grass.
export function fence({ stock,solids },[x0,z0],[x1,z1],gaps = [],lies = false) {
  const pick = seeded(Math.round(x0*7+z1*13+900)), long = Math.hypot(x1-x0,z1-z0), turn = Math.atan2(z0-z1,x1-x0), n = Math.max(1,Math.round(long/2.5)), w = long/n; stock.at(x0,z0,turn);
  const panel = (at,y,tilt) => { stock.box('cast',at(0,0,0),[w-0.1,2,0.1],'#a09b8f',tilt); for (let r=0;r<2;r++) for (let k=0;k<4;k++) stock.box('cast',at((k-1.5)*w/4.3,(r-0.5)*0.86,0.06),[0.36,0.36,0.05],'#a8a397',[tilt[0],tilt[1],tilt[2]+Math.PI/4]); };
  for (let i=0;i<=n;i++) stock.box('cast',[i*w,1.12,0],[0.16,2.24,0.2],'#948f84');
  for (let i=0;i<n;i++) if (!gaps.includes(i)) { const lean = 0.05*(pick()-0.5); panel((x,y,z)=>[(i+0.5)*w+x,1.14+y,z],1.14,[lean,0,0.012*(pick()-0.5)]); }
  if (lies) panel((x,y,z)=>[(gaps[0]+0.5)*w+x,0.1+z,1.7-y],0.1,[-Math.PI/2,0,0]);
  let from = 0; const c = Math.cos(turn), s = Math.sin(turn), wall = (a,b) => { if (b>a) { const m = (a+b)/2*w; solids.push({ x:x0+c*m,z:z0-s*m,w:(b-a)*w,d:0.2,turn,tall:true }); } };
  for (const g of [...gaps,n]) { wall(from,g); from = g+1; }
}

// The boiler house. The heating is on “only in the newspaper”, so nothing comes out of its chimney.
export const BOILER = { x:-34,z:33,w:11,d:8 };
export function boiler(kit) {
  const { stock,solids,lamps } = kit, { x,z,w,d } = BOILER, H = 5, f = d/2; stock.at(x,z); solids.push({ x,z,w,d,turn:0,tall:true });
  stock.box('brick',[0,H/2,0],[w,H,d],'#a9694c'); stock.box('concrete',[0,H+0.08,0],[w+0.5,0.18,d+0.5],'#8f897d'); stock.box('roof',[0,H+0.19,0],[w+0.4,0.04,d+0.4],'#2e2c2a'); stock.box('plaster',[0,0.3,0],[w+0.08,0.6,d+0.08],'#777168');
  for (const s of [-1,1]) for (const [k,cx] of [-3.6,-0.6,2.4].entries()) if (s>0 || k) { stock.box('pane',[cx,3.1,s*(f+0.02)],[2,2.2,0.05],'#ffffff',undefined,[0.17+0.2*k,1+10*STREET,2,2.2]); stock.box('concrete',[cx,1.95,s*(f+0.05)],[2.2,0.08,0.24],'#8d887c'); }
  // Two iron doors towards the pitch, a tank for the hot water, a heap of coal from the times when there was coal.
  for (const s of [-1,1]) stock.box('sheet',[w/2+0.04,1.25,s*0.72-1.2],[0.07,2.5,1.4],'#4f6468'); stock.box('concrete',[w/2+0.7,2.75,-1.2],[1.5,0.12,3.4],'#8d887c');
  stock.at(x,z,Math.PI/2); board(kit,[1.2,3.6,w/2+0.03],[3.2,0.62],(c,w,h)=>{ plain(c,w,h,'#2d4a6d','#e4dfd0'); c.font = font(h*0.5); c.fillText('CENTRALA TERMICĂ nr. 9',w/2,h*0.54,w*0.92); }); stock.at(x,z);
  stock.box('metal',[w/2+0.3,2.95,-1.2],[0.36,0.1,0.2],'#77746c'); stock.add('ball','bulb',[w/2+0.36,2.86,-1.2],[0.2,0.13,0.2],'#fff0d2',undefined,[STREET,0,0,0]); lamps.push([x+w/2+0.8,2.7,z-1.2,STREET]);
  stock.add('ball','earth',[2.9,0,-f-1.2],[4,1.1,2.1],'#262422'); const pick = seeded(66); for (let k=0;k<130;k++) { const a = 6.283*pick(), r = Math.sqrt(pick()), s = 0.12+0.2*pick(); stock.box('roof',[2.9+2.15*r*Math.cos(a),0.56*Math.sqrt(1-r*r*0.98),-f-1.2+1.15*r*Math.sin(a)],[s,0.8*s,s],['#1d1c1b','#262422','#141312'][k%3],[3*pick(),3*pick(),3*pick()]); } solids.push({ x:x+2.9,z:z-f-1.1,w:3.2,d:1.6,turn:0 });
  // The chimney, of sheet iron, held by ropes.
  stock.add('cone','concrete',[-3.4,0.8,-f-1.6],[2.2,1.6,2.2],'#8a857a'); stock.bar('sheet',[-3.4,1.4,-f-1.6],[-3.4,24,-f-1.6],1,'#7b6a5c','tube'); for (const y of [8,16,23.8]) stock.bar('metal',[-3.4,y,-f-1.6],[-3.4,y+0.25,-f-1.6],1.14,'#4b4841','tube');
  for (const [a,b] of [[-6,-10],[4,-9.5],[-3.4,3]]) stock.bar('metal',[-3.4,16.1,-f-1.6],[a,b>0 ? H : 0,b],0.025,'#3d3a35'); solids.push({ x:x-3.4,z:z-f-1.6,r:1.05,tall:true });
}

// The heating main, two pipes wrapped in tin on concrete feet, along x from z to `to`. Where a way or a drive crosses it goes up and over: `arches` are [from, to, how high].
export function main({ stock,solids },x,z,to,arches) {
  stock.at(x,0); const pipe = (a,b) => { for (const s of [0,0.62]) stock.bar('sheet',[s,...a],[s,...b],0.44,'#8f8d86','tube'); }, low = 0.75; let at = z;
  const run = (a,b) => { pipe([low,a],[low,b]); for (let k=a+1.2;k<b-0.4;k+=4) stock.box('concrete',[0.31,0.25,k],[1.4,0.5,0.35],'#8a857a'); solids.push({ x:x+0.31,z:(a+b)/2,w:1.2,d:b-a,turn:0 }); };
  for (const [a,b,high] of arches) {
    run(at,a); pipe([low-0.22,a],[high+0.22,a]); pipe([high,a],[high,b]); pipe([low-0.22,b],[high+0.22,b]); at = b;
    for (const e of [a+0.36,b-0.36]) { for (const s of [-0.36,0.98]) stock.bar('oldpaint',[s,0,e],[s,high-0.2,e],0.09,'#5e6b6d','tube'); stock.bar('oldpaint',[-0.36,high-0.26,e],[0.98,high-0.26,e],0.09,'#5e6b6d','tube'); }
  }
  run(at,to);
}

// Kiosks beside the stop, each a box of iron with everything it has in its window. [name of the goods in both languages, colour]
export const KIOSKS = [['ȚIGĂRI · СИГАРЕТЫ','#2f5f86'],['PRESA · ПРЕССА','#7c3a2c'],['GUMĂ · SUCURI · BERE','#4c6b50']];
export function kiosk(kit,x,z,[name,tone],seed) {
  const { stock,solids,lamps } = kit, pick = seeded(seed), W = 2.9, D = 2.2, H = 2.5, f = D/2; stock.at(x,z); solids.push({ x,z,w:W,d:D,turn:0,tall:true });
  stock.box('sheet',[0,H/2,-0.2],[W,H,D-0.4],tone); stock.box('sheet',[0,0.5,f-0.2],[W,1,0.4],tone); stock.box('sheet',[0,H-0.15,f-0.2],[W,0.3,0.4],tone); for (const s of [-1,1]) stock.box('sheet',[s*(W/2-0.06),H/2,f-0.2],[0.12,H,0.4],tone);
  stock.box('metal',[0,H+0.05,0.15],[W+0.3,0.08,D+0.7],'#5a564d'); stock.box('metal',[0,1.02,f+0.1],[W-0.2,0.04,0.4],'#8c8a84');
  // Rows of small things behind the glass, bars before it, and a hatch so low that one has to bow to it.
  stock.box('pane',[0,1.6,f-0.36],[W-0.24,1.2,0.02],'#ffffff',undefined,[pick(),4+10*SHOP,W-0.24,1.2]);
  for (let r=0;r<3;r++) { stock.box('wood',[0,1.2+0.36*r,f-0.24],[W-0.26,0.02,0.16],'#a78358'); for (let b=-W/2+0.22;b<W/2-0.2;b+=0.1+0.05*pick()) if ((r || Math.abs(b-0.6)>0.26) && pick()<0.92) { const h = 0.1+0.15*pick(); stock.box('paint',[b,1.21+0.36*r+h/2,f-0.24],[0.075,h,0.05],['#a3271c','#d8d2c2','#23466b','#c79a2e','#2f6b4a','#151413'][Math.floor(6*pick())]); } }
  for (let b=-W/2+0.2;b<W/2-0.1;b+=0.17) if (Math.abs(b-0.6)>0.2) stock.bar('oldpaint',[b,1.02,f-0.02],[b,2.2,f-0.02],0.016,'#d8d4c8'); stock.box('oldpaint',[0.6,1.38,f-0.02],[0.44,0.03,0.03],'#d8d4c8');
  board(kit,[0,H+0.34,f+0.3],[W-0.1,0.46],(c,w,h)=>{ plain(c,w,h,'#d9d3c4',tone); c.font = font(h*0.56); c.fillText(name,w/2,h*0.55,w*0.92); },{ lit:0.5,line:SHOP }); stock.box('metal',[0,H+0.34,f+0.26],[W,0.54,0.05],'#77746c');
  crate(stock,-W/2-0.35,0,0.3,0.2); if (pick()<0.6) crate(stock,-W/2-0.33,0.33,0.3,-0.1); lamps.push([x,2.4,z+f+0.7,SHOP]); solids.push({ x:x-W/2-0.35,z:z+0.3,w:0.56,d:0.42,turn:0 });
}

// A pitch of asphalt inside boards, for football now and for hockey if it ever freezes. A board is missing here and there, and at two corners one goes in.
export const PITCH = { x:-13,z:6,w:27,d:14 };
export function pitch({ stock,solids },{ x,z,w,d } = PITCH) {
  const pick = seeded(72), tones = ['#4f7391','#5b7f97','#47687f','#8d8f86']; stock.at(x,z);
  const side = (ax,az,turn,long,gap) => { const n = Math.round(long/1.5); stock.at(x+ax,z+az,turn); for (let i=0;i<n;i++) { const at = (i+0.5)*1.5-long/2; if (i===gap) continue; stock.bar('oldpaint',[at-0.72,0,-0.06],[at-0.72,1.2,-0.06],0.06,'#5e6b6d'); for (let k=0;k<4;k++) if (k===0 || pick()>0.07) stock.box('wood',[at,0.2+0.28*k,0],[1.47,0.25,0.035],tones[Math.floor(4*pick())]); }
    const cut = (gap+0.5)*1.5-long/2, list = [[-long/2,cut-0.75],[cut+0.75,long/2]].filter(([a,b])=>b-a>0.1).map(([a,b])=>({ x:(a+b)/2,z:0,w:b-a,d:0.12 })); blocks(solids,x+ax,z+az,turn,list); };
  side(0,d/2,0,w,16); side(0,-d/2,0,w,2); side(-w/2,0,Math.PI/2,d-0.5,8); side(w/2,0,-Math.PI/2,d-0.5,-9);
  // Lines that somebody painted once, and a ball that nobody came back for.
  const mark = (a,b,w,d) => { for (let k=0,n=Math.ceil(Math.max(w,d)/0.7);k<n;k++) if (pick()<0.72) stock.box('oldpaint',[a+(w>d ? (k+0.5)*w/n-w/2 : 0),0.012,b+(w>d ? 0 : (k+0.5)*d/n-d/2)],[w>d ? w/n : w,0.006,w>d ? d : d/n],'#b9b5a8'); };
  stock.at(x,z); mark(0,0,0.08,d-1); for (const s of [-1,1]) { mark(0,s*(d/2-0.7),w-3.2,0.08); mark(s*(w/2-1.6),0,0.08,d-1.4); mark(s*(w/2-5),0,0.08,6); for (const e of [-3,3]) mark(s*(w/2-3.3),e,3.4,0.08); }
  for (let k=0;k<30;k++) if (pick()<0.75) { const a = k*Math.PI/15; stock.box('oldpaint',[1.8*Math.cos(a),0.012,1.8*Math.sin(a)],[0.08,0.006,0.38],'#b9b5a8',[0,-a,0]); }
  stock.add('ball','rubber',[w/2-3.4,0.12,4.6],[0.23,0.23,0.23],'#9a5a34'); solids.push({ x:x+w/2-3.4,z:z+4.6,r:0.12 });
  // Goals of pipe, a hoop without its net.
  for (const s of [-1,1]) { stock.at(x+s*(w/2-1.6),z); for (const e of [-1.5,1.5]) stock.bar('oldpaint',[0,0,e],[0,2,e],0.09,'#c4c0b2','tube'); stock.bar('oldpaint',[0,2,-1.55],[0,2,1.55],0.09,'#c4c0b2','tube'); for (const e of [-1.5,1.5]) { stock.bar('oldpaint',[0,2,e],[s*1,0,e],0.05,'#c4c0b2','tube'); solids.push({ x:x+s*(w/2-1.6),z:z+e,r:0.08 }); } }
  stock.at(x,z-d/2+0.5); stock.bar('oldpaint',[0,0,0],[0,3.1,0],0.1,'#5e6b6d','tube'); stock.box('wood',[0,3.2,0.1],[1.5,1,0.05],'#b9b19c'); stock.add('ring','metal',[0,2.95,0.4],[0.62,0.62,0.2],'#8a3a2e',[Math.PI/2,0,0]); solids.push({ x,z:z-d/2+0.5,r:0.1 });
}

// A pigeon loft on four legs, as somebody in every quarter had one: a blue house, a cage in front of it, and a ladder.
export function loft({ stock,solids },x,z,turn) {
  stock.at(x,z,turn); const B = '#4a7f9e'; for (const a of [-1.1,1.1]) for (const b of [-0.8,0.8]) stock.bar('wood',[a,0,b],[a,2.1,b],0.13,'#6b5a42');
  stock.box('wood',[0,2.12,0.3],[2.7,0.1,2.9],'#7a6a50'); stock.box('wood',[0,3.05,-0.35],[2.4,1.8,1.5],B); stock.box('sheet',[0,4.1,-0.2],[2.9,0.05,2.2],'#7b6a5c',[0.17,0,0]);
  for (let k=0;k<3;k++) stock.box('tar',[-0.7+0.7*k,3.3,0.405],[0.26,0.3,0.01],'#0b0a09'); for (let k=0;k<3;k++) stock.box('wood',[-0.7+0.7*k,3.12,0.5],[0.36,0.03,0.2],'#c9c2ae');
  for (let k=0;k<=12;k++) stock.bar('metal',[-1.2+0.2*k,2.17,1.7],[-1.2+0.2*k,3.7,1.7],0.012,'#8b887f'); for (const y of [2.6,3.15,3.7]) stock.bar('metal',[-1.2,y,1.7],[1.2,y,1.7],0.014,'#8b887f');
  for (const s of [-1.2,1.2]) { for (let k=0;k<5;k++) stock.bar('metal',[s,2.17,0.6+0.25*k],[s,3.7,0.6+0.25*k],0.012,'#8b887f'); for (const y of [2.6,3.15,3.7]) stock.bar('metal',[s,y,0.4],[s,y,1.7],0.014,'#8b887f'); }
  for (const s of [-0.2,0.2]) stock.bar('wood',[1.75,0,s-0.4],[1.3,2.3,s-0.4],0.06,'#8a7a5c'); for (let k=1;k<7;k++) stock.bar('wood',[1.75-0.063*k,0.32*k,-0.62],[1.75-0.063*k,0.32*k,-0.18],0.04,'#8a7a5c');
  blocks(solids,x,z,turn,[{ x:0,z:0,w:2.5,d:1.9 },{ x:1.65,z:-0.4,w:0.4,d:0.5 }]);
}

// A rocket of pipes to climb, from when children were still going to be cosmonauts.
export function rocket({ stock,solids },x,z,turn) {
  const n = 8, at = (i,[r,y]) => [r*Math.cos(i*2*Math.PI/n),y,r*Math.sin(i*2*Math.PI/n)], side = [[0.95,0.5],[1.02,1.6],[0.98,2.9],[0.72,4.1],[0.34,4.95],[0.03,5.6]], tones = ['#a8392b','#c4c0b2','#2f5f86']; stock.at(x,z,turn);
  for (let i=0;i<n;i++) for (let k=0;k<side.length-1;k++) if (i!==2 || k>1) stock.bar('oldpaint',at(i,side[k]),at(i,side[k+1]),0.045,tones[i%3],'tube');
  for (const [k,p] of [[0,side[0]],[1,side[1]],[2,[1.01,2.25]],[3,side[2]],[4,side[3]],[5,side[4]]]) for (let i=0;i<n;i++) if (k!==1 || i<1 || i>2) stock.bar('oldpaint',at(i,p),at(i+1,p),0.04,tones[(k+1)%3],'tube');
  stock.add('tube','wood',[0,2.25,0],[1.7,0.05,1.7],'#7a6a50'); stock.bar('oldpaint',[0,5.5,0],[0,6.3,0],0.03,'#a8392b','tube');
  for (let i=0;i<4;i++) { const a = i*Math.PI/2+Math.PI/8, p = (r,y) => [r*Math.cos(a),y,r*Math.sin(a)]; for (const [u,v] of [[p(0.95,2),p(1.75,0.55)],[p(1.75,0.55),p(1.75,0)],[p(0.95,0.6),p(1.75,0.55)],[p(0.95,0.6),p(0.95,0)]]) stock.bar('oldpaint',u,v,0.055,'#a8392b','tube'); }
  solids.push({ x,z,r:1.2 });
}

// A roof on four posts over a table, where the pensioners play dominoes when it does not rain sideways. The game was left as it stood.
export function arbour({ stock,solids },x,z,turn) {
  const pick = seeded(28); stock.at(x,z,turn); for (const a of [-1.7,1.7]) for (const b of [-1.4,1.4]) stock.bar('oldpaint',[a,0,b],[a,2.3,b],0.1,'#4d7156','tube');
  for (const s of [-1,1]) stock.box('sheet',[0,2.55,s*0.9],[4.2,0.05,2],'#6d7276',[s*0.27,0,0]);
  stock.box('wood',[0,0.74,0],[1.7,0.05,0.85],'#7d6a4a'); for (const s of [-0.65,0.65]) stock.box('wood',[s,0.36,0],[0.1,0.72,0.6],'#5b4a34'); for (const s of [-1,1]) { stock.box('wood',[0,TOP-0.025,s*0.85],[1.8,0.05,0.28],'#4b6b55'); for (const a of [-0.7,0.7]) stock.box('wood',[a,0.21,s*0.85],[0.09,0.42,0.24],'#5b4a34'); }
  for (let k=0;k<11;k++) stock.box('paint',[-0.42+0.088*k,0.772,k>7 ? 0.06 : 0],[k%4===3 ? 0.04 : 0.078,0.012,k%4===3 ? 0.078 : 0.04],'#ded8c6'); for (let k=0;k<5;k++) stock.box('paint',[0.35+0.05*k,0.772,-0.32+0.05*pick()],[0.04,0.012,0.078],'#26241f',[0,0.3*pick(),0]);
  blocks(solids,x,z,turn,[{ x:0,z:0,w:1.7,d:0.85 },...[-1,1].map(s=>({ x:0,z:0.85*s,w:1.8,d:0.28,turn:s>0 ? turn : turn+Math.PI,seat:plank(0.6) })),...[-1.7,1.7].flatMap(a=>[-1.4,1.4].map(b=>({ x:a,z:b,r:0.07 })))]);
}

// Two storks with a bunch of grapes over the whole gable, set in small squares: [x, z, turn] of the wall and how large.
export function storks(kit,x,z,turn,y,w,h) {
  kit.stock.at(x,z,turn); board(kit,[0,y,0.06],[w,h],picture,{ rough:0.5,dots:58 });
}
function picture(c,w,h) {
  const pick = seeded(1984), W = 88, H = Math.round(W*h/w), size = w/W, flat = document.createElement('canvas'); flat.width = W; flat.height = H; const p = flat.getContext('2d',{ willReadFrequently:true });
  const oval = (x,y,a,b,turn,tone) => { p.fillStyle = tone; p.beginPath(); p.ellipse(x,y,a,b,turn,0,7); p.fill(); }, way = (tone,wide,...points) => { p.strokeStyle = tone; p.lineWidth = wide; p.lineCap = p.lineJoin = 'round'; p.beginPath(); points.forEach(([x,y],i)=>i ? p.lineTo(x,y) : p.moveTo(x,y)); p.stroke(); };
  p.fillStyle = '#6f9aa8'; p.fillRect(0,0,W,H); for (let i=0;i<9;i++) { p.fillStyle = i%2 ? '#7ea7b2' : '#668f9f'; p.fillRect(0,H*i/14,W,H/28); }
  // The sun behind them, and the hills with their rows of vines.
  const mid = W/2, sun = H*0.3; p.fillStyle = '#d99a3a'; for (let i=0;i<20;i++) { p.save(); p.translate(mid,sun); p.rotate(i*Math.PI/10); p.beginPath(); p.moveTo(22,-3); p.lineTo(i%2 ? 40 : 33,0); p.lineTo(22,3); p.fill(); p.restore(); } oval(mid,sun,21,21,0,'#dd7f34'); oval(mid,sun,16,16,0,'#e6a94a');
  for (const [k,tone,row] of [[0.7,'#5d8450','#476b3f'],[0.8,'#7c9a4e','#5f7f3c'],[0.9,'#9a7a42','#7d5f33']]) { p.fillStyle = tone; p.beginPath(); p.moveTo(0,H*k); p.quadraticCurveTo(W*0.3,H*(k-0.07),W*0.6,H*k); p.quadraticCurveTo(W*0.85,H*(k+0.04),W,H*(k-0.03)); p.lineTo(W,H); p.lineTo(0,H); p.fill(); for (let i=0;i<9;i++) way(row,1.4,[i*11+4,H*(k+0.025)],[i*15-14,H*(k+0.1)]); }
  for (const s of [-1,1]) {
    const X = v => mid+s*v; // Each looks at the other, and the grapes hang between their beaks.
    way('#b5452c',2,[X(29),H*0.62],[X(27),H*0.8]); way('#b5452c',2,[X(24),H*0.62],[X(25),H*0.71],[X(19),H*0.74]);
    oval(X(28),H*0.55,15,9.5,s*0.5,'#e9e4d6'); oval(X(35),H*0.585,12,5.5,s*0.7,'#1f2024'); way('#e9e4d6',6,[X(20),H*0.52],[X(16),H*0.45],[X(18),H*0.385],[X(16),H*0.345]); oval(X(16),H*0.34,4.6,4,0,'#e9e4d6'); way('#c5502f',2.2,[X(12),H*0.345],[X(3),H*0.375]); oval(X(15),H*0.336,1,1,0,'#1f2024');
  }
  for (let r=0;r<7;r++) for (let k=0;k<7-r;k++) oval(mid+(k-(6-r)/2)*4,H*0.4+3.5*r,2.3,2.3,0,(r+k)%2 ? '#4a2a5e' : '#74468a'); oval(mid-4,H*0.383,4.5,2.6,0.4,'#4f8540'); oval(mid+4,H*0.383,4.5,2.6,-0.4,'#386834');
  const data = p.getImageData(0,0,W,H).data; c.fillStyle = '#a49d8c'; c.fillRect(0,0,w,h);
  for (let j=0;j<H;j++) for (let i=0;i<W;i++) { if (pick()<0.03) continue; const k = 4*(j*W+i), v = 0.76+0.34*pick(); c.fillStyle = `rgb(${data[k]*v},${data[k+1]*v},${data[k+2]*v})`; c.fillRect((i+0.07+0.05*pick())*size,(j+0.07+0.05*pick())*size,size*0.84,size*0.84); }
}
