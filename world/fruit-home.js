// What of the goods of the man with the apples is in flat 79: the grapes on a stick across the alcove, the crate on its end beside the bed, and a walnut in the door of the kitchen, which moves for that. ../fruit.js says what they do.
import * as THREE from 'three';
import { GRAPES } from './stall-goods.js';
import { CRATE_AT, CRATE_TALL, GRAPES_AT, NUT_AT, place } from './flat-plan.js';
import { THINGS, crateOf, halves, nut } from './apples.js';
import { CRATE } from './apple-plan.js';
import { made } from './kitchenware.js';
import { tint } from './car.js';
import { HOME } from './stair-plan.js';

const inWorld = ({ a,b,y }) => { const [x,z] = place(a,b); return new THREE.Vector3(x,HOME.height+y,z); };
// `door` is the leaf of the kitchen on its hinge.
export function fruitAtHome(make,door) {
  const root = new THREE.Group(), own = ({ picture,color,vertexColors,...more } = {}) => { const m = picture ? make({ ...more,declare:'uniform sampler2D marks; ',uniforms:{ marks:{ value:picture } },age:'paint = texture2D(marks,vFace).rgb;' }) : make(more); if (color) m.color.set(color); return m; }; root.name = 'fruit';
  const grapes = THINGS[GRAPES.id](own), stick = new THREE.Group(), crate = new THREE.Group(), box = crateOf(own), one = nut(1,own), good = halves(true,own), bad = halves(false,own); grapes.position.copy(inWorld(GRAPES_AT)); grapes.rotation.y = Math.PI/2-0.25; made(stick,tint('#7a5a36',new THREE.CylinderGeometry(0.011,0.011,0.8,8).rotateX(Math.PI/2)),own({ rough:0.9 })); stick.position.copy(inWorld({ a:GRAPES_AT.a,b:2.4,y:GRAPES_AT.y+0.05 }));
  // On its end, with the open side to the bed, and so the name goes up along it.
  box.rotation.z = Math.PI/2; box.position.set(CRATE.h/2,CRATE_TALL/2,0); crate.add(box); crate.position.copy(inWorld(CRATE_AT)); crate.rotation.y = CRATE_AT.turn; const at = inWorld(NUT_AT); one.position.copy(at); for (const o of [good,bad]) { o.position.set(at.x+0.045,at.y-0.017,at.z-0.004); o.rotation.y = 0.5; } for (const o of [one,good,bad]) o.visible = false; root.add(grapes,stick,crate,one,good,bad);
  const bunches = grapes.children.filter(o=>o.name==='bunch');
  return { root,grapes,stick,crate,nut:one,good,bad,at,door,
    show({ hangs,dry,stands }) { grapes.visible = stick.visible = hangs; crate.visible = stands; const k = Math.round(60*dry)/60; if (hangs && root.userData.dry!==k) { root.userData.dry = k; for (const o of bunches) o.userData.dry(k); } } };
}
