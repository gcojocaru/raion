// The depot of chapter 3, a room of its own that is there only while one is in it (rooms.js): three garages in one, full of boxes, and no lamp. The garages as one sees them from the yard are in props.js, and what stands where in depot-plan.js.
import * as THREE from 'three';
import { Stock, surface } from './stock.js';
import { crate, GARAGES } from './props.js';
import { CARDBOARD, carton } from './carton.js';
import { DEPOT, GATE, BAYS, ROW, STACKS, SHELVES, TYRES, BUCKET } from './depot-plan.js';
import { STREET } from './power.js';
import { seeded } from './geom.js';

const IRON = '#4b4841', TONES = ['#a98658','#957349','#b08f62','#8f7048','#a07c4e'];
export function buildDepot() {
  const { left:L,right:R,far:F,near:N,tall:H,height:Y } = DEPOT, root = new THREE.Group(), pick = seeded(29), midX = (L+R)/2, midZ = (F+N)/2; root.name = 'depot'; root.visible = false;
  const inside = options => surface({ indoor:true,...options }), both = name => ({ map:name+'.jpg',normal:name+'_nor.jpg' });
  const stock = new Stock(Object.fromEntries(Object.entries({
    // Sheet iron that was painted once, on the outside. In here it sweats: rust runs down from the roof and climbs up from the floor.
    sheet:{ map:'corrugated_iron_02.jpg',size:2.7,strength:0.85,rough:0.75,metal:0.1,age:`float up = vSpot.y, run = grain(vec2(at.x*7.0,at.y*0.35)); float rust = smoothstep(0.52,0.74,cloud(at*1.7+3.0)+0.22*smoothstep(0.7,0.0,up)+0.2*run*smoothstep(${(H-1.4).toFixed(1)},${H.toFixed(1)},up)); paint = mix(paint,vec3(0.2,0.085,0.035)*(0.5+0.9*cloud(at*11.0)),0.85*rust); rough = mix(rough,0.95,rust); paint *= 0.75+0.3*cloud(at*0.9);` },
    // Concrete with the oil of three cars that are gone, and wet where one comes in and where the roof lets the rain through.
    floor:{ map:'concrete_wall_008.jpg',size:2.3,strength:1.1,rough:0.9,age:`paint *= 0.62+0.4*cloud(at*1.3); float oil = 0.0; ${BAYS.map(x=>`oil = max(oil,smoothstep(0.75,0.1,distance(at,vec2(${x.toFixed(2)},${(F+3.3).toFixed(2)}))+0.8*(cloud(at*2.3)-0.4)));`).join(' ')} paint *= 1.0-0.72*oil; rough = mix(rough,0.35,oil);
      float damp = max(smoothstep(1.5,0.5,distance(at,vec2(${GATE.x.toFixed(2)},${F.toFixed(2)}))+0.7*(cloud(at*3.1)-0.5)),smoothstep(0.75,0.45,distance(at,vec2(${BUCKET.x.toFixed(2)},${BUCKET.z.toFixed(2)}))+0.4*(cloud(at*4.0)-0.5))); paint *= 1.0-0.5*damp; rough = mix(rough,0.12,damp);` },
    metal:{ rough:0.5,metal:0.45,age:'float rust = smoothstep(0.5,0.72,cloud(at*6.0+1.0)); paint = mix(paint*(0.75+0.35*grain(at*30.0)),vec3(0.16,0.07,0.03),0.7*rust); rough = mix(rough,0.95,rust);' },
    wood:{ ...both('walnut_veneer'),size:1.1,rough:0.85,age:'paint *= 0.6+0.4*cloud(at*2.2);' },
    rubber:{ rough:0.9,age:'paint *= 0.7+0.5*cloud(at*7.0);' },glassware:{ rough:0.12,metal:0.1 },white:{ rough:0.95,age:'paint *= 0.75+0.3*cloud(at*1.3);' },cardboard:CARDBOARD,
    water:{ rough:0.05 },
    // What comes through a crack: the day, or the lamps in the yard as long as there is power.
    street:{ rough:1,age:`paint *= 0.0; glow = mix(vec3(0.62,0.7,0.76),vec3(1.0,0.55,0.22)*0.55*max(0.0,power[${STREET}])+vec3(0.02,0.03,0.045),dusk)*(0.55+0.6*cloud(at*vec2(9.0,2.0)));` },
    sky:{ rough:1,age:'paint *= 0.0; glow = mix(vec3(0.62,0.7,0.76),vec3(0.05,0.075,0.1),dusk)*(0.5+0.6*cloud(at*vec2(2.0,9.0)));' }
  }).map(([name,look])=>[name,inside(look)])));
  for (const flat of ['street','sky']) stock.materials[flat].userData.noShadow = true;
  stock.at(0,0,0,Y); stock.box('floor',[midX,-0.05,midZ],[R-L,0.1,N-F],'#7d786e'); const tones = GARAGES.slice(2,5).map(g=>g.tone);
  // Each garage kept its own paint when the walls between them went. At the back, and around the doors, one still sees where they were.
  BAYS.forEach((x,i)=>{
    const w = i ? ROW.wide : 1.5+ROW.wide/2, left = x-ROW.wide/2, mid = i ? x : left+w/2, tone = tones[i];
    // The back wall ends a hand below the roof.
    stock.box('sheet',[mid,(H-0.09)/2,N+0.03],[w,H-0.09,0.06],tone); stock.box('sky',[mid,H-0.045,N+0.09],[w,0.09,0.01]); stock.box('sheet',[mid,H+0.03,midZ],[w,0.06,N-F+0.2],'#57534a');
    for (let z=F+0.55;z<N;z+=1.05) stock.box('metal',[mid,H-0.03,z],[w,0.05,0.05],IRON);
    for (const e of [-0.75,0.75]) stock.box('metal',[x+e,H/2,N-0.02],[0.05,H,0.04],IRON);
    // The door: two leaves in a frame of angle iron, the street in the cracks between and under them. Only the first one still opens. Across the others somebody has welded a bar.
    const { half:W,tall:T } = GATE; stock.box('sheet',[mid,(T+H)/2,F-0.03],[w,H-T,0.06],tone); for (const s of [-1,1]) { const e = s<0 ? mid-w/2 : mid+w/2, from = x+s*W; stock.box('sheet',[(e+from)/2,T/2,F-0.03],[Math.abs(e-from),T,0.06],tone); }
    stock.box('street',[x,T/2,F-0.09],[2*W,T,0.01]);
    for (const s of [-1,1]) {
      const m = x+s*(W/2+0.004), wide = W-0.02; stock.box('sheet',[m,T/2+0.008,F-0.04],[wide,T-0.05,0.03],tone);
      for (const e of [-1,1]) stock.box('metal',[m+e*(wide/2-0.025),T/2+0.008,F-0.015],[0.05,T-0.05,0.025],IRON); for (const y of [0.06,T/2,T-0.05]) stock.box('metal',[m,y,F-0.015],[wide,0.05,0.025],IRON); stock.bar('metal',[m-s*(wide/2-0.05),0.1,F-0.012],[m+s*(wide/2-0.05),T/2-0.03,F-0.012],0.03,IRON);
    }
    if (i) stock.box('metal',[x,1.35,F+0.02],[2*W+0.2,0.08,0.03],'#3a3733',[0,0,0.02*(i-1.5)]); else for (const y of [0.35,T-0.3]) stock.bar('metal',[x-0.09,y,F+0.012],[x-0.09,y+0.22,F+0.012],0.022,'#8d8d86','tube');
  });
  for (const x of [L-0.03,R+0.03]) stock.box('sheet',[x,H/2,midZ],[0.06,H,N-F+0.12],x<midX ? tones[2] : tones[0]); for (const x of [L+0.02,R-0.02]) for (let z=F+0.55;z<N;z+=1.05) stock.box('metal',[x,H/2,z],[0.04,H,0.05],IRON);
  // Where a wall was cut out: its frame, and under the roof a strip of the iron that nobody bothered with.
  for (const x of BAYS.slice(0,2).map(x=>x-ROW.wide/2)) {
    for (const z of [F+0.03,N-0.03]) stock.box('metal',[x,H/2,z],[0.07,H,0.07],IRON); stock.box('metal',[x,H-0.05,midZ],[0.06,0.07,N-F],IRON);
    for (let z=F+0.1;z<N-0.1;) { const d = 0.12+0.3*pick(), h = 0.03+0.09*pick(); stock.box('sheet',[x,H-0.08-h/2,z+d/2],[0.012,h,d-0.01],tones[0],[0.06*(pick()-0.5),0,0]); z += d; }
  }
  // The boxes, on pallets. Every heap has a height of its own, and none stands quite straight.
  for (const { x,z,w,d,h } of STACKS) {
    for (let k=0;k<Math.round(d/0.16);k++) stock.box('wood',[x,0.115,z-d/2+0.08+k*(d-0.16)/Math.max(1,Math.round(d/0.16)-1)],[w,0.022,0.1],'#8d7450'); for (const e of [-1,0,1]) stock.box('wood',[x+e*(w/2-0.05),0.052,z],[0.09,0.104,d],'#7d6644');
    const across = w>0.8 ? 2 : 1, along = Math.max(1,Math.round(d/0.58)), cw = w/across, cd = d/along;
    for (let i=0;i<across;i++) for (let j=0;j<along;j++) for (let y=0.126,top = h*(0.84+0.16*pick());;) {
      const up = 0.26+0.2*pick(); if (y+up>Math.max(top,0.6)+0.02) break;
      carton(stock,[x+(i-(across-1)/2)*cw+0.02*(pick()-0.5),y,z+(j-(along-1)/2)*cd+0.02*(pick()-0.5)],[cw-0.03-0.05*pick(),up,cd-0.03-0.06*pick()],0.09*(pick()-0.5),TONES[Math.floor(pick()*TONES.length)]); y += up+0.004;
    }
  }
  // What was here before the boxes: shelves with jars of screws, tyres that fit nothing, a ladder on the wall, crates.
  { const { x,z,w,d,h } = SHELVES; for (const a of [-1,1]) for (const b of [-1,1]) stock.box('metal',[x+a*(w/2-0.02),h/2,z+b*(d/2-0.02)],[0.035,h,0.035],IRON);
    for (const y of [0.32,0.8,1.28,h-0.02]) { stock.box('wood',[x,y,z],[w,0.025,d],'#7d6644'); for (let at=x-w/2+0.14;at<x+w/2-0.1;at+=0.13+0.12*pick()) if (pick()<0.72) { const r = 0.07+0.03*pick(), tall = 0.1+0.08*pick(), tin = pick()<0.45, deep = z+0.16*(pick()-0.5); stock.add('tube',tin ? 'metal' : 'glassware',[at,y+0.013+tall/2,deep],[r,tall,r],tin ? '#6d6a62' : '#3a3f35'); if (!tin) stock.add('tube','metal',[at,y+0.02+tall,deep],[r*0.95,0.014,r*0.95],'#8a8578'); } } }
  for (let k=0;k<4;k++) stock.add('ring','rubber',[TYRES.x+0.03*(pick()-0.5),0.09+0.17*k,TYRES.z+0.03*(pick()-0.5)],[0.6,0.6,0.62],'#1d1c1b',[Math.PI/2,0,0]);
  for (const y of [1.1,1.45]) stock.bar('wood',[L+0.09,y,F+0.7],[L+0.09,y,F+3.6],0.05,'#8d7450'); for (let k=0;k<8;k++) stock.bar('wood',[L+0.09,1.1,F+0.9+0.36*k],[L+0.09,1.45,F+0.9+0.36*k],0.032,'#a5825a');
  for (const [y,r] of [[0,0.1],[0.33,-0.05]]) crate(stock,L+0.36,y,N-0.36,r+Math.PI/2);
  // A bucket under the leak, long since full.
  stock.add('tube','metal',[BUCKET.x,BUCKET.h/2,BUCKET.z],[BUCKET.w,BUCKET.h,BUCKET.d],'#8f918d'); stock.add('tube','water',[BUCKET.x,BUCKET.h+0.001,BUCKET.z],[BUCKET.w-0.03,0.004,BUCKET.d-0.03],'#0d0f10');
  stock.build(root); return { root };
}
