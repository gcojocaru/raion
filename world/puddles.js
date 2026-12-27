// The puddles of a run, and the splash of whoever does not jump over them.
import * as THREE from 'three';
import { seeded } from './geom.js';
import { createPuffs } from './breath.js';
import { PUDDLES } from './race-plan.js';

export function createPuddles(scene,all = PUDDLES) {
  const group = new THREE.Group(); group.name = 'puddles'; group.visible = false; scene.add(group);
  // Water with a ragged edge, as smooth as glass, in wet mud.
  const water = new THREE.MeshStandardMaterial({ color:'#10130f',roughness:0.04,metalness:0.1,envMapIntensity:1.4,polygonOffset:true,polygonOffsetFactor:-2 }), wet = new THREE.MeshStandardMaterial({ color:'#1d1913',roughness:0.45,transparent:true,opacity:0.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1 });
  all.forEach((p,n)=>{
    const pick = seeded(50+n), waves = [2,3,5,8,13].map(k=>[k,0.16/Math.sqrt(k),6.283*pick()]), rim = a => 0.98+waves.reduce((sum,[k,high,from])=>sum+high*Math.sin(k*a+from),0);
    for (const [grow,material,y] of [[0.14,wet,0.045],[0,water,0.06]]) {
      const shape = new THREE.Shape(Array.from({ length:72 },(_,i)=>{ const a = i/72*2*Math.PI, r = rim(a)+grow; return new THREE.Vector2(p.wide*r*Math.cos(a),p.long*r*Math.sin(a)); })), m = new THREE.Mesh(new THREE.ShapeGeometry(shape).rotateX(-Math.PI/2),material);
      m.position.set(p.x,y,p.z); m.rotation.y = p.heading; m.receiveShadow = true; group.add(m);
    }
  });
  const { uniforms,puff } = createPuffs(scene,'splash',{ count:90,life:0.8,size:[0.05,0.09],rise:-4.6 }), at = new THREE.Vector3(), way = new THREE.Vector3(); uniforms.thick.value = 0.55;
  return { group,splash({ x,z },pixels) {
    uniforms.pixels.value = pixels; uniforms.tone.value.copy(scene.fog.color).multiplyScalar(1.6);
    for (let i=0;i<70;i++) { const a = 6.283*Math.random(), v = 0.5+1.6*Math.random(); puff(at.set(x+0.25*Math.cos(a),0.06,z+0.25*Math.sin(a)),way.set(v*Math.cos(a),2.2+2.6*Math.random(),v*Math.sin(a))); }
  } };
}
