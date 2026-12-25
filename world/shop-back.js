// The store behind the counter, as far as one sees into it through its open door. Nobody but Iurii goes in, so it has no floor plan of its own: only what is seen from the hall (shop-plan.js has the place).
// Its one bulb is not a light of the scene, or it would shine through the wall: the paint in here glows by how near the bulb is.
import { crate } from './props.js';
import { SHOP } from './power.js';
import { seeded } from './geom.js';
import { paper, can } from './shop-clutter.js';
import { carton } from './carton.js';
import { ROOM, STORE, BACKDOOR } from './shop-plan.js';

const { left:L,right:R,far:F,near:N,bulb } = STORE, Y = ROOM.height, H = 2.7;
export const BULBLIGHT = `{ vec3 way = vec3(${bulb.map(v=>v.toFixed(2)).join()})-vSpot; float off = length(way); glow += paint*vec3(1.0,0.7,0.4)*0.95*max(0.0,power[${SHOP}])*(0.18+0.82*max(0.0,dot(normalize(vOut),way/off)))/(0.45+off*off*0.55); }`;

export function store(to) {
  const { stock } = to, pick = seeded(33), midX = (L+R)/2, midZ = (F+N)/2, shelf = R-0.24; stock.at(0,0,0,Y);
  stock.box('white',[midX,-0.05,midZ],[R-L+0.2,0.1,N-F],'#7d786c'); stock.box('white',[midX,H+0.05,midZ],[R-L,0.1,N-F],'#b9b3a2');
  stock.box('white',[R+0.05,H/2,midZ],[0.1,H,N-F],'#aaa48f'); for (const z of [F-0.05,N+0.05]) stock.box('white',[midX,H/2,z],[R-L,H,0.1],'#aaa48f');
  stock.bar('metal',[bulb[0],H,bulb[2]],[bulb[0],2.27,bulb[2]],0.012,'#1c1a18'); stock.add('ball','lamp',[bulb[0],bulb[1]-Y,bulb[2]],[0.07,0.085,0.07]);
  // The leaf of its door, wide open against the shelves, on the side where the counter is.
  stock.add('plainLeaf','doorpaint',[L+0.4,0.01,BACKDOOR-0.41],[1,1,1],'#cfc8b4'); stock.add('leverRight','metal',[L+0.08+0.65,1.02,BACKDOOR-0.39],[1,1,1],'#a9a293');
  // Iron shelves with what the shop will never run out of.
  for (const z of [17.5,18.85,20.2]) for (const e of [-1,1]) stock.box('metal',[shelf+0.2*e,1.05,z],[0.035,2.1,0.035],'#5c6a63');
  for (const y of [0.2,0.72,1.24,1.76]) { stock.box('metal',[shelf,y,18.85],[0.44,0.025,2.74],'#66756d'); for (let z=17.72;z<20;) { const d = 0.3+0.2*pick(), h = 0.2+0.18*pick(); if (pick()<0.72) { carton(stock,[shelf+0.02,y+0.013,z+d/2],[0.36,h,d-0.03],0.12*(pick()-0.5),pick()<0.5 ? '#a98658' : '#8f7048'); } else for (let k=0;k<d-0.09;k+=0.105) for (const up of [0,0.09]) can(stock,shelf-0.08,y+0.013+up,z+0.05+k); z += d; } }
  paper(to,[shelf-0.23,1.36,19.52],[0.36,0.15],['VARZĂ DE MARE','48 buc.'],{ turn:-Math.PI/2,tone:'#c9ab74',head:1.1 }); paper(to,[shelf-0.23,0.33,19.45],[0.36,0.15],['VARZĂ DE MARE','1989'],{ turn:-Math.PI/2,tone:'#c9ab74',head:1.1 });
  // Where Iurii sits when nobody sees him: a table with an oilcloth, tea, his padded coat on a nail.
  const tz = 21.35; stock.box('wood',[R-0.35,0.72,tz],[0.6,0.03,0.95],'#8c7050'); stock.box('enamel',[R-0.35,0.738,tz],[0.62,0.008,0.97],'#9a3b30'); for (const a of [-1,1]) for (const b of [-1,1]) stock.box('wood',[R-0.35+0.26*a,0.36,tz+0.42*b],[0.045,0.72,0.045],'#7a5f42');
  stock.add('kettle','enamel',[R-0.3,0.744,tz-0.24],[1,1,1],'#4a6f8f'); stock.add('top','enamel',[R-0.3,0.877,tz-0.24],[1,1,1],'#4a6f8f'); stock.add('grip','enamel',[R-0.3,0.844,tz-0.24],[1,1,1],'#22211f',[0,0.6,0]); stock.add('mug','enamel',[R-0.5,0.744,tz],[1,1,1],'#e6e0cf'); stock.box('white',[R-0.4,0.748,tz+0.25],[0.28,0.006,0.38],'#c9c3b2',[0,0.3,0]);
  stock.box('wood',[R-0.85,0.44,tz],[0.32,0.03,0.32],'#8c7050'); for (const a of [-1,1]) for (const b of [-1,1]) stock.box('wood',[R-0.85+0.13*a,0.215,tz+0.13*b],[0.035,0.43,0.035],'#7a5f42');
  stock.box('wood',[R-0.012,1.72,tz],[0.024,0.09,0.8],'#7a5f42'); for (const e of [-0.28,0,0.28]) stock.bar('metal',[R,1.72,tz+e],[R-0.08,1.74,tz+e],0.012,'#8d8d86');
  stock.add('ball','fur',[R-0.09,1.62,tz-0.28],[0.16,0.18,0.36],'#4b5240'); stock.box('fur',[R-0.09,1.2,tz-0.28],[0.13,0.82,0.4],'#4b5240'); for (const e of [-1,1]) stock.bar('fur',[R-0.09,1.58,tz-0.28+0.17*e],[R-0.1,1.0,tz-0.28+0.23*e],0.11,'#434a39','tube'); stock.add('ball','fur',[R-0.1,1.72,tz+0.28],[0.2,0.14,0.24],'#3a2f26');
  // Milk churns, a sack trolley with empty crates, and the large scales on the floor.
  for (const [x,z] of [[47,21.75],[47.35,22.05]]) { stock.add('tube','metal',[x,0.24,z],[0.32,0.48,0.32],'#a3a59f'); stock.add('cone','metal',[x,0.535,z],[0.32,0.11,0.32],'#a3a59f'); stock.add('tube','metal',[x,0.62,z],[0.2,0.09,0.2],'#8d8f89'); for (const y of [0.05,0.44]) stock.add('tube','metal',[x,y,z],[0.33,0.02,0.33],'#777973'); }
  for (const [y,r] of [[0,0.05],[0.33,-0.06],[0.66,0.1]]) crate(stock,46.75,y,18.55,r);
  stock.box('metal',[47.7,0.08,20.05],[0.5,0.09,0.6],'#4f5f58'); stock.box('metal',[47.7,0.6,20.32],[0.1,1,0.07],'#4f5f58'); stock.bar('metal',[47.42,1.08,20.32],[47.98,1.08,20.32],0.03,'#a9a9a2');
}
