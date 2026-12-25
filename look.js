// The picture after the scene is drawn: soft contact shade, bloom, a shallow lens for portraits and the colours of old film.
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { compiled } from './let-go.js';
import { screenAo } from './world/screen-ao.js';
import { VERT } from './world/screen-depth.js';

// A lamp that is off or out of reach adds nothing, so its share is not worked out.
THREE.ShaderChunk.lights_fragment_begin = THREE.ShaderChunk.lights_fragment_begin.replaceAll('RE_Direct( directLight,','if ( directLight.visible ) RE_Direct( directLight,');
// One broken pixel (a hair edge-on to the light) would spread over the whole picture with the bloom.
THREE.ShaderChunk.opaque_fragment = 'outgoingLight = min(max(outgoingLight,vec3(0.0)),vec3(80.0));\n'+THREE.ShaderChunk.opaque_fragment;

const FILM = `
  uniform sampler2D tDiffuse; varying vec2 vUv; uniform sampler2D tDepth, tBloom; uniform vec2 size, clip; uniform float dusk, focus, lens, seed, rain, flash, now, fuzz, vivid;
  float depthAt(vec2 uv) { float d = texture2D(tDepth,uv).r; return d<=0.0 ? 1e4 : clip.x*clip.y/(clip.x-(clip.x-clip.y)*d); }
  vec3 shot(vec2 uv) { return texture2D(tDiffuse,uv).rgb+texture2D(tBloom,uv).rgb; }
  float noise(vec2 p) { return fract(sin(dot(p,vec2(12.9898,78.233))+seed)*43758.5453); }
  float still(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  // Out-of-focus radius in pixels of a 1080-line picture.
  float blurAt(float z) { return lens*clamp(abs(1.0/focus-1.0/z)*focus-0.06,0.0,0.85)*13.0; }
  vec3 roll(vec3 c) {
    float peak = max(c.r,max(c.g,c.b)), start = 0.55, room = 1.0-start; if (peak<=start) return c;
    float soft = 1.0-room*room/(peak+room-start); return mix(c*soft/peak,vec3(soft),1.0-1.0/(0.3*(peak-soft)+1.0));
  }
  void main() {
    gl_FragColor = vec4(shot(vUv),1.0);
    float z = depthAt(vUv), r = blurAt(z);
    if (lens>0.02) {
      vec3 sum = gl_FragColor.rgb; float all = 1.0, turn = 6.283*noise(gl_FragCoord.xy), k = size.y/1080.0, reach = r;
      if (reach>0.6) for (int i=0;i<34;i++) {
        float a = turn+2.39996*float(i), d = sqrt((float(i)+0.5)/34.0)*reach; vec2 uv = vUv+vec2(cos(a),sin(a))*d*k/size;
        // A sharp point in front does not bleed into the background. Each brings its contact shade (screen-ao.js), or that would end where the blur begins.
        float b = blurAt(depthAt(uv)), w = smoothstep(d-1.5,d+0.5,b)*smoothstep(0.0,0.35,b/max(r,0.01)); vec3 c = shot(uv)*texture2D(tAo,uv).r; w *= 1.0+0.6*min(3.0,max(c.r,c.g)); sum += c*w; all += w;
      }
      gl_FragColor.rgb = sum/all;
    }
    // Raindrops on the lens, in two sizes. Each shows the view small and mirrored, and dries away after a while.
    if (rain>0.0) for (int i=0;i<2;i++) {
      float n = i==0 ? 9.0 : 21.0, part = float(i)*17.0; vec2 shape = vec2(size.x/size.y,1.0), g = vUv*shape*n, cell = floor(g), f = fract(g)-0.5;
      float h = still(cell+part), life = fract(now*(0.04+0.08*h)+h*7.0); vec2 mid = (vec2(still(cell+3.1),still(cell+5.7))-0.5)*0.5;
      float r = (0.07+0.13*still(cell+9.3))*(1.0-0.4*smoothstep(0.55,0.8,life)), d = length(f-mid)/r;
      if (h<rain && d<1.0 && life<0.8) gl_FragColor.rgb = mix(gl_FragColor.rgb,shot(clamp(vUv-(f-mid)/shape/n*(3.2-0.8*d*d),0.0,1.0))*(1.0-0.2*d*d),0.6*smoothstep(1.0,0.6,d));
    }
    vec3 c = roll(gl_FragColor.rgb*mix(1.3,1.7,dusk)*(1.0+1.6*flash));
    c = pow(max(c,0.0),vec3(1.0/2.2)); float l = dot(c,vec3(0.3,0.59,0.11));
    // Day: concrete, rust and a dirty green, hardly any colour. Evening: colder still, and only what glows keeps its warmth.
    vec3 day = mix(vec3(l),c,0.6); day = mix(day,day*day*(3.0-2.0*day),0.42);
    day = day*vec3(0.965,0.985,0.965)+vec3(0.022,0.031,0.03)*(1.0-l);
    // Under coloured lamps everything keeps its colour: vivid is 1 there.
    vec3 night = mix(vec3(l),c,mix(mix(0.6,1.0,smoothstep(0.12,0.4,c.r-c.b)),1.12,vivid)); night = mix(night,night*night*(3.0-2.0*night),0.3); night = night*vec3(0.95,1.0,1.045)+vec3(0.012,0.022,0.036)*(1.0-l);
    c = mix(day,night,dusk);
    vec2 v = vUv-0.5; c *= 1.0-mix(0.34,0.46,dusk)*smoothstep(0.2,0.95,dot(v,v)*1.75);
    float g = noise(floor(gl_FragCoord.xy/max(1.0,size.y/1080.0)))+noise(floor(gl_FragCoord.xy/max(1.0,size.y/1080.0))+17.0)-1.0;
    c += g*mix(0.030,0.040,dusk)*(1.0-0.6*l);
    if (fuzz!=0.0) {
      // Static, as on an old television: a fine grain, and white dashes at the bottom, in a band that climbs, and here and there. Above 1 they are everywhere. Below 0 it stands still.
      float much = abs(fuzz), live = step(0.0,fuzz), tick = floor(now*24.0)*live, line = floor(vUv.y*288.0), dash = still(vec2(floor(vUv.x*150.0+still(vec2(line,tick))*90.0),line+tick*7.0));
      float thick = max(live*0.5*smoothstep(0.05,0.0,abs(vUv.y-fract(now*0.07)*1.3+0.15)),smoothstep(0.03,0.0,vUv.y));
      c += min(much,1.0)*((still(vec2(floor(vUv.x*420.0),line+tick*3.0))-0.5)*0.075+thick*step(0.86,dash)*0.42+step(0.9985,still(vec2(line,tick+9.0)))*step(0.55,dash)*0.35);
      c = mix(c,vec3(0.75*still(vec2(floor(vUv.x*420.0),line+tick*5.0))),clamp(much-1.0,0.0,1.0)*step(0.45,dash));
    }
    gl_FragColor = vec4(c,1.0);
  }`;

// The last picture out of focus, and a pane that shows it in its place on the screen, however close one stands.
const BLUR = `uniform sampler2D tDiffuse, tAo, tBloom; varying vec2 vUv;
  void main() {
    vec2 size = vec2(textureSize(tDiffuse,0)); vec3 sum = vec3(0.0);
    for (int i=0;i<96;i++) { float a = 2.39996*float(i); vec2 uv = vUv+vec2(cos(a),sin(a))*sqrt((float(i)+0.5)/96.0)*0.03*vec2(size.y/size.x,1.0); sum += min(texture2D(tDiffuse,uv).rgb+texture2D(tBloom,uv).rgb,vec3(4.0))*texture2D(tAo,uv).r; }
    gl_FragColor = vec4(sum/96.0,1.0);
  }`;
const PANE = [`varying vec4 seen; void main() { gl_Position = seen = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  `uniform sampler2D still; uniform float show; varying vec4 seen; void main() { gl_FragColor = vec4(texture2D(still,0.5+0.5*seen.xy/seen.w).rgb,show); }`];

export function createLook(renderer,scene,camera) {
  const target = new THREE.WebGLRenderTarget(1,1,{ type:THREE.HalfFloatType,samples:4 });
  target.depthTexture = new THREE.DepthTexture(1,1,THREE.FloatType);
  const ao = screenAo(renderer,camera,target.depthTexture,{ samples:9 }), bloom = new UnrealBloomPass(new THREE.Vector2(256,256),0.3,0.7,1.5);
  // FILM adds the bloom. Blended into `target` by three.js, all its samples would be loaded, stored and resolved a second time.
  const quad = bloom._fsQuad, draw = quad.render, tBloom = { value:bloom.renderTargetsHorizontal[0].texture }; quad.render = to => { if (quad.material!==bloom.blendMaterial) draw.call(quad,to); };
  const film = new ShaderPass(new THREE.ShaderMaterial({ vertexShader:VERT,fragmentShader:FILM,depthTest:false,depthWrite:false,
    uniforms:{ tDiffuse:{ value:null },tDepth:{ value:null },tBloom,size:{ value:new THREE.Vector2() },clip:{ value:new THREE.Vector2() },dusk:{ value:0 },focus:{ value:4 },lens:{ value:0 },seed:{ value:0 },rain:{ value:0 },flash:{ value:0 },now:{ value:0 },fuzz:{ value:0 },vivid:{ value:0 } } }));
  film.uniforms = film.material.uniforms; film.renderToScreen = true;
  ao.output(film);
  const still = new THREE.WebGLRenderTarget(1,1,{ type:THREE.HalfFloatType,depthBuffer:false }), blur = new ShaderPass(new THREE.ShaderMaterial({ vertexShader:VERT,fragmentShader:BLUR,depthTest:false,depthWrite:false,uniforms:{ tDiffuse:{ value:null },tAo:film.uniforms.tAo,tBloom } }));
  blur.uniforms = blur.material.uniforms;
  return {
    target,film,ao,bloom,
    pane:new THREE.ShaderMaterial({ side:THREE.DoubleSide,transparent:true,vertexShader:PANE[0],fragmentShader:PANE[1],uniforms:{ still:{ value:still.texture },show:{ value:1 } } }),
    // Compiles for this picture and not for the page itself, or the first frame that shows `root` would stall.
    async prepare(root) {
      renderer.setRenderTarget(target); const plane = new THREE.PlaneGeometry(), quad = new THREE.Mesh(plane,blur.material);
      const all = [compiled(renderer,root,camera,scene),compiled(renderer,new THREE.Mesh(plane,this.pane),camera,scene),compiled(renderer,quad,camera)];
      renderer.setRenderTarget(null); await Promise.all(all);
    },
    keep() { still.setSize(Math.ceil(target.width/3),Math.ceil(target.height/3)); blur.render(renderer,still,target); },
    resize(w,h,ratio) {
      const x = Math.round(w*ratio), y = Math.round(h*ratio);
      target.setSize(x,y); ao.setSize(x,y); bloom.setSize(x/2,y/2); film.uniforms.size.value.set(x,y);
    },
    render(light,{ dusk,focus,lens,rain,flash,now,fuzz = 0,vivid = 0 }) {
      const u = film.uniforms;
      u.dusk.value = dusk; u.focus.value = focus; u.lens.value = lens; u.rain.value = rain; u.flash.value = flash; u.now.value = now; u.fuzz.value = fuzz; u.vivid.value = vivid; u.seed.value = (u.seed.value+0.713)%7;
      u.clip.value.set(camera.near,camera.far); u.tDepth.value = target.depthTexture;
      renderer.setRenderTarget(target); renderer.render(scene,camera);
      ao.look(light,0.55*(1-dusk)); ao.render();
      bloom.strength = 0.22+0.38*dusk; bloom.threshold = 1.5-0.8*dusk; bloom.render(renderer,null,target,0,false);
      film.render(renderer,null,target);
    }
  };
}
