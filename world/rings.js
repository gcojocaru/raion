// What makes a ring outside the basement (../subsol-place.js): old tyres around a chalk circle on the pitch at La Macara, flattened banana boxes between crates in the bazaar, and a circle of tape on the parquet of the House of Culture. The carpets stay at home.
// All of it lies around the middle of the fight (RING in fight-plan.js), low enough to look over, and right before the feet of those who watch.
import * as THREE from 'three';

const dice = seed => () => { seed = seed*1664525+1013904223>>>0; return seed/2**32; }, UP = new THREE.Vector3(0,1,0), EDGE = 2.78;
const put = (x,y,z,turn,sx = 1,sy = sx,sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,turn),new THREE.Vector3(sx,sy,sz));
function many(all,geo,m,places) { const o = new THREE.InstancedMesh(geo,m,places.length); places.forEach(({ at,colour },i)=>{ o.setMatrixAt(i,at); if (colour) o.setColorAt(i,new THREE.Color(colour)); }); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; all.add(o); return o; }
// A line drawn on the floor by somebody who walked backwards round it: not quite even, and thin in places.
function line(all,colour,worn,wide) {
  const c = document.createElement('canvas'), n = c.width = c.height = 1024, s = c.getContext('2d'), random = dice(77), k = n/5.4; s.strokeStyle = colour; s.lineCap = worn ? 'round' : 'butt';
  for (let i=0;i<150;i++) { const a = i/150*2*Math.PI, r = 2.5+(worn ? 0.025*Math.sin(3*a+1)+0.012*random() : 0); s.globalAlpha = worn ? 0.35+0.55*random() : 0.92; s.lineWidth = k*wide*(worn ? 0.7+0.5*random() : 1); s.beginPath(); s.arc(n/2,n/2,k*r,a,a+2*Math.PI/150*(worn ? 0.9 : 1.02)); s.stroke(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const o = new THREE.Mesh(new THREE.PlaneGeometry(5.4,5.4).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({ map,transparent:true,depthWrite:false,roughness:0.9 })); o.position.y = 0.012; o.receiveShadow = true; all.add(o);
}

export function tyres(all) {
  const random = dice(41), rubber = new THREE.MeshStandardMaterial({ color:'#ffffff',roughness:0.92 }), lie = [], paint = ['#1d1d1c','#232221','#1a1a1a','#8c3a30','#1f1e1d','#b7b2a4','#222120','#3e5f78'];
  for (let i=0;i<25;i++) { const a = (i+0.12*random())/25*2*Math.PI, r = EDGE+0.05*random(), big = 0.96+0.1*random(), at = put(r*Math.sin(a),0.085*big,r*Math.cos(a),6*random(),big); lie.push({ at,colour:paint[i%paint.length] }); if (i%6===2) lie.push({ at:put((r+0.02)*Math.sin(a),0.255*big,(r+0.02)*Math.cos(a),6*random(),0.95*big),colour:'#1c1b1b' }); }
  // Flatter than a ring is round, with a tread around it.
  const profile = [[0.19,-0.06],[0.21,-0.085],[0.29,-0.085],[0.33,-0.06],[0.335,0],[0.33,0.06],[0.29,0.085],[0.21,0.085],[0.19,0.06]].map(([x,y])=>new THREE.Vector2(x,y)); rubber.side = THREE.DoubleSide;
  many(all,new THREE.LatheGeometry(profile,26),rubber,lie); line(all,'#e4dfd0',true,0.045);
}

export function cartons(all) {
  // Both halves of a box laid open: the folds, the tape, and what was in it.
  const c = document.createElement('canvas'); c.width = 1024; c.height = 640; const s = c.getContext('2d'), random = dice(19); s.fillStyle = '#ffffff'; s.fillRect(0,0,1024,640);
  for (let x=0;x<1024;x+=7) { s.fillStyle = `rgba(80,55,20,${0.03+0.05*random()})`; s.fillRect(x,0,3,640); } s.fillStyle = 'rgba(70,45,15,.45)'; for (const y of [150,490]) s.fillRect(0,y,1024,5); for (const x of [330,700]) s.fillRect(x,0,5,640); s.fillStyle = 'rgba(210,190,140,.55)'; s.fillRect(0,300,1024,34);
  s.fillStyle = '#2d5a2f'; s.font = '700 74px "Arial Narrow",Arial,sans-serif'; s.textAlign = 'center'; s.fillText('BANANAS',518,250); s.font = '700 30px Arial,sans-serif'; s.fillText('ECUADOR · 18 KG',518,395); for (let i=0;i<26;i++) { s.fillStyle = `rgba(50,35,15,${0.06+0.1*random()})`; s.beginPath(); s.ellipse(1024*random(),640*random(),20+70*random(),14+40*random(),3*random(),0,7); s.fill(); }
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; const board = new THREE.MeshStandardMaterial({ map,roughness:0.96 }), flat = [], tone = ['#b8935f','#a98a5c','#c2a06d','#9d7d50'];
  // In rows with a shake of the hand, each a little higher than the last, so that nothing flickers.
  let n = 0; for (let row=0;row<6;row++) for (let i=0;i<5;i++) { const x = (i-2+(row%2 ? 0.3 : -0.2))*1.08+0.16*random(), z = (row-2.5)*0.84+0.12*random(); if (Math.hypot(x,z)>2.55) continue; flat.push({ at:put(x,0.008+0.0011*n,z,(random()-0.5)*0.3+(random()<0.3 ? Math.PI : 0)),colour:tone[n%4] }); n++; }
  many(all,new THREE.BoxGeometry(1.24,0.007,0.95),board,flat).castShadow = false;
  // Crates of thin boards, some on end, with gaps where one gets in.
  const wood = new THREE.MeshStandardMaterial({ color:'#ffffff',roughness:0.95 }), boards = [];
  for (let i=0;i<15;i++) {
    if (i%5===4) continue; const a = (i+0.5)/15*2*Math.PI, r = EDGE+0.12, turn = a+(random()-0.5)*0.25, base = put(r*Math.sin(a),0,r*Math.cos(a),turn), colour = ['#a58a62','#8f7753','#b39a72'][i%3], add = (x,y,z,w,h,d) => boards.push({ at:base.clone().multiply(new THREE.Matrix4().makeTranslation(x,y,z)).multiply(new THREE.Matrix4().makeScale(w,h,d)),colour });
    for (const s of [-1,1]) { for (const y of [0.05,0.14,0.23]) add(0,y,0.18*s,0.56,0.07,0.012); add(0.27*s,0.14,0,0.02,0.27,0.35); } for (const z of [-0.12,0,0.12]) add(0,0.012,z,0.56,0.012,0.09);
  }
  many(all,new THREE.BoxGeometry(1,1,1),wood,boards);
}

export const tape = all => line(all,'#e9e2d2',false,0.05);
