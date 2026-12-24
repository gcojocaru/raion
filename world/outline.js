// A line round a body or a thing: its meshes once more, a little fatter, of which only the far side is drawn, so that all that shows of them is their edge.
import * as THREE from 'three';

export function createEdge(wide) {
  const edge = new THREE.MeshBasicMaterial({ side:THREE.BackSide,toneMapped:false });
  // Many things are one shape repeated in many sizes (InstancedMesh): there the edge is added once each has its size, so that it is as wide everywhere.
  edge.onBeforeCompile = shader => { shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',`vec3 transformed = position;
#ifndef USE_INSTANCING
  transformed += normal*${wide};
#endif`).replace('#include <project_vertex>',`#include <project_vertex>
#ifdef USE_INSTANCING
  mat3 sized = mat3(instanceMatrix); vec3 out_ = sized*(normal/vec3(dot(sized[0],sized[0]),dot(sized[1],sized[1]),dot(sized[2],sized[2])));
  mvPosition.xyz += normalize(normalMatrix*out_)*${wide}; gl_Position = projectionMatrix*mvPosition;
#endif`); }; return edge;
}
// The hulls hang beside the meshes under `root`, and follow them.
export function outline(root,edge) {
  const worn = []; root.traverse(o=>{ if (o.isMesh && o.visible && o.geometry.attributes.normal && !o.material.transparent) worn.push(o); });
  return worn.map(o=>{
    const hull = o.isInstancedMesh ? Object.assign(new THREE.InstancedMesh(o.geometry,edge,o.count),{ instanceMatrix:o.instanceMatrix }) : o.isSkinnedMesh ? new THREE.SkinnedMesh(o.geometry,edge) : new THREE.Mesh(o.geometry,edge); if (o.isSkinnedMesh) { hull.bind(o.skeleton,o.bindMatrix); hull.boundingSphere = o.boundingSphere; }
    hull.position.copy(o.position); hull.quaternion.copy(o.quaternion); hull.scale.copy(o.scale); hull.morphTargetInfluences = o.morphTargetInfluences; hull.morphTargetDictionary = o.morphTargetDictionary; o.parent.add(hull); return hull;
  });
}
