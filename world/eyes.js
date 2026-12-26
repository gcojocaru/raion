// Two eyes that shine back when a torch finds them in the dark: something that sits before a car, beside a bin or under a bench, looks for a moment, blinks and is gone. Nobody ever sees more of it.
import * as THREE from 'three';

// Where it may sit in the first yard, [x, z], and to which side it runs. It is always the nearest place that the light comes near to, and never the same twice in a row.
export const LAIRS = [[-13.4,35.6,1],[26.8,30.4,-1],[-32,34.2,1],[2.5,24,1],[-24,8,-1],[-7,19.5,1],[32.6,36.6,-1],[12.2,17,1],[-9.2,9.6,1]];
const APART = 0.034, HIGH = 0.24, REST = 25, NEAR = 3.2, FAR = 17;
// How wide open they are `t` seconds after the light has found them, and how far whoever they belong to has run. Nothing after `GONE`.
export const GONE = 3.1;
export const open = t => t<0 || t>GONE ? 0 : Math.min(1,t/0.12)*(t>1.3 && t<1.46 ? Math.abs(t-1.38)/0.08 : 1)*(t>GONE-0.3 ? (GONE-t)/0.3 : 1);
export const ran = t => t<2.2 ? 0 : 3.4*(t-2.2)**1.4;

export function createEyes(scene) {
  const g = new THREE.CircleGeometry(1,16), m = new THREE.MeshBasicMaterial({ color:new THREE.Color(1.5,3.4,1.7),fog:false }), root = new THREE.Group(), two = [-1,1].map(()=>{ const eye = new THREE.Mesh(g,m); root.add(eye); return eye; }), a = new THREE.Vector3(), side = new THREE.Vector3(); root.visible = false; root.name = 'eyes'; scene.add(root);
  let at = null, last = null, t = 0, wait = 0;
  return {
    get seen() { return at && { x:at[0],z:at[1],t }; },
    // `beam` is where the light comes from, where it goes and how wide it is (its cosine), or nothing.
    step(delta,beam) {
      wait -= delta; if (!at && beam && wait<=0) { at = LAIRS.find(l=>{ if (l===last) return; a.set(l[0],HIGH,l[1]).sub(beam.from); const far = a.length(); return far>NEAR && far<FAR && a.divideScalar(far).dot(beam.way)>beam.wide; }) ?? null; t = 0; }
      if (!at) return void (root.visible = false); t += delta; const wide = beam ? open(t) : 0; if (t>GONE || !beam) { last = at; at = null; wait = REST; root.visible = false; return; }
      const [x,z,way] = at, gone = ran(t); a.set(beam.from.x-x,0,beam.from.z-z); const far = a.length(); a.divideScalar(far); side.set(a.z,0,-a.x); root.visible = wide>0.02; root.position.set(x,HIGH+0.05*Math.abs(Math.sin(9*gone)),z).addScaledVector(side,way*gone); root.rotation.y = Math.atan2(a.x,a.z)+way*Math.min(1,gone);
      // From far away they would be less than a pixel, and still one sees them.
      const r = Math.max(0.0085,0.0011*far); two.forEach((eye,i)=>{ eye.position.x = (i ? 1 : -1)*Math.max(APART,2.1*r); eye.scale.set(r,r*wide,1); });
    }
  };
}
