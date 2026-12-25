// The birds of the yard: pigeons, sparrows and hooded crows, one mesh for each kind. What they do is in flock.js. The shader moves their wings, heads and legs, so all birds of a kind are one draw.
import * as THREE from 'three';
import { createFlock, KINDS } from './flock.js';
import { mixOf } from './sound.js';
import { airOf } from './weather.js';

const { smoothstep:step } = THREE.MathUtils, c = hex => new THREE.Color(hex), mix = (a,b,t) => a.clone().lerp(b,t);
// Metres of a pigeon, [y, z]: the neck turns about the first, the body tips over the legs about the second, and the wings hang from [x, y].
const NECK = [0.158,-0.075], HIPS = [0.105,0], SHOULDER = [0.042,0.152];
// How every vertex moves: `bone` is how much it follows the head, how far out on the open wing it is, and what it belongs to: 1 a wing, 2 a leg, 3 the folded wing.
const raise = leg => 0.05*(leg-1), WING = 1, LEG = 2, FOLDED = 3;
const MOVE = ({ size,leg }) => { const lift = raise(leg), pair = ([a,b]) => [a+lift,b].map(v=>v.toFixed(4)).join(); return `attribute vec3 bone; attribute vec4 pose; attribute vec3 stance;
vec2 swing(vec2 v, vec2 about, float a) { v -= about; return about+vec2(cos(a)*v.x-sin(a)*v.y,sin(a)*v.x+cos(a)*v.y); }
// pose: the beat of the wings, how far they are open, how far the head is down and where it looks. stance: the head pushed forward, the legs out, 0 to 1.
vec3 birdAt(vec3 p, inout vec3 n) {
  const float size = ${size.toFixed(3)}; float side = p.x<0.0 ? -1.0 : 1.0;
  if (bone.z==1.0) { float a = pose.x*(0.65+1.5*bone.y), w = bone.y*size*pose.y; p = vec3(p.x+side*cos(a)*w,p.y+sin(a)*w,mix(-0.03*size,p.z,pose.y)); n = vec3(-side*sin(a),cos(a),0.0); }
  if (bone.z==3.0) p.x *= 1.0-0.4*pose.y;
  if (bone.z==2.0) { p = mix(vec3(p.x,${(HIPS[0]+lift).toFixed(4)}*size,0.03*size),p,0.15+0.85*stance.y); return p; }
  float k = bone.x, down = -1.25*pose.z*k; vec2 neck = vec2(${pair(NECK)})*size, hips = vec2(${pair(HIPS)})*size;
  p.z -= 0.016*size*stance.x*k; p.yz = swing(p.yz,neck,down); n.yz = swing(n.yz,vec2(0.0),down); p.xz = swing(p.xz,vec2(0.0,neck.y),-pose.w*k); n.xz = swing(n.xz,vec2(0.0),-pose.w*k);
  float tip = -0.85*pose.z; p.yz = swing(p.yz,hips,tip); n.yz = swing(n.yz,vec2(0.0),tip); return p;
}
`; };

// Collects one bird, in metres of a pigeon. `up` lifts everything above the feet.
function builder() {
  const at = [], tone = [], bones = [], index = [];
  const put = (p,{ r,g,b },head = 0,out = 0,part = 0) => { at.push(...p); tone.push(r,g,b); bones.push(head,out,part); return at.length/3-1; };
  // A tube along rings [z, y, half its width, half its height, how much it follows the head, how far to the side], closed at both ends and coloured by `paint(how far up, how far along)`.
  function tube(rings,paint,{ x = 0,sides = 12,part = 0 } = {}) {
    const first = at.length/3, last = rings.length-1;
    for (const [i,[z,y,w,h,head = 0,dx = 0]] of rings.entries()) {
      const [za,ya] = rings[Math.max(0,i-1)], [zb,yb] = rings[Math.min(last,i+1)], l = Math.hypot(zb-za,yb-ya) || 1, ny = (za-zb)/l, nz = (yb-ya)/l;
      for (let k=0;k<sides;k++) { const a = 2*Math.PI*k/sides, v = Math.sin(a); put([x+dx+Math.cos(a)*w,y+v*h*ny,z+v*h*nz],paint(v,i/last),head,0,part); }
    }
    for (let i=0;i<last;i++) for (let k=0;k<sides;k++) { const a = first+i*sides+k, b = first+i*sides+(k+1)%sides; index.push(a,b,a+sides,b,b+sides,a+sides); }
    for (const i of [0,last]) { const [z,y,,,head = 0,dx = 0] = rings[i], m = put([x+dx,y,z],paint(0,i/last),head,0,part); for (let k=0;k<sides;k++) { const a = first+i*sides+k, b = first+i*sides+(k+1)%sides; index.push(...(i ? [a,b,m] : [b,a,m])); } }
  }
  return { put,tube,index,build(size) {
    const g = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(at,3)).setAttribute('color',new THREE.Float32BufferAttribute(tone,3)).setAttribute('bone',new THREE.Float32BufferAttribute(bones,3));
    g.setIndex(index); g.scale(size,size,size); g.computeVertexNormals(); return g;
  } };
}

// Each kind beside a pigeon. `neck` is how long it is, `beak` how long and how thick, `leg` how high they stand. `coats` are the shades of single ones, and one of the pigeons is white.
const LOOKS = {
  pigeon:{ size:1,neck:0.85,beak:[0.023,0.006],tail:0.95,leg:0.45,head:1,back:c('#767e88'),belly:c('#8b929a'),collar:c('#3f5a50'),face:c('#4b545f'),wing:c('#9aa0a7'),bars:c('#2b2d31'),tip:c('#53585f'),end:c('#2f3237'),bill:c('#26262a'),feet:c('#a24c40'),eye:c('#c8642a'),coats:[[1,1,1],[0.62,0.62,0.66],[1.1,1.1,1.1],[0.95,0.72,0.6],[1,1,1],[0.8,0.82,0.86],[2.3,2.2,2.1],[0.5,0.5,0.54],[1.05,1,0.95]] },
  sparrow:{ size:0.5,neck:0.3,beak:[0.024,0.011],tail:0.9,leg:0.5,head:1.3,back:c('#6f563c'),belly:c('#a39a8b'),collar:c('#8e8474'),face:c('#6b5a4a'),wing:c('#6b4a2c'),bars:c('#2a2119'),tip:c('#4a3a2a'),end:c('#4a3d30'),bill:c('#3a3430'),feet:c('#9a7a62'),eye:c('#15110e'),coats:[[1,1,1],[1.2,1.15,1.1],[0.85,0.82,0.8]] },
  crow:{ size:1.42,neck:0.62,beak:[0.05,0.012],tail:0.95,leg:0.85,head:0.98,back:c('#8a8983'),belly:c('#8a8983'),collar:c('#1b1c1f'),face:c('#17181a'),wing:c('#1d1e22'),bars:c('#18191c'),tip:c('#131416'),end:c('#17181b'),bill:c('#121213'),feet:c('#141414'),eye:c('#0c0a09'),coats:[[1,1,1],[0.92,0.92,0.92]] }
};
// The open wing: how far out, and its front and its rear edge there.
const SPAN = [[0,-0.05,0.06],[0.05,-0.072,0.062],[0.1,-0.088,0.058],[0.15,-0.092,0.05],[0.2,-0.08,0.045],[0.245,-0.05,0.04],[0.285,-0.008,0.042]];
function shape({ size,neck,beak,tail,leg,head,back,belly,collar,face,wing,bars,tip,end,bill,feet,eye }) {
  const { put,tube,index,build } = builder(), up = raise(leg), high = 0.05*neck, raised = ([z,y,...more]) => [z,y+up,...more];
  // From the tail to the throat.
  tube([[0.2*tail,0.083,0.027,0.003],[0.14*tail,0.098,0.027,0.007],[0.095,0.11,0.032,0.022],[0.045,0.119,0.054,0.047],[-0.01,0.127,0.066,0.06],[-0.055,0.138,0.061,0.06,0.05],[-0.086,0.156,0.046,0.046,0.25],[-0.099,0.165+0.4*high,0.032,0.033,0.6],[-0.104,0.17+high,0.022,0.022,0.95]].map(raised),
    (v,t)=>t<0.13 ? end : mix(mix(v<-0.2 ? belly : back,end,1-step(t,0.13,0.3)),collar,step(t,0.66,0.8)));
  const y = up+0.178+high, z = -0.112, r = 0.0225*head, nib = z-0.022*head, [long,thick] = beak;
  tube([[z+0.024*head,y,0.008,0.008,1],[z+0.015*head,y+0.002,r*0.8,r*0.82,1],[z,y+0.003,r*0.92,r,1],[z-0.013*head,y,r*0.72,r*0.8,1],[nib,y-0.004,thick*1.1,thick*1.2,1],[nib-0.55*long,y-0.007,thick*0.75,thick*0.8,1],[nib-long,y-0.011,0.0012,0.0012,1]],(v,t)=>t>0.6 ? bill : face,{ sides:10 });
  for (const s of [-1,1]) {
    tube([[z-0.007*head,y+0.005,0.0036,0.0036,1],[z-0.0125*head,y+0.005,0.0036,0.0036,1]],()=>eye,{ x:s*r*0.79,sides:6 });
    // Folded, with a dark bar across.
    tube([[-0.062,0.142,0.004,0.02,0,0],[-0.04,0.14,0.012,0.036,0,0.006*s],[0.01,0.134,0.014,0.04,0,0.009*s],[0.045,0.127,0.013,0.034,0,0.002*s],[0.065,0.122,0.012,0.028,0,-0.003*s],[0.11,0.11,0.008,0.016,0,-0.014*s],[0.165*tail,0.099,0.003,0.005,0,-0.03*s]].map(raised),(v,t)=>t>0.8 ? tip : t>0.6 && t<0.7 ? bars : wing,{ x:0.047*s,sides:8,part:FOLDED });
    const rows = SPAN.map(([out,front,rear])=>[front,front+0.35*(rear-front),rear].map((z,k)=>put([s*SHOULDER[0],up+SHOULDER[1]+(k===1 ? 0.006 : 0),z],out>0.2 || k===2 ? tip : wing,0,out,WING)));
    for (let i=0;i<rows.length-1;i++) for (let k=0;k<2;k++) { const a = rows[i][k], b = rows[i][k+1], d = rows[i+1][k], e = rows[i+1][k+1]; index.push(...(s>0 ? [a,b,d,d,b,e] : [a,d,b,d,e,b])); }
    // A leg, three toes forward and one back.
    const x = 0.02*s, foot = 0.004, rod = (from,to,w,across,over) => {
      const rings = [from,to].map(o=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([p,q])=>put(o.map((v,d)=>v+w*(p*across[d]+q*over[d])),feet,0,0,LEG))); for (let k=0;k<4;k++) { const m = (k+1)%4; index.push(rings[0][k],rings[1][k],rings[0][m],rings[0][m],rings[1][k],rings[1][m]); }
    };
    rod([x,0.003,foot],[x,up+0.09,foot],0.0034,[1,0,0],[0,0,1]); for (const [a,l] of [[-0.5,0.027],[0,0.033],[0.5,0.027],[Math.PI,0.017]]) rod([x,0.003,foot],[x+l*Math.sin(a),0.003,foot-l*Math.cos(a)],0.0024,[Math.cos(a),0,Math.sin(a)],[0,1,0]);
  }
  return build(size);
}

// How much of its usual day a kind has in this light and weather. They go by the same rule as their voices.
const FULL = mixOf(airOf('clear'),0,0);
export const about = (air,dusk,asleep) => { const now = mixOf(air,dusk,0,asleep); return (kind,own) => now[kind]>(0.3+0.25*own)*FULL[kind]; };

// `list` says who there is and where (flock.js).
export function createBirds(scene,list) {
  const flock = createFlock(list), turn = new THREE.Object3D(), group = new THREE.Group(); turn.rotation.order = 'YXZ'; group.name = 'birds'; scene.add(group);
  const kinds = Object.keys(KINDS).map(kind=>{
    const look = LOOKS[kind], birds = flock.birds.filter(b=>b.kind===kind), g = shape(look), make = size => new THREE.InstancedBufferAttribute(new Float32Array(birds.length*size),size).setUsage(THREE.DynamicDrawUsage), pose = make(4), stance = make(3); g.setAttribute('pose',pose).setAttribute('stance',stance);
    const moving = (material,key) => { material.onBeforeCompile = shader => { shader.vertexShader = MOVE(look)+shader.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nbirdAt(position,objectNormal);').replace('#include <begin_vertex>','vec3 unused = vec3(0.0,1.0,0.0); vec3 transformed = birdAt(position,unused);'); }; material.customProgramCacheKey = () => 'bird'+key+kind; return material; };
    const mesh = new THREE.InstancedMesh(g,moving(new THREE.MeshStandardMaterial({ vertexColors:true,roughness:0.82,side:THREE.DoubleSide }),'seen'),birds.length); mesh.customDepthMaterial = moving(new THREE.MeshDepthMaterial({ side:THREE.DoubleSide }),'shadow');
    mesh.name = kind; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; birds.forEach((b,i)=>mesh.setColorAt(i,c('#fff').setRGB(...look.coats[i%look.coats.length]))); group.add(mesh); return { mesh,birds,pose,stance };
  });
  function show() {
    for (const { mesh,birds,pose,stance } of kinds) {
      let any = false; birds.forEach((b,i)=>{
        const here = b.state!=='gone'; any ||= here; turn.position.set(...b.at); turn.rotation.set(b.pitch,b.heading,b.roll); turn.scale.setScalar(here ? 0.94+0.12*b.own : 0); turn.updateMatrix(); mesh.setMatrixAt(i,turn.matrix);
        pose.setXYZW(i,b.flap,b.open,b.down,b.look); stance.setXYZ(i,b.ahead,b.state==='fly' ? 1-b.open : 1,0);
      });
      mesh.visible = any; mesh.instanceMatrix.needsUpdate = pose.needsUpdate = stance.needsUpdate = true;
    }
  }
  return { group,flock,caller:flock.caller,step(delta,now) { const up = flock.step(delta,now); show(); return up; } };
}
