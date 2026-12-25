// The open-air bazaar of the nineties: two rows of stalls made of pipes, folding beds, a car and whatever else there was, and the pavement before its gate. Where everything stands is in bazaar-plan.js, what they sell in bazaar-goods.js, and what stands around besides in bazaar-things.js.
// It asks nothing of a page and stands by itself in `root`. `buildDistrict` can give it the materials it has, and its own ground lies a hair above that of the yard.
import * as THREE from 'three';
import { Stock, surface } from './stock.js';
import { makeMaterials, groundMaterial } from './materials.js';
import { DOORWAY, streetFrame, streetLeaf } from './doors.js';
import { board, font } from './board.js';
import { crate, garages } from './props.js';
import { saloon } from './street.js';
import { weave } from './weaves.js';
import { createPuffs } from './breath.js';
import { seeded } from './geom.js';
import { flow } from './light.js';
import { STREET as LINE, SHOP } from './power.js';
import { TOP } from './seats.js';
import { GOODS, GOODS_SHAPES, GRILL } from './bazaar-goods.js';
import { DRAW, THINGS_SHAPES, sign } from './bazaar-things.js';
import { STREET, ROW, FENCE, GATE, HALL, PAVEMENT, PRESS, STALLS, SHED, LAMPS, THINGS, WIRES, SAG, at, hangs, solids } from './bazaar-plan.js';

const SIZE = 170, print = name => surface({ rough:0.95,uniforms:{ marks:{ value:weave(name) } },declare:'uniform sampler2D marks;',age:'paint = texture2D(marks,vFace).rgb*(0.75+0.3*cloud(at*3.0));' });
const more = () => ({
  enamel:surface({ rough:0.28,age:'paint *= 0.86+0.18*cloud(at*5.0);' }),
  jar:surface({ rough:0.08,metal:0.05,age:'paint *= 0.45+0.85*cloud(at*vec2(38.0,30.0));' }),
  cloth:surface({ map:'rough_linen.jpg',normal:'rough_linen_nor.jpg',size:0.35,strength:0.5,rough:1,age:'paint *= 0.62+0.6*cloud(at*vec2(11.0,4.0));' }),
  leather:surface({ map:'brown_leather.jpg',normal:'brown_leather_nor.jpg',size:0.6,strength:0.5,rough:0.42,age:'paint *= 0.6+0.7*cloud(at*vec2(9.0,5.0));' }),
  fruit:surface({ rough:0.55,age:'paint *= 0.66+0.55*cloud(vFace*5.0+vSpot.xz*31.0);' }),
  petals:surface({ rough:0.95,age:'paint *= 0.45+0.7*abs(sin(vFace.x*44.0+3.0*grain(vFace*9.0)))*(0.6+0.4*vFace.y);' }),
  newsprint:surface({ rough:0.95,age:'vec2 set = at*vec2(26.0,90.0); paint *= 1.0-0.55*step(0.5,fract(set.y))*step(0.3,hash2(floor(set*vec2(4.0,1.0))))*step(0.12,fract(at.x*7.0));' }),
  ember:surface({ rough:1,age:'float hot = smoothstep(0.42,0.75,cloud(at*31.0+vec2(0.0,now*0.05))); paint = vec3(0.03); glow = vec3(1.0,0.22,0.03)*2.2*hot;' }),
  cardboard:surface({ rough:0.95,age:'paint *= 0.72+0.4*cloud(at*2.7)+0.05*sin(at.x*900.0); paint = mix(paint,vec3(0.42,0.33,0.2),0.7*step(abs(vFace.x-0.5),0.06)*step(0.7,abs(vOut.y)));' }),
  // The checks of oilcloth, and of the bags in which everything came from Turkey.
  plaid:surface({ rough:0.36,age:'vec2 c = step(0.5,fract(at*8.5)); paint = mix(vec3(0.62,0.6,0.54),paint,0.12+0.42*(c.x+c.y)); paint *= 0.75+0.35*cloud(at*5.0);' }),
  // Canvas in stripes that has stood in many rains. The other rows of a stall have it in one colour.
  awning:surface({ rough:0.9,side:THREE.DoubleSide,age:'paint = mix(paint,vec3(0.56,0.54,0.47),step(0.5,fract(at.x*2.2))); paint *= 0.62+0.55*cloud(at*vec2(2.3,1.1)); paint *= 1.0-0.35*smoothstep(0.5,0.7,cloud(at*vec2(9.0,0.8)));' }),
  film:Object.assign(surface({ rough:0.1,transparent:true,opacity:0.24,depthWrite:false,side:THREE.DoubleSide,color:'#ffffff',age:'rough = 0.08+0.3*cloud(at*7.0); paint *= 0.4+0.9*cloud(at*vec2(6.0,3.0));' }),{ userData:{ noShadow:true } }),
  persian:print('carpet'),tiger:print('tiger'),
  // Water that stands. A mirror, which is painted: below the ground and what stands on it, above the sky, and black spots where the silver has gone. Varnished furniture, and earth from a hole.
  water:surface({ rough:0.04,metal:0.1,age:'paint *= 0.7+0.6*cloud(at*1.7);' }),mirror:surface({ rough:0.12,age:'float high = vFace.y+0.09*cloud(at*vec2(7.0,2.0)); paint = mix(vec3(0.055,0.05,0.042)*(0.6+0.8*cloud(at*vec2(9.0,3.0))),paint*(0.8+0.3*cloud(at*2.0)),smoothstep(0.42,0.56,high)); paint *= 1.0-0.7*smoothstep(0.62,0.7,cloud(at*11.0))*smoothstep(0.3,0.5,abs(vFace.x-0.5)+0.12*cloud(at*5.0));' }),polish:surface({ rough:0.24,age:'float ring = grain(vec2(at.x*26.0,at.y*1.6)); paint *= 0.62+0.6*ring; paint *= 0.85+0.25*cloud(at*3.0);' }),
  soil:surface({ map:'brown_mud_03.jpg',normal:'brown_mud_03_nor.jpg',size:0.9,strength:0.8,rough:1,age:'paint *= 0.6+0.6*cloud(at*5.0);' })
});
const SHAPES = { ...DOORWAY,...GOODS_SHAPES,...THINGS_SHAPES,
  // There are thousands of these here, and none is large.
  ball:() => new THREE.SphereGeometry(0.5,9,6),
  stud:() => { const g = new THREE.ConeGeometry(0.5,1,4,1,true).rotateX(Math.PI/2).toNonIndexed(); g.computeVertexNormals(); return g; },
  // A sheet on a slope that hangs through between its pipes.
  sag:() => { const g = new THREE.PlaneGeometry(1,1,12,8).rotateX(-Math.PI/2), p = g.attributes.position; for (let i=0;i<p.count;i++) p.setY(i,-0.09*(1-4*p.getX(i)**2)*(1-4*p.getZ(i)**2)-0.03*Math.abs(Math.sin(p.getX(i)*9))); g.computeVertexNormals(); return g; } };

export function buildBazaar(materials = makeMaterials()) {
  const root = new THREE.Group(); root.name = 'bazaar';
  const stock = new Stock({ ...materials,...more() },SHAPES), kit = { scene:root,stock }, pick = seeded(1995), plan = ways();
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(SIZE,FENCE.near+0.2-PAVEMENT.far).rotateX(-Math.PI/2).translate(0,0.004,(FENCE.near+0.2+PAVEMENT.far)/2),groundMaterial(plan.texture,SIZE)); ground.name = 'bazaar-ground'; ground.receiveShadow = true; root.add(ground);
  fences(kit); pavement(kit,pick); hall(kit); shed(stock); lights(stock);
  STALLS.forEach((s,i)=>{ stock.at(s.x,s.z,s.turn); const lay = KINDS[s.kind](kit,s,pick,i); GOODS[s.goods](stock,{ w:s.w,...lay },pick); });
  THINGS.forEach(t=>{ stock.at(t.x,t.z,t.turn); DRAW[t.kind](kit,t,pick); });
  litter(stock,pick); stock.build(root);
  const smoke = fires(root);
  // `step` is for every frame. `ground` tells how a point is paved, like that of the yard.
  return { root,solids:[...solids],ground:plan.at,step:smoke };
}

// Red for asphalt, green for worn earth, blue for slabs, as in the yard.
function ways() {
  const S = 1536, canvas = document.createElement('canvas'), ctx = canvas.getContext('2d',{ willReadFrequently:true }), k = S/SIZE; canvas.width = canvas.height = S;
  ctx.fillRect(0,0,S,S); ctx.setTransform(k,0,0,k,S/2,S/2); ctx.globalCompositeOperation = 'lighter';
  const rect = (colour,x0,z0,x1,z1,blur = 0) => { ctx.filter = blur ? `blur(${blur*k}px)` : 'none'; ctx.fillStyle = colour; ctx.fillRect(x0,z0,x1-x0,z1-z0); };
  rect('#0f0',FENCE.left,FENCE.far+0.6,33,FENCE.near-0.6,0.5); rect('#f00',FENCE.left+1.6,STREET.z-2.1,HALL.x,STREET.z+2.1,0.15); rect('#f00',GATE.x-GATE.wide/2,PAVEMENT.far,GATE.x+GATE.wide/2,STREET.z,0.15);
  rect('#00f',-SIZE/2,PAVEMENT.far,GATE.x-GATE.wide/2,FENCE.far-0.1); rect('#00f',GATE.x+GATE.wide/2,PAVEMENT.far,SIZE/2,FENCE.far-0.1); rect('#00f',SHED.left,STREET.z-ROW-1.7,SHED.right,STREET.z-ROW+0.9); rect('#00f',HALL.x-HALL.w/2-2.2,STREET.z-HALL.d/2,HALL.x,STREET.z+HALL.d/2);
  const texture = new THREE.CanvasTexture(canvas), data = ctx.getImageData(0,0,S,S).data; texture.flipY = false; texture.anisotropy = 8;
  return { texture,at(x,z) { const i = 4*(Math.round((z/SIZE+0.5)*S)*S+Math.round((x/SIZE+0.5)*S)); return [data[i]/255,data[i+1]/255,data[i+2]/255]; } };
}

// Each puts up a stall around the middle of its counter and says where the goods go: how deep and how high the top is, and where the back.
const KINDS = {
  frame(kit,{ w,cover,sign:text },pick,i) {
    const { stock } = kit, y = 0.84, back = -1.6, pipe = '#6f7a7c', high = 2.42, low = 2.16;
    for (const x of [-w/2,w/2]) { stock.bar('oldpaint',[x,0,0.42],[x,high-0.02,0.42],0.045,pipe,'tube'); stock.bar('oldpaint',[x,0,back-0.05],[x,low,back-0.05],0.045,pipe,'tube'); stock.bar('oldpaint',[x,low-0.02,back-0.15],[x,high+0.03,0.95],0.04,pipe,'tube'); stock.bar('oldpaint',[x,0.78,0.42],[x,0.78,back],0.035,pipe,'tube'); }
    for (const [up,z] of [[high+0.03,0.95],[low-0.02,back-0.12]]) stock.bar('oldpaint',[-w/2-0.1,up,z],[w/2+0.1,up,z],0.04,pipe,'tube');
    const long = 0.95-back+0.25, tilt = Math.atan2(high+0.05-low,long); stock.add('sag','awning',[0,(high+low)/2+0.05,(0.95+back-0.1)/2],[w+0.3,1,long],cover,[-tilt,0,0]); stock.box('awning',[0,high-0.06,0.985],[w+0.3,0.2,0.012],cover);
    // Every third one has film over the canvas, because the canvas leaks.
    if (i%3===0) stock.add('sag','film',[0,(high+low)/2+0.075,(0.95+back-0.1)/2],[w+0.5,1,long+0.2],'#cfd6d8',[-tilt,0,0]);
    stock.box('wood',[0,y-0.02,0],[w,0.035,0.9],'#8c7050'); stock.box('linen',[0,y+0.0,0.01],[w+0.02,0.01,0.92],'#b8b09a'); stock.box('linen',[0,y-0.3,0.465],[w+0.02,0.62,0.012],['#7d8a92','#8a7a62','#8f5a4a','#5f7260'][i%4],undefined,[i%2,0,0,0]);
    stock.box('linen',[0,1.24,back-0.02],[w-0.04,1.8,0.012],['#4a5560','#6a5a48','#5a3a38'][i%3]);
    if (text) sign(kit,text,[0,high-0.09,1.0],[Math.min(w*0.86,0.16*text.length+0.3),0.25]);
    // A bulb on the wire everybody has tapped, bags for whoever has none, and a stool on which nobody ever sits for long.
    const s = i%2 ? 1 : -1; stock.bar('tar',[0.2*s,2.36,-0.25],[0.2*s,2.02,-0.25],0.012,'#1c1b1a'); stock.add('ball','bulb',[0.2*s,1.96,-0.25],[0.075,0.1,0.075],'#fff0d2',undefined,[LINE,0,0,0]);
    bags(stock,s*(w/2+0.02),1.72,0.44,i,pick);
    stock.box('wood',[-s*(w/2-0.4),0.42,-1.2],[0.32,0.03,0.28],'#8c6d45'); for (const a of [-0.12,0.12]) for (const b of [-0.1,0.1]) stock.bar('wood',[-s*(w/2-0.4)+a*1.2,0,-1.2+b*1.2],[-s*(w/2-0.4)+a,0.41,-1.2+b],0.028,'#6a5236');
    return { d:0.9,y:y+0.006,back:back+0.02 };
  },
  counter(kit,{ w,sign:text }) { const { stock } = kit, y = 0.88; sign(kit,text,[0,2.36,1.02],[0.16*text.length+0.3,0.28]); stock.box('concrete',[0,y-0.04,0],[w,0.08,0.9],'#a39d90'); for (const x of [-w/2+0.2,w/2-0.2]) stock.box('concrete',[x,0.42,0],[0.14,0.84,0.7],'#8d887d'); stock.box('concrete',[0,0.3,-0.1],[w-0.4,0.05,0.6],'#8d887d'); return { d:0.9,y,back:-1.6 }; },
  // The folding bed on which half the city slept its guests.
  cot(kit,{ w,sign:text },pick,i) {
    const { stock } = kit, y = 0.42, pipe = '#a9a9a2'; for (const z of [-0.33,0.33]) stock.bar('metal',[-w/2,y-0.02,z],[w/2,y-0.02,z],0.028,pipe,'tube'); for (const x of [-w/2,0,w/2]) { stock.bar('metal',[x,y-0.02,-0.33],[x,y-0.02,0.33],0.028,pipe,'tube'); const lean = x ? 0 : 0.08; for (const z of [-0.33,0.33]) stock.bar('metal',[x-lean,0,z],[x,y-0.02,z],0.026,pipe,'tube'); if (x) stock.bar('metal',[x,0.02,-0.33],[x,0.02,0.33],0.026,pipe,'tube'); }
    stock.box('awning',[0,y,0],[w-0.05,0.012,0.68],['#5f7a5a','#7a5a4a'][i%2]); if (text) sign(kit,text,[0,y-0.15,0.37],[Math.min(1.5,0.13*text.length+0.2),0.25]); return { d:0.7,y:y+0.006 };
  },
  // A sheet on the ground, with a crate for whoever sits.
  ground(kit,{ w,goods,sign:text,seller }) {
    const { stock } = kit; stock.box(goods==='attic' ? 'plaid' : 'newsprint',[0,0.012,0],[w,0.008,1],goods==='attic' ? '#26407c' : '#c9c2ac',[0,0.02,0]);
    if (/sit/.test(seller[3])) { stock.box('wood',[0,0.231,-0.87],[0.46,0.462,0.36],'#8c6d45'); stock.box('linen',[0,TOP-0.01,-0.87],[0.48,0.02,0.38],'#7a3a34'); }
    if (text) { const x = w/2-0.1; stock.bar('wood',[x,0,0.38],[x,0.75,0.36],0.025,'#a5825a'); sign(kit,text,[x,0.72,0.385],[0.13*text.length+0.12,0.24]); } return { d:1,y:0.018 };
  },
  // A box of sheet iron with bars before the glass, and a hatch at the height of the belly, so that everybody has to bow.
  kiosk(kit,{ w,goods,sign:text }) {
    const { stock } = kit, tone = { money:'#4d6a80',press:'#7a3f34' }[goods] ?? '#4f6b58', front = 0.42, back = -1.6, deep = front-back, mid = (front+back)/2, side = w/2;
    stock.box('oldpaint',[0,0.46,front-0.02],[w,0.92,0.05],tone); stock.box('oldpaint',[0,2.4,front-0.02],[w,0.36,0.05],tone); for (const s of [-1,1]) { stock.box('oldpaint',[s*(side-0.02),1.29,mid],[0.05,2.58,deep],tone); stock.box('oldpaint',[s*(side-0.06),1.57,front-0.02],[0.12,1.3,0.05],tone); } stock.box('oldpaint',[0,1.29,back],[w,2.58,0.05],tone);
    stock.box('metal',[0,2.62,mid+0.12],[w+0.24,0.06,deep+0.5],'#6d6a62'); stock.box('tar',[0,1.57,-0.02],[w-0.1,1.3,0.02],'#14110f'); stock.box('wood',[0,0.94,front+0.06],[w-0.1,0.03,0.24],'#8c7050');
    for (let x=-side+0.16;x<side-0.1;x+=0.12) if (Math.abs(x)>0.17) stock.bar('oldpaint',[x,0.95,front],[x,2.2,front],0.014,'#d0cbbd'); else stock.bar('oldpaint',[x,1.24,front],[x,2.2,front],0.014,'#d0cbbd'); for (const y of [1.24,1.7,2.1]) stock.bar('oldpaint',[-side+0.1,y,front],[side-0.1,y,front],0.018,'#d0cbbd');
    // Money is changed behind a curtain. What it costs today nobody writes on the outside.
    if (goods==='money') { stock.box('linen',[0,1.74,0.3],[w-0.14,1,0.012],'#8a7a5a'); stock.box('linen',[0,1.1,0.28],[0.4,0.28,0.012],'#d8d0b8'); stock.box('metal',[0.62,1.5,front+0.02],[0.22,0.3,0.02],'#6d6a62'); }
    sign(kit,text,[0,2.4,front+0.02],[w-0.3,0.27],{ ground:'#d9d3c3',ink:goods==='packets' ? '#a3271c' : '#1f3f6a',face:px=>font(px),backed:'metal' }); for (const x of [-side,side]) stock.box('concrete',[x*0.8,0.03,mid],[0.2,0.08,deep],'#8a857a'); return { d:0.4,y:0.96 };
  },
  // A container that crossed two seas, its doors laid back along the sides.
  container(kit,{ w,sign:text },pick,i) {
    const { stock } = kit, tone = i%2 ? '#7a3a2c' : '#3f5f73', h = 2.5, front = 0.4, long = 4, mid = front-long/2;
    for (const s of [-1,1]) { stock.box('sheet',[s*(w/2-0.03),h/2+0.06,mid],[0.05,h,long],tone); stock.box('sheet',[s*(w/2+0.04),h/2+0.06,front-0.62],[0.05,h-0.1,1.2],tone); for (const z of [0.25,0.55]) stock.bar('metal',[s*(w/2+0.09),0.12,front-0.62+z-0.4],[s*(w/2+0.09),h,front-0.62+z-0.4],0.035,'#8d8d86','tube'); stock.box('oldpaint',[s*(w/2-0.06),h/2+0.06,front-0.03],[0.12,h,0.1],tone); }
    stock.box('sheet',[0,h+0.06,mid],[w,0.06,long],tone); stock.box('sheet',[0,h/2,front-long+0.03],[w,h,0.05],tone); stock.box('wood',[0,0.13,mid],[w-0.1,0.05,long-0.05],'#6a5236'); stock.box('oldpaint',[0,0.08,front-0.02],[w,0.14,0.08],tone); stock.box('oldpaint',[0,h-0.04,front-0.02],[w,0.2,0.08],tone);
    sign(kit,text,[0,h-0.2,front+0.05],[Math.min(w-0.3,0.12*text.length+0.4),0.3]); return { d:1,y:0.16 };
  },
  car(kit,{ sign:text }) { const { stock,scene } = kit, car = saloon('#8f9a72'); car.matrixAutoUpdate = false; car.matrix.makeTranslation(0,0,-0.6).premultiply(stock.base); scene.add(car); sign(kit,text,[0.4,1.13,0.16],[0.8,0.28]); return { d:1,y:0.9 }; }
};

// Carrier bags on a hook, one over the other, each with its handles and something printed on it.
function bags(stock,x,y,z,i,pick) {
  stock.bar('metal',[x,y,z],[x,y,z+0.2],0.012,'#6b675e');
  for (let k=0;k<4;k++) { const at = z+0.05+0.04*k, lean = 0.1*(pick()-0.5), tone = ['#d8d3c6','#a3271c','#26407c','#c79a2e','#2f6b4a'][(k+i)%5], low = y-0.36-0.02*k; for (const s of [-1,1]) stock.bar('enamel',[x,y+0.005,at],[x+0.085*s,low+0.17,at],0.022,tone); stock.box('enamel',[x,low,at],[0.3,0.36,0.014],tone,[0,0,lean]); stock.add('tube','enamel',[x,low+0.01,at+0.006],[0.17,0.012,0.17],k%2 ? '#e4dfd0' : '#1c1b1a',[Math.PI/2,0,0]); stock.box('enamel',[x,low-0.12,at+0.006],[0.2,0.04,0.012],k%2 ? '#e4dfd0' : '#1c1b1a',[0,0,lean]); }
}

// Panels of concrete with rows of diamonds, as around every factory. The one at the road runs on past the bazaar on both sides and has the gate in it.
function fences({ stock,scene }) {
  const h = 2.1, panel = (x,z,turn,w,both) => { stock.at(x,z,turn).box('concrete',[0,h/2,0],[w-0.04,h,0.09],'#a19b8d'); const n = Math.round(w/0.5); for (const s of both ? [1,-1] : [1]) for (let i=0;i<n;i++) for (let j=0;j<4;j++) stock.add('stud','concrete',[(i+0.5)*w/n-w/2,0.3+0.5*j,0.09*s],[0.48,0.48,0.1],'#a8a294',[0,s<0 ? Math.PI : 0,0]); stock.box('concrete',[w/2,h/2+0.05,0],[0.16,h+0.1,0.16],'#938d80'); };
  // From one corner to another, the diamonds on the right of whoever goes that way, or on `both` sides.
  const run = ([x0,z0],[x1,z1],both) => { const long = Math.hypot(x1-x0,z1-z0), n = Math.round(long/2.5); for (let i=0;i<n;i++) { const t = (i+0.5)/n; panel(x0+(x1-x0)*t,z0+(z1-z0)*t,Math.atan2(z0-z1,x1-x0),long/n,both); } };
  const { x,wide:open } = GATE, z = FENCE.far-0.1, near = FENCE.near+0.1, left = FENCE.left-0.1, top = 2.9;
  run([x-open/2,z],[left,z],true); run([left,z],[-80,z]); run([80,z],[40,z]); run([40,z],[x+open/2,z],true); run([40,near],[left,near]); run([left,near],[left,z]); run([40,z],[40,near]);
  run([-80,ACROSS],[80,ACROSS]);
  // A pipe on each side carries the name, and the leaves of the gate are open against the panels.
  for (const s of [-1,1]) { const edge = x+s*open/2, leaf = edge+s*1.2, at = z+0.28; stock.at().bar('oldpaint',[edge,0,z],[edge,top+0.9,z],0.12,'#4f6b58','tube'); for (const y of [0.25,1.1,1.95]) stock.bar('oldpaint',[leaf-1.15,y,at],[leaf+1.15,y,at],0.04,'#4f6b58','tube'); for (let k=0;k<=14;k++) stock.bar('oldpaint',[leaf-1.15+2.3*k/14,0.2,at],[leaf-1.15+2.3*k/14,2,at],0.02,'#4f6b58'); }
  stock.at(x,z,Math.PI); stock.box('metal',[0,top+0.4,0],[open+0.3,0.9,0.07],'#8a857a');
  board({ scene,stock },[0,top+0.4,0.045],[open+0.2,0.82],(c,w,h)=>{ c.fillStyle = '#2d4a6d'; c.fillRect(0,0,w,h); c.fillStyle = '#e4dfd0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '10px'; c.font = font(h*0.7); c.fillText('BAZAR · РЫНОК',w/2,h*0.55,w*0.9); });
}

// Between the road and the fence: the kerb and the kiosk with the newspapers. Over the fence beside the gate look the roofs of garages, and on the other side of the road the workshops of whoever still has something to repair.
const ACROSS = 40.4;
function pavement(kit,pick) {
  const { stock } = kit; stock.at(); for (let x=-79;x<80;x+=2) if (Math.abs(x-GATE.x)>GATE.wide/2) stock.box('concrete',[x,0.03,PAVEMENT.far],[1.96,0.1,0.16],'#a09a8d',[0,0.008*(pick()-0.5),0]);
  stock.at(PRESS.x,PRESS.z,PRESS.turn); GOODS.press(stock,{ ...PRESS,...KINDS.kiosk(kit,{ ...PRESS,goods:'press' }) },pick); garages(stock.at(-54,60.6),8,31); garages(stock.at(-48,34.4),14,57);
  for (const [x,w,h,tone] of [[14,42,5.4,'#b7a27c'],[55,30,4.2,'#a39d92']]) {
    stock.at(x,32).box('brick',[0,h/2,0],[w,h,10],tone); stock.box('sheet',[0,h+0.1,0],[w+0.6,0.16,10.6],'#6d6a62'); stock.box('plaster',[0,h-0.35,5.03],[w,0.3,0.06],'#8f897d'); for (let i=0,n=Math.floor(w/4);i<n;i++) { const at = (i+0.5)*w/n-w/2; stock.box('pane',[at,h-1.75,5.02],[2.6,1.9,0.04],'#ffffff',undefined,[pick(),4+10*SHOP,2.6,1.9]); for (const s of [-0.65,0,0.65]) stock.box('oldpaint',[at+s,h-1.75,5.06],[0.06,1.9,0.04],'#b9b2a0'); stock.box('oldpaint',[at,h-1.5,5.06],[2.6,0.06,0.04],'#b9b2a0'); }
  }
  stock.at(37,30).add('cone','brick',[0,7,0],[1.9,14,1.9],'#8a5a44'); stock.at(); for (let x=-79;x<80;x+=2) stock.box('concrete',[x,0.03,44.5],[1.96,0.1,0.16],'#a09a8d',[0,0.008*(pick()-0.5),0]);
}

// The hall for meat and milk closes the street. It is shut.
function hall(kit) {
  const { stock } = kit, w = HALL.d, d = HALL.w, h = 5.2, f = d/2, white = '#d9d3c3'; stock.at(HALL.x,STREET.z,-Math.PI/2);
  stock.box('brick',[0,h/2,0],[w,h,d],'#c4ae84'); stock.box('plaster',[0,0.35,0],[w+0.1,0.7,d+0.1],'#8f897d'); stock.box('concrete',[0,h+0.1,0],[w+0.5,0.24,d+0.5],'#a19b8d'); for (const x of [-w/2+0.2,-2.1,2.1,w/2-0.2]) stock.box('plaster',[x,h/2,f+0.05],[0.4,h,0.2],white);
  for (const x of [-4.1,4.1]) { stock.box('pane',[x,2.7,f+0.02],[2.7,2.7,0.03],'#ffffff',undefined,[0.3,4+10*SHOP,2.7,2.7]); for (let k=0;k<=5;k++) stock.box('oldpaint',[x-1.35+0.54*k,2.7,f+0.05],[0.06,2.7,0.05],white); for (let k=0;k<=3;k++) stock.box('oldpaint',[x,1.35+0.9*k,f+0.05],[2.76,0.06,0.05],white); }
  stock.box('tar',[0,1.2,f+0.01],[2,2.4,0.04],'#080706'); streetFrame(stock,[0,0,f+0.06],0.97,2.32,white); for (const s of [-1,1]) streetLeaf(stock,s,[0.97*s,0.02,f+0.06],white,(at,[a,b,c])=>stock.box('pane',at,[a,b,c],'#ffffff',undefined,[0.4,4+10*SHOP,a,b]),'shop');
  stock.box('concrete',[0,2.75,f+0.55],[3.6,0.14,1.3],'#a19b8d'); stock.box('concrete',[0,0.06,f+0.7],[4,0.12,1.4],'#9a9487');
  board(kit,[0,3.75,f+0.06],[3.3,1.05],(c,W,H)=>{ c.fillStyle = '#c4ae84'; c.fillRect(0,0,W,H); c.fillStyle = '#7a1f1c'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.letterSpacing = '26px'; c.font = font(H*0.8); c.fillText('HALA',W/2,H*0.55,W*0.94); });
}

// One roof over the four counters of the villages, each with the name of what it has.
function shed(stock) {
  const z = STREET.z-ROW, { left,right,posts } = SHED, mid = (left+right)/2, w = right-left; stock.at(0,z);
  for (const x of posts) { stock.bar('oldpaint',[x,0,0.62],[x,2.62,0.62],0.09,'#4f6b58','tube'); stock.bar('oldpaint',[x,0,-1.6],[x,2.95,-1.6],0.09,'#4f6b58','tube'); stock.bar('oldpaint',[x,2.52,1.05],[x,2.98,-1.85],0.06,'#4f6b58','tube'); }
  const long = 3.1, tilt = Math.atan2(0.46,2.9); stock.box('sheet',[mid,2.81,-0.4],[w+0.6,0.03,long],'#7d827f',[tilt,0,0]); for (const [y,at] of [[2.56,1],[2.76,-0.4],[2.95,-1.8]]) stock.box('wood',[mid,y,at],[w+0.4,0.07,0.06],'#6a5236');
}

// Lamp posts, and the wires that everybody has tapped.
function lights(stock) {
  stock.at(); const tops = LAMPS.map(({ x,z })=>{ const s = Math.sign(STREET.z-z), hz = z+1.1*s; stock.add('cone','concrete',[x,3,z],[0.24,6,0.24],'#a5a094'); stock.bar('metal',[x,5.8,z],[x,6.15,hz],0.05,'#6e6b63'); stock.box('metal',[x,6.16,hz],[0.36,0.13,0.3],'#77746c'); stock.add('ball','bulb',[x,6.07,hz],[0.28,0.15,0.24],'#fff0d2',undefined,[LINE,0,0,0]); return [x,5.9,z]; });
  // The loudspeaker of the bazaar, on the first of them.
  const [x,,z] = tops[0]; stock.box('metal',[x,4.6,z],[0.16,0.2,0.2],'#6d6a62'); stock.add('cone','metal',[x-0.12,4.62,z-0.3],[0.42,0.4,0.42],'#8d8d86',[Math.PI/2,0.4,0]);
  const wire = (a,b,sag) => { let last; for (let i=0;i<=10;i++) { const p = hangs(a,b,sag,i/10); if (last) stock.bar('tar',last,p,0.014,'#1c1b1a'); last = p; } };
  WIRES.reduce((a,b)=>{ wire(a,b,SAG); return b; }); STALLS.filter(s=>s.kind==='kiosk' || s.kind==='container' || s.goods==='cassettes').forEach(s=>{ const near = tops.reduce((a,b)=>Math.abs(a[0]-s.x)<Math.abs(b[0]-s.x) ? a : b), p = at(s,0,-0.6); wire(near,[p.x,2.6,p.z],0.35); });
}

// Behind the counters and between the stalls: the bags they came with, boxes, and boards over the mud.
function litter(stock,pick) {
  const bag = (x,z,turn,tone) => { const w = 0.62, h = 0.42+0.08*pick(); stock.at(x,z,turn).box('plaid',[0,h/2,0],[w,h,0.32],tone); for (const s of [-1,1]) for (const [a,b] of [[[-0.14,h-0.06,s*0.165],[-0.08,h+0.12,s*0.05]],[[-0.08,h+0.12,s*0.05],[0.08,h+0.12,s*0.05]],[[0.08,h+0.12,s*0.05],[0.14,h-0.06,s*0.165]]]) stock.bar('cloth',a,b,0.022,'#26262a'); };
  STALLS.forEach((s,i)=>{
    if (s.kind==='container' || s.kind==='kiosk') return; const side = i%2 ? 1 : -1;
    if (s.kind!=='counter') { const p = at(s,side*(s.w/2-0.45),s.kind==='frame' ? -1.25 : -1.15); bag(p.x,p.z,s.turn+0.3*(pick()-0.5),['#26407c','#a3271c','#2f6b4a'][i%3]); }
    // Boards under the feet of whoever stops at a frame.
    if (s.kind==='frame') { const p = at(s,0.2*side,0.85); stock.at(p.x,p.z,s.turn+0.05*(pick()-0.5)); for (const x of [-0.55,0,0.55]) stock.box('wood',[x,0.03,0],[0.09,0.05,0.75],'#6a5236'); for (let k=0;k<5;k++) stock.box('wood',[0,0.066,-0.3+0.15*k],[1.25,0.02,0.11],'#7d6446'); }
    if (s.kind==='frame' || s.kind==='car') { const p = at(s,-side*(s.w/2+0.35),-1.5); stock.at(p.x,p.z,s.turn+0.4*pick()); for (let k=0;k<1+i%3;k++) stock.box('cardboard',[0,0.18+0.36*k,0],[0.5,0.35,0.4],'#a98a5c',[0,0.3*pick(),0]); }
  });
  stock.at(); for (const [x,z,n] of [[-1.4,-5.3,2],[5.2,-5.4,3],[12.6,-5.1,2],[13.4,4.4,2]]) for (let k=0;k<n;k++) crate(stock,x,0.31*k,STREET.z+z,0.2*k);
  // What the wind has left: paper, and the shells of seeds.
  for (let i=0;i<110;i++) { const x = -36+64*pick(), z = STREET.z+(pick()-0.5)*(pick()<0.4 ? 13 : 4.6); stock.box(pick()<0.5 ? 'newsprint' : 'cardboard',[x,0.012,z],[0.05+0.13*pick(),0.004,0.04+0.1*pick()],pick()<0.5 ? '#c9c2ac' : '#a98a5c',[0.1*pick(),6*pick(),0]); }
}

// The smoke of the grill and of the drum in turn.
function fires(root) {
  const drum = THINGS.find(t=>t.kind==='drum'), from = [[at(STALLS.find(s=>s.goods==='sausages'),GRILL[0],0),1.1,0.6],[drum,1,0.3]], { uniforms,puff } = createPuffs(root,'grill',{ count:110,life:4.2,size:[0.1,1.3],rise:0.09 }); let wait = 0, turn = 0;
  uniforms.thick.value = 0.07;
  return (delta,height = 900) => { uniforms.pixels.value = height/2; uniforms.tone.value.set('#b9bcbd').multiplyScalar(1-0.85*flow.dusk.value); if ((wait -= delta)>0) return; wait = 0.045; const [p,y,wide] = from[turn = 1-turn]; puff({ x:p.x+wide*(Math.random()-0.5),y,z:p.z+0.3*(Math.random()-0.5) },{ x:0.5*flow.wind.value+0.1*(Math.random()-0.5),y:2,z:0.25*(Math.random()-0.5) }); };
}
