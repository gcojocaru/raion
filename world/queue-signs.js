// „Pin spate”: what shows on the ground whether anybody can see the hero: a circle round his feet, green in a place of the queue and red beside it. A paler ring shows where the next place is.
import * as THREE from 'three';
import { PLACES, APART, along } from './queue-plan.js';
import { sill } from './race-plan.js';

const SAFE = '#7dea8d', SEEN = '#ff3b22', NEXT = '#efe6cf';
export function createQueueSigns({ scene,hero,calm }) {
  let t = 0;
  const flat = (geometry,color,opacity) => { const m = new THREE.Mesh(geometry.rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({ color,opacity,transparent:true,depthWrite:false,toneMapped:false })); m.visible = false; m.renderOrder = 1; scene.add(m); return m; };
  const circle = flat(new THREE.RingGeometry(0.4,0.5,48),SAFE,0.95), inside = flat(new THREE.CircleGeometry(0.4,48),SAFE,0.28), next = flat(new THREE.RingGeometry(0.4,0.43,40),NEXT,0.6);
  const lay = (m,x,z) => m.position.set(x,sill(x,z)+0.03,z);
  function stop() { for (const m of [circle,inside,next]) m.visible = false; }
  function step(delta,q) {
    t += delta; const on = !q.over && q.phase!=='back', warned = q.phase==='tell' && !q.hidden, { x,z } = hero.root.position; circle.visible = inside.visible = on; lay(circle,x,z); lay(inside,x,z);
    // It flashes while somebody is about to turn round and he is still in sight.
    for (const { material } of [circle,inside]) material.color.set(q.hidden && q.phase!=='caught' ? SAFE : SEEN).multiplyScalar(warned && !calm.matches && t%0.24<0.12 ? 0.35 : 1);
    const at = along((PLACES-Math.min(PLACES,Math.floor(q.u)+1))*APART); next.visible = on && q.phase!=='caught' && !(q.hidden && ['tell','look'].includes(q.phase)); lay(next,at.x,at.z);
    next.scale.setScalar(calm.matches ? 1 : 1+0.06*Math.sin(5*t));
  }
  return { stop,step };
}
