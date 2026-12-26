// What the tools do where he lives: the note about the bulbs in the hall downstairs, and the pictures from the Smena on their nails in the living room of flat 79 (../tools.js).
import * as THREE from 'three';
import { HAND } from './stair-parts.js';
import { NAILS, place } from './flat-plan.js';
import { HOME } from './stair-plan.js';
import { nailOf } from './tools.js';

// How wide and high a picture is with its white border, and how far its nail is under its upper edge.
export const PICTURE = [0.33,0.225], UNDER = 0.011;
const page = (wide,high) => { const canvas = document.createElement('canvas'); canvas.width = wide; canvas.height = high; const map = new THREE.CanvasTexture(canvas); map.anisotropy = 8; return { canvas,map,c:canvas.getContext('2d') }; };

// Two hands wrote on it, one after the other. `make` is the plaster’s own light (`indoors` in stairwell.js).
export function noteOnStairs(make) {
  const { map,c } = page(384,512); let shown = -1;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.34,0.453),make({ rough:0.9,declare:'uniform sampler2D wrote;',uniforms:{ wrote:{ value:map } },age:'paint = pow(texture2D(wrote,vFace).rgb,vec3(2.2))*(0.86+0.2*cloud(at*9.0));' })); mesh.name = 'note'; mesh.visible = false;
  const lines = (list,y,step) => list.forEach((t,i)=>c.fillText(t,192,y+i*step,350));
  return { mesh,show(much) {
    if (much===shown) return; shown = much; mesh.visible = much>0; if (!much) return; c.fillStyle = '#ece5d0'; c.fillRect(0,0,384,512); c.strokeStyle = '#8ea6c455'; c.lineWidth = 1.5; for (let i=1;i<18;i++) { c.beginPath(); c.moveTo(0,i*28); c.lineTo(384,i*28); c.moveTo(i*28,0); c.lineTo(i*28,512); c.stroke(); }
    c.textAlign = 'center'; c.fillStyle = '#2b3f86'; c.font = `700 42px ${HAND}`; lines(['Cine a luat','becu’, să-i ardă','și frigideru’.'],92,62); if (much<2) return; c.save(); c.translate(192,370); c.rotate(-0.05); c.translate(-192,-370); c.fillStyle = '#8c2a26'; c.font = `700 40px ${HAND}`; lines(['Mersi.','Da’ te-am văzut.'],350,58); c.restore(); map.needsUpdate = true;
  },again() { map.needsUpdate = true; } };
}

export function picturesAtHome(make,materials,Stock) {
  const root = new THREE.Group(), spots = NAILS.map((n,i)=>{
    const [x,z] = place(n.a,n.b), g = new THREE.Group(), { c,map,canvas } = page(660,450), nail = nailOf(Stock,materials), sheet = new THREE.Mesh(new THREE.PlaneGeometry(...PICTURE).translate(0,UNDER-PICTURE[1]/2,0),make({ rough:0.35,side:THREE.DoubleSide,declare:'uniform sampler2D shot;',uniforms:{ shot:{ value:map } },age:'paint = pow(texture2D(shot,vFace).rgb,vec3(2.2))*0.95;' }));
    g.position.set(x,HOME.height+n.y,z); g.rotation.y = n.turn; g.add(nail,sheet); root.add(g); nail.visible = sheet.visible = false; let src = '';
    return { g,nail,sheet,
      // How deep the nail is in the wall, 0 to 1, or null for none; and the picture, `off` metres below its place.
      set(deep,photo,off = 0) { nail.visible = deep!==null; nail.position.z = 0.006-0.036*(deep ?? 0); nail.rotation.set(0.12*(1-(deep ?? 0)),0,0); sheet.visible = !!photo; sheet.position.set(0.1*off,-off,0.007+0.25*off); sheet.rotation.set(-0.3*off,0,0.03*Math.sin(i*2.3+1)+0.4*off); if (!photo || photo.src===src) return; src = photo.src; const image = new Image(); image.onload = () => { c.fillStyle = '#f1ecdd'; c.fillRect(0,0,canvas.width,canvas.height); c.drawImage(image,30,30,600,390); map.needsUpdate = true; }; image.src = src; }
    };
  }); return { root,spots,materials };
}
