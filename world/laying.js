// How what was bought in chapter 2 comes to its place in flat 79. Whatever is cloth runs off a roll, which gets thinner on its way, and the rest is set down and rocks a little.
// Until then a pale green shape shows where a thing goes. Places are [a, height, b], as in flat-plan.js.
import * as THREE from 'three';
import { Stock } from './stock.js';
import { WARES, roll } from './wares.js';
import { place, PLACES } from './flat-plan.js';
import { HOME } from './stair-plan.js';

const FLY = 0.45, DROP = 0.16, ROCK = 0.8, clamp = v => Math.max(0,Math.min(1,v)), glide = t => t*t*(3-2*t);
// `path` is the way of the roll and `out` where it lies on it. A point of the cloth is there once `cut` times that point is less than the same for the roll. `turned` rolls towards the windows.
// Off a wall or a sofa it falls faster and faster, on the floor and the table it is pushed and slows down.
export const ROLLS = {
  carpet:{ path:[[2.916,2.12,3.76],[2.916,0.68,3.76]],cut:[0,-1,0],out:[1,0,0],thick:0.2,wide:2.24/1.2,seconds:1.1,falls:true },
  blanket:{ path:[[2.92,0.886,3.75],[3.11,0.886,3.75],[3.21,0.47,3.75],[3.82,0.46,3.75],[3.82,0.2,3.75]],cut:[1,-1,0],out:[0.7,0.7,0],thick:0.2,wide:1,seconds:1.2,falls:true },
  cloth:{ path:[[2.49,0.747,4.11],[2.49,0.747,5.09]],cut:[0,0,1],out:[0,1,0],thick:0.09,wide:0.62/0.7,turned:true,seconds:0.9 },
  runner:{ path:[[2.25,0.013,0.67],[2.25,0.013,2.69]],cut:[0,0,1],out:[0,1,0],thick:0.15,wide:1,turned:true,seconds:1.2 },
  // The carpets of the bazaar (../carpets.js): on the wall beside the bed, and before it.
  hanging:{ path:[[8.799,2.14,2.78],[8.799,0.84,2.78]],cut:[0,-1,0],out:[-1,0,0],thick:0.17,wide:1.96/1.2,seconds:1.0,falls:true },
  bedside:{ path:[[6.76,0.012,2.2],[6.76,0.012,3.6]],cut:[0,0,1],out:[0,1,0],thick:0.1,wide:1,turned:true,seconds:0.9 }
};
const DRAW = { ...WARES,blanket:(s,at)=>roll(s,at,1.5,0.2,['#8a4a1c','#1c130d','#d08432','#8a4a1c']) };
const dot = (p,q) => p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
// Where the roll is after `t` seconds: how much of the cloth has left it, how far the cut is, the point it lies on.
export function unrolled({ path,cut,seconds,falls },t) {
  const u = clamp((t-FLY)/seconds), share = falls ? u**1.7 : 1-(1-u)**1.7, far = path.map(p=>dot(p,cut)), w = far[0]+(far.at(-1)-far[0])*share;
  const i = Math.max(1,far.findIndex(f=>f>=w)), k = clamp((w-far[i-1])/(far[i]-far[i-1])); return { share,w,at:path[i].map((v,n)=>path[i-1][n]+(v-path[i-1][n])*k) };
}
// What is set down comes from above and from the room, stops just over its place, drops and rocks: how high, how far off, how much aslant.
export function lowered(t) {
  const fly = 1-glide(clamp(t/FLY)), on = t-FLY-DROP; if (on<0) return { up:0.4*fly+0.05*(1-clamp((t-FLY)/DROP)**2),off:0.45*fly,tilt:0 };
  const still = Math.exp(-6*on)*(1-clamp(on/ROCK)); return { up:0.01*still*Math.abs(Math.sin(20*on)),off:0,tilt:0.1*still*Math.sin(26*on) };
}
// When a thing is where it belongs.
export const landing = id => FLY+(ROLLS[id]?.seconds ?? DROP);

// `wares` are the things as they lie there in the end, and `cuts` the planes that end their cloth.
// `draw` is how a roll looks, where that is not as in the shop.
export function createLaying(group,wares,cuts,materials,draw = {}) {
  const pale = new THREE.MeshBasicMaterial({ color:'#7dea8d',transparent:true,opacity:0.2,depthWrite:false }), ghosts = {}, rolls = {}; let now = null, time = 0;
  for (const [id,ware] of Object.entries(wares)) {
    const ghost = ghosts[id] = new THREE.Group(); ghost.visible = false; group.add(ghost);
    for (const o of ware.children) ghost.add(Object.assign(new THREE.InstancedMesh(o.geometry,pale,o.count),{ instanceMatrix:o.instanceMatrix,boundingSphere:o.boundingSphere }));
    if (!ROLLS[id]) continue;
    const stock = new Stock(materials), turning = rolls[id] = new THREE.Group(); (draw[id] ?? DRAW[id])(stock,[0,-ROLLS[id].thick/2,0]); stock.build(turning);
    turning.rotation.set(0,ROLLS[id].turned ? Math.PI/2 : 0,0,'YXZ'); turning.visible = false; group.add(turning);
  }
  function pose({ id,t }) {
    const ware = wares[id], one = ROLLS[id];
    if (!one) {
      // It rocks about the point it stands on, and comes from the middle of the kitchen: all of these stand there.
      const { up,off,tilt } = lowered(t), [x,z] = place(PLACES[id][1],PLACES[id][2]), [mx,mz] = place(1.4,4.1), away = off/Math.hypot(mx-x,mz-z), foot = new THREE.Vector3(x,ware.foot ??= new THREE.Box3().setFromObject(ware).min.y,z);
      ware.rotation.z = tilt; ware.position.copy(foot).sub(foot.clone().applyEuler(ware.rotation)); ware.position.x += away*(mx-x); ware.position.y += up; ware.position.z += away*(mz-z); return;
    }
    const { share,w,at } = unrolled(one,t), turning = rolls[id], fly = 1-glide(clamp(t/FLY)), size = Math.max(0.14,Math.sqrt(1-share)), lift = size*one.thick/2+0.4*fly, [x,z] = place(at[0]+one.out[0]*lift,at[2]);
    cuts[id].value.set(...one.cut,w); turning.visible = share<1; turning.scale.set(size,size,one.wide); turning.position.set(x,HOME.height+at[1]+one.out[1]*lift,z);
    // It turns as far as it has come, the faster the thinner it is.
    turning.rotation.z = (one.out[0]<0 ? 4 : -4)*(1-Math.sqrt(1-share))*Math.abs(dot(one.path.at(-1),one.cut)-dot(one.path[0],one.cut))/one.thick;
  }
  function stop() { if (!now) return; const { id } = now; now = null; wares[id].position.set(0,0,0); wares[id].rotation.set(0,0,0); if (rolls[id]) { rolls[id].visible = false; cuts[id].value.set(0,0,0,1); } }
  return {
    start(id) { stop(); now = { id,t:0 }; pose(now); },stop,
    // `there` are the ids of what is in its place, `wanted` of what is still to come.
    show(there,wanted) { for (const id in wares) { wares[id].visible = there.includes(id) || now?.id===id; ghosts[id].visible = wanted.includes(id) && now?.id!==id; } },
    step(delta,calm) { time += delta; pale.opacity = calm ? 0.2 : 0.17+0.09*Math.sin(3*time); if (!now) return; now.t += delta; if (now.t>landing(now.id)+ROCK) stop(); else pose(now); }
  };
}
