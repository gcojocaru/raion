// Everything built in the neighbourhood comes from a few shapes drawn in large batches. `Stock` collects them by
// material. Surfaces take their photo from where they stand in the world, so no part needs texture coordinates.
import * as THREE from 'three';
import { flow } from './light.js';
import { flowUniforms } from './world-kit.js';
import { LINES } from './power.js';
import { squares, plainer } from './squares.js';

const NOISE = `
float hash2(vec2 p) { p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float grain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y); }
float cloud(vec2 p) { return 0.5*grain(p)+0.28*grain(2.1*p+7.3)+0.14*grain(4.3*p+1.7)+0.08*grain(9.1*p); }
`;
export { NOISE };

const loader = new THREE.TextureLoader(), photos = new Map(), waiting = [];
// A photo and its average colour, so that the paint gives the hue and the photo only the texture.
export function photo(file,colour = true) {
  if (photos.has(file)) return photos.get(file);
  const mean = { value:new THREE.Color(0.5,0.5,0.5) }, entry = { mean };
  waiting.push(new Promise(done=>{
    entry.map = loader.load(new URL('../textures/'+file,import.meta.url).href,({ image })=>{
      const c = document.createElement('canvas'); c.width = c.height = 16;
      const ctx = c.getContext('2d',{ willReadFrequently:true }); ctx.drawImage(image,0,0,16,16);
      const sum = [0,0,0], data = ctx.getImageData(0,0,16,16).data;
      for (let i=0;i<data.length;i+=4) for (let d=0;d<3;d++) sum[d] += data[i+d]/65280;
      mean.value.setRGB(...sum,THREE.SRGBColorSpace); done();
    },undefined,done);
  }));
  entry.map.wrapS = entry.map.wrapT = THREE.RepeatWrapping; entry.map.anisotropy = 8;
  if (colour) entry.map.colorSpace = THREE.SRGBColorSpace;
  photos.set(file,entry); return entry;
}
export const photosReady = () => Promise.all(waiting);

const WORLD_VERTEX = `
  vec4 spot = vec4(transformed,1.0);
  vec3 out3 = objectNormal;
  #ifdef USE_INSTANCING
    spot = instanceMatrix*spot; mat3 place = mat3(instanceMatrix);
    out3 = place*(out3/vec3(dot(place[0],place[0]),dot(place[1],place[1]),dot(place[2],place[2])));
  #endif
  vSpot = (modelMatrix*spot).xyz; vOut = normalize(mat3(modelMatrix)*out3);`;

// A surface: paint times a photo, and `age` in GLSL for how it has weathered. It may change `paint`, `rough` and `metal`. What is `hung` on a hinge takes its wear along.
// `bend` is GLSL for what the wind moves: it changes `transformed`, a corner of the part, and leaves in `slope` how steep that makes the front along x and y, in metres. Its shadow bends too.
export function surface({ map,normal,size = 2,strength = 0.8,rough = 0.9,metal = 0,age = '',depth = 1,indoor = false,extra = false,once = false,hung = false,bend = '',uniforms = {},declare = '',...options }) {
  const material = new THREE.MeshStandardMaterial({ roughness:rough,metalness:metal,...options });
  const colour = map && photo(map), bump = normal && photo(normal,false);
  material.userData.extra = extra; if (bend) material.userData.shade = bent(bend);
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,{ photoMap:{ value:colour?.map },photoMean:colour?.mean ?? { value:null },photoBump:{ value:bump?.map },wet:flow.wet,dusk:flow.dusk,asleep:flow.asleep,now:flow.now,snow:flow.snow,power:flow.power },bend && { gust:flowUniforms.flowWind },uniforms);
    // `extra` is the same all over a part. It is `flat`, or rounding would break the seeds of the windows, and only where it is used, because that can cost a lot on a Mac (main.js).
    const rest = (hung ? 'varying vec3 vRest, vRestOut; ' : '')+(extra ? 'flat varying vec4 vExtra; ' : '');
    shader.vertexShader = rest+'varying vec3 vSpot, vOut; varying vec2 vFace;'+(extra ? 'attribute vec4 extra;' : '')+(bend && 'uniform float now, gust;')+'\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vFace = uv;'+(bend && `vec2 slope = vec2(0.0); ${bend}
 vNormal = normalize(vNormal-sign(normal.z)*mat3(viewMatrix)*(slope.x*normalize(instanceMatrix[0].xyz)+slope.y*normalize(instanceMatrix[1].xyz)));`)+(extra ? ' vExtra = extra;' : '')+WORLD_VERTEX+(hung ? ' vRest = spot.xyz; vRestOut = normalize(out3);' : ''));
    shader.fragmentShader = `${rest}varying vec3 vSpot, vOut; varying vec2 vFace; ${declare} uniform sampler2D photoMap, photoBump; uniform vec3 photoMean; uniform float wet, dusk, asleep, now, snow, power[${LINES}];\n${NOISE}
      vec2 flat2(vec3 p,vec3 n) { vec3 a = abs(n); return a.y>0.6 ? p.xz : a.x>a.z ? vec2(p.z,p.y) : p.xy; }\n`+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 paint = diffuseColor.rgb; float rough = roughness, shine = metalness, still = 0.0, tread = 0.0; vec3 glow = vec3(0.0); vec2 ripple = vec2(0.0), at = flat2(${hung ? 'vRest,vRestOut' : 'vSpot,vOut'});
        ${colour ? `vec3 shot = texture2D(photoMap,at/${size.toFixed(2)}).rgb/max(photoMean,vec3(0.02));
        // The same photo again at another size breaks up its repeat, unless it is a pattern.
        ${once ? '' : `shot = mix(shot,texture2D(photoMap,at/${(size*3.7).toFixed(2)}+0.37).rgb/max(photoMean,vec3(0.02)),0.35);`}
        paint *= mix(vec3(1.0),shot,${strength.toFixed(2)});` : ''}
        ${age}
        ${indoor ? '' : `
        // Rain darkens everything and polishes what lies flat. Snow settles on what faces the sky, less where people tread.
        float up = smoothstep(0.35,0.8,normalize(vOut).y), soak = clamp(wet*2.0-1.0,0.0,1.0);
        paint *= 1.0-soak*mix(0.12,0.32,up); rough *= 1.0-0.5*soak*up;
        if (snow>0.0) { float lie = up*smoothstep(0.85,1.15,1.25*snow+0.4*cloud(at*0.9)-0.4*tread); paint = mix(paint,vec3(0.6,0.63,0.68)*(0.9+0.14*cloud(at*2.3)),lie); rough = mix(rough,0.9,lie); shine *= 1.0-lie; still *= 1.0-lie; }`}
        diffuseColor.rgb = paint;`)
      .replace('#include <roughnessmap_fragment>','float roughnessFactor = clamp(rough,0.04,1.0);')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor = shine;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance += glow;')
      .replace('#include <normal_fragment_maps>',bump ? `#include <normal_fragment_maps>
        { vec2 tilt = (texture2D(photoBump,at/${size.toFixed(2)}).xy*2.0-1.0)*${depth.toFixed(2)}*(1.0-still)+ripple; vec3 a = abs(vOut);
          vec3 u = a.y>0.6 ? vec3(1,0,0) : a.x>a.z ? vec3(0,0,1) : vec3(1,0,0), v = a.y>0.6 ? vec3(0,0,1) : vec3(0,1,0);
          normal = normalize(normal+(viewMatrix*vec4(u*tilt.x+v*tilt.y,0.0)).xyz*mix(1.0,smoothstep(60.0,12.0,vViewPosition.z),0.7)); }` : '#include <normal_fragment_maps>');
    // The sky reaches the stairwell only through the door.
    if (indoor) shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      reflectedLight.indirectDiffuse *= 0.16;
      reflectedLight.indirectSpecular *= 0.1;`);
  };
  material.customProgramCacheKey = () => [map,normal,size,strength,depth,indoor,extra,once,hung,bend,declare,age].join();
  return material;
}

// What draws the shadow of something that bends.
function bent(bend) {
  const material = new THREE.MeshDepthMaterial();
  material.onBeforeCompile = shader => { Object.assign(shader.uniforms,{ now:flow.now,gust:flowUniforms.flowWind }); shader.vertexShader = 'attribute vec4 extra; uniform float now, gust;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n vec2 slope = vec2(0.0); ${bend}`); };
  material.customProgramCacheKey = () => 'bent'+bend; return material;
}

// Snow on everything that is not a `surface`: plants and what lies under them.
export function snowy(material,share = 1) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (shader,renderer) => {
    before.call(material,shader,renderer); shader.uniforms.snow = flow.snow;
    shader.fragmentShader = 'uniform float snow;\n'+shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(0.6,0.63,0.68),${share.toFixed(2)}*smoothstep(0.1,0.7,snow)*smoothstep(0.15,0.75,dot(normal,(viewMatrix*vec4(0.0,1.0,0.0,0.0)).xyz)));`);
  };
  material.customProgramCacheKey = () => key+'snow'+share; return material;
}

const shapes = {
  box:() => new THREE.BoxGeometry(1,1,1),
  // A box that can bend.
  cloth:() => new THREE.BoxGeometry(1,1,1,6,6,1),
  tube:() => new THREE.CylinderGeometry(0.5,0.5,1,14),
  thin:() => new THREE.CylinderGeometry(0.5,0.5,1,6),
  ring:() => new THREE.TorusGeometry(0.36,0.14,8,22),
  cone:() => new THREE.CylinderGeometry(0.36,0.5,1,20),
  ball:() => new THREE.SphereGeometry(0.5,16,10)
};
const p = new THREE.Vector3(), s = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), tint = new THREE.Color();

export class Stock {
  // `more` adds shapes of one's own to the few above.
  constructor(materials,more = {}) { this.materials = materials; this.shapes = { ...shapes,...more }; this.batches = new Map(); this.base = new THREE.Matrix4(); }
  // Everything added until the next call stands at x, z and is turned by quarter turns or any angle.
  at(x = 0,z = 0,turn = 0,y = 0) { this.base.makeRotationY(turn).setPosition(x,y,z); return this; }
  add(shape,material,[x,y,z],[w,h,d],colour = '#ffffff',[rx,ry,rz] = [0,0,0],extra) {
    const key = shape+' '+material;
    if (!this.batches.has(key)) this.batches.set(key,[]);
    const m = new THREE.Matrix4().compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz)),s.set(w,h,d)).premultiply(this.base);
    this.batches.get(key).push({ m,colour,extra });
  }
  box(material,at,size,colour,turn,extra) { this.add('box',material,at,size,colour,turn,extra); }
  // A bar between two points.
  bar(material,a,b,thick,colour,shape = 'thin',extra) {
    const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), length = way.length();
    const turn = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),way.clone().divideScalar(length)));
    const mid = from.addScaledVector(way,0.5);
    this.add(shape,material,mid.toArray(),[thick,length,thick],colour,[turn.x,turn.y,turn.z],extra);
  }
  // A door on its hinge. `behind` is what one sees when it opens, dark until it gets a picture: where that is, [x, y, z], and how large.
  hang(scene,[x,y,z],middle,size) {
    const door = new THREE.Group(), behind = new THREE.Mesh(new THREE.PlaneGeometry(...size),new THREE.MeshBasicMaterial({ color:'#030302',side:THREE.DoubleSide }));
    door.position.set(x,y,z); behind.position.set(...middle); this.build(door); scene.add(door,behind); return Object.assign(door,{ behind });
  }
  build(scene) {
    for (const [key,all] of this.batches) {
      const [shape,material] = key.split(' '), whole = this.shapes[shape](), kind = this.materials[material], small = whole.userData.plain;
      // What has a plain one for afar (doors.js) goes by squares, because each is at another distance.
      for (const list of small ? squares(all,({ m })=>[m.elements[12],m.elements[14]]) : [all]) {
        const extra = kind.userData.extra && new Float32Array(4*list.length), g = small && extra ? whole.clone() : whole;
        const mesh = new THREE.InstancedMesh(g,kind,list.length);
        mesh.name = 'stock_'+shape+'_'+material;
        list.forEach(({ m,colour,extra:x },i)=>{ mesh.setMatrixAt(i,m); mesh.setColorAt(i,tint.set(colour)); if (extra && x) extra.set(x,4*i); });
        if (extra) g.setAttribute('extra',new THREE.InstancedBufferAttribute(extra,4));
        mesh.castShadow = !kind.userData.noShadow; mesh.receiveShadow = true; if (kind.userData.shade) mesh.customDepthMaterial = kind.userData.shade;
        mesh.computeBoundingSphere(); if (small) plainer(mesh); scene.add(mesh);
      }
    }
  }
}
