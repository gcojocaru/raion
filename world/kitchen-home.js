// What of the goods of the lady with the thermos flasks is in the kitchen of flat 79: the kettle on the stove with the gas under it and the steam over it, the mugs on the sill, and the colander over the lamp. ../kettle.js says what they do.
import * as THREE from 'three';
import { KETTLE, MUGS, SIEVE } from './stall-goods.js';
import { KETTLE_AT, MUGS_AT, SIEVE_AT, place } from './flat-plan.js';
import { BOWL, THINGS } from './kitchenware.js';
import { HOME } from './stair-plan.js';

const inWorld = ({ a,b,y }) => { const [x,z] = place(a,b); return new THREE.Vector3(x,HOME.height+y,z); };
// The four mugs in the order they stand in. The last one is not for sale.
export const SHELF = [...MUGS.map(w=>w.id),'kitchen_mug_snail'];
// Where the steam comes out, and the tea when the kettle is tipped.
export const SPOUT = new THREE.Vector3(0.163,0.142,0);

// Puffs that rise, widen and are gone. `from` is where, `much` how many of them there are, and `way` where they are blown to.
function steam(count) {
  const canvas = Object.assign(document.createElement('canvas'),{ width:64,height:64 }), c = canvas.getContext('2d'), g = c.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,0.55)'); g.addColorStop(0.5,'rgba(255,255,255,0.2)'); g.addColorStop(1,'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0,0,64,64);
  const map = new THREE.CanvasTexture(canvas), root = new THREE.Group(), all = Array.from({ length:count },(_,i)=>{ const one = new THREE.Sprite(new THREE.SpriteMaterial({ map,transparent:true,depthWrite:false,opacity:0,rotation:i*2.1 })); one.visible = false; one.renderOrder = 4; one.userData = { t:i/count,go:0 }; root.add(one); return one; }); root.name = 'steam';
  return { root,step(delta,from,much,way,bright,wide = 1) { for (const one of all) { const u = one.userData; u.t += delta/1.5; if (u.t>=1) { u.t %= 1; u.go = much; u.from = from.clone(); u.way = way.clone(); u.lean = (Math.random()-0.5)*0.09; } one.visible = u.go>0.01; if (!one.visible) continue; const t = u.t; one.position.copy(u.from).addScaledVector(u.way,0.16*(1-(1-t)**2)); one.position.x += u.lean*t; one.position.y += 0.3*t*t; one.scale.setScalar((0.022+0.16*t)*wide); one.material.opacity = 0.75*u.go*Math.min(1,8*t)*(1-t)**1.3; one.material.color.setScalar(bright); } } };
}

export function kitchenAtHome(make,{ kettle:oldKettle,shade,light,lamp }) {
  const root = new THREE.Group(), own = ({ picture,color,...more } = {}) => { const m = picture ? make({ ...more,declare:'uniform sampler2D marks; ',uniforms:{ marks:{ value:picture } },age:'paint = texture2D(marks,vFace).rgb;' }) : make(more); if (color) m.color.set(color); return m; };
  const kettle = THINGS[KETTLE.id](own), mugs = SHELF.map(id=>THINGS[id](own)), sieve = THINGS[SIEVE.id](own), rests = inWorld(KETTLE_AT), stands = MUGS_AT.map(inWorld), hangs = inWorld(SIEVE_AT); root.name = 'kitchen things';
  kettle.position.copy(rests); kettle.rotation.y = -0.6; mugs.forEach((m,i)=>{ m.position.copy(stands[i]); m.rotation.y = 0.35-0.2*i; }); sieve.position.copy(hangs).y += BOWL.h; sieve.rotation.set(Math.PI,0,0); root.add(kettle,...mugs,sieve);
  // A ring of small blue flames around the burner, each of them a cone that shivers.
  const flames = new THREE.Group(), blue = new THREE.MeshBasicMaterial({ color:'#2a5cff',transparent:true,opacity:0.55,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false }), pale = new THREE.MeshBasicMaterial({ color:'#9fd0ff',transparent:true,opacity:0.5,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false }), tall = new THREE.ConeGeometry(0.0062,0.026,7,1,true).translate(0,0.013,0), small = new THREE.ConeGeometry(0.0034,0.011,6,1,true).translate(0,0.0055,0);
  for (let k=0;k<16;k++) { const t = k*Math.PI/8, one = new THREE.Group(); one.add(new THREE.Mesh(tall,blue),new THREE.Mesh(small,pale)); one.position.set(0.034*Math.cos(t),0,0.034*Math.sin(t)); one.rotation.set(0.85*Math.sin(t),0,-0.85*Math.cos(t)); flames.add(one); } flames.position.copy(rests).y -= 0.024; flames.name = 'gas'; flames.visible = false;
  const puffs = steam(14), stream = new THREE.Mesh(new THREE.CylinderGeometry(0.0032,0.0024,1,8,1,true).translate(0,-0.5,0),own({ rough:0.05,color:'#8a4a18' })); stream.visible = false; root.add(flames,puffs.root,stream);
  const holes = sieve.getObjectByName('holes').material, dark = new THREE.Color('#15130f'), warm = new THREE.Color('#ffedc4'), tip = new THREE.Vector3(), way = new THREE.Vector3(); let now = 0;
  return { root,kettle,mugs,sieve,rests,stands,
    // What is there: whose flags are set, in the order of SHELF.
    show({ kettle:has,mugs:which,sieve:hung }) { kettle.visible = has; for (const o of oldKettle) o.visible = !has; mugs.forEach((m,i)=>{ m.visible = which[i]; }); sieve.visible = hung; for (const o of shade) o.visible = !hung; light.x = +hung; },
    tea(i,full) { const t = mugs[i].getObjectByName('tea'); t.visible = full>0.02; t.position.y = 0.012+0.052*full; t.scale.setScalar(0.9+0.1*full); },
    // For every frame: how high the gas burns, how much steam there is, and how far the colander has turned and leans.
    step(delta,{ gas = 0,much = 0,turned = 0,leans = 0,pours = null,clear = false }) {
      now += delta; const bright = 0.16+0.75*Math.min(1,lamp()); light.y = turned; light.z = leans; light.w = 0.8*gas; sieve.rotation.set(Math.PI,-turned,-leans); holes.color.lerpColors(dark,warm,Math.min(1,lamp()));
      flames.visible = gas>0.02; if (flames.visible) flames.children.forEach((o,k)=>o.scale.setScalar(gas*(0.85+0.14*Math.sin(now*23+k*2.3)+0.08*Math.sin(now*41+k*5)))); kettle.updateMatrixWorld(); kettle.localToWorld(tip.copy(SPOUT)); if (root.parent) root.parent.worldToLocal(tip); way.set(0.75,0.55,0).applyQuaternion(kettle.quaternion); puffs.step(delta,tip,much,way,bright);
      stream.visible = pours!==null; if (stream.visible) { stream.position.copy(tip); stream.scale.set(clear ? 2.2 : 1,Math.max(0.01,tip.y-pours),clear ? 2.2 : 1); stream.material.color.set(clear ? '#b9c6c8' : '#8a4a18'); }
    } };
}
