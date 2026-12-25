// The machines of the shop that are too round for boxes: the till that is shut and the cooler that cools nothing (shop.js). The scales have a file of their own.
import * as THREE from 'three';
import { skin, soft, joined } from './fittings.js';
import { COOLER } from './shop-plan.js';

// The till from the side, from its back at the customers over the display and down the keys: how far from its middle, and how high.
const SIDE = [[-0.2,0.095],[-0.2,0.2],[-0.17,0.352],[-0.152,0.37],[-0.062,0.37],[-0.04,0.352],[-0.02,0.245],[0.185,0.14],[0.2,0.122],[0.2,0.095]], KEYS = Math.atan2(0.105,0.205), LEAN = Math.atan2(0.03,0.152);
const outline = points => { const s = new THREE.Shape(); points.forEach(([x,y],i)=>s[i ? 'lineTo' : 'moveTo'](x,y)); s.closePath(); return s; };
const slab = (points,wide,e) => new THREE.ExtrudeGeometry(outline(points),{ depth:wide-2*e,bevelSize:e,bevelThickness:e,bevelSegments:2 }).translate(0,0,e-wide/2);
// The glass of the cooler bends over the goods, and its cheeks with it.
const OVER = 0.76, BEND = [0.44,0.445], CHEEK = [[0.45,OVER-0.04],[0.45,1.2],...Array.from({ length:13 },(_,i)=>[-BEND[0]*Math.sin(i*Math.PI/24),OVER+BEND[1]*Math.cos(i*Math.PI/24)]),[-BEND[0],OVER-0.04]];

export const FURNITURE = {
  till:()=>slab(SIDE,0.42,0.007).rotateY(-Math.PI/2),drawer:skin([[0,0.214,0.2,0.015],[0.005,0.22,0.206,0.015],[0.082,0.22,0.206,0.015],[0.087,0.214,0.2,0.015]]),
  chest:joined([soft(COOLER.d,0.62,COOLER.w,0.035,0.014),0,0.41],...[-1,1].map(e=>[()=>slab(CHEEK,0.034,0.006),0,0,e*(COOLER.w/2-0.017)])),
  bend:()=>new THREE.CylinderGeometry(1,1,1,16,1,true,Math.PI,Math.PI/2).rotateX(Math.PI/2)
};

// Its back is to the customers. `x` is its middle on a table that is `on` high, and Iurii would stand at +z.
export function till(stock,x,on) {
  const part = (kind,dx,y,z,size,tone,tilt = 0) => stock.box(kind,[x+dx,on+y,z],size,tone,[tilt,0,0]), dark = '#15181a';
  stock.add('drawer','shell',[x,on+0.004,0],[1,1,1],'#66736b'); stock.add('till','shell',[x,on,0],[1,1,1],'#96a196'); part('steel',0,0.05,0.21,[0.12,0.016,0.016],'#a3adb1'); part('metal',0.16,0.05,0.207,[0.014,0.014,0.004],dark);
  // What it shows is off, on both sides.
  part('metal',0,0.282,-0.185,[0.3,0.084,0.01],dark,LEAN); part('metal',0,0.3,-0.03,[0.3,0.07,0.008],dark,-0.19);
  for (let n=0;n<5;n++) for (const [u,v,w,h] of [[0,0.024,0.02,0.004],[0,-0.024,0.02,0.004],[-0.012,0.012,0.004,0.02],[0.012,0.012,0.004,0.02],[-0.012,-0.012,0.004,0.02],[0.012,-0.012,0.004,0.02]]) part('enamel',0.1-0.05*n+u,0.282+v*Math.cos(LEAN),-0.1905+v*Math.sin(LEAN),[w,h,0.001],'#33423a',LEAN);
  for (let i=0;i<6;i++) part('metal',-0.1,0.118+0.011*i,-0.2075,[0.16,0.005,0.002],dark);
  for (let i=0;i<6;i++) for (let j=0;j<4;j++) { const z = 0.018+0.045*j, wide = i===5 && j===3; if (i===5 && j===2) continue; stock.add('tube','enamel',[x-0.155+0.06*i,on+0.256-(z+0.02)*Math.tan(KEYS),z],[0.034,0.024,wide ? 0.05 : 0.034],i===5 ? '#a3271c' : i===4 ? '#38505f' : '#e6e0cf',[KEYS,0,0]); }
  // The end of the last receipt.
  part('metal',-0.13,0.377,-0.105,[0.09,0.006,0.02],dark); part('white',-0.13,0.395,-0.1,[0.062,0.045,0.001],'#e8e1cc',0.25); part('white',-0.13,0.425,-0.083,[0.062,0.03,0.001],'#e8e1cc',0.8);
}
// It looks along -x at the hall.
export function cooler(stock) {
  const { d:deep,w:wide } = COOLER, front = -deep/2, paint = '#d8d8cf', steel = '#a3adb1', tube = (y,x,thick,kind,tone) => stock.bar(kind,[x,y,-wide/2+0.03],[x,y,wide/2-0.03],thick,tone,'tube');
  stock.box('metal',[0.03,0.05,0],[deep-0.1,0.1,wide-0.08],'#2c2b29'); stock.add('chest','shell',[0,0,0],[1,1,1],paint);
  // The grille of its motor, a stripe, and the steel around the edge.
  stock.box('metal',[front-0.001,0.25,0.27],[0.006,0.2,0.86],'#101213'); for (let i=0;i<8;i++) stock.box('metal',[front-0.007,0.166+0.024*i,0.27],[0.012,0.007,0.86],'#a5a59c',[0,0,-0.5]);
  stock.box('enamel',[front,0.54,0],[0.006,0.045,wide-0.08],'#2f5f86'); stock.box('steel',[front-0.002,0.69,0],[0.014,0.05,wide-0.075],steel);
  // Inside: an empty tray, a wire shelf, the price tags, and a tube that is out.
  stock.box('steel',[0,0.735,0],[deep-0.07,0.03,wide-0.07],steel); for (const x of [front+0.045,deep/2-0.045]) stock.box('steel',[x,0.755,0],[0.012,0.03,wide-0.07],steel);
  stock.box('shell',[deep/2-0.03,0.97,0],[0.05,0.5,wide-0.03],paint); for (const x of [0.17,0.28,0.39]) tube(0.99,x,0.007,'metal','#9d9d95'); for (let i=0;i<30;i++) { const z = (i/29-0.5)*(wide-0.1); stock.bar('metal',[0.155,0.994,z],[0.4,0.994,z],0.0035,'#9d9d95'); }
  for (let i=0;i<3;i++) { const x = -0.16+0.1*(i%2), z = -wide/2+0.3+0.5*i; stock.box('white',[x,0.805,z],[0.004,0.07,0.11],'#e8e1cc',[0,0,-0.3]); stock.box('metal',[x+0.012,0.757,z],[0.05,0.01,0.07],'#8d8d86'); }
  stock.box('shell',[deep/4-0.015,1.216,0],[deep/2+0.01,0.034,wide],paint); tube(1.207,-0.012,0.036,'steel',steel); tube(1.18,0.05,0.026,'enamel','#8f918c');
  stock.add('bend','clear',[0,OVER,0],[BEND[0]-0.006,BEND[1]-0.006,wide-0.07],'#a9b5b5');
}
