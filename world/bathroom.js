// What runs in the bathroom: the hero into the toilet, the cistern after them, and the cold tap, rusty at first. All of it is one thin
// stream of water and a few drops where it lands. The flat shades both and reads `liquid` and `bowl` (flat.js).
import * as THREE from 'three';
import { HOME } from './stair-plan.js';
import { THINGS, place } from './flat-plan.js';

const [A,B] = THINGS.toilet, POOL = [A+0.03,B], LEVEL = 0.2, LOOK = 0.95;
// Seconds: how long somebody pees, how long the tap runs, how long the cistern empties.
const LONG = { pee:8.5,tap:4.5,flush:6.2 }, YELLOW = new THREE.Vector3(0.78,0.6,0.16), RUST = new THREE.Vector3(0.42,0.2,0.07), CLEAR = new THREE.Vector3(0.62,0.67,0.66), SPOUT = place(THINGS.basin[0],THINGS.basin[1]-0.03);
const ease = t => { t = Math.min(1,Math.max(0,t)); return t*t*(3-2*t); };

// What is hit `x` aside of the middle of the toilet and `z` ahead of it, and how high that is.
export function lands(x,z) {
  const r = Math.hypot(x/0.13,(z-0.03)/(z>0.03 ? 0.217 : 0.151));
  return r<0.55 ? ['water',LEVEL] : r<1 ? ['china',LEVEL+0.45*(r-0.55)] : r<1.4 ? ['china',0.405] : ['floor',0.003];
}
// How hard it runs after `t` seconds: a start, a steady part, and a few last spurts.
export function pressure(t,long) {
  if (t<0.7 || t>long) return 0; const left = long-t;
  return left>1.8 ? ease((t-0.7)/0.5) : left/1.8*0.75*Math.abs(Math.cos(left*4.2))+0.12;
}

const SEGMENTS = 30, ROUND = 6, DROPS = 18;
export function createBath(inside,live,{ sound,missed }) {
  const root = new THREE.Group(), wet = inside({ transparent:true,opacity:0.8,depthWrite:false,rough:0.08,age:'paint = liquid;' }), m = new THREE.Matrix4();
  const at = new Float32Array(3*ROUND*(SEGMENTS+1)), out = new Float32Array(at.length), index = [], tube = new THREE.BufferGeometry();
  for (let i=0;i<SEGMENTS;i++) for (let k=0;k<ROUND;k++) { const a = i*ROUND+k, b = i*ROUND+(k+1)%ROUND; index.push(a,b,a+ROUND,b,b+ROUND,a+ROUND); }
  tube.setIndex(index); tube.setAttribute('position',new THREE.BufferAttribute(at,3)); tube.setAttribute('normal',new THREE.BufferAttribute(out,3)); tube.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(at.length/3*2),2));
  const stream = new THREE.Mesh(tube,wet), splash = new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,5),wet,DROPS), drops = Array.from({ length:DROPS },()=>({ p:new THREE.Vector3(),v:new THREE.Vector3(),left:0 }));
  stream.frustumCulled = splash.frustumCulled = false; stream.visible = false; root.add(stream,splash);
  for (let i=0;i<DROPS;i++) splash.setMatrixAt(i,m.makeScale(0,0,0));
  // The water in the toilet, and the seat on its hinge. Whoever stands lifts it, and nobody ever puts it down.
  const [px,pz] = place(...POOL), pool = new THREE.Mesh(new THREE.CylinderGeometry(1,1,0.004,24),inside({ rough:0.05,age:`vec2 off = here.xz-vec2(${POOL.map(v=>v.toFixed(3))}); float far = length(off);
    paint = mix(vec3(0.33,0.36,0.34),vec3(0.66,0.49,0.1),0.8*bowl.x); n3 = normalize(n3+bowl.y*vec3(off.x,0.0,off.y)/max(far,0.004)*0.35*sin(far*210.0-now*27.0+3.0*atan(off.y,off.x))); if (n3.y<0.0) n3 = -n3;` }));
  pool.position.set(px,HOME.height+LEVEL,pz); root.add(pool);
  let dirty = live.bowl.value.x>0, now = null, clock = 0, seat = 0; const hinge = new THREE.Group(), chain = new THREE.Group(); root.add(hinge,chain);

  // From `a` to `b`, falling the faster the lower it is. It is drawn between `tail` and `head`, parts of the way.
  function draw(a,b,lift,thick,tail,head) {
    const side = Math.atan2(b.x-a.x,b.z-a.z), c = Math.cos(side), s = Math.sin(side);
    for (let i=0;i<=SEGMENTS;i++) {
      const u = tail+(head-tail)*i/SEGMENTS, x = a.x+(b.x-a.x)*u, y = a.y+(b.y-a.y)*u*u+lift*u*(1-u), z = a.z+(b.z-a.z)*u;
      // Lower down it is thinner, and beads begin to form.
      const r = thick*(1-0.35*u)*(1+0.45*u*Math.sin(31*u-clock*38)*Math.sin(17*u-clock*23)), away = Math.hypot(b.x-a.x,b.z-a.z), drop = 2*(b.y-a.y)*u+lift*(1-2*u), l = Math.hypot(away,drop) || 1;
      for (let k=0;k<ROUND;k++) {
        const t = k*2*Math.PI/ROUND, w = Math.cos(t), h = Math.sin(t), n = [w*c-h*s*drop/l,h*away/l,-w*s-h*c*drop/l], j = 3*(i*ROUND+k);
        for (let d=0;d<3;d++) { out[j+d] = n[d]; at[j+d] = [x,y,z][d]+r*n[d]; }
      }
    }
    tube.attributes.position.needsUpdate = tube.attributes.normal.needsUpdate = true; stream.visible = true;
  }
  function spray(p,much,delta) {
    for (const d of drops) if (d.left<=0 && Math.random()<much*delta*3) { d.left = 0.12+0.18*Math.random(); d.p.copy(p); const t = Math.random()*2*Math.PI, v = 0.15+0.3*Math.random(); d.v.set(v*Math.cos(t),0.5+0.7*Math.random(),v*Math.sin(t)); }
  }

  const from = new THREE.Vector3(), to = new THREE.Vector3(), towards = ({ x,z }) => Math.atan2(x-px,z-pz);
  // Where to look for `kind`, if anywhere.
  function start(kind,walker) { now = { kind,t:0,long:LONG[kind],x:walker.x,z:walker.z,aimed:0,off:0 }; return kind==='pee' ? { yaw:towards(walker),pitch:LOOK } : null; }
  function pee({ walker,yaw,pitch },delta,p) {
    // Whoever walks away takes the last drops along.
    if (now.t<now.long && Math.hypot(walker.x-now.x,walker.z-now.z)>0.1) now.long = Math.min(now.long,now.t);
    const far = (Math.hypot(walker.x-px,walker.z-pz)-(pitch-LOOK)*0.9)*(0.72+0.28*Math.min(1,p*1.1)); let z = walker.x-Math.sin(yaw)*far-px+0.03, x = pz-walker.z+Math.cos(yaw)*far;
    const wide = Math.hypot(x,z-0.03), k = Math.min(1,0.46/Math.max(wide,1e-6)); x *= k; z = Math.max(-0.28,0.03+(z-0.03)*k);
    const [what,high] = lands(x,z); from.set(walker.x+0.1*Math.sin(yaw),HOME.height+0.88,walker.z+0.1*Math.cos(yaw)); to.set(px-0.03+z,HOME.height+high,pz-x);
    if (p>0.9) { now.aimed += delta; if (what==='floor') now.off += delta; }
    if (what!=='floor') { live.bowl.value.x = Math.min(1,live.bowl.value.x+p*delta*0.3); if (p) dirty = true; }
    return what;
  }

  function step(delta,view) {
    clock += delta; const { bowl,liquid } = live; let stir = 0, pull = 0, level = 1, p = 0, what = null;
    if (now) {
      const before = now.t; now.t += delta;
      if (now.kind==='flush') {
        pull = ease(now.t/0.15)*(1-ease((now.t-0.35)/0.3)); stir = ease((now.t-1)/0.3)*(1-ease((now.t-4.6)/1.4)); level = 1+0.3*stir-0.55*Math.exp(-(((now.t-5.3)/0.5)**2));
        if (now.t>1.5) bowl.value.x *= Math.exp(-delta*2.2); if (now.t>now.long) { bowl.value.x = 0; dirty = false; now = null; }
      } else {
        const tap = now.kind==='tap'; p = pressure(now.t,now.long);
        if (tap) {
          // Air first, then rust, then water.
          if (now.t<1.9) p *= Math.max(0,Math.sin(now.t*23)*Math.sin(now.t*9)+0.35); 
          from.set(SPOUT[0],HOME.height+0.915,SPOUT[1]); to.set(SPOUT[0],HOME.height+0.727,SPOUT[1]-0.006); liquid.value.lerpVectors(RUST,CLEAR,ease((now.t-1.6)/1.6)); what = 'basin';
        } else { liquid.value.copy(YELLOW); what = pee(view,delta,p); }
        if (p>0.02) draw(from,to,tap ? 0 : 0.16,(tap ? 0.009 : 0.0042)*(0.5+0.5*p),0,Math.min(1,(now.t-0.7)/0.25)); else stream.visible = false;
        if (p>0.02 && now.t>0.95) spray(to,p*(what==='water' ? 0.6 : 1),delta); if (what==='water') stir = 0.7*p;
        if (before<now.long && now.t>=now.long && !tap && now.off>0.3*now.aimed) missed();
        if (now.t>now.long+0.3) now = null;
      }
    }
    sound.pour(p,what); if (!p) stream.visible = false;
    if (now?.kind==='pee') seat = Math.min(1,seat+delta/0.55);
    hinge.rotation.x = -1.68*ease(seat); chain.position.y = HOME.height-0.07*pull; bowl.value.y += (stir-bowl.value.y)*(1-Math.exp(-delta*9)); pool.scale.set(0.07*level,1,0.062*level); pool.position.y = HOME.height+LEVEL+0.05*(level-1);
    drops.forEach((d,i)=>{ if (d.left<=0) return; d.left -= delta; d.v.y -= 9.81*delta; d.p.addScaledVector(d.v,delta); const r = d.left>0 ? 0.0032 : 0; splash.setMatrixAt(i,m.makeScale(r,r,r).setPosition(d.p)); splash.instanceMatrix.needsUpdate = true; });
  }
  // For whoever is suddenly elsewhere, where nothing steps any more.
  function stop() { now = null; stream.visible = false; sound.pour(0); }
  return { root,hinge,chain,start,stop,step,get busy() { return !!now; },get dirty() { return dirty; } };
}
