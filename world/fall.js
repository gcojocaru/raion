// Rain and snow in a box that goes along with the camera. Every drop keeps its place in the world, so one walks through them.
import * as THREE from 'three';
import { ENTRY, HALF, BACK, HOME } from './stair-plan.js';
import { HOUSE } from './shop-plan.js';
import { DEPOT } from './depot-plan.js';

const R = 20, H = 16, N = 20000, wrap = (v,size) => v-size*Math.floor(v/size);
// Use the final world position, including wind and wrapping, for every outdoor particle.
export const SHELTER = `
  bool sheltered(vec3 p) {
    vec3 q = p-vec3(${ENTRY.x},0.0,${ENTRY.z.toFixed(1)});
    bool inside = abs(q.x)<${HALF+0.15} && q.z<=0.1 && q.z>=-${BACK+0.1};
    bool porch = abs(q.x)<1.5 && q.z<=1.75 && q.z>=0.0 && p.y<3.45;
    bool home = p.x>${HOME.left-0.3} && p.x<${HOME.right+0.3} && p.z<${HOME.near.toFixed(1)} && p.z>${HOME.far-0.3};
    // The canopy extends 1.6 metres over the pavement (district.js).
    bool shop = p.x>${HOUSE.left-1.6} && p.x<${HOUSE.right}.0 && p.z>${HOUSE.far} && p.z<${HOUSE.near} && p.y<4.0;
    bool depot = p.x>${DEPOT.left-0.1} && p.x<${DEPOT.right+0.1} && p.z>${DEPOT.far-0.1} && p.z<${DEPOT.near+0.1} && p.y<${DEPOT.tall+0.1};
    return inside || porch || home || shop || depot;
  }`;
// Where the trolleybus is (street.js). It keeps dry inside, and it always stands along x.
export const cab = { value:new THREE.Vector3(0,-1e3,0) };
// The light of a torch, if one shines (../torch.js): where it is and how strong, where it goes and the cosine of how wide, and its colour.
export const torchLight = { value:new THREE.Vector4(0,-1e3,0,0),way:new THREE.Vector4(0,0,-1,0.94),tone:new THREE.Color('#ffe9c4') };
const PLACE = SHELTER+`
  uniform vec3 around, gone, cab; uniform vec4 torch, torchWay; varying float vSeen, vLit;
  float lit(vec3 p) { vec3 d = p-torch.xyz; float far = length(d); return torch.w*smoothstep(torchWay.w,mix(torchWay.w,1.0,0.5),dot(d/max(far,0.01),torchWay.xyz))*smoothstep(0.3,0.8,far)/(1.0+0.05*far*far); }
  vec3 falling() { return mod(position-gone-vec3(around.x,0.0,around.z)+vec3(${R}.0,0.0,${R}.0),vec3(${2*R}.0,${H}.0,${2*R}.0))-vec3(${R}.0,0.0,${R}.0)+vec3(around.x,0.0,around.z); }
  float seen(vec3 p) {
    if (sheltered(p) || abs(p.x-cab.x)<5.9 && abs(p.z-cab.z)<1.25 && p.y<cab.y+3.1) return 0.0;
    float d = distance(p,around); return smoothstep(1.3,2.4,d)*(1.0-smoothstep(${(R*0.7).toFixed(1)},${R}.0,d)); }`;

export function createFall(scene) {
  const make = (Kind,ends,vertexShader,fragmentShader) => {
    const seat = new Float32Array(3*N*ends), tip = new Float32Array(N*ends);
    for (let i=0;i<N;i++) { const at = [(Math.random()-0.5)*2*R,Math.random()*H,(Math.random()-0.5)*2*R]; for (let e=0;e<ends;e++) { seat.set(at,3*(ends*i+e)); tip[ends*i+e] = ends>1 ? e : Math.random(); } }
    const g = new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(seat,3)).setAttribute('tip',new THREE.BufferAttribute(tip,1));
    const uniforms = { cab,torch:torchLight,torchWay:{ value:torchLight.way },torchTone:{ value:torchLight.tone },around:{ value:new THREE.Vector3() },gone:{ value:new THREE.Vector3() },tone:{ value:new THREE.Color() },slant:{ value:0 },now:{ value:0 },pixels:{ value:1 } };
    const mesh = new Kind(g,new THREE.ShaderMaterial({ uniforms,transparent:true,depthWrite:false,fog:false,vertexShader:PLACE+vertexShader,fragmentShader:'uniform vec3 tone, torchTone; varying float vSeen, vLit;\n'+fragmentShader }));
    mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
    return { mesh,uniforms,step(share,delta,camera,colour,speed,blow) {
      if (!(mesh.visible = share>0)) return;
      g.setDrawRange(0,Math.round(N*share)*ends); uniforms.around.value.copy(camera.position); uniforms.tone.value.copy(colour); uniforms.now.value += delta; uniforms.slant.value = blow/speed;
      const v = uniforms.gone.value; v.set(wrap(v.x-blow*delta,2*R),wrap(v.y+speed*delta,H),wrap(v.z-0.4*blow*delta,2*R));
    } };
  };
  const rain = make(THREE.LineSegments,2,`attribute float tip; uniform float slant;
    void main() { vec3 p = falling(); vSeen = seen(p); vLit = lit(p); p += tip*vec3(-slant,1.0,-0.4*slant)*0.27; gl_Position = projectionMatrix*viewMatrix*vec4(p,1.0); }`,
    'void main() { gl_FragColor = vec4(tone+1.6*vLit*torchTone,min(1.0,0.32+0.5*vLit)*vSeen); }');
  const snow = make(THREE.Points,1,`attribute float tip; uniform float now, pixels;
    void main() { vec3 p = falling(); p.xz += 0.35*vec2(sin(now*0.7+tip*40.0),cos(now*0.5+tip*61.0)); vSeen = seen(p); vLit = lit(p); vec4 q = viewMatrix*vec4(p,1.0);
      gl_Position = projectionMatrix*q; gl_PointSize = clamp((0.022+0.026*tip)*pixels*projectionMatrix[1][1]/max(0.1,-q.z),1.5,30.0); }`,
    'void main() { gl_FragColor = vec4(tone+1.1*vLit*torchTone,0.9*vSeen*smoothstep(0.5,0.12,distance(gl_PointCoord,vec2(0.5)))); }');
  rain.mesh.name = 'rain'; snow.mesh.name = 'snow';
  // The snow must not blow sideways faster than it could be followed with the eye.
  return (delta,camera,air,colour,height) => { snow.uniforms.pixels.value = height/2; rain.step(air.rain,delta,camera,colour,15,4.5*air.wind); snow.step(air.flakes,delta,camera,colour,1.4,1.5*air.wind); };
}
