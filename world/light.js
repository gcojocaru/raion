// The light at every hour and in any weather, and what it does to the sky. `flow` is shared by every surface.
import * as THREE from 'three';
import { airOf, ease } from './weather.js';
import { createClock } from './hours.js';
import { createFall } from './fall.js';
import { LINES, CITY } from './power.js';

export const flow = { dusk:{ value:0 },asleep:{ value:0 },wet:{ value:0.5 },snow:{ value:0 },haze:{ value:0.12 },wind:{ value:0.3 },rain:{ value:0 },blown:{ value:0 },now:{ value:0 },power:{ value:new Float32Array(LINES).fill(1) } };

const SKY = `
  uniform vec3 top, low, glow, sunAt, blueTop, blueLow, mist; uniform float dusk, asleep, now, cover, haze, power[${LINES}]; varying vec3 way;
  float hash2(vec2 p) { p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
  float grain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y); }
  float cloud(vec2 p) { float v = 0.0, a = 0.5; for (int i=0;i<6;i++) { v += a*grain(p); p = mat2(1.6,1.2,-1.2,1.6)*p+3.1; a *= 0.5; } return v; }
  void main() {
    vec3 w = normalize(way); float h = max(w.y,0.0);
    vec3 sky = mix(low,top,1.0-pow(1.0-h,2.2));
    // One low, unbroken deck of cloud with a paler patch where the sun should be.
    vec2 p = w.xz/(h+0.16)*0.9+vec2(now*0.004,0.0); float deck = cloud(p+0.9*cloud(p*0.7)), lump = smoothstep(0.28,0.68,deck), belly = smoothstep(0.3,0.7,cloud(p*2.1+deck*1.7+9.0));
    // Grey bellies, pale edges and thin places where the blue almost shows.
    sky *= mix(1.0,(0.66+0.5*lump)*(0.86+0.26*belly),smoothstep(0.015,0.22,h)); sky = mix(sky,sky*vec3(0.9,1.0,1.1),(1.0-lump)*0.6*smoothstep(0.05,0.4,h));
    // Where the deck breaks up there is blue behind it, and the sun itself.
    float open = 1.0-cover, veil = smoothstep(0.0,0.22,deck-0.79+1.05*cover), near = max(0.0,dot(w,sunAt));
    vec3 behind = mix(blueLow,blueTop,1.0-pow(1.0-h,2.6))+glow*(1.0-dusk)*open*(0.5*pow(near,40.0)+9.0*smoothstep(0.9994,0.9998,near));
    // Late at night there are stars.
    vec2 far = w.xz/(h+0.4)*70.0; float star = smoothstep(0.16,0.0,length(fract(far)-0.5))*step(0.985,hash2(floor(far)))*hash2(floor(far)+7.0);
    behind += vec3(0.5,0.56,0.65)*star*smoothstep(0.5,0.75,asleep)*smoothstep(0.03,0.3,h);
    sky = mix(behind,sky*(1.0+0.45*open*(1.0-dusk)),veil);
    sky += glow*(0.10*pow(near,3.0)+0.22*pow(near,18.0))*(1.0-0.8*dusk)*(0.6+0.8*deck);
    // The last light and the city's own glow lie along the horizon.
    sky += dusk*vec3(0.075,0.042,0.022)*exp(-h*13.0)*max(0.0,power[${CITY}]);
    // Haze lies along the horizon. In fog it reaches overhead.
    float thick = max(0.0,haze-0.12); sky = mix(sky,mist,smoothstep(0.0,0.3,thick)*exp(-h*mix(3.6,0.9,smoothstep(0.35,0.88,thick))));
    if (w.y<0.0) sky = mix(sky,low*0.55,smoothstep(0.0,-0.12,w.y));
    gl_FragColor = vec4(sky,1.0);
  }`;

const DRY = { rain:0,flakes:0,wind:0 };
export function createLight(renderer,scene) {
  const sun = new THREE.DirectionalLight(), sky = new THREE.HemisphereLight(), shadow = sun.shadow;
  scene.add(sun,sun.target,sky); sun.castShadow = true;
  shadow.mapSize.set(4096,4096); shadow.radius = 2.4;
  // three.js 0.184 does not turn the bias round for soft shadows with a reversed depth buffer.
  shadow.bias = renderer.capabilities.reversedDepthBuffer ? 0.00005 : -0.00005;
  const uniforms = { top:{ value:new THREE.Color() },low:{ value:new THREE.Color() },glow:{ value:new THREE.Color() },sunAt:{ value:new THREE.Vector3() },blueTop:{ value:new THREE.Color() },blueLow:{ value:new THREE.Color() },mist:{ value:new THREE.Color() },cover:{ value:1 },haze:flow.haze,dusk:flow.dusk,asleep:flow.asleep,now:flow.now,power:flow.power };
  const paint = () => new THREE.ShaderMaterial({ uniforms,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,
    vertexShader:'varying vec3 way; void main() { way = position; vec4 p = projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.0); gl_Position = p; }',fragmentShader:SKY });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(10,48,32),paint());
  dome.frustumCulled = false; dome.renderOrder = -10; dome.name = 'sky'; scene.add(dome);
  // The surfaces reflect the same sky over dark ground.
  const room = new THREE.Scene(), mirror = new THREE.PMREMGenerator(renderer);
  room.add(new THREE.Mesh(dome.geometry,dome.material));
  scene.fog = new THREE.FogExp2(0xffffff,0.004);
  const fall = createFall(scene), air = airOf('overcast'), white = new THREE.Color('#ffffff'), calm = matchMedia('(prefers-reduced-motion:reduce)');
  const clock = createClock('day'), hour = clock.now;
  let reflections, drawn = [], reach = 34, goal = airOf('overcast'), flash = 0, next = 3, strikes = 0;
  function show(force) {
    const k = flow.dusk.value = hour.dusk; flow.asleep.value = hour.asleep; for (const key of ['wet','snow','haze','wind','rain']) flow[key].value = air[key];
    const open = 1-air.cover, thick = Math.max(0,air.haze-0.12), dim = (1-0.5*air.gloom)/0.85;
    sun.color.copy(hour.sun); sun.intensity = hour.power*(1+0.75*open*(1-k))*(1-0.62*air.cover*(1-k))*Math.max(0.12,1-1.3*thick)*(1-0.55*air.rain)*dim; sun.color.lerp(hour.blueFog,Math.min(1,2.2*thick)*(1-k));
    shadow.radius = 2.4-1.2*open*(1-k)+2*thick; uniforms.cover.value = air.cover;
    uniforms.blueTop.value.copy(hour.blueTop); uniforms.blueLow.value.copy(hour.blueLow);
    uniforms.top.value.copy(hour.top).multiplyScalar(dim); uniforms.low.value.copy(hour.low).multiplyScalar(dim); uniforms.glow.value.copy(hour.glow); uniforms.sunAt.value.copy(hour.sunAt);
    sky.color.copy(hour.top).lerp(hour.low,0.55); sky.color.lerp(hour.blueTop.clone().lerp(hour.blueLow,0.55),open); sky.groundColor.copy(hour.ground).lerp(sky.color,0.6*air.snow); sky.intensity = hour.fill*dim*(1-0.35*open+0.22*air.cover*(1-k));
    scene.fog.color.copy(hour.fog).lerp(hour.blueFog,open).multiplyScalar(dim*(1-0.3*air.rain)); uniforms.mist.value.copy(scene.fog.color); scene.fog.density = hour.haze+0.026*(air.haze**2-0.0144); scene.environmentIntensity = hour.env;
    const state = [clock.passed,air.cover,air.haze,air.gloom], gap = Math.max(...state.map((v,i)=>Math.abs(v-(drawn[i] ?? 9)))), arrived = clock.still && ['cover','haze','gloom'].every(key=>air[key]===goal[key]);
    if (force || gap>0.08 || (arrived && gap)) {
      drawn = state; const next = mirror.fromScene(room,0,0.1,100,{ size:128 });
      scene.environment = next.texture; reflections?.dispose(); reflections = next;
    }
  }
  show(true);
  return {
    sun,sky,
    // Lightning, 0 to 1.
    get flash() { return flash*(0.7+0.3*Math.cos(flash*12)); },
    // How many times it has struck so far. It still does when flashes are unwelcome, only without the light.
    get strikes() { return strikes; },
    air,
    // One of HOURS, reached after so many seconds: 0 is at once, and some minutes are a real dawn.
    set(kind,seconds = 3.2) { clock.set(kind,seconds); if (!seconds) show(true); },
    // Held between two hours, as while a chapter `fades` (chapter.js).
    between(one,other,share) { if (clock.between(one,other,share)) show(); },
    weather(kind,glide = true) { goal = airOf(kind); if (!glide) { Object.assign(air,goal); show(true); } },
    // Keep the shadows around whoever we follow, in steps of a texel so that edges do not crawl.
    step(delta,x,z,wide) {
      flow.now.value += delta; flash = flash>0.02 ? flash*Math.exp(-7*delta) : 0;
      if (air.storm===1 && (next -= delta)<0) { strikes++; flash = calm.matches ? 0 : 1; next = 4+12*Math.random(); }
      const moved = clock.step(delta); if (ease(air,goal,delta/3.2) || moved) show();
      if (wide!==reach) reach = wide;
      const cam = shadow.camera; if (cam.right!==reach) { Object.assign(cam,{ left:-reach,right:reach,top:reach,bottom:-reach,near:1,far:190 }); cam.updateProjectionMatrix(); shadow.normalBias = 0.008+reach*0.0004; }
      const texel = 2*reach/4096, { at } = hour;
      const f = at.clone().negate(), r = new THREE.Vector3(0,1,0).cross(f).normalize(), u = f.clone().cross(r), c = new THREE.Vector3(x,1,z);
      const du = Math.round(c.dot(r)/texel)*texel-c.dot(r), dv = Math.round(c.dot(u)/texel)*texel-c.dot(u);
      c.addScaledVector(r,du).addScaledVector(u,dv);
      sun.target.position.copy(c); sun.position.copy(c).addScaledVector(at,90); sun.target.updateMatrixWorld();
    },
    // Rain and snow around the camera, but not under a roof.
    fall(delta,camera,height,roof = false) { fall(delta,camera,roof ? DRY : air,scene.fog.color.clone().lerp(white,hour.dusk>0.5 ? 0.22 : 0.45),height); }
  };
}
