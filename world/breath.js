// Breath in the cold: soft puffs before the mouth that slow down, rise a little and thin out.
import * as THREE from 'three';
import { flow } from './light.js';
import { outflow } from '../character/runner-stride.js';

const COUNT = 320, LIFE = 1.9, EACH = 40, FAR = 16;
const at = new THREE.Vector3(), way = new THREE.Vector3(), turn = new THREE.Quaternion();
const lamplight = new THREE.Color('#ffc890'), some = r => (Math.random()-0.5)*2*r;

export function createBreath(scene) {
  const make = size => new THREE.BufferAttribute(new Float32Array(COUNT*size),size).setUsage(THREE.DynamicDrawUsage);
  const seat = make(3), drift = make(3), born = make(2), lungs = new WeakMap(); born.array.fill(-99); let next = 0;
  const g = new THREE.BufferGeometry().setAttribute('position',seat).setAttribute('drift',drift).setAttribute('born',born);
  const uniforms = { now:flow.now,tone:{ value:new THREE.Color() },thick:{ value:0 },pixels:{ value:1 } };
  // born: when, and a number of its own.
  const mesh = new THREE.Points(g,new THREE.ShaderMaterial({ uniforms,transparent:true,depthWrite:false,fog:false,
    vertexShader:`attribute vec3 drift; attribute vec2 born; uniform float now, pixels; varying float vSeen, vOwn;
    void main() { float t = now-born.x, age = clamp(t/${LIFE},0.0,1.0); vOwn = born.y;
      vec4 q = viewMatrix*vec4(position+drift*(1.0-exp(-2.6*t))/2.6+vec3(0.0,0.05*t*t,0.0),1.0);
      // Not in the eyes of whoever looks from close by.
      vSeen = smoothstep(0.0,0.1,age)*(1.0-age)*(1.0-age)*smoothstep(0.35,1.0,-q.z);
      gl_Position = vSeen>0.0 ? projectionMatrix*q : vec4(2.0,2.0,2.0,1.0); gl_PointSize = min(300.0,(0.03+0.25*sqrt(age))*pixels*projectionMatrix[1][1]/max(0.1,-q.z)); }`,
    fragmentShader:`uniform vec3 tone; uniform float thick; varying float vSeen, vOwn;
    void main() { vec2 p = gl_PointCoord-0.5; p += 0.07*sin(p.yx*11.0+6.283*vOwn); gl_FragColor = vec4(tone,thick*vSeen*pow(max(0.0,1.0-4.0*dot(p,p)),1.5)); }` }));
  mesh.frustumCulled = false; mesh.name = 'breath'; scene.add(mesh);
  return (delta,people,{ camera,air,cover,height,share,lamps }) => {
    // It takes the colour of the sky, and after dark it catches the light of the lamps.
    uniforms.tone.value.copy(scene.fog.color).multiplyScalar(1.5+0.8*flow.dusk.value).lerp(lamplight,0.3*flow.dusk.value*lamps); uniforms.thick.value = share*(0.08+0.04*air.snow); uniforms.pixels.value = height/2;
    let fresh = false;
    for (const who of people) {
      const { motion,root } = who, out = outflow(motion);
      if (!out || !root.visible || root.position.distanceTo(camera.position)>FAR) continue;
      const head = who.anchors.head, blow = 0.5*air.wind*(1-cover); let due = (lungs.get(who) ?? 0)+delta*EACH*out;
      if (due>=1) { head.updateWorldMatrix(true,false); head.getWorldQuaternion(turn); fresh = true; }
      for (;due>=1;due--,next = (next+1)%COUNT) {
        // The mouth, as far from the joint of the head as in the model. It looks along -z.
        head.localToWorld(at.set(some(0.008),-0.068+some(0.004),-0.115)); seat.setXYZ(next,at.x,at.y,at.z);
        way.set(some(0.12),-0.12+some(0.1),-0.75-0.35*Math.random()-0.25*motion.speed).applyQuaternion(turn);
        drift.setXYZ(next,way.x+blow,way.y,way.z+0.4*blow); born.setXY(next,flow.now.value,Math.random());
      }
      lungs.set(who,due);
    }
    if (fresh) seat.needsUpdate = drift.needsUpdate = born.needsUpdate = true;
  };
}
