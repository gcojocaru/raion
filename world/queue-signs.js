// „Pin spate”: what shows on the ground and on the hero whether anybody can see him: a line round his body, green in a place of the queue and red beside it, and a ring where the next place is.
import * as THREE from 'three';
import { PLACES, APART, along } from './queue-plan.js';
import { sill } from './race-plan.js';
import { createEdge, outline } from './outline.js';

const SAFE = '#7dea8d', SEEN = '#ff3b22', WIDE = 0.016;
export function createQueueSigns({ scene,hero,calm }) {
  const edge = createEdge(WIDE); let hulls = [], t = 0;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.36,0.45,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({ color:SAFE,transparent:true,depthWrite:false,toneMapped:false })); ring.visible = false; ring.renderOrder = 1; scene.add(ring);
  function stop() { for (const hull of hulls) hull.removeFromParent(); hulls = []; ring.visible = false; }
  function start() { stop(); hulls = outline(hero.root,edge); }
  function step(delta,q) {
    t += delta; const on = !q.over && q.phase!=='back', warned = q.phase==='tell' && !q.hidden; for (const hull of hulls) hull.visible = on;
    // It flashes red while somebody is about to turn round and he is still in sight.
    edge.color.set(q.hidden && q.phase!=='caught' ? SAFE : SEEN).multiplyScalar(warned && !calm.matches && t%0.24<0.12 ? 0.35 : 1);
    const next = Math.min(PLACES,Math.floor(q.u)+1), { x,z } = along((PLACES-next)*APART); ring.visible = on && q.phase!=='caught' && !(q.hidden && ['tell','look'].includes(q.phase)); ring.position.set(x,sill(x,z)+0.03,z);
    ring.material.opacity = calm.matches ? 0.8 : 0.65+0.25*Math.sin(5*t); ring.scale.setScalar(calm.matches ? 1 : 1+0.06*Math.sin(5*t));
  }
  return { start,stop,step };
}
