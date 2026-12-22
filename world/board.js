// A painted board. The letters are drawn once and stand flat on a wall. `lit` boards glow after dark, those on a `line` only while it has power (power.js). `dots` is how many a metre has.
import * as THREE from 'three';
import { surface } from './stock.js';
import { makeTex } from './world-kit.js';

export function board({ scene,stock },[x,y,z],[w,h],draw,{ lit = 0,line,rough = 0.7,turn = 0,dots = 220 } = {}) {
  const map = makeTex(Math.round(Math.min(2048,w*dots)),Math.round(Math.min(1024,h*dots)),draw); map.generateMipmaps = true;
  const material = surface({ rough,age:`paint = texture2D(face,vFace).rgb; paint *= 0.78+0.35*cloud(at*1.8); float lamp = dusk*${lit.toFixed(2)}${line===undefined ? '' : `*max(0.0,power[${line}])`}; glow = paint*lamp; paint *= 1.0-lamp;`,uniforms:{ face:{ value:map } },declare:'uniform sampler2D face;' });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w,h),material); mesh.matrixAutoUpdate = false; mesh.receiveShadow = true;
  mesh.matrix.makeRotationY(turn).setPosition(x,y,z).premultiply(stock.base); scene.add(mesh);
}
export const font = (px,weight = 700) => `${weight} ${px}px "Helvetica Neue",Arial,sans-serif`;
