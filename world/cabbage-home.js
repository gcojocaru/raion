// What of the goods of the man with the cabbages is in flat 79: the head on the sill of the living room, a leaf thinner with each that is eaten, the bag of sour cabbage in the sink, and the pot of sarmale on the stove. The electricity bill is in the burnt mailbox downstairs. ../cabbage.js says what they do.
import * as THREE from 'three';
import { FORKFULS, LEAVES } from './stall-goods.js';
import { HEAD_AT, SARMALE_AT, SOUR_AT, place } from './flat-plan.js';
import { bagOf, billOf, eatenHead, oneLeaf, rollsOf } from './cabbages.js';
import { BASE, ENTRY, FLIGHT, HOME } from './stair-plan.js';

const inWorld = ({ a,b,y }) => { const [x,z] = place(a,b); return new THREE.Vector3(x,HOME.height+y,z); };
export function cabbageAtHome(make) {
  const root = new THREE.Group(), own = ({ picture,color,vertexColors,...more } = {}) => { const m = picture ? make({ ...more,declare:'uniform sampler2D marks; ',uniforms:{ marks:{ value:picture } },age:'paint *= texture2D(marks,vFace).rgb;' }) : make(more); if (color) m.color.set(color); return m; }; root.name = 'cabbage at home';
  const heads = Array.from({ length:LEAVES },(_,i)=>eatenHead(i,own)), leaf = oneLeaf(own), bag = bagOf(own), pot = rollsOf(own), at = { head:inWorld(HEAD_AT),bag:inWorld(SOUR_AT),pot:inWorld(SARMALE_AT) }; heads.forEach((o,i)=>{ o.position.copy(at.head); o.position.y += i===LEAVES-1 ? 0.088 : 0.108*(1-0.095*i); o.rotation.y = 1.2; }); bag.position.copy(at.bag); bag.rotation.set(0.12,0.7,0.1); pot.position.copy(at.pot); pot.rotation.y = 0.6; root.add(...heads,leaf,bag,pot); for (const o of root.children) o.visible = false;
  const { rolls,bay } = pot.userData, rests = [...rolls,bay].map(o=>({ at:o.position.clone(),turn:o.rotation.clone() }));
  return { root,heads,leaf,bag,pot,rolls,bay,at,rests,
    // `eaten` leaves are gone, `forks` out of the bag and `gone` of the sarmale; null is what is not there.
    show({ eaten,forks,gone }) { heads.forEach((o,i)=>{ o.visible = eaten!==null && i===eaten; }); bag.visible = forks!==null; if (forks!==null) bag.userData.left(1-forks/FORKFULS); pot.visible = gone!==null; rolls.forEach((o,i)=>{ o.visible = gone!==null && i>=gone; o.position.copy(rests[i].at); o.rotation.copy(rests[i].turn); }); bay.visible = true; bay.position.copy(rests.at(-1).at); bay.rotation.copy(rests.at(-1).turn); } };
}
// The box of flat 79 has no door any more. The bill leans in it.
export const BOX = [ENTRY.x+0.825+2*0.37,BASE+1.44,ENTRY.z+FLIGHT.start+0.19];
export function billInBox(make) { const own = ({ picture,color,vertexColors,...more } = {}) => make({ ...more,declare:'uniform sampler2D marks; ',uniforms:{ marks:{ value:picture } },age:'paint = texture2D(marks,vFace).rgb;' }), g = billOf(own); g.visible = false; return g; }
export const LEANS = { at:[BOX[0]+0.03,BOX[1]-0.1,BOX[2]+0.09],turn:[-0.32,0.1,0.06] };
