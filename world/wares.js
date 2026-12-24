// The goods of chapter 2 as things, for the shelves of the shop and for flat 79. Each stands on the point it is given; `stock` may be of any place that has enamel and metal.
const blend = (x,y,z) => (dx,dy,dz) => [x+dx,y+dy,z+dz];
// A Chinese thermos, as in every kitchen: red, with peonies, and a cup for a lid.
export function thermos(stock,[x,y,z]) {
  const at = blend(x,y,z), tube = (up,w,h,tone,kind = 'enamel') => stock.add('tube',kind,at(0,up,0),[w,h,w],tone);
  tube(0.012,0.124,0.024,'#a9a9a2','metal'); tube(0.135,0.118,0.23,'#a3231d'); tube(0.256,0.122,0.014,'#a9a9a2','metal'); tube(0.275,0.1,0.028,'#a3231d'); tube(0.318,0.084,0.066,'#b9b9b2','metal'); tube(0.353,0.074,0.006,'#8d8d86','metal');
  for (let i=0;i<4;i++) { const t = 0.5+i*Math.PI/2, up = 0.13+0.045*(i%2), on = (across,rise,size,tone) => stock.add('ball','enamel',at(0.058*Math.sin(t+across/0.058),up+rise,0.058*Math.cos(t+across/0.058)),[size,size,0.008],tone,[0,t+across/0.058,0]);
    for (const [u,v] of [[-0.03,-0.022],[0.032,-0.018],[-0.026,0.03]]) on(u,v,0.026,'#2f6b3c'); for (let k=0;k<6;k++) on(0.016*Math.cos(k*1.05),0.016*Math.sin(k*1.05),0.024,k%2 ? '#f0b9c0' : '#f6dcd8'); on(0,0,0.02,'#dd6f86'); }
  for (const [from,to] of [[[0.058,0.09],[0.1,0.11]],[[0.1,0.11],[0.1,0.21]],[[0.1,0.21],[0.058,0.23]]]) stock.bar('enamel',at(from[0],from[1],0),at(to[0],to[1],0),0.014,'#1d1b19');
}
// Rolled up, as a carpet is carried: `long` across, with its stripes showing at the end.
const roll = (stock,[x,y,z],long,thick,tones) => tones.forEach((tone,i)=>stock.bar('enamel',[x,y+thick/2,z-long/2-0.002*i],[x,y+thick/2,z+long/2+0.002*i],thick*(1-i/tones.length),tone,'tube'));
const packet = (stock,[x,y,z],[w,h,d],tone,band) => { stock.box('enamel',[x,y+h/2,z],[w,h,d],tone); stock.box('enamel',[x,y+h*0.55,z],[w+0.002,h*0.34,d+0.002],band); };

// What stands on the shelves for each thing one can still buy, by its id in goods.js. The tin has its place in shop.js.
export const WARES = {
  carpet:(s,[x,y,z])=>roll(s,[x,y,z],1.2,0.2,['#7a1f1c','#c8a25a','#7a1f1c','#1f2a44']),
  runner:(s,[x,y,z])=>roll(s,[x,y,z],0.62,0.15,['#a3271c','#2f6b4a','#e0c274','#1c1a18']),
  cloth:(s,[x,y,z])=>roll(s,[x,y,z],0.7,0.09,['#d8d2bd','#a3271c','#d8d2bd']),
  thermos,
  // Folded, with what is to be seen of the tiger.
  blanket:(s,[x,y,z])=>{ for (let i=0;i<3;i++) s.box('enamel',[x,y+0.03+0.055*i,z],[0.3,0.05,0.42-0.012*i],['#8a4a1c','#c8731f','#d08432'][i]); for (let i=0;i<7;i++) s.box('enamel',[x-0.02,y+0.166,z-0.16+0.053*i],[0.2-0.05*(i%3),0.004,0.016],'#1c130d',[0,0.3*(i%2 ? 1 : -1),0]); for (let i=0;i<8;i++) s.box('enamel',[x-0.151,y+0.086,z-0.17+0.049*i],[0.003,0.046,0.012],'#1c130d',[0.25*(i%2 ? 1 : -1),0,0]); },
  kilo:(s,[x,y,z])=>{ for (const d of [-0.1,0,0.1]) packet(s,[x,y,z+d],[0.07,0.15,0.085],'#e6e0cf','#2f5f86'); },
  coffee:(s,[x,y,z])=>{ for (const d of [-0.05,0.05]) { s.add('tube','enamel',[x,y+0.06,z+d],[0.08,0.12,0.08],'#5a2b18'); s.add('tube','enamel',[x,y+0.06,z+d],[0.081,0.04,0.081],'#d9a441'); s.add('tube','metal',[x,y+0.121,z+d],[0.082,0.006,0.082],'#a9a9a2'); } },
  // In the carton they crossed the ocean in.
  legs:(s,[x,y,z])=>{ for (const [d,up] of [[-0.02,0],[0.02,0.17]]) { s.box('enamel',[x,y+up+0.082,z+d],[0.27,0.16,0.4],'#b08a5a'); s.box('enamel',[x,y+up+0.11,z+d],[0.272,0.045,0.402],'#274b86'); s.box('enamel',[x,y+up+0.066,z+d],[0.272,0.022,0.402],'#b3261e'); s.box('enamel',[x,y+up+0.163,z+d],[0.05,0.003,0.402],'#d8c79a'); } },
  oil:(s,[x,y,z])=>{ for (const d of [-0.09,0,0.09]) { s.add('tube','enamel',[x,y+0.1,z+d],[0.075,0.2,0.075],'#c9992e'); s.add('tube','enamel',[x,y+0.235,z+d],[0.03,0.07,0.03],'#c9992e'); s.add('tube','metal',[x,y+0.274,z+d],[0.034,0.014,0.034],'#a9a9a2'); s.box('enamel',[x-0.037,y+0.1,z+d],[0.004,0.08,0.05],'#e6e0cf'); } },
  pasta:(s,[x,y,z])=>{ for (const d of [-0.12,0,0.12]) packet(s,[x,y,z+d],[0.06,0.22,0.11],'#8fa6b4','#d9b45a'); }
};
