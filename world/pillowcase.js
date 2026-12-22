// Tanti Valentina's pillowcase, white with small blue flowers. It lies on Sandu's motor until somebody tells her, and then hangs
// on her line again. The oil has not come out.
import * as THREE from 'three';
import { makeTex } from './world-kit.js';
import { snowy } from './stock.js';
import { seeded } from './geom.js';

const W = 0.5, L = 0.66, AWAY = 14;

function cloth(c,w,h) {
  const pick = seeded(22); c.fillStyle = '#d9d7cd'; c.fillRect(0,0,w,h);
  for (let j=0;j<9;j++) for (let i=0;i<7;i++) {
    const x = w*(i+0.5+0.5*(j%2))/7.5, y = h*(j+0.5)/9, turn = 6.3*pick();
    c.strokeStyle = '#5f7a5a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x,y); c.lineTo(x+13*Math.cos(turn),y+13*Math.sin(turn)); c.stroke();
    c.fillStyle = '#3d5fa8'; for (let k=0;k<5;k++) { const a = turn+1.257*k; c.beginPath(); c.arc(x+5*Math.cos(a),y+5*Math.sin(a),3.7,0,7); c.fill(); }
    c.fillStyle = '#d8b04a'; c.beginPath(); c.arc(x,y,2.4,0,7); c.fill();
  }
  // Where the motor was wiped.
  for (let i=0;i<26;i++) { c.fillStyle = `rgba(38,31,22,${0.05+0.13*pick()})`; c.beginPath(); c.ellipse(w*(0.56+0.28*(pick()-0.5)),h*(0.52+0.3*(pick()-0.5)),8+30*pick(),5+13*pick(),3*pick(),0,7); c.fill(); }
}

// Returns a step that puts it where it belongs, while the walker is too far away to see that.
export function createPillowcase(scene,props) {
  const material = snowy(new THREE.MeshStandardMaterial({ map:makeTex(384,512,cloth),roughness:0.95,side:THREE.DoubleSide }),0.6);
  // shortcut: read once, so in the editor it follows a moved motor or line only after a reload.
  const put = (kind,shape) => {
    const prop = props.find(p=>p.kind===kind), g = new THREE.PlaneGeometry(W,L,20,26), at = g.attributes.position;
    for (let i=0;i<at.count;i++) at.setXYZ(i,...shape(at.getX(i),at.getY(i)));
    g.computeVertexNormals(); const mesh = new THREE.Mesh(g,material); mesh.castShadow = mesh.receiveShadow = true; mesh.name = 'pillowcase';
    if (prop) { mesh.position.set(prop.x,0,prop.z); mesh.rotation.y = prop.turn; scene.add(mesh); } return mesh;
  };
  // Thrown over the top of the motor, so that all four sides hang down.
  const thrown = put('motor',(x,y)=>{
    const over = (v,half) => Math.max(0,Math.abs(v)-half), a = over(x,0.12), b = over(y,0.155), down = Math.hypot(a,b);
    return [0.11+Math.sign(x)*(Math.min(Math.abs(x),0.12)+0.12*a)+0.012*Math.sin(23*y),0.785-0.86*down+0.006*Math.sin(31*x+17*y),Math.sign(y)*(Math.min(Math.abs(y),0.155)+0.3*b)+0.014*Math.sin(27*x)];
  });
  const hung = put('washing',(x,y)=>[2.75+x*(1-0.05*(0.5-y/L)),2.045-(L/2-y),0.65+0.03*(0.5-y/L)*Math.sin(17*x)]);
  hung.visible = false;
  return (told,{ x,z })=>{
    if (told===hung.visible || [thrown,hung].some(m=>Math.hypot(m.position.x-x,m.position.z-z)<AWAY)) return;
    hung.visible = told; thrown.visible = !told;
  };
}
