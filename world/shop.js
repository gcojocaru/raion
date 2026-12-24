// The inside of the shop, a room of its own that is built when one first goes in. The building as one sees it from the street is in district.js, and what stands where in shop-plan.js.
// One bulb, shelves with whatever the queue has left on them, a pyramid of seaweed that nobody has ever touched, and a cat on the scales.
import * as THREE from 'three';
import { Stock, surface } from './stock.js';
import { board, font } from './board.js';
import { DOORWAY, streetFrame, streetLeaf } from './doors.js';
import { crate } from './props.js';
import { ROOM, BULB, WINDOWS, LOW, TOP, COUNTER, FLAP, TILL, SHELF, RACK, COOLER, CRATES, BACKDOOR, WC, SOAKED, inShop, SPOTS } from './shop-plan.js';
import { DOOR } from './race-plan.js';
import { GOODS } from './goods.js';
import { WARES } from './wares.js';
import { seeded } from './geom.js';
import { FITTINGS } from './fittings.js';
import { SHOP } from './power.js';
import { clutter, paper } from './shop-clutter.js';
import { store, BULBLIGHT } from './shop-back.js';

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

export function buildShop(bag) {
  const { left:L,right:R,far:F,near:N,height:Y,tall:H } = ROOM, root = new THREE.Group(); root.name = 'shop'; root.visible = false;
  const inside = options => surface({ indoor:true,...options }), both = name => ({ map:name+'.jpg',normal:name+'_nor.jpg' });
  const looks = {
    // Oil paint to the shoulder, whitewash above, and a line between them, as in every shop, school and hospital. The paint has chipped where things bump into it, and under the ceiling and above the floor it is damp.
    wall:{ ...both('beige_wall_001'),size:1.8,rough:0.8,age:`float line = ${(Y+1.55).toFixed(2)}+0.004*grain(at*7.0), up = vSpot.y-${Y.toFixed(2)}; vec3 bare = paint; if (vSpot.y<line) { paint *= vec3(0.36,0.56,0.52); rough = 0.4; } if (abs(vSpot.y-line)<0.014) paint *= 0.4; paint *= 0.78+0.3*cloud(at*1.6); paint *= 1.0-0.4*smoothstep(0.35,0.0,up);
      float chip = cloud(at*4.0+3.1)+0.12*smoothstep(1.1,0.1,up); if (vSpot.y<line) { paint = mix(paint,bare*vec3(0.62,0.58,0.5),smoothstep(0.70,0.72,chip)); rough = mix(rough,0.95,smoothstep(0.70,0.72,chip)); paint *= 1.0-0.22*smoothstep(0.02,0.0,abs(chip-0.695)); }
      float damp = cloud(vec2(at.x*0.8,at.y*0.35)+11.0)+0.35*smoothstep(${(H-0.9).toFixed(2)},${H.toFixed(2)},up); paint *= mix(vec3(1.0),vec3(0.8,0.71,0.55),smoothstep(0.64,0.85,damp)); paint *= 1.0-0.25*smoothstep(0.5,0.8,grain(vec2(at.x*9.0,at.y*0.5)))*smoothstep(${(H-1.3).toFixed(2)},${H.toFixed(2)},up);` },
    white:{ ...both('beige_wall_001'),size:1.8,rough:0.95,age:'paint *= 0.75+0.3*cloud(at*1.3);' },
    // Water has come through more than once, and each time left a brown edge.
    ceiling:{ ...both('beige_wall_001'),size:1.8,rough:0.95,age:'float wet1 = cloud(at*0.55+4.0); paint *= 0.72+0.3*cloud(at*1.3); paint *= mix(vec3(1.0),vec3(0.8,0.7,0.52),smoothstep(0.56,0.62,wet1)); paint *= 1.0-0.3*smoothstep(0.025,0.0,abs(wet1-0.58)); float crack = abs(grain(at*0.55+20.0)+0.12*cloud(at*6.0)-0.56); paint *= 1.0-0.35*smoothstep(0.0025,0.0,crack)*smoothstep(0.45,0.6,cloud(at*0.7+31.0));' },
    // Worn pale from the door to the counter and along it, with the mud of this morning on top.
    floor:{ ...both('patterned_terracotta_tiling'),size:1.3,rough:0.45,age:`paint *= photoMean*(0.75+0.4*cloud(at*1.1)); float path = max(smoothstep(0.9,0.2,abs(vSpot.x-${(COUNTER.x-0.75).toFixed(2)})),smoothstep(1.1,0.2,abs(vSpot.z-${(DOOR.z-0.3).toFixed(2)}))); paint = mix(paint,vec3(dot(paint,vec3(0.4)))*vec3(1.15,1.0,0.85),0.3*path*cloud(at*3.0));
      float mud = smoothstep(0.35,0.75,cloud(at*2.6)+0.45*smoothstep(3.4,0.3,distance(vSpot.xz,vec2(${L.toFixed(2)},${DOOR.z.toFixed(2)})))+0.12*path-0.1); paint = mix(paint,vec3(0.075,0.055,0.038)*(0.7+0.6*grain(at*26.0)),0.75*mud); rough = mix(rough,0.22+0.5*cloud(at*5.0),mud);` },
    wood:{ ...both('walnut_veneer'),size:1.1,rough:0.5,age:'paint *= 0.75+0.35*cloud(at*2.2);' },
    enamel:{ rough:0.25,age:'paint *= 0.88+0.16*cloud(at*5.0);' },metal:{ rough:0.35,metal:0.45,age:'paint *= 0.75+0.35*grain(at*30.0);' },
    doorpaint:{ rough:0.5,age:'paint *= 0.8+0.25*cloud(at*3.0); float worn = cloud(at*vec2(13.0,6.0)+9.0); paint = mix(paint,paint*0.45+vec3(0.1,0.08,0.055),0.8*smoothstep(0.74,0.77,worn));' },fur:{ rough:1,age:'paint *= 0.55+0.45*grain(at*vec2(90.0,420.0))+0.35*cloud(at*vec2(9.0,38.0));' },
    // Tin cans with a green label. Glass that was last washed for the first of May. The day behind a drawn curtain, and the bulb.
    can:{ rough:0.3,age:'float label = step(0.2,vFace.y)*step(vFace.y,0.8)*step(abs(vOut.y),0.5); paint = mix(vec3(0.42,0.42,0.4),vec3(0.05,0.17,0.1)+vec3(0.42,0.36,0.2)*step(0.42,vFace.y)*step(vFace.y,0.6),label); shine = 0.4*(1.0-label);' },
    bottle:{ rough:0.12,metal:0.1,age:'glow = paint*0.3*(1.0-dusk); paint = mix(paint,vec3(0.6),step(abs(vFace.y-0.42),0.16)*step(0.3,length(vOut.xz)));' },
    glassware:{ rough:0.1,metal:0.1 },
    clear:{ transparent:true,depthWrite:false,opacity:0.1,rough:0.08,age:'float streak = cloud(at*vec2(9.0,1.6)); diffuseColor.a *= 0.4+1.3*streak*streak; paint *= 0.6;' },
    day:{ rough:0.9,age:'float fold = 0.8+0.2*sin(at.x*38.0+3.0*sin(at.x*5.0)); glow = mix(vec3(0.62,0.7,0.76),vec3(0.02,0.03,0.05),dusk)*fold*(0.6+0.35*cloud(at*1.3)); paint *= 0.1;' },
    lamp:{ rough:0.4,age:'glow = vec3(1.0,0.74,0.42)*6.0*max(0.0,power['+SHOP+']);' }
  };
  // The same paint twice: in the store the light of its own bulb is added (shop-back.js).
  const painted = more => new Stock(Object.fromEntries(Object.entries(looks).map(([name,look])=>[name,inside({ ...look,age:(look.age ?? '')+more })])),{ ...FITTINGS,...DOORWAY,ear:()=>new THREE.ConeGeometry(0.5,1,4) });
  const stock = painted(''), back = painted(BULBLIGHT), midZ = (F+N)/2, midX = (L+R)/2, white = '#d9d3c3'; stock.materials.clear.userData.noShadow = true;
  stock.at(0,0,0,Y);
  // The room.
  stock.box('floor',[midX,-0.05,midZ],[R-L,0.1,N-F]); stock.box('ceiling',[midX,H+0.05,midZ],[R-L+0.2,0.1,N-F+0.2],'#cfcabd');
  for (const z of [F-0.05,N+0.05]) stock.box('wall',[midX,H/2,z],[R-L+0.2,H,0.1]);
  // The wall behind the counter, with the way to the store in it.
  const open = [BACKDOOR-0.375,BACKDOOR+0.375], over = 2.04; for (const [z0,z1,y] of [[F,open[0],0],[open[1],N,0],[...open,over]]) stock.box('wall',[R+0.05,(y+H)/2,(z0+z1)/2],[0.1,H-y,z1-z0]);
  stock.at(R,BACKDOOR,-Math.PI/2,Y); stock.add('casing75','doorpaint',[0,0,0],[1,1,1],white); for (const e of [-1,1]) stock.box('doorpaint',[0.372*e,over/2,-0.05],[0.012,over,0.11],white); stock.box('doorpaint',[0,over,-0.05],[0.75,0.012,0.11],white); stock.box('wood',[0,0.01,-0.05],[0.75,0.03,0.12],'#6b5238');
  // The other door is shut, and stays so.
  stock.at(WC,N,Math.PI,Y); stock.add('casing75','doorpaint',[0,0,0],[1,1,1],white); stock.box('fur',[0,1.02,0],[0.76,2.04,0.004],'#0d0b09'); stock.add('bathLeaf','doorpaint',[0,0.01,0.004],[1,1,1],'#c4bfae'); stock.add('leverLeft','metal',[0.29,1.02,0.022],[1,1,1],'#a9a293'); stock.at(0,0,0,Y);
  // The front wall, plastered between the openings, with a wide board under each window.
  const X0 = L-0.25, low = LOW-Y, top = TOP-Y, plaster = (z0,z1,y0,y1) => stock.box('wall',[(X0+L)/2,(y0+y1)/2,(z0+z1)/2],[L-X0,y1-y0,z1-z0]), seen = WINDOWS.filter(([z])=>z<N), holes = [...seen.map(([z,w])=>[z-w/2,z+w/2]),[DOOR.z-1,DOOR.z+1]].sort((a,b)=>a[0]-b[0]);
  plaster(F,N,top,H); [...holes,[N]].forEach(([z],i)=>plaster(i ? holes[i-1][1] : F,z,0,top)); stock.box('floor',[(X0+L)/2,-0.05,DOOR.z],[L-X0,0.1,2]);
  for (const [z,w] of seen) { plaster(z-w/2,z+w/2,0,low); stock.box('doorpaint',[L-0.03,low+0.015,z],[0.34,0.04,w+0.1],white); }
  // In them the curtain, the frame, and the two shelves of bottles that one knows from the street. Over the shut door is glass as well.
  const pick = seeded(17);
  for (const [z,y,w,h] of [...seen.map(([z,w])=>[z,(low+top)/2,w,top-low]),[DOOR.z,(top+2.4)/2,2,top-2.4]]) {
    const x = X0+0.03, post = (at,wide,tall,up = y) => stock.box('doorpaint',[x+0.02,up,at],[0.05,tall,wide],white); stock.box('day',[x-0.02,y,z],[0.01,h,w]);
    for (const s of [-1,1]) { post(z+s*(w/2-0.028),0.056,h); post(z,w,0.056,y+s*(h/2-0.028)); } for (let at=0.72;at<w-0.1;at+=1.45) post(z+w/2-at,0.07,h);
    if (w>2) for (let r=0;r<2;r++) {
      const on = low+0.12+0.78*r; stock.box('wood',[X0+0.13,on,z],[0.12,0.03,w-0.15],'#a78358');
      for (let b=0.2-w/2;b<w/2-0.15;b+=0.11+0.035*pick()) if (pick()<0.88) {
        const c = ['#2f4a24','#5a3310','#c9d2cc','#7a1f14','#d2a23c','#16351f'][Math.floor(pick()*6)], tall = 0.24+0.1*pick(); stock.add('tube','bottle',[X0+0.13,on+0.015+tall/2,z+b],[0.075,tall,0.075],c); stock.add('tube','bottle',[X0+0.13,on+0.075+tall,z+b],[0.028,0.12,0.028],c);
      }
    }
  }
  const pane = (at,[w,h,d]) => stock.box('day',at,[w,h,d]); stock.at(X0+0.12,DOOR.z,Math.PI/2,Y); streetFrame(stock,[0,0,0],0.97,2.32,white); for (const s of [-1,1]) streetLeaf(stock,s,[0.97*s,0.02,0],white,pane,'shop');
  stock.at(0,0,0,Y);
  // The counter, with a flap at its end, and the shelves behind it. They are not empty: there is paper on them.
  const desktop = 0.98, { x:cx,z:cz,w:cw,d:cd } = COUNTER; stock.box('doorpaint',[cx,desktop/2-0.03,cz],[cw-0.08,desktop-0.06,cd-0.06],'#6f8a86'); stock.box('wood',[cx,desktop-0.02,cz],[cw+0.04,0.04,cd],'#9a7a55');
  for (let i=1;i<8;i++) stock.box('doorpaint',[cx-cw/2+0.03,desktop/2-0.03,cz-cd/2+i*cd/8],[0.03,desktop-0.12,0.05],'#5d7773');
  for (const y of [0.35,0.85,1.35,1.85,2.3]) { stock.box('wood',[SHELF.x-0.02,y,SHELF.z],[SHELF.w,0.03,SHELF.d],'#8c7050'); stock.box('white',[SHELF.x-0.225,y-0.03,SHELF.z],[0.004,0.09,SHELF.d],'#d8d2bd'); }
  for (let i=0;i<=5;i++) stock.box('wood',[SHELF.x-0.02,1.17,SHELF.z+(i/5-0.5)*SHELF.d],[SHELF.w,2.34,0.03],'#8c7050');
  // On the counter: the pyramid, the scales with the cat, the abacus and the notebook of who owes what.
  for (let n=5,y=desktop;n>0;n--,y+=0.09) for (let i=0;i<n;i++) for (let j=0;j<n;j++) stock.add('tube','can',[cx+0.104*(i-(n-1)/2),y+0.045,14.1+0.104*(j-(n-1)/2)],[0.1,0.088,0.1]);
  for (const [y,...at] of [[0.865,12.45,13.1,13.75,14.3,14.9],[1.365,12.45,13.1]]) for (const z of at) for (let i=0;i<2;i++) stock.add('tube','can',[SHELF.x-0.05,y+0.045,z+0.12*i],[0.1,0.088,0.1]);
  const sz = 18.55; stock.box('enamel',[cx+0.02,desktop+0.07,sz],[0.36,0.14,0.42],'#cfd3cf'); stock.box('metal',[cx-0.02,desktop+0.17,sz],[0.4,0.02,0.44],'#b5b5ae'); stock.box('enamel',[cx+0.24,desktop+0.3,sz],[0.07,0.6,0.32],'#cfd3cf'); stock.add('tube','enamel',[cx+0.2,desktop+0.44,sz],[0.26,0.012,0.26],'#f1efe6',[0,0,Math.PI/2]); stock.box('metal',[cx+0.19,desktop+0.48,sz],[0.004,0.1,0.006],'#a3271c');
  cat(stock,[cx-0.02,desktop+0.18,sz]);
  const az = 16.55, frame = '#6a3d22'; for (const s of [-1,1]) { stock.box('wood',[cx,desktop+0.012,az+s*0.17],[0.26,0.024,0.018],frame); stock.box('wood',[cx+s*0.13,desktop+0.012,az],[0.018,0.024,0.35],frame); }
  for (let r=0;r<7;r++) { const x = cx-0.105+0.035*r; stock.bar('metal',[x,desktop+0.016,az-0.17],[x,desktop+0.016,az+0.17],0.003,'#a9a9a2'); for (let b=0;b<10;b++) stock.add('ball','wood',[x,desktop+0.018,az-0.15+0.017*b+(b>=(r*3+4)%9 ? 0.13 : 0)],[0.028,0.024,0.014],b===4 || b===5 ? '#2a1c14' : '#c08a4c'); }
  stock.box('enamel',[cx-0.03,desktop+0.008,17.85],[0.21,0.016,0.3],'#2d3a5a',[0,0.25,0]); stock.box('white',[cx-0.03,desktop+0.018,17.85],[0.2,0.006,0.29],'#e8e1cc',[0,0.25,0]);
  // The flap, and the till in its booth, behind glass. From inside it one looks along +z.
  stock.box('wood',[FLAP.x,desktop-0.02,FLAP.z],[FLAP.w,0.035,FLAP.d-0.03],'#8a6b48'); for (const e of [-0.2,0.2]) stock.box('metal',[FLAP.x+e,desktop,FLAP.z-FLAP.d/2],[0.05,0.006,0.09],'#8d8d86');
  const { x:tx,z:tz,w:td,d:tw } = TILL, glass = desktop+0.86; stock.at(tx,tz,Math.PI/2,Y); stock.box('doorpaint',[0,desktop/2-0.03,0],[tw-0.02,desktop-0.06,td-0.06],'#6f8a86'); stock.box('wood',[0,desktop-0.02,0],[tw,0.04,td+0.04],'#9a7a55');
  for (const x of [-tw/2+0.02,0.1,0.52,tw/2-0.02]) stock.box('wood',[x,(desktop+glass)/2,-td/2+0.02],[0.04,glass-desktop,0.04],'#7a5636'); stock.box('wood',[0,glass,-td/2+0.02],[tw,0.05,0.05],'#7a5636'); stock.box('wood',[0.31,desktop+0.34,-td/2+0.02],[0.42,0.03,0.04],'#7a5636');
  for (const [x,y,w,h] of [[-0.34,(desktop+glass)/2,0.84,glass-desktop-0.05],[0.31,desktop+0.6,0.38,0.49],[0.65,(desktop+glass)/2,0.22,glass-desktop-0.05]]) stock.box('clear',[x,y,-td/2+0.02],[w,h,0.006],'#a9b5b5');
  stock.box('wood',[tw/2-0.02,(desktop+glass)/2,td/2-0.02],[0.04,glass-desktop,0.04],'#7a5636'); stock.box('wood',[tw/2-0.02,glass,0],[0.04,0.05,td],'#7a5636'); stock.box('clear',[tw/2-0.02,(desktop+glass)/2,0],[0.006,glass-desktop-0.05,td-0.08],'#a9b5b5');
  stock.box('enamel',[-0.3,desktop+0.13,0.03],[0.44,0.26,0.42],'#7f8a80'); stock.box('enamel',[-0.3,desktop+0.33,-0.02],[0.36,0.16,0.14],'#6d776e'); stock.box('metal',[-0.3,desktop+0.33,0.052],[0.26,0.07,0.006],'#15181a'); stock.box('metal',[-0.3,desktop+0.33,-0.092],[0.26,0.07,0.006],'#15181a');
  for (let i=0;i<4;i++) for (let j=0;j<4;j++) stock.add('tube','enamel',[-0.42+0.07*i,desktop+0.27,0.09+0.045*j],[0.034,0.03,0.034],j===3 ? '#a3271c' : '#e6e0cf');
  // Receipts on their spike, and a dish for the change.
  stock.bar('metal',[0.14,desktop,0.05],[0.14,desktop+0.17,0.05],0.004,'#a9a9a2'); for (let i=0;i<9;i++) stock.box('white',[0.14,desktop+0.012+0.009*i,0.05],[0.06,0.002,0.09],'#e8e1cc',[0,0.7*i,0]); stock.add('tube','enamel',[0.31,desktop+0.008,-0.17],[0.17,0.016,0.17],'#5a3310');
  paper({ scene:root,stock },[-0.34,desktop+0.5,-td/2+0.012],[0.44,0.24],['Casa-i închisă','Plătiți la Iurii'],{ turn:Math.PI });
  // Before the wall next to the door a rack for bread, bare at this hour, and in the corner a cooler that cools nothing, with its price tags. Each looks along its own -z or -x.
  const { x:rx,z:rz,w:rd,d:rw } = RACK, { x:ox,z:oz,w:od,d:ow } = COOLER; stock.at(rx,rz,-Math.PI/2,Y);
  for (const e of [-1,0,1]) stock.box('wood',[e*(rw/2-0.02),0.95,0],[0.04,1.9,rd],'#8c7050');
  for (const y of [0.3,0.75,1.2,1.65]) { for (let i=0;i<5;i++) stock.box('wood',[0,y+0.02*i,-rd/2+0.05+i*(rd-0.1)/4],[rw-0.06,0.02,0.055],'#a5825a'); stock.box('wood',[0,y+0.03,-rd/2],[rw,0.07,0.02],'#8c7050'); }
  stock.at(ox,oz,-Math.PI/2,Y); stock.box('metal',[0.03,0.05,0],[ow-0.1,0.1,od-0.06],'#4c4b47'); stock.box('enamel',[0,0.42,0],[ow,0.64,od],'#d8d8cf'); stock.box('metal',[-ow/2-0.004,0.66,0],[0.01,0.05,od],'#a9a9a2');
  stock.box('metal',[0,0.76,0],[ow-0.12,0.03,od-0.1],'#8f918d'); stock.box('enamel',[ow/2-0.05,0.97,0],[0.1,0.46,od],'#d8d8cf'); stock.box('enamel',[0.2,1.21,0],[ow-0.4,0.04,od],'#d8d8cf');
  for (const e of [-1,1]) stock.box('enamel',[0.1,0.97,e*(od/2-0.015)],[ow-0.25,0.46,0.03],'#d8d8cf');
  stock.box('clear',[-0.33,0.97,0],[0.006,0.5,od-0.06],'#a9b5b5',[0,0,-0.45]); for (let i=0;i<3;i++) stock.box('white',[-0.12+0.1*(i%2),0.81,-od/2+0.3+0.5*i],[0.004,0.07,0.11],'#e8e1cc',[0,0,0.3]);
  stock.at(0,0,0,Y);
  for (const [z,y,r] of [[0,0,0.1],[0.01,0.33,-0.06]]) crate(stock,CRATES.x,y,CRATES.z+z,r+Math.PI/2);
  clutter({ scene:root,stock }); stock.at(0,0,0,Y);
  // The bulb on its wire.
  stock.bar('metal',[BULB[0],H,BULB[2]],[BULB[0],2.42,BULB[2]],0.012,'#1c1a18'); stock.add('tube','metal',[BULB[0],2.42,BULB[2]],[0.045,0.07,0.045],'#1c1a18'); stock.add('ball','lamp',[BULB[0],2.35,BULB[2]],[0.075,0.09,0.075]);
  for (const e of [-0.55,0.55]) stock.bar('metal',[tx-0.3,H,tz+e],[tx-0.3,2.36,tz+e],0.008,'#1c1a18');
  board({ scene:root,stock },[tx-0.3,2.2,tz],[1.3,0.32],(c,w,h)=>{ c.fillStyle = '#2d4a6d'; c.fillRect(0,0,w,h); c.fillStyle = '#e4dfd0'; c.font = font(h*0.68); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CASA',w/2,h*0.55,w*0.8); },{ turn:-Math.PI/2 });
  stock.build(root); store({ scene:root,stock:back }); back.build(root);
  // What came on the lorry, each thing for as long as nobody has it.
  const wares = GOODS.map(({ id,left })=>{ const g = new THREE.Group(), one = new Stock(stock.materials), [y,z] = SPOTS[id]; one.at(0,0,0,Y); (WARES[id] ?? tin)(one,[SHELF.x-0.1,y,z]); one.build(g); root.add(g); return { g,id,left }; });
  // Whoever was out in the rain stands in a puddle of their own. Nothing dries here.
  const water = new THREE.MeshStandardMaterial({ color:'#0d0b0a',roughness:0.06,transparent:true,opacity:0.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2 }), drops = SOAKED.map(name=>{
    const m = new THREE.Mesh(new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),water); m.scale.set(0.5,1,0.38); m.position.y = Y+0.004; m.receiveShadow = true; m.userData.name = name; root.add(m); return m;
  });
  root.add(bag);
  // `story` is what has happened, and `people` are the bodies of folk.js.
  return { root,wares,show(story,people) {
    for (const { g,id,left } of wares) g.visible = story.has(left) && !story.has(id);
    bag.visible = !story.has('served'); bag.position.set(43.75,Y+0.42,17.05); bag.rotation.y = 1.4;
    for (const m of drops) { const at = [...people].find(o=>o.here && o.person.name===m.userData.name && inShop(o.at))?.at; m.visible = !!at; if (at) m.position.set(at.x,m.position.y,at.z); }
  } };
}
