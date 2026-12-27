// The goods of chapter 2 as things, for the shelves of the shop and for flat 79. Each stands on the point it is given; `stock` may be of any place that has enamel and metal.
const blend = (x,y,z) => (dx,dy,dz) => [x+dx,y+dy,z+dz];
// A Chinese thermos, as in every kitchen: red, with peonies, and a cup for a lid. The petals are of the shape `petal`: where five of them stand far away, a plain one will do.
export function thermos(stock,[x,y,z],petal = 'ball') {
  const at = blend(x,y,z), tube = (up,w,h,tone,kind = 'enamel') => stock.add('tube',kind,at(0,up,0),[w,h,w],tone);
  tube(0.012,0.124,0.024,'#a9a9a2','metal'); tube(0.135,0.118,0.23,'#a3231d'); tube(0.256,0.122,0.014,'#a9a9a2','metal'); tube(0.275,0.1,0.028,'#a3231d'); tube(0.318,0.084,0.066,'#b9b9b2','metal'); tube(0.353,0.074,0.006,'#8d8d86','metal');
  for (let i=0;i<4;i++) { const t = 0.5+i*Math.PI/2, up = 0.13+0.045*(i%2), on = (across,rise,size,tone) => stock.add(petal,'enamel',at(0.058*Math.sin(t+across/0.058),up+rise,0.058*Math.cos(t+across/0.058)),[size,size,0.008],tone,[0,t+across/0.058,0]);
    for (const [u,v] of [[-0.03,-0.022],[0.032,-0.018],[-0.026,0.03]]) on(u,v,0.026,'#2f6b3c'); for (let k=0;k<6;k++) on(0.016*Math.cos(k*1.05),0.016*Math.sin(k*1.05),0.024,k%2 ? '#f0b9c0' : '#f6dcd8'); on(0,0,0.02,'#dd6f86'); }
  for (const [from,to] of [[[0.058,0.09],[0.1,0.11]],[[0.1,0.11],[0.1,0.21]],[[0.1,0.21],[0.058,0.23]]]) stock.bar('enamel',at(from[0],from[1],0),at(to[0],to[1],0),0.014,'#1d1b19');
}
// A glass for tea in its metal holder, as on the train, and two of them. `tea` fills it.
export function glass(stock,[x,y,z],tea) {
  stock.add('tube','enamel',[x,y+0.065,z],[0.064,0.13,0.064],'#c4d4d1'); if (tea) stock.add('tube','enamel',[x,y+0.0655,z],[0.0645,0.105,0.0645],'#6b2c0e'); stock.add('tube','metal',[x,y+0.04,z],[0.074,0.08,0.074],'#b3aa8e'); for (const up of [0.004,0.078]) stock.add('tube','metal',[x,y+up,z],[0.08,0.008,0.08],'#8f866c');
  for (const [from,to] of [[[0.036,0.07],[0.06,0.066]],[[0.06,0.066],[0.06,0.026]],[[0.06,0.026],[0.036,0.02]]]) stock.bar('metal',[x-from[0],y+from[1],z],[x-to[0],y+to[1],z],0.007,'#8f866c');
}
export const glasses = (stock,[x,y,z]) => { for (const d of [-0.065,0.065]) glass(stock,[x,y,z+d]); };
// Rolled up, as a carpet is carried: `long` across, with its stripes showing at the end.
// Where the place has a material called `outside`, that is what one sees around it.
export const roll = (stock,[x,y,z],long,thick,tones,outside) => tones.forEach((tone,i)=>{ const drawn = !i && outside in stock.materials; stock.bar(drawn ? outside : 'enamel',[x,y+thick/2,z-long/2-0.002*i],[x,y+thick/2,z+long/2+0.002*i],thick*(1-i/tones.length),drawn ? '#ffffff' : tone,'tube'); });
const packet = (stock,[x,y,z],[w,h,d],tone,band) => { stock.box('enamel',[x,y+h/2,z],[w,h,d],tone); stock.box('enamel',[x,y+h*0.55,z],[w+0.002,h*0.34,d+0.002],band); };

// What stands on the shelves for each thing one can still buy, by its id in goods.js. The tin has its place in shop.js.
export const WARES = {
  carpet:(s,[x,y,z])=>roll(s,[x,y,z],1.2,0.2,['#7a1f1c','#c8a25a','#7a1f1c','#1f2a44'],'carpet'),
  runner:(s,[x,y,z])=>roll(s,[x,y,z],0.62,0.15,['#a3271c','#2f6b4a','#e0c274','#1c1a18'],'runner'),
  cloth:(s,[x,y,z])=>roll(s,[x,y,z],0.7,0.09,['#d8d2bd','#a3271c','#d8d2bd'],'checks'),
  thermos,glasses,
  // Folded in three with the face of the tiger on top, each fold round where it looks at the customers.
  blanket:(s,[x,y,z])=>{ for (let i=0;i<3;i++) { const long = 0.42-0.012*i, up = y+0.028+0.054*i; s.box('tiger',[x+0.012,up,z],[0.27,0.053,long]); s.bar('tiger',[x-0.123,up,z-long/2],[x-0.123,up,z+long/2],0.053,'#ffffff','tube'); } },
  kilo:(s,[x,y,z])=>{ for (const d of [-0.1,0,0.1]) packet(s,[x,y,z+d],[0.07,0.15,0.085],'#e6e0cf','#2f5f86'); }
};
// The radio that Pavel Ivanovici gives away: chrome, a grille, blue tape where it was dropped, and an aerial, pulled out as far as `aerial` says, 0 to 1. It needs the shapes of fittings.js, and a material for its `scale`.
export function portable(stock,aerial = 1) {
  const chrome = '#b4b4ad', soot = '#1b1a18';
  stock.add('casing','polish',[0,0,0],[1,1,1],'#4a2a1a');
  for (const e of [-1,1]) stock.box('paint',[e*0.11,0.003,0],[0.03,0.006,0.06],soot);
  stock.box('enamel',[0,0.103,0.0435],[0.282,0.18,0.003],'#cfc7b0'); stock.box('scale',[0,0.163,0.0455],[0.262,0.044,0.003]);
  stock.box('enamel',[-0.044,0.076,0.0455],[0.174,0.106,0.003],soot); for (let k=0;k<12;k++) stock.box('metal',[-0.044,0.0275+0.0088*k,0.0475],[0.174,0.0034,0.003],chrome);
  for (const y of [0.105,0.047]) { stock.add('dial','enamel',[0.092,y,0.044],[0.9,0.7,0.9],soot,[Math.PI/2,0,0]); stock.box('metal',[0.092,y+0.01,0.063],[0.003,0.014,0.001],chrome); }
  stock.box('enamel',[0.128,0.1865,0],[0.05,0.0375,0.0885],'#2c5c8c');
  for (const e of [-1,1]) stock.bar('metal',[e*0.12,0.195,0],[e*0.112,0.235,0],0.009,chrome,'tube'); stock.bar('leather',[-0.115,0.236,0],[0.115,0.236,0],0.018,'#4b2f26','tube');
  const [x,y] = [-0.135-0.12*aerial,0.2+0.32*aerial]; stock.bar('metal',[-0.135,0.2,-0.03],[x,y,-0.03],0.005,chrome,'tube'); stock.add('ball','metal',[x,y+0.002,-0.03],[0.01,0.01,0.01],chrome);
}
