// What people hold in their hands while they do something (acts.js), in the coordinates of the joint that carries it.
import * as THREE from 'three';
import { makeTex } from './canvas-texture.js';
import { doing } from './acts.js';

const paint = (color,roughness = 0.9)=>new THREE.MeshStandardMaterial({ color,roughness });
const group = (...parts)=>new THREE.Group().add(...parts);

// Held between the first two fingers.
function cigarette() {
  const paper = new THREE.CylinderGeometry(0.004,0.004,0.075,8).rotateZ(Math.PI/2), ember = new THREE.CylinderGeometry(0.0042,0.0042,0.006,8).rotateZ(Math.PI/2).translate(0.04,0,0);
  const g = group(new THREE.Mesh(paper,paint('#e8e2d4')),new THREE.Mesh(ember,new THREE.MeshBasicMaterial({ color:new THREE.Color(3,0.7,0.12) }))); g.position.set(-0.02,-0.133,-0.015); return g;
}

// The neck comes out on the side of the thumb.
function bottle() {
  const side = [[0,0],[0.031,0],[0.033,0.006],[0.033,0.135],[0.027,0.16],[0.014,0.19],[0.0125,0.236],[0.0145,0.238],[0.0145,0.246],[0.009,0.246]].map(p=>new THREE.Vector2(...p));
  const label = new THREE.CylinderGeometry(0.0336,0.0336,0.06,20,1,true).translate(0,0.075,0);
  const g = group(new THREE.Mesh(new THREE.LatheGeometry(side,20),paint('#3f2410',0.18)),new THREE.Mesh(label,paint('#c9b67a'))); g.rotation.x = -Math.PI/2; g.position.set(-0.045,-0.085,0.081); return g;
}

// Two pages, open before the chest.
function newspaper() {
  const page = first=>makeTex(256,384,(ctx,w,h)=>{
    ctx.fillStyle = '#cfc9b8'; ctx.fillRect(0,0,w,h); ctx.fillStyle = '#2a2926';
    if (first) { ctx.font = 'bold 35px Georgia,serif'; ctx.textAlign = 'center'; ctx.fillText('Vocea curții',w/2,44,w-28); ctx.fillRect(14,56,w-28,3); }
    const top = first ? 72 : 20; ctx.fillStyle = '#77736a'; ctx.fillRect(14,top,first ? 146 : 108,96);
    ctx.fillStyle = '#4b4943'; for (let c=0;c<3;c++) for (let y=top;y<h-16;y+=6) if (c===2 || y>top+106) ctx.fillRect(14+c*78,y,y%54<6 ? 44 : 70,2.4);
  });
  const pages = [page(true),page(false)].map(map=>new THREE.MeshStandardMaterial({ map,roughness:0.95 })), edge = paint('#cfc9b8'), g = new THREE.Group();
  for (const s of [-1,1]) {
    // The front page faces away from the reader, on their right.
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.25,0.37,0.002),[edge,edge,edge,edge,pages[1],pages[s<0 ? 1 : 0]]);
    leaf.position.x = s*0.125; const half = group(leaf); half.rotation.y = -s*0.2; g.add(half);
  }
  g.rotation.x = -0.38; g.position.set(0,0.2,-0.4); return g;
}

// A wicker beater: a cane handle and a clover of loops, flat to the palm.
function beater() {
  const cane = paint('#a5773c',0.6), loop = (r,x,y) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r,0.006,6,22),cane); m.position.set(x,y,0); return m; };
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.008,0.01,0.5,8).translate(0,0.17,0),cane), head = group(loop(0.055,-0.05,0.47),loop(0.055,0.05,0.47),loop(0.06,0,0.56),loop(0.035,0,0.49));
  head.rotation.y = Math.PI/2; const g = group(stick,head); g.rotation.x = -Math.PI/2; g.position.set(-0.045,-0.085,0.05); return g;
}

// The notebook of the queue lies open on the left hand.
function notebook(character) {
  const lines = makeTex(128,160,(ctx,w,h)=>{ ctx.fillStyle = '#ddd6c0'; ctx.fillRect(0,0,w,h); ctx.strokeStyle = '#8fa3bd'; for (let y=14;y<h;y+=9) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); } ctx.fillStyle = '#26305c'; for (let y=20;y<h-40;y+=9) ctx.fillRect(12,y,40+(y*37)%58,3); });
  const cover = paint('#3c5a3c'), page = new THREE.MeshStandardMaterial({ map:lines,roughness:0.95 }), g = new THREE.Group();
  for (const s of [-1,1]) { const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.105,0.15,0.005),[cover,cover,cover,cover,page,cover]); leaf.position.x = s*0.052; g.add(leaf); }
  g.position.set(0.045,-0.09,0); g.rotation.set(0,Math.PI/2,Math.PI/2,'YXZ');
  // Follow the writing fingers in the open book's own coordinates. The point
  // rests on the page and comes away with the hand as the arms change pose.
  const wood = new THREE.Mesh(new THREE.CylinderGeometry(0.0038,0.0038,0.136,6).translate(0,0.08,0),paint('#cf913a'));
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0038,0.0005,0.012,6).translate(0,0.006,0),paint('#503b26'));
  const pencil = group(wood,tip), up = new THREE.Vector3(0,1,0), grip = new THREE.Vector3();
  g.add(pencil);
  g.userData.write = () => {
    const hand = character.anchors.rightHand;
    g.worldToLocal(hand.localToWorld(grip.set(-0.026,-0.096,-0.026)));
    const point = pencil.position.set(THREE.MathUtils.clamp(grip.x+0.006,-0.095,0.095),THREE.MathUtils.clamp(grip.y-0.012,-0.068,0.068),0.003);
    grip.sub(point); const distance = grip.length();
    if (distance>0.085) point.addScaledVector(grip,1-0.085/distance);
    pencil.quaternion.setFromUnitVectors(up,grip.normalize());
  };
  return g;
}

const THINGS = { note:['leftHand',notebook], beat:['rightHand',beater], smoke:['rightHand',cigarette],drink:['rightHand',bottle],read:['chest',newspaper] };
// Puts what the act needs into their hands, and takes away what the last one did.
export function hold(character,held,act) {
  if (held?.act===act) return held;
  held?.thing?.removeFromParent(); held?.thing?.traverse(m=>{ m.geometry?.dispose(); for (const k of [m.material ?? []].flat()) { k.map?.dispose(); k.dispose(); } });
  const [joint,make] = THINGS[doing(act)] ?? [], thing = make?.(character); if (thing) { thing.traverse(m=>{ m.castShadow = true; }); character.anchors[joint].add(thing); }
  return { act,thing };
}
