// The candles for when the power goes. Someone strikes a match, the flame grows, breathes, ducks in the draught of whoever passes,
// and leaves a thread of smoke once the light is back. The flat reads `fire` to be lit by them (flat.js).
import * as THREE from 'three';

// How a flame moves on its own: a slow breath, a quick shiver, and now and then a draught that makes it duck.
export function flutter(t,seed) {
  const wave = (speed,k) => Math.sin(t*speed+seed*k), gust = Math.max(0,wave(0.43,5)*wave(0.71,3)-0.45)/0.55;
  return { x:0.32*wave(1.9,1)+0.16*wave(5.3,2)+0.9*gust*wave(7.1,1),z:0.32*wave(1.6,4)+0.16*wave(6.1,3)+0.7*gust*wave(8.3,2),bright:1+0.05*wave(2.3,6)+0.04*wave(9.7,1)+0.035*wave(17,2)-0.28*gust };
}

const VERTEX = `varying vec2 vAt; void main() {
  // Turned to the eye, and drawn a little nearer than it is, so that the table does not cut through the glow.
  vAt = position.xy; vec4 m = modelViewMatrix*vec4(0.0,0.0,0.0,1.0); m.xy += position.xy; m.xyz *= 1.0-min(0.5,0.22/length(m.xyz)); gl_Position = projectionMatrix*m; }`;
const FRAGMENT = `varying vec2 vAt; uniform vec2 lean; uniform float burn, smoke, now;
  void main() {
    vec3 c = vec3(0.0); vec2 p = vAt; float tall = 0.072*(0.35+0.65*min(burn,1.3)), t = p.y/tall;
    if (burn>0.01) {
      float up = max(t,0.0), x = p.x-(lean.x*0.02+0.0016*sin(now*13.0-up*5.0)*up)*up*up;
      float wide = 0.0102*pow(clamp(up,0.0,1.0),0.55)*pow(clamp(1.0-up,0.0,1.0),0.8)*1.75+1e-5, d = abs(x)/wide, body = smoothstep(1.0,0.45,d)*step(0.0,t)*step(t,1.0);
      // Blue at the root, dark around the wick, white in the belly and orange at the tip.
      vec3 fire = mix(vec3(5.2,3.3,1.25),vec3(4.4,1.45,0.22),smoothstep(0.45,1.0,up+0.25*d)); fire *= mix(0.3,1.0,smoothstep(0.08,0.42,up+0.35*d));
      c += body*min(burn,1.3)*fire+vec3(0.08,0.22,1.1)*min(burn,1.0)*smoothstep(1.35,0.7,d)*smoothstep(0.34,0.08,up)*step(0.0,t);
      float r = length(p-vec2(lean.x*0.006,tall*0.5)); c += burn*smoothstep(0.24,0.02,r)*(0.5*exp(-r*15.0)+0.7*exp(-r*60.0))*vec3(1.0,0.5,0.17);
    }
    if (smoke>0.0 && p.y>0.0) {
      float age = 1.0-smoke, x = p.x-p.y*p.y*(1.1*sin(p.y*17.0-now*2.6)+0.7*sin(p.y*31.0-now*3.7)), wide = 0.003+0.05*p.y;
      c += vec3(0.16,0.17,0.19)*smoke*smoke*exp(-x*x/(wide*wide))*(0.004/wide+0.05)*3.0*smoothstep(age*0.9+0.03,age*0.5,p.y)*smoothstep(0.3,0.16,p.y);
    }
    gl_FragColor = vec4(c,1.0);
  }`;

// `places` are where the wicks end, in the world. Each entry of `fire` is how far that light has moved (to the right, up, away) and how bright it is.
export function createCandles(places) {
  const root = new THREE.Group(), fire = { value:places.map(()=>new THREE.Vector4()) }, plane = new THREE.PlaneGeometry(0.52,0.56).translate(0,0.06,0);
  const all = places.map(([x,y,z],i)=>{
    const uniforms = { lean:{ value:new THREE.Vector2() },burn:{ value:0 },smoke:{ value:0 },now:{ value:0 } };
    const mesh = new THREE.Mesh(plane,new THREE.ShaderMaterial({ vertexShader:VERTEX,fragmentShader:FRAGMENT,uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending }));
    mesh.position.set(x,y,z); mesh.renderOrder = 5; mesh.visible = false; root.add(mesh); return { mesh,uniforms,x,z,lit:false,age:0,pull:[0,0],seed:1.7+i*2.9 };
  });
  let time = 0, last = null;
  // `live` is the power, below 0 once it is gone. Tells whether a match was struck just now.
  function step(delta,{ dusk,live,walker,camera,calm }) {
    let struck = false; time += delta; const going = last && delta>0 ? [(walker.x-last[0])/delta,(walker.z-last[1])/delta] : [0,0]; last = [walker.x,walker.z];
    const e = camera.matrixWorld.elements;
    for (const [i,c] of all.entries()) {
      const u = c.uniforms, on = dusk>0.5 && live<(c.lit ? 0 : -0.2-0.12*i);
      if (on!==c.lit) { c.lit = on; c.age = 0; if (on) struck = true; else u.smoke.value = 1; } c.age += delta;
      // A match flares up first, and then the wick takes the flame.
      const goal = on ? Math.min(1,c.age/0.9)*(1+(calm ? 0 : 0.7*Math.exp(-c.age*2.4))) : 0; u.burn.value += (goal-u.burn.value)*(1-Math.exp(-delta*14)); u.smoke.value = on ? 0 : Math.max(0,u.smoke.value-delta/4.5);
      const own = flutter(calm ? 0 : time,c.seed), near = calm ? 0 : Math.exp(-((walker.x-c.x)**2+(walker.z-c.z)**2)/0.9);
      for (const d of [0,1]) c.pull[d] += (Math.max(-1.6,Math.min(1.6,going[d]*1.3))*near-c.pull[d])*(1-Math.exp(-delta*5));
      const x = own.x+c.pull[0], z = own.z+c.pull[1], bent = Math.hypot(x,z);
      u.lean.value.set(x*e[0]+z*e[2],0); u.now.value = time; c.mesh.visible = u.burn.value>0.01 || u.smoke.value>0;
      fire.value[i].set(0.022*x,-0.012*bent+0.02*(own.bright-1),-0.022*z,Math.max(0,u.burn.value*own.bright*(1-0.1*bent)));
    }
    return struck;
  }
  return { root,fire,step };
}
