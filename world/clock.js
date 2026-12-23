// The clock on the bedroom wall: a walnut case, a brass ring, and numbers and hands painted with what glows in the dark. It hangs at its origin and looks along +z.
import * as THREE from 'three';
import { makeTex } from './world-kit.js';

const FACE = 1024, R = 0.128, LUME = '#b4dca0', INK = '#231b15';
// How far each hand has turned at so many seconds after midnight: hours, minutes, and the seconds in ticks, two to each.
export const handsAt = time => [43200,3600,60].map(round=>2*Math.PI*(Math.floor(time*2)/2%round)/round);

const face = () => makeTex(FACE,FACE,c=>{
  const r = FACE/2, font = '"Helvetica Neue",Arial,sans-serif'; c.translate(r,r); c.textAlign = 'center'; c.textBaseline = 'middle';
  const disc = (radius,fill) => { c.fillStyle = fill; c.beginPath(); c.arc(0,0,radius,0,7); c.fill(); }, ring = (radius,thick) => { c.lineWidth = thick; c.beginPath(); c.arc(0,0,radius,0,7); c.stroke(); };
  disc(r-1,'#e2d8bd'); disc(0.6*r,'#dacdac'); c.strokeStyle = INK; ring(0.915*r,3); ring(0.6*r,2);
  for (let k=0;k<60;k++) { const five = k%5===0; c.save(); c.rotate(k*Math.PI/30); c.fillStyle = INK; c.fillRect(five ? -5 : -1.5,-0.915*r,five ? 10 : 3,five ? 30 : 18); if (five) { c.translate(0,-0.955*r); disc(11,INK); disc(8.5,LUME); } c.restore(); }
  for (let k=1;k<13;k++) {
    const x = 0.745*r*Math.sin(k*Math.PI/6), y = -0.745*r*Math.cos(k*Math.PI/6)+5; c.font = `700 104px ${font}`; c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = INK; c.strokeText(k,x,y); c.fillStyle = LUME; c.fillText(k,x,y);
  }
  c.fillStyle = INK; c.font = `600 25px ${font}`; c.fillText('17 RUBINE',0,0.3*r);
  // The ring throws its shadow on the rim, more from above, and age has yellowed it from the edge inwards.
  const shade = c.createRadialGradient(0,0.05*r,0.72*r,0,0.05*r,r); shade.addColorStop(0,'rgba(70,45,15,0)'); shade.addColorStop(0.75,'rgba(70,45,15,.16)'); shade.addColorStop(1,'rgba(25,15,5,.75)'); disc(r-1,shade);
});
const lathe = points => new THREE.LatheGeometry(points.map(p=>new THREE.Vector2(...p)),64).rotateX(Math.PI/2);
// A flat hand from its tail to its tip: [height, half its width], both sides alike.
const blade = (rows,deep) => { const s = new THREE.Shape(); rows.forEach(([y,w],i)=>s[i ? 'lineTo' : 'moveTo'](w,y)); [...rows].reverse().forEach(([y,w])=>s.lineTo(-w,y)); return new THREE.ExtrudeGeometry(s,{ depth:deep,bevelEnabled:false }); };

export function createClock(inside,sheet) {
  const root = new THREE.Group(), add = (geometry,material,z = 0,to = root) => { const mesh = new THREE.Mesh(geometry,material); mesh.position.z = z; to.add(mesh); return mesh; };
  const dark = inside({ rough:0.35,color:INK }), red = inside({ rough:0.35,color:'#a3271c' }), lume = inside({ rough:0.8,color:LUME,age:'glow = LUME;' });
  const brass = inside({ rough:0.22,color:'#b08d4c',age:'paint *= 0.75+0.35*cloud(at*40.0);' }), shadow = inside({ transparent:true,depthWrite:false,opacity:0.3,color:'#1a120a' });
  add(lathe([[0.138,0.004],[0.166,0],[0.174,0.006],[0.176,0.017],[0.17,0.03],[0.158,0.04],[0.145,0.044],[0.137,0.043],[0.134,0.036],[0.134,0.012]]),inside({ map:'walnut_veneer.jpg',normal:'walnut_veneer_nor.jpg',size:0.5,rough:0.2,color:'#74401f' }));
  add(lathe([[0.139,0.034],[0.139,0.045],[0.1365,0.0485],[0.132,0.048],[0.129,0.043],[0.1275,0.028]]),brass);
  add(new THREE.PlaneGeometry(2.03*R,2.03*R),sheet(face()),0.03);
  // Each hand has a shadow of its own a little lower on the face, and a stripe that glows.
  const hands = [[[[-0.02,0.0035],[0.045,0.0062],[0.07,0]],[[0.02,0.0022],[0.045,0.0038],[0.061,0]]],[[[-0.024,0.003],[0.07,0.0048],[0.106,0]],[[0.03,0.0018],[0.07,0.0029],[0.096,0]]],[[[-0.034,0.003],[-0.018,0.003],[-0.016,0.0008],[0.114,0.0005]]]].map(([shape,stripe],i)=>{
    const hand = new THREE.Group(), under = add(blade(shape,0.0001),shadow,0.0304+0.0002*i), z = 0.0335+0.0022*i; under.position.x = 0.0012*(i+1); under.position.y = -0.002*(i+1); root.add(hand);
    add(blade(shape,0.0009),i===2 ? red : dark,z,hand); if (stripe) add(blade(stripe,0.0003),lume,z+0.0009,hand); return [hand,under];
  });
  add(lathe([[0,0.043],[0.004,0.0425],[0.0055,0.04],[0.0055,0.031]].reverse()),brass);
  const glass = add(lathe([[0.1285,0.0445],[0.11,0.0475],[0.08,0.05],[0.04,0.0515],[0,0.052]]),inside({ transparent:true,depthWrite:false,rough:0.06,color:'#a9b5b5',opacity:0.07 })); glass.material.userData.noShadow = true;
  return { root,show(time) { handsAt(time).forEach((turn,i)=>{ for (const one of hands[i]) one.rotation.z = -turn; }); } };
}
