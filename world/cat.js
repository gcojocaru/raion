// The cat of the shop, asleep on the scales: a scan of a real one, with its photo for a coat (cat-data.js). It lies with its paws and face towards the customers, and breathes.
import * as THREE from 'three';
import { photo, surface } from './stock.js';
import data, { CORNERS, FACES } from './cat-data.js';

function shape() {
  const { buffer } = Uint8Array.from(atob(data),c=>c.charCodeAt(0)), g = new THREE.BufferGeometry(), spots = new Int16Array(buffer,0,3*CORNERS), on = new Uint16Array(buffer,6*CORNERS,2*CORNERS), faces = new Uint16Array(buffer,10*CORNERS,3*FACES), out = new Int8Array(buffer,10*CORNERS+6*FACES,3*CORNERS);
  g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(spots,v=>v/1e5),3)); g.setAttribute('normal',new THREE.BufferAttribute(out,3,true)); g.setAttribute('uv',new THREE.BufferAttribute(on,2,true)); g.setIndex(new THREE.BufferAttribute(faces,1)); return g;
}
// `x, y, z` is the middle of what it lies on.
export function cat([x,y,z]) {
  const { map } = photo('cat.webp'); map.flipY = false;
  const material = surface({ indoor:true,rough:1 }), before = material.onBeforeCompile, key = material.customProgramCacheKey(); material.map = map;
  material.onBeforeCompile = shader => {
    before(shader);
    // Some twenty breaths a minute, out more slowly than in. The flank rises with them, and the paws and the head lie still.
    shader.vertexShader = 'uniform float now;\n'+shader.vertexShader.replace('#include <project_vertex>','transformed += objectNormal*0.0025*sin(now*2.1+0.5*sin(now*2.1))*smoothstep(0.0,0.1,position.x)*smoothstep(0.03,0.11,position.y);\n#include <project_vertex>');
  };
  material.customProgramCacheKey = () => key+'cat';
  const mesh = new THREE.Mesh(shape(),material); mesh.name = 'cat'; mesh.position.set(x,y,z); mesh.castShadow = mesh.receiveShadow = true; return mesh;
}
