// A painted board. The letters are drawn once and stand flat on a wall. `lit` boards glow after dark, those on a `line` only while it has power (power.js). `dots` is how many a metre has, `shape` a sheet that is no rectangle, and `sheet` a photo whose folds, dents and stains it has, but not its colour.
import * as THREE from 'three';
import { photo, surface } from './stock.js';
import { makeTex } from './world-kit.js';

export function board({ scene,stock },[x,y,z],[w,h],draw,{ lit = 0,line,rough = 0.7,turn = 0,dots = 220,shape = () => new THREE.PlaneGeometry(w,h),sheet } = {}) {
  const map = makeTex(Math.round(Math.min(2048,w*dots)),Math.round(Math.min(1024,h*dots)),draw); map.generateMipmaps = true; const old = sheet && photo(sheet);
  // What differs from board to board is a uniform, so that all of them share one program.
  const material = surface({ rough,age:`paint = texture2D(face,vFace).rgb; paint *= 0.78+0.35*cloud(at*1.8); ${old ? `paint *= pow(clamp(dot(texture2D(sheetMap,vFace*sheetAt.xy+sheetAt.zw).rgb/max(sheetMean,vec3(0.02)),vec3(0.3,0.6,0.1)),0.2,1.3),1.7);` : ''} float lamp = dusk*${lit.toFixed(2)}${line===undefined ? '' : `*max(0.0,power[${line}])`}; glow = paint*lamp; paint *= 1.0-lamp;`,uniforms:{ face:{ value:map },...(old && { sheetMap:{ value:old.map },sheetMean:old.mean,sheetAt:{ value:new THREE.Vector4(w/0.7,h/0.7,7.31*(x+z)%1,3.7*(y+z)%1) } }) },declare:'uniform sampler2D face;'+(old ? ' uniform sampler2D sheetMap; uniform vec3 sheetMean; uniform vec4 sheetAt;' : '') });
  const mesh = new THREE.Mesh(shape(),material); mesh.matrixAutoUpdate = false; mesh.receiveShadow = true;
  mesh.matrix.makeRotationY(turn).setPosition(x,y,z).premultiply(stock.base); scene.add(mesh);
}
export const font = (px,weight = 700) => `${weight} ${px}px "Helvetica Neue",Arial,sans-serif`;
