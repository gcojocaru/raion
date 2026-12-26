// What there is a lot of is drawn a square of the neighbourhood at a time, so that a square out of view costs nothing. From far away a square has fewer pieces, or plainer ones.
// Every distance here is in metres before a lens of 90 degrees, as in character/detail.js: a camera that zooms in sees more.
import * as THREE from 'three';

// How long the side of a square is, in metres.
export const SIDE = 18;
// The list cut into squares, each in the order of the list. `at` says where a piece stands, [x, z].
export function squares(list,at,side = SIDE) {
  const all = new Map();
  for (const one of list) { const [x,z] = at(one), key = Math.floor(x/side)+' '+Math.floor(z/side); if (!all.has(key)) all.set(key,[]); all.get(key).push(one); }
  return [...all.values()];
}

const ball = new THREE.Sphere(), eye = new THREE.Vector3();
// How far the nearest edge of what a mesh draws is.
export function away(mesh,camera) {
  ball.copy(mesh.boundingSphere).applyMatrix4(mesh.matrixWorld); return Math.max(0,eye.setFromMatrixPosition(camera.matrixWorld).distanceTo(ball.center)-ball.radius)/camera.projectionMatrix.elements[5];
}

// How many of the pieces are left at a distance when all of them are drawn up to `full`: about the same number on every part of the screen.
export const share = (far,full) => far<=full ? 1 : (full/far)**2;
// The last few before the end shrink away, so that nothing pops up.
const FADE = 0.15;
// Pieces that lie or stand about in any order: `list` holds [Matrix4, Color] of each. Those that are left spread out along `axes` up to `most` times, or the ground would look barer from afar.
// They throw no shadow.
export function scatter(scene,geometry,material,list,{ name,full,axes,most }) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey(), spread = axes.length>2 ? 'sqrt(1.0/left)' : '1.0/left';
  material.onBeforeCompile = (shader,renderer) => {
    before.call(material,shader,renderer);
    shader.vertexShader = 'attribute float rank;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      { float far = distance(instanceMatrix[3].xyz,cameraPosition)/projectionMatrix[1][1], left = far<=${full.toFixed(1)} ? 1.0 : pow(${full.toFixed(1)}/far,2.0);
        transformed *= clamp((left*${(1+FADE).toFixed(2)}-rank)/(left*${FADE.toFixed(2)}),0.0,1.0); transformed.${axes} *= min(${most.toFixed(1)},${spread}); }`);
  };
  material.customProgramCacheKey = () => key+'scatter'+[full,axes,most];
  const all = new THREE.Group(); all.name = name;
  for (const some of squares(list,([m])=>[m.elements[12],m.elements[14]])) {
    const g = new THREE.BufferGeometry().copy(geometry), mesh = new THREE.InstancedMesh(g,material,some.length), many = some.length;
    // Its place in the queue to disappear, 0 to 1. The last ones go first.
    g.setAttribute('rank',new THREE.InstancedBufferAttribute(Float32Array.from(some,(_,i)=>i/many),1));
    some.forEach(([m,c],i)=>{ mesh.setMatrixAt(i,m); mesh.setColorAt(i,c); });
    mesh.computeBoundingSphere(); mesh.receiveShadow = true; mesh.name = name; all.add(mesh);
    mesh.onBeforeRender = (renderer,scene,camera) => { mesh.count = Math.min(many,Math.ceil(many*(1+FADE)*share(away(mesh,camera),full))); };
  }
  scene.add(all); return all;
}

// From how far a small piece is drawn as the plain one behind it in the same geometry, `userData.plain` as [start, count], or [start, count, from how far], and then its shadow is always the plain one's.
export const PLAIN = 7;
export function plainer(mesh) {
  const { geometry:g } = mesh, [start,count,from] = g.userData.plain, choose = (camera,shadow) => g.setDrawRange(...(from && shadow || away(mesh,camera)>(from ?? PLAIN)) ? [start,count] : [0,start]);
  mesh.onBeforeRender = (renderer,scene,camera) => choose(camera); mesh.onBeforeShadow = (renderer,object,camera) => choose(camera,true);
}
