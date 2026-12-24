// The inside of the shop, a room of its own in the middle of the building that district.js puts up. What stands where is in shop-plan.js.
// One bulb, shelves with whatever the queue has left on them, a pyramid of seaweed that nobody has ever touched, and a cat on the scales.
import * as THREE from 'three';
import { Stock, surface } from './stock.js';
import { board, font } from './board.js';
import { DOORWAY, streetFrame, streetLeaf } from './doors.js';
import { ROOM, COUNTER, TILL, SHELF, SOAKED, inShop } from './shop-plan.js';
import { DOOR } from './race-plan.js';
import { GOODS } from './goods.js';
import { WARES } from './wares.js';

export const BULB = [43.2,ROOM.height+2.35,17.6], WINDOW = [40.2,ROOM.height+1.75,15.2];
// A tin of condensed milk, blue and white and with a dent, standing on y. `Stock` may be of any place.
export function tin(stock,[x,y,z],kind = 'enamel') {
  stock.add('tube',kind,[x,y+0.042,z],[0.075,0.08,0.075],'#e6e4da'); for (const up of [0.018,0.066]) stock.add('tube',kind,[x,y+up,z],[0.0765,0.016,0.0765],'#2456a6');
  for (const up of [0.002,0.083]) stock.add('tube','metal',[x,y+up,z],[0.079,0.004,0.079],'#a9a9a2');
}
// A curled up cat, asleep: the back, the haunch, the head on its paws and the tail around it all.
function cat(stock,[x,y,z]) {
  const fur = '#6b655c', dark = '#4b4640', lump = (at,size,tone = fur,turn) => stock.add('ball','fur',[x+at[0],y+at[1],z+at[2]],size,tone,turn);
  lump([0,0.07,0],[0.3,0.19,0.36]); lump([0.03,0.085,-0.08],[0.24,0.19,0.2]); lump([-0.09,0.06,0.11],[0.15,0.115,0.13]); lump([-0.13,0.022,0.03],[0.07,0.045,0.13],'#cfc9bd'); lump([-0.15,0.05,0.115],[0.055,0.045,0.06],'#cfc9bd');
  for (const e of [-1,1]) stock.add('ear','fur',[x-0.08,y+0.132,z+0.112+0.04*e],[0.035,0.06,0.05],dark,[0.35*e,0,0.12]);
  for (let i=0;i<9;i++) { const a = -2.6+0.24*i; lump([0.155*Math.cos(a)-0.01,0.024,0.185*Math.sin(a)],[0.055,0.045,0.055],i%2 ? dark : fur); }
}

export function buildShop(scene,bag) {
  const { left:L,right:R,far:F,near:N,height:Y,tall:H } = ROOM, root = new THREE.Group(); root.name = 'shop'; root.visible = false; scene.add(root);
  const inside = options => surface({ indoor:true,...options }), both = name => ({ map:name+'.jpg',normal:name+'_nor.jpg' });
  const stock = new Stock({
    // Oil paint to the shoulder, whitewash above, and a line between them, as in every shop, school and hospital.
    wall:inside({ ...both('beige_wall_001'),size:1.8,rough:0.8,age:`float line = ${(Y+1.55).toFixed(2)}+0.004*grain(at*7.0); if (vSpot.y<line) { paint *= vec3(0.36,0.56,0.52); rough = 0.4; } if (abs(vSpot.y-line)<0.014) paint *= 0.4; paint *= 0.78+0.3*cloud(at*1.6); paint *= 1.0-0.4*smoothstep(${(Y+0.35).toFixed(2)},${Y.toFixed(2)},vSpot.y);` }),
    white:inside({ ...both('beige_wall_001'),size:1.8,rough:0.95,age:'paint *= 0.75+0.3*cloud(at*1.3);' }),
    floor:inside({ ...both('patterned_terracotta_tiling'),size:1.3,rough:0.45,age:'paint *= photoMean*(0.75+0.4*cloud(at*1.1));' }),
    wood:inside({ ...both('walnut_veneer'),size:1.1,rough:0.5,age:'paint *= 0.75+0.35*cloud(at*2.2);' }),
    enamel:inside({ rough:0.25,age:'paint *= 0.88+0.16*cloud(at*5.0);' }),metal:inside({ rough:0.35,metal:0.45,age:'paint *= 0.75+0.35*grain(at*30.0);' }),
    doorpaint:inside({ rough:0.5,age:'paint *= 0.8+0.25*cloud(at*3.0);' }),fur:inside({ rough:1,age:'paint *= 0.55+0.45*grain(at*vec2(90.0,420.0))+0.35*cloud(at*vec2(9.0,38.0));' }),
    // Tin cans with a green label. The day behind the panes, and the bulb.
    can:inside({ rough:0.3,age:'float label = step(0.2,vFace.y)*step(vFace.y,0.8)*step(abs(vOut.y),0.5); paint = mix(vec3(0.42,0.42,0.4),vec3(0.05,0.17,0.1)+vec3(0.42,0.36,0.2)*step(0.42,vFace.y)*step(vFace.y,0.6),label); shine = 0.4*(1.0-label);' }),
    day:inside({ rough:0.2,age:'glow = mix(vec3(0.62,0.7,0.76),vec3(0.02,0.03,0.05),dusk)*(0.75+0.35*cloud(at*2.0)); paint *= 0.1;' }),
    lamp:inside({ rough:0.4,age:'glow = vec3(1.0,0.74,0.42)*6.0;' })
  },{ ...DOORWAY,ear:()=>new THREE.ConeGeometry(0.5,1,4) }), midZ = (F+N)/2, midX = (L+R)/2, white = '#d9d3c3';
  stock.at(0,0,0,Y);
  // The room.
  stock.box('floor',[midX,-0.05,midZ],[R-L,0.1,N-F]); stock.box('white',[midX,H+0.05,midZ],[R-L+0.2,0.1,N-F+0.2],'#cfcabd');
  for (const z of [F-0.05,N+0.05]) stock.box('wall',[midX,H/2,z],[R-L+0.2,H,0.1]); stock.box('wall',[R+0.05,H/2,midZ],[0.1,H,N-F]); stock.box('wall',[L-0.05,H/2,midZ],[0.1,H,N-F]);
  // The windows have bars, as from outside.
  for (const [z,w] of [[15.1,2.9],[23,1.5]]) {
    stock.box('day',[L+0.005,1.82,z],[0.01,1.75,w]); for (const s of [-1,1]) { stock.box('doorpaint',[L+0.02,1.82,z+s*w/2],[0.06,1.85,0.07],white); stock.box('doorpaint',[L+0.02,1.82+s*0.89,z],[0.06,0.07,w],white); }
    stock.box('doorpaint',[L+0.09,0.9,z],[0.24,0.04,w+0.1],white); for (let b=0.19;b<w;b+=0.19) stock.bar('metal',[L+0.03,0.95,z-w/2+b],[L+0.03,2.68,z-w/2+b],0.016,'#8d897e');
  }
  // The street door, seen from behind.
  stock.at(L+0.06,DOOR.z,Math.PI/2,Y); const pane = (at,[w,h,d]) => stock.box('day',at,[w,h,d]);
  stock.box('day',[0,2.65,-0.03],[1.9,0.36,0.02]); streetFrame(stock,[0,0,0],0.97,2.32,white); for (const s of [-1,1]) streetLeaf(stock,s,[0.97*s,0.02,0],white,pane,'shop');
  stock.at(0,0,0,Y);
  // The counter, with a flap at its end, and the shelves behind it. They are not empty: there is paper on them.
  const top = 0.98, { x:cx,z:cz,w:cw,d:cd } = COUNTER; stock.box('doorpaint',[cx,top/2-0.03,cz],[cw-0.08,top-0.06,cd-0.06],'#6f8a86'); stock.box('wood',[cx,top-0.02,cz],[cw+0.04,0.04,cd],'#9a7a55');
  for (let i=1;i<6;i++) stock.box('doorpaint',[cx-cw/2+0.03,top/2-0.03,cz-cd/2+i*cd/6],[0.03,top-0.12,0.05],'#5d7773');
  for (const y of [0.35,0.85,1.35,1.85,2.3]) { stock.box('wood',[SHELF.x-0.02,y,SHELF.z],[SHELF.w,0.03,SHELF.d],'#8c7050'); stock.box('white',[SHELF.x-0.225,y-0.03,SHELF.z],[0.004,0.09,SHELF.d],'#d8d2bd'); }
  for (let i=0;i<=4;i++) stock.box('wood',[SHELF.x-0.02,1.17,SHELF.z+(i/4-0.5)*SHELF.d],[SHELF.w,2.34,0.03],'#8c7050');
  // On the counter: the pyramid, the scales with the cat, the abacus and the notebook of who owes what.
  for (let n=5,y=top;n>0;n--,y+=0.09) for (let i=0;i<n;i++) for (let j=0;j<n;j++) stock.add('tube','can',[cx+0.104*(i-(n-1)/2),y+0.045,14.1+0.104*(j-(n-1)/2)],[0.1,0.088,0.1]);
  for (const z of [13.75,14.3,14.9]) for (const y of [0.865,1.365]) for (let i=0;i<2;i++) stock.add('tube','can',[SHELF.x-0.05,y+0.045,z+0.12*i],[0.1,0.088,0.1]);
  const sz = 18.55; stock.box('enamel',[cx+0.02,top+0.07,sz],[0.36,0.14,0.42],'#cfd3cf'); stock.box('metal',[cx-0.02,top+0.17,sz],[0.4,0.02,0.44],'#b5b5ae'); stock.box('enamel',[cx+0.24,top+0.3,sz],[0.07,0.6,0.32],'#cfd3cf'); stock.add('tube','enamel',[cx+0.2,top+0.44,sz],[0.26,0.012,0.26],'#f1efe6',[0,0,Math.PI/2]); stock.box('metal',[cx+0.19,top+0.48,sz],[0.004,0.1,0.006],'#a3271c');
  cat(stock,[cx-0.02,top+0.18,sz]);
  const az = 16.55, frame = '#6a3d22'; for (const s of [-1,1]) { stock.box('wood',[cx,top+0.012,az+s*0.17],[0.26,0.024,0.018],frame); stock.box('wood',[cx+s*0.13,top+0.012,az],[0.018,0.024,0.35],frame); }
  for (let r=0;r<7;r++) { const x = cx-0.105+0.035*r; stock.bar('metal',[x,top+0.016,az-0.17],[x,top+0.016,az+0.17],0.003,'#a9a9a2'); for (let b=0;b<10;b++) stock.add('ball','wood',[x,top+0.018,az-0.15+0.017*b+(b>=(r*3+4)%9 ? 0.13 : 0)],[0.028,0.024,0.014],b===4 || b===5 ? '#2a1c14' : '#c08a4c'); }
  stock.box('enamel',[cx-0.03,top+0.008,17.85],[0.21,0.016,0.3],'#2d3a5a',[0,0.25,0]); stock.box('white',[cx-0.03,top+0.018,17.85],[0.2,0.006,0.29],'#e8e1cc',[0,0.25,0]);
  // The till, on a desk of its own.
  const { x:tx,z:tz,w:tw,d:td } = TILL, desk = 0.82; stock.box('doorpaint',[tx,desk/2,tz],[tw,desk,td],'#6f8a86'); stock.box('wood',[tx,desk+0.015,tz],[tw+0.06,0.03,td+0.06],'#9a7a55');
  stock.box('enamel',[tx+0.4,desk+0.16,tz],[0.44,0.26,0.42],'#7f8a80'); stock.box('enamel',[tx+0.4,desk+0.36,tz-0.05],[0.36,0.16,0.14],'#6d776e'); stock.box('metal',[tx+0.4,desk+0.36,tz-0.122],[0.26,0.07,0.006],'#15181a');
  for (let i=0;i<4;i++) for (let j=0;j<4;j++) stock.add('tube','enamel',[tx+0.28+0.07*i,desk+0.3,tz+0.03+0.045*j],[0.034,0.03,0.034],j===3 ? '#a3271c' : '#e6e0cf');
  // The bulb on its wire.
  stock.bar('metal',[BULB[0],H,BULB[2]],[BULB[0],2.42,BULB[2]],0.012,'#1c1a18'); stock.add('tube','metal',[BULB[0],2.42,BULB[2]],[0.045,0.07,0.045],'#1c1a18'); stock.add('ball','lamp',[BULB[0],2.35,BULB[2]],[0.075,0.09,0.075]);
  for (const x of [tx-0.62,tx+0.62]) stock.bar('metal',[x,H,tz-0.1],[x,2.36,tz-0.1],0.008,'#1c1a18');
  board({ scene:root,stock },[tx,2.2,tz-0.1],[1.4,0.34],(c,w,h)=>{ c.fillStyle = '#2d4a6d'; c.fillRect(0,0,w,h); c.fillStyle = '#e4dfd0'; c.font = font(h*0.68); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CASA',w/2,h*0.55,w*0.8); },{ turn:Math.PI });
  stock.build(root);
  // What came on the lorry, each thing for as long as nobody has it.
  const spots = { tin_taken:[1.365,17],carpet:[1.865,14.3],runner:[1.865,15.7],cloth:[1.865,17.1],kilo:[1.365,15.6],coffee:[1.365,16.1],thermos:[1.365,18],blanket:[1.865,18.5],legs:[0.865,17.1],oil:[0.865,15.7],pasta:[0.865,18.7] };
  const wares = GOODS.map(({ id,left })=>{ const g = new THREE.Group(), one = new Stock(stock.materials), [y,z] = spots[id]; one.at(0,0,0,Y); (WARES[id] ?? tin)(one,[SHELF.x-0.1,y,z]); one.build(g); root.add(g); return { g,id,left }; });
  // Whoever was out in the rain stands in a puddle of their own. Nothing dries here.
  const water = new THREE.MeshStandardMaterial({ color:'#0d0b0a',roughness:0.06,transparent:true,opacity:0.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2 }), drops = SOAKED.map(name=>{
    const m = new THREE.Mesh(new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),water); m.scale.set(0.5,1,0.38); m.position.y = Y+0.004; m.receiveShadow = true; m.userData.name = name; root.add(m); return m;
  });
  root.add(bag);
  // `story` is what has happened, and `people` are the bodies of folk.js.
  return { root,show(story,people) {
    for (const { g,id,left } of wares) g.visible = story.has(left) && !story.has(id);
    bag.visible = !story.has('served'); bag.position.set(44.35,Y+0.42,17.05); bag.rotation.y = 1.4;
    for (const m of drops) { const at = [...people].find(o=>o.here && o.person.name===m.userData.name && inShop(o.at))?.at; m.visible = !!at; if (at) m.position.set(at.x,m.position.y,at.z); }
  } };
}
