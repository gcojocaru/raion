// What the years and the people have added to the buildings: the yellow gas pipe, the vents of the cellars, what hangs and stands on the open balconies, and what has been left by the garages and the bins.
// Use only pairs of a shape and a material that the yard draws anyway: such a piece costs its triangles, while every new pair is one more draw, and one in the shadow. Everything has seeds of its own, and none of the blocks looks different for it.
import { BASE, FLOOR } from './stair-plan.js';
import { seeded } from './geom.js';

const GAS = '#b99a2b', RED = ['#8f1d12','#a32616','#7a1a10'], ENAMEL = ['#c9cdd0','#6f8a9a','#8d9a7c','#a9a79e'];
// On an open balcony, `z` is its front and `y` its floor. What does not fit above the rail hangs outside.
const THINGS = {
  // Peppers on a thread, to dry.
  peppers(stock,x,y,z,pick) { for (let s=0;s<3;s++) { const a = x-0.9+0.16*s, long = 5+Math.floor(4*pick()); stock.bar('tar',[a,y+2.62,z-0.16],[a,y+2.55-0.085*long,z-0.16],0.008,'#4a3a2a'); for (let k=0;k<long;k++) for (const side of [-1,1]) stock.box('paint',[a+0.028*side,y+2.54-0.085*k,z-0.16+0.02*(pick()-0.5)],[0.036,0.1,0.03],RED[Math.floor(3*pick())],[0.3*(pick()-0.5),pick(),0.5*side]); } },
  onions(stock,x,y,z,pick) { for (let s=0;s<2;s++) { const a = x+0.75+0.2*s; stock.bar('wood',[a,y+2.62,z-0.16],[a,y+1.75,z-0.16],0.022,'#a08c5e'); for (let k=0;k<7;k++) stock.add('thin','oldpaint',[a+0.045*(k%2 ? 1 : -1),y+2.42-0.1*k,z-0.15],[0.085,0.075,0.085],['#b07a3c','#a8693a','#c0a070'][Math.floor(3*pick())],[0.4*pick(),pick(),0.3]); } },
  skis(stock,x,y,z) { for (const s of [0,0.1]) { stock.box('paint',[x+0.95+s,y+1.42,z-0.42],[0.07,2.05,0.02],'#8d3a2c',[-0.12,0,0.03]); stock.bar('metal',[x+0.72+s,y+0.1,z-0.4],[x+0.78+s,y+1.75,z-0.3],0.014,'#a7a59c'); } },
  basin(stock,x,y,z,pick) { const c = ENAMEL[Math.floor(4*pick())], a = x-0.7+1.4*pick(); stock.add('cone','oldpaint',[a,y+0.62,z+0.075],[0.5,0.13,0.5],c,[Math.PI/2,0,0]); stock.add('tube','oldpaint',[a,y+0.62,z+0.016],[0.54,0.014,0.54],'#3b5470',[Math.PI/2,0,0]); },
  sled(stock,x,y,z) { for (const s of [-0.17,0.17]) { stock.bar('metal',[x+s,y+0.12,z+0.13],[x+s,y+1.02,z+0.13],0.02,'#8a8880'); for (const h of [0.3,0.78]) stock.bar('metal',[x+s,y+h,z+0.02],[x+s,y+h,z+0.13],0.016,'#8a8880'); } for (let k=0;k<4;k++) stock.box('wood',[x-0.1+0.067*k,y+0.56,z+0.035],[0.05,0.72,0.018],['#a8543a','#b59a45'][k%2]); },
  flowers(stock,x,y,z,pick) { const a = x+0.5*(pick()-0.5); stock.box('wood',[a,y+1.27,z+0.02],[1,0.17,0.19],'#6f5638'); for (let k=0;k<9;k++) { const b = a-0.42+0.105*k, h = 0.12+0.22*pick(); stock.bar('wood',[b,y+1.35,z+0.02],[b+0.14*(pick()-0.5),y+1.35+h,z+0.02+0.1*(pick()-0.5)],0.009,'#6b5a35'); if (pick()<0.4) stock.box('roof',[b,y+1.37+h,z+0.03],[0.05,0.045,0.05],'#8c6a2f',[pick(),pick(),0]); } },
  // The front half of a bicycle.
  wheel(stock,x,y,z) {
    const at = (k,r) => [x-0.55+r*Math.cos(k*Math.PI/7),y+1.38+r*Math.sin(k*Math.PI/7),z-0.24]; for (let k=0;k<14;k++) stock.bar('tar',at(k,0.33),at(k+1,0.33),0.032,'#23211f'); for (let k=0;k<7;k++) stock.bar('metal',at(k,0.32),at(k+7,0.32),0.006,'#a7a59c');
    stock.bar('oldpaint',[x-0.55,y+1.38,z-0.2],[x-0.3,y+1.9,z-0.24],0.028,'#3e5f78'); stock.bar('oldpaint',[x-0.32,y+1.84,z-0.24],[x+0.4,y+1.78,z-0.3],0.03,'#3e5f78'); stock.bar('oldpaint',[x-0.34,y+1.74,z-0.24],[x+0.25,y+1.2,z-0.3],0.03,'#3e5f78'); stock.bar('metal',[x-0.3,y+1.96,z-0.04],[x-0.28,y+1.96,z-0.5],0.022,'#a7a59c'); stock.box('tar',[x+0.44,y+1.86,z-0.3],[0.24,0.05,0.13],'#23211f');
  },
  broom(stock,x,y,z) { stock.bar('wood',[x+0.98,y+0.2,z-0.3],[x+1.06,y+1.75,z-0.2],0.024,'#a08c5e'); for (let k=0;k<7;k++) stock.bar('wood',[x+1.06,y+1.7,z-0.2],[x+0.98+0.033*k,y+2.14-0.01*(k-3)**2,z-0.2+0.03*(k%3-1)],0.024,['#8d7440','#7a6236'][k%2]); },
  // What does not fit into the refrigerator, or is all there is in place of one.
  net(stock,x,y,z,pick) { const a = x+1.1; stock.bar('tar',[a,y+1.95,z+0.1],[a,y+1.62,z+0.1],0.008,'#77705f'); stock.box('roof',[a,y+1.48,z+0.1],[0.17,0.26,0.15],['#9c8a68','#a39a86','#8d6f5c'][Math.floor(3*pick())],[0.1,pick(),0.12]); }
};
const NAMES = Object.keys(THINGS);
// Which it is goes by its number, so that nobody has the same as next door or upstairs. A third has nothing.
export function aired(stock,x,y,z,bay,floor,pick) { const thing = THINGS[NAMES[(bay*4+floor*7+Math.floor(3*pick()))%NAMES.length]]; if (pick()<0.66) thing(stock,x,y,z,pick); }

// The front of a whole block. `plan` says what is in each bay (blocks.js). A tower has no gas: from ten floors on one cooks with electricity.
export function front(stock,{ long,face,floors,plan,bay,pick }) {
  const bays = Math.round(long/bay), high = BASE+FLOOR-0.2, z = face+0.1, end = long/2-0.75, gas = floors<10, pipe = (a,b,r) => stock.bar('oldpaint',a,b,r,GAS);
  // It comes out of the ground at one end, runs above the windows of the ground floor and over the porches, and goes up beside the kitchens.
  if (gas) {
    pipe([-end,0,z],[-end,high,z],0.075); pipe([-end,high,z],[end-1.5,high,z],0.065); stock.box('oldpaint',[-end+0.02,1.25,z+0.05],[0.46,0.62,0.24],'#a98d2c'); stock.box('paint',[-end+0.02,1.36,z+0.172],[0.24,0.09,0.004],'#8f1d12'); stock.bar('oldpaint',[-end,0.72,z+0.05],[-end+0.2,0.72,z+0.07],0.03,'#8f1d12');
  }
  for (let b=0;b<bays;b++) {
    const kind = plan[b%plan.length], x = (b+0.5)*bay-long/2;
    if (gas && b%2) stock.box('metal',[x,high-0.03,face+0.05],[0.04,0.12,0.12],'#5d5a52');
    if (kind==='S') {
      // An iron to scrape the mud of the yard off one's boots.
      const a = x+1.5, d = face+2.45; for (const s of [-0.17,0.17]) stock.box('metal',[a+s,0.08,d],[0.02,0.17,0.03],'#4a4640'); stock.box('metal',[a,0.155,d],[0.36,0.035,0.008],'#5b564d'); stock.box('roof',[a+0.02,0.012,d+0.07],[0.4,0.024,0.13],'#4a3a29',[0,0.2,0]);
    } else {
      if (b%3!==1) { stock.box('tar',[x+0.5,0.42,face+0.004],[0.5,0.24,0.012],'#0b0a09'); for (let k=0;k<4;k++) stock.box('metal',[x+0.33+0.115*k,0.42,face+0.014],[0.014,0.24,0.012],'#6a665d'); }
      if (gas && kind==='W' && plan[(b+1)%plan.length]!=='W') {
        // Before the last kitchen it gets thinner.
        const a = x+(plan[(b+1)%plan.length]==='S' ? -1 : 1)*(bay/2-0.17), top = BASE+(floors-1)*FLOOR+0.6; if (a>end-1.4) continue; pipe([a,high,z-0.02],[a,top,z-0.02],0.042); for (let f=1;f<floors;f++) pipe([a,BASE+f*FLOOR+0.6,z-0.02],[a,BASE+f*FLOOR+0.6,face-0.02],0.03);
      }
    }
  }
}

// `roofs` are the tops of the garages, as in district.js: the door of each is 20 cm before it.
export function leftBehind({ stock,solids,roofs }) {
  const pick = seeded(88); stock.at();
  // One door has been the goal since the garages stand.
  const [x,,z] = roofs[2], at = z-0.2-0.042; for (const s of [-1.12,1.12]) stock.box('oldpaint',[x+s,0.95,at],[0.09,1.86,0.006],'#c9c4b6'); stock.box('oldpaint',[x,1.88,at],[2.33,0.09,0.006],'#c9c4b6');
  // Between two of the doors a canister, beside the tyres (places.js), and planks.
  const [a,,b] = roofs[1]; stock.box('oldpaint',[a-0.72,0.2,b-0.5],[0.34,0.4,0.15],'#56603f',[0,0.3,0]); stock.box('metal',[a-0.72,0.425,b-0.5],[0.18,0.03,0.03],'#56603f',[0,0.3,0]);
  const [c,,d] = roofs[5]; for (let k=0;k<4;k++) stock.box('wood',[c+1.42+0.05*k,1.02,d-0.47-0.05*k],[0.17,2.1+0.15*pick(),0.028],['#7d6a4c','#8a7654','#6c5a40'][k%3],[0.2+0.03*k,0,0.04*(pick()-0.5)]);
  // By the bins: a television that shows nothing any more, boxes that came with something from abroad, a chair on three legs.
  stock.at(43,37.4,-2.7); stock.box('wood',[0,0.27,0],[0.68,0.5,0.42],'#5a3b22'); stock.box('tar',[-0.08,0.29,0.212],[0.44,0.36,0.01],'#0d0f10'); stock.box('metal',[0.24,0.29,0.214],[0.13,0.38,0.012],'#8b877b'); for (const y of [0.4,0.31]) stock.add('thin','metal',[0.24,y,0.225],[0.05,0.02,0.05],'#3a3833',[Math.PI/2,0,0]); solids.push({ x:43,z:37.4,w:0.7,d:0.45,turn:-2.7 });
  stock.at(33.4,37.7,0.4); stock.box('roof',[0,0.2,0],[0.62,0.4,0.46],'#7b6143',[0,0.1,0]); stock.box('roof',[0.1,0.53,0.02],[0.42,0.26,0.36],'#8a6e4c',[0.05,0.5,0.03]); for (const s of [-1,1]) stock.box('roof',[0.1+0.24*s,0.69,0.02],[0.16,0.008,0.34],'#8a6e4c',[0.05,0.5,-0.6*s]); solids.push({ x:33.4,z:37.7,w:0.7,d:0.55,turn:0.4 });
  stock.at(42.6,36,0.7); stock.box('wood',[0,0.3,0],[0.4,0.03,0.38],'#6b4326',[0.5,0,0.28]); stock.box('wood',[-0.02,0.5,-0.24],[0.38,0.42,0.025],'#6b4326',[0.5,0,0.28]); for (const [u,w] of [[-0.17,0.15],[0.16,0.16],[0.15,-0.17]]) stock.bar('wood',[u,0.29,w],[u+0.06,0.02,w+0.2],0.03,'#5c3a21');
}
