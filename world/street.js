// What drives and what waits: a car, the trolleybus on the road behind the garages, its wires and its stop.
import * as THREE from 'three';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface } from './stock.js';
import { board, font } from './board.js';
import { seeded } from './geom.js';
import { STOP, LANE, trolleyAt, carsAt } from './timetable.js';
import { flow } from './light.js';

const at = (g,x,y,z,ry = 0,rx = 0,rz = 0) => g.rotateZ(rz).rotateX(rx).rotateY(ry).translate(x,y,z);
const box = (w,h,d,x,y,z,...turn) => at(new THREE.BoxGeometry(w,h,d),x,y,z,...turn);
const drum = (r,w,x,y,z,n = 28) => at(new THREE.CylinderGeometry(r,r,w,n),x,y,z,0,Math.PI/2);
// A side view with wheel arches cut out, given its width.
function hull(points,wheels,r,sill,width,bevel) {
  const shape = new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
  for (const x of wheels) { const a = Math.asin(Math.min(1,(sill-r*0.93)/r)); shape.absarc(x,r*0.93,r,Math.PI-a,a,true); }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape,{ depth:width-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:10,steps:1 }).translate(0,0,bevel-width/2);
}
function part(group,list,material,shadow = true) {
  const mesh = new THREE.Mesh(mergeGeometries(list.map(g=>g.index ? g.toNonIndexed() : g)),material);
  mesh.castShadow = shadow; mesh.receiveShadow = true; group.add(mesh); return mesh;
}
const PAINTWORK = `float dirt = smoothstep(0.75,0.25,vSpot.y+0.3*cloud(vFace*2.0)); paint *= 0.9+0.16*cloud(vFace*3.0);
  float rot = smoothstep(0.6,0.66,cloud(vFace*vec2(5.0,7.0)+3.0))*smoothstep(0.62,0.4,vSpot.y); paint = mix(paint,vec3(0.13,0.05,0.022),rot);
  paint = mix(paint,vec3(0.13,0.1,0.075),0.6*dirt); rough = mix(rough,0.9,max(dirt,rot));`;

// The lamps of whatever drives after dark.
const HEADLIGHT = 'glow = vec3(1.0,0.86,0.62)*5.0*dusk;', TAIL = 'glow = vec3(1.0,0.06,0.03)*1.6*dusk;';

// A plain square saloon that no factory in particular made. The nose points along -x. One that is `driven` has its lamps on.
export function saloon(colour,{ driven = false } = {}) {
  const car = new THREE.Group(); car.name = 'car';
  const body = hull([[1.94,0.3],[1.98,0.5],[1.97,0.84],[1.9,0.91],[1.28,0.95],[0,0.94],[-0.98,0.92],[-1.5,0.87],[-1.9,0.8],[-1.97,0.72],[-1.97,0.5],[-1.92,0.3]],[-1.24,1.22],0.34,0.3,1.6,0.045);
  // The ends are narrower than the doors.
  const p = body.attributes.position; for (let i=0;i<p.count;i++) { const e = Math.max(0,Math.abs(p.getX(i))-1.5)/0.5; p.setZ(i,p.getZ(i)*(1-0.07*e*e)); }
  const low = [[-0.98,0.92],[1.3,0.95]], high = [[-0.36,1.36],[0.86,1.36]], wide = [0.735,0.6], glass = [], struts = [];
  const corner = (k,up,s) => [up ? high[k][0] : low[k][0],up ? high[k][1] : low[k][1],s*wide[up]];
  const quad = (a,b,c,d) => { const g = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3)).setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2)); g.computeVertexNormals(); return g; };
  glass.push(quad(corner(0,0,-1),corner(0,0,1),corner(0,1,1),corner(0,1,-1)),quad(corner(1,0,1),corner(1,0,-1),corner(1,1,-1),corner(1,1,1)),quad(corner(0,0,1),corner(1,0,1),corner(1,1,1),corner(0,1,1)),quad(corner(1,0,-1),corner(0,0,-1),corner(0,1,-1),corner(1,1,-1)));
  const strut = (a,b,w) => { const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), g = new THREE.BoxGeometry(w,way.length()+w*0.5,w); struts.push(g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),way.clone().normalize())).translate(...from.addScaledVector(way,0.5).toArray())); };
  const between = (s,t,up) => corner(0,up,s).map((v,d)=>v+(corner(1,up,s)[d]-v)*t);
  for (const s of [-1,1]) { for (const k of [0,1]) strut(corner(k,0,s),corner(k,1,s),0.06); strut(between(s,0.53,0),between(s,0.5,1),0.055); strut(corner(0,1,s),corner(1,1,s),0.055); strut(corner(0,0,s),corner(1,0,s),0.045); }
  for (const k of [0,1]) for (const u of [0,1]) strut(corner(k,u,-1),corner(k,u,1),0.05);
  const roof = hull([[0.84,1.355],[0.78,1.4],[0.2,1.425],[-0.28,1.4],[-0.36,1.355]],[],0,0,1.22,0.02);
  part(car,[toCreasedNormals(body,0.6),toCreasedNormals(roof,0.6),...struts],surface({ rough:0.36,metal:0.1,color:colour,age:PAINTWORK }));
  part(car,glass,new THREE.MeshStandardMaterial({ color:'#11171a',roughness:0.05,metalness:0.35 }));
  const chrome = [], dark = [box(3.6,0.5,1.36,0,0.5,0)], tyre = [], lamp = [], red = [];
  for (const x of [-1.24,1.22]) for (const s of [-1,1]) { tyre.push(drum(0.3,0.19,x,0.3,0.68*s)); chrome.push(drum(0.19,0.02,x,0.3,0.778*s),drum(0.07,0.05,x,0.3,0.785*s,12)); }
  for (const e of [-1,1]) { chrome.push(box(0.09,0.12,1.56,2.0*e,0.47,0)); for (const s of [-1,1]) chrome.push(box(0.22,0.11,0.05,1.88*e,0.47,0.785*s),box(0.1,0.2,0.05,2.02*e,0.47,0.42*s)); }
  for (const s of [-1,1]) {
    const lens = new THREE.SphereGeometry(0.095,20,10,0,2*Math.PI,0,Math.PI/2).scale(1,0.45,1); lamp.push(at(lens,-1.99,0.7,0.55*s,0,0,Math.PI/2)); chrome.push(at(new THREE.TorusGeometry(0.1,0.014,8,26),-2.0,0.7,0.55*s,Math.PI/2));
    red.push(box(0.03,0.16,0.3,2.03,0.72,0.53*s)); chrome.push(box(0.14,0.02,0.02,-0.02,0.83,0.81*s),box(0.14,0.02,0.02,0.98,0.84,0.81*s),box(0.05,0.1,0.14,-0.72,1.0,0.83*s));
    dark.push(box(0.012,0.52,0.008,-0.86,0.62,0.801*s),box(0.012,0.56,0.008,0.18,0.63,0.801*s),box(0.012,0.4,0.008,1.0,0.72,0.801*s)); chrome.push(box(3.1,0.018,0.012,0.02,0.77,0.803*s));
  }
  dark.push(box(0.02,0.17,0.86,-2.012,0.7,0),box(0.012,0.012,1.3,-1.02,0.945,0)); for (let k=0;k<5;k++) chrome.push(box(0.012,0.012,0.86,-2.025,0.64+0.032*k,0)); chrome.push(box(0.01,0.1,0.44,-2.055,0.47,0),box(0.01,0.1,0.44,2.055,0.6,0));
  part(car,chrome,new THREE.MeshStandardMaterial({ color:'#a9a79f',roughness:0.34,metalness:0.75 })); part(car,dark,new THREE.MeshStandardMaterial({ color:'#0c0b0a',roughness:0.95 }),false);
  part(car,tyre,new THREE.MeshStandardMaterial({ color:'#1b1a19',roughness:0.95 })); part(car,lamp,driven ? surface({ rough:0.12,color:'#cfd4cf',age:HEADLIGHT }) : new THREE.MeshStandardMaterial({ color:'#cfd4cf',roughness:0.12,metalness:0.2 }),false); part(car,red,driven ? surface({ rough:0.25,color:'#6e130d',age:TAIL }) : new THREE.MeshStandardMaterial({ color:'#6e130d',roughness:0.25 }),false);
  return car;
}

// Cream above, blue below, doors on the kerb side, rust along the sills.
function trolleybus() {
  const bus = new THREE.Group(); bus.name = 'trolleybus';
  const L = 11.6, W = 2.5, e = L/2, wheels = [3.3,-2.7];
  const body = hull([[-e+0.02,0.42],[-e,1.3],[-e+0.06,2.7],[-e+0.3,2.98],[e-0.45,2.98],[e-0.16,2.72],[e,1.35],[e-0.02,0.42]],[],0,0,W,0.1);
  const arch = wheels.flatMap(x=>[-1,1].map(s=>drum(0.6,0.02,x,0.5,s*(W/2+0.002))));
  part(bus,[toCreasedNormals(body,0.6)],surface({ rough:0.42,color:'#d8d0b4',age:`float low2 = smoothstep(1.33,1.31,vSpot.y), stripe = smoothstep(1.31,1.33,vSpot.y)*smoothstep(1.42,1.4,vSpot.y);
    paint = mix(paint,vec3(0.035,0.1,0.2),max(low2,stripe*0.0)); paint = mix(paint,vec3(0.5,0.47,0.4),stripe); paint *= 0.86+0.22*cloud(vFace*1.4);
    float seam = smoothstep(0.012,0.004,abs(fract(vFace.x/1.45)-0.5)*1.45)*step(vSpot.y,1.31); paint *= 1.0-0.5*seam;
    float rot = smoothstep(0.58,0.64,cloud(vFace*vec2(3.0,4.0)))*smoothstep(1.0,0.45,vSpot.y); paint = mix(paint,vec3(0.14,0.05,0.02),rot);
    float dirt = smoothstep(1.3,0.4,vSpot.y+0.4*cloud(vFace*1.3)); paint = mix(paint,vec3(0.12,0.1,0.08),0.55*dirt); rough = mix(rough,0.92,max(dirt,rot));` }));
  const pane = [], frame = [], dark = [...arch,box(L-1,0.35,W-0.5,0,0.3,0)], tyre = [], hub = [], lamp = [], red = [];
  const doors = [4.75,0.35,-4.85], z = W/2+0.006, window2 = (x,y,w,h,s) => { pane.push(box(w,h,0.012,x,y,s*z)); frame.push(box(w+0.08,0.05,0.03,x,y+h/2,s*z),box(w+0.08,0.05,0.03,x,y-h/2,s*z)); for (const k of [-1,1]) frame.push(box(0.045,h,0.03,x+k*w/2,y,s*z)); };
  for (let k=0;k<7;k++) window2(-4.62+1.5*k,2.02,1.34,1.02,-1);
  for (const x of [-3.3,-1.9,1.9,3.25]) window2(x,2.02,1.2,1.02,1);
  for (const x of [-0.98]) window2(x,2.02,0.5,1.02,1);
  for (const x of doors) for (const k of [-1,1]) { dark.push(box(0.03,2.1,0.02,x+k*0.6,1.5,z)); window2(x+k*0.29,1.86,0.42,1.3,1); frame.push(box(0.5,0.68,0.025,x+k*0.29,0.82,z)); }
  dark.push(...doors.map(x=>box(0.03,2.1,0.03,x,1.5,z)));
  // Windscreen in two halves, and a rounded back window.
  for (const s of [-1,1]) pane.push(box(0.02,1.12,1.06,e+0.028,1.98,0.56*s,0,0,0.13)); frame.push(box(0.04,1.2,0.05,e+0.03,1.98,0,0,0,0.13),box(0.05,0.05,2.24,e+0.11,1.4,0),box(0.05,0.05,2.24,e-0.05,2.56,0));
  pane.push(box(0.02,0.8,1.7,-e-0.02,2.1,0,0,0,-0.03)); frame.push(box(0.13,0.2,2.42,e+0.02,0.56,0),box(0.13,0.2,2.42,-e-0.02,0.56,0));
  for (const x of wheels) for (const s of [-1,1]) { tyre.push(drum(0.5,0.3,x,0.5,s*(W/2-0.17))); hub.push(drum(0.27,0.02,x,0.5,s*(W/2-0.015)),drum(0.1,0.08,x,0.5,s*(W/2-0.01),12)); }
  for (const s of [-1,1]) { lamp.push(drumX(0.12,e+0.09,0.92,0.84*s)); red.push(box(0.03,0.22,0.12,-e-0.03,0.98,1.02*s)); }
  // On the roof: the resistor box and two long poles that lean back to the wires.
  frame.push(box(2.6,0.28,1.5,0.9,3.12,0),box(0.7,0.3,1.1,-1.2,3.13,0));
  for (const s of [-0.3,0.3]) { const a = new THREE.Vector3(-1.2,3.3,s), b = new THREE.Vector3(-6.7,5.52,s), way = b.clone().sub(a); dark.push(new THREE.CylinderGeometry(0.025,0.045,way.length(),8).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),way.clone().normalize())).translate(...a.addScaledVector(way,0.5).toArray())); }
  part(bus,pane,surface({ rough:0.07,metal:0.2,color:'#12181b',age:'glow = vec3(1.0,0.72,0.4)*dusk*(0.3+0.5*vFace.y);' }),false); part(bus,frame,new THREE.MeshStandardMaterial({ color:'#85837a',roughness:0.55,metalness:0.4 }));
  part(bus,dark,new THREE.MeshStandardMaterial({ color:'#100f0e',roughness:0.95 })); part(bus,tyre,new THREE.MeshStandardMaterial({ color:'#1b1a19',roughness:0.95 })); part(bus,hub,new THREE.MeshStandardMaterial({ color:'#6d6a62',roughness:0.6,metalness:0.4 }),false);
  part(bus,lamp,surface({ rough:0.15,color:'#d8dcd4',age:HEADLIGHT }),false); part(bus,red,surface({ rough:0.3,color:'#7a140d',age:TAIL }),false);
  // The route number, lit from behind.
  board({ scene:bus,stock:{ base:new THREE.Matrix4() } },[e-0.02,2.72,0],[1.7,0.3],(c,w,h)=>{ c.fillStyle = '#e6dfc6'; c.fillRect(0,0,w,h); c.fillStyle = '#1c1a17'; c.font = font(h*0.8); c.textBaseline = 'middle'; c.fillText('7',w*0.05,h*0.55); c.font = font(h*0.5); c.fillText('CENTRU · ЦЕНТР',w*0.22,h*0.55,w*0.75); },{ lit:0.8,turn:Math.PI/2 });
  return bus;
}
const drumX = (r,x,y,z) => at(new THREE.CylinderGeometry(r,r,0.05,24),x,y,z,0,0,Math.PI/2);

export function trolleyLine(kit) {
  const { stock,solids,scene } = kit, bus = trolleybus(), y = 5.55; bus.rotation.y = Math.PI; scene.add(bus);
  // The road runs on past the edge of the district.
  for (const s of [-1,1]) { const road = new THREE.Mesh(new THREE.PlaneGeometry(400,8).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({ color:'#4a4946',roughness:0.95 })); road.position.set(s*285,-0.03,48.4); road.receiveShadow = true; scene.add(road); }
  stock.at(); const posts = []; for (let x=-196;x<=196;x+=28) posts.push(x+6);
  for (const x of posts) { stock.add('cone','concrete',[x,3.7,53.4],[0.3,7.4,0.3],'#a19c90'); stock.bar('metal',[x,6.5,53.4],[x,6.1,LANE-0.6],0.05,'#4c4a45'); stock.bar('tar',[x,7.2,53.4],[x,6.15,LANE],0.018,'#222'); for (const s of [-0.3,0.3]) stock.bar('tar',[x,6.12,LANE+s],[x,y,LANE+s],0.03,'#222'); }
  for (let i=1;i<posts.length;i++) for (const s of [-0.3,0.3]) { const mid = (posts[i-1]+posts[i])/2; stock.bar('tar',[posts[i-1],y,LANE+s],[mid,y-0.07,LANE+s],0.022,'#1c1b1a'); stock.bar('tar',[mid,y-0.07,LANE+s],[posts[i],y,LANE+s],0.022,'#1c1b1a'); }
  shelter(kit,STOP,42.6);
  return seconds => { const now = trolleyAt(seconds); bus.visible = !!now; if (now) bus.position.set(now[0],0.0013*Math.sin(seconds*9)*now[1],LANE); return now; };
}

// The cars that pass on the road. Each way has one, and it is another colour every time.
const PAINTS = ['#b9ac8a','#7b2119','#53707c','#d0cbbb','#5c6b45','#b5762f','#2f4a63','#c9c4a6'].map(c=>new THREE.Color(c));
export function traffic(scene) {
  // What the headlamps throw on the asphalt: one flat patch of light, as long as it is dark.
  const beam = new THREE.ShaderMaterial({ transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{ dusk:flow.dusk,wet:flow.wet,haze:flow.haze },
    vertexShader:'varying vec2 vUv; varying float vFar; void main() { vUv = uv; vec4 p = modelViewMatrix*vec4(position,1.0); vFar = -p.z; gl_Position = projectionMatrix*p; }',
    fragmentShader:`uniform float dusk, wet, haze; varying vec2 vUv; varying float vFar;
    // Two lamps that run into one wide patch, brightest a few metres ahead. A wet road throws less of it back.
    void main() { float t = clamp(1.0-vUv.x,0.0,1.0), off = (abs(vUv.y-0.5)-0.08*(1.0-t))/(0.05+0.17*sqrt(t)); gl_FragColor = vec4(vec3(1.0,0.82,0.56)*0.3*dusk*(1.0-0.35*wet)*exp(-off*off)*smoothstep(0.03,0.4,t)*(1.0-t)*(1.0-t)*exp(-vFar*(0.008+0.03*haze)),1.0); }` });
  const cars = [0,1].map(()=>{
    const car = saloon('#ffffff',{ driven:true }), light = new THREE.Mesh(new THREE.PlaneGeometry(15,9).rotateX(-Math.PI/2),beam); light.position.set(-9.2,0.03,0); car.add(light); car.name = 'passing'; car.visible = false; scene.add(car);
    return { car,light,paint:car.children[0].material.color };
  });
  return seconds => carsAt(seconds).map((now,i)=>{
    const { car,light,paint } = cars[i]; if (!(car.visible = !!now)) return null;
    car.position.set(now.x,0.006*Math.sin(now.x*1.1),now.z); car.rotation.set(0,now.speed>0 ? Math.PI : 0,0.004*Math.sin(now.x*0.8)); light.visible = flow.dusk.value>0.02; paint.copy(PAINTS[Math.floor(now.kind*PAINTS.length)]); return now;
  });
}

// A concrete stop with a mosaic on its back wall, as they stand all over the country: a sun, vines and grapes.
function shelter(kit,x,z) {
  const { stock,solids } = kit, W = 6.4; stock.at(x,z);
  stock.box('stone',[0,1.25,-0.9],[W,2.5,0.3],'#cbb98f'); stock.box('stone',[-W/2+0.15,1.25,0],[0.3,2.5,1.6],'#cbb98f'); stock.box('concrete',[0.1,2.62,0.25],[W+0.9,0.24,3],'#a39c8d',[0.05,0,0]);
  stock.bar('oldpaint',[W/2-0.2,0,1.2],[W/2-0.2,2.55,1.2],0.12,'#4d6a6b','tube'); stock.box('concrete',[0.2,0.05,0.4],[W+0.6,0.1,3.1],'#8f897d');
  for (const s of [-1.6,1.4]) stock.box('concrete',[s,0.25,-0.45],[0.14,0.42,0.4],'#8d887d'); for (let k=0;k<3;k++) stock.box('wood',[-0.1,0.49,-0.6+0.15*k],[4,0.045,0.12],'#6b4a35');
  board(kit,[0.15,1.5,-0.742],[W-0.4,1.75],mosaic,{ rough:0.35 });
  stock.bar('oldpaint',[W/2+1.3,0,1.6],[W/2+1.3,2.9,1.6],0.07,'#8b8a82','tube');
  for (const turn of [Math.PI/2,-Math.PI/2]) board(kit,[W/2+1.3+Math.sign(turn)*0.03,2.6,1.6],[0.62,0.74],(c,w,h)=>{ c.fillStyle = '#e4dfce'; c.fillRect(0,0,w,h); c.fillStyle = '#23476b'; c.fillRect(0,0,w,h*0.62); c.fillStyle = '#e4dfce'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(h*0.5); c.fillText('T',w/2,h*0.33); c.fillStyle = '#23211d'; c.font = font(h*0.15); c.fillText('TROLEIBUZ',w/2,h*0.72,w*0.88); c.fillText('ТРОЛЛЕЙБУС',w/2,h*0.88,w*0.88); },{ turn });
  // The name of the stop, where a place has one, on the edge of the roof towards the road.
  if (kit.stop) { stock.box('sheet',[0.1,2.97,1.5],[3.5,0.5,0.05],'#77746c'); for (const s of [-1.3,1.5]) stock.bar('metal',[s,2.7,1.2],[s,3.1,1.46],0.03,'#4c4a45'); for (const s of [1,-1]) board(kit,[0.1,2.97,1.5+0.03*s],[3.4,0.42],(c,w,h)=>{ c.fillStyle = '#e4dfce'; c.fillRect(0,0,w,h); c.fillStyle = '#23476b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(h*0.68); c.fillText(kit.stop,w/2,h*0.55,w*0.9); },{ turn:s>0 ? 0 : Math.PI }); }
  solids.push({ x,z:z-0.9,w:W,d:0.4,turn:0,tall:true },{ x:x-W/2+0.15,z,w:0.3,d:1.6,turn:0,tall:true },{ x:x-0.1,z:z-0.45,w:4,d:0.5,turn:0 },{ x:x+W/2-0.2,z:z+1.2,r:0.08 },{ x:x+W/2+1.3,z:z+1.6,r:0.06 });
}
function mosaic(c,w,h) {
  const pick = seeded(1987), size = h/34, flat = document.createElement('canvas'); flat.width = Math.ceil(w/size); flat.height = Math.ceil(h/size);
  const p = flat.getContext('2d',{ willReadFrequently:true }), W = flat.width, H = flat.height, disc = (x,y,r,colour) => { p.fillStyle = colour; p.beginPath(); p.arc(x,y,r,0,7); p.fill(); };
  p.fillStyle = '#8fb0b8'; p.fillRect(0,0,W,H); p.fillStyle = '#5f8a4a'; p.beginPath(); p.moveTo(0,H*0.8); p.quadraticCurveTo(W*0.25,H*0.55,W*0.5,H*0.76); p.quadraticCurveTo(W*0.78,H*0.95,W,H*0.66); p.lineTo(W,H); p.lineTo(0,H); p.fill();
  p.fillStyle = '#c98f2d'; for (let i=0;i<14;i++) { p.save(); p.translate(W/2,H*0.62); p.rotate(-Math.PI*(i+0.5)/14); p.beginPath(); p.moveTo(9,-1.6); p.lineTo(i%2 ? 24 : 18,0); p.lineTo(9,1.6); p.fill(); p.restore(); }
  disc(W/2,H*0.62,8.5,'#d9662a'); disc(W/2,H*0.62,6,'#e2a63a');
  for (const x of [W*0.15,W*0.85]) {
    p.strokeStyle = '#5b3a22'; p.lineWidth = 1.6; p.beginPath(); p.moveTo(x,H); p.bezierCurveTo(x-6,H*0.7,x+7,H*0.5,x,H*0.1); p.stroke();
    for (const [dx,dy] of [[-7,0.2],[7,0.3],[-7,0.62]]) { p.fillStyle = '#3f7038'; for (let k=0;k<5;k++) disc(x+dx+3.2*Math.cos(1.257*k),H*dy+2.8*Math.sin(1.257*k),2.3,k%2 ? '#4f8540' : '#386834'); }
    for (const [dx,dy] of [[7,0.52],[-6,0.36]]) for (let r=0;r<5;r++) for (let k=0;k<5-r;k++) disc(x+dx+(k-(4-r)/2)*2.3,H*dy+2.1*r,1.25,(r+k)%2 ? '#4a2a5e' : '#6b3f80');
  }
  const data = p.getImageData(0,0,W,H).data; c.fillStyle = '#b3ab98'; c.fillRect(0,0,w,h);
  for (let j=0;j<H;j++) for (let i=0;i<W;i++) { if (pick()<0.035) continue; const k = 4*(j*W+i), v = 0.78+0.4*pick(); c.fillStyle = `rgb(${data[k]*v},${data[k+1]*v},${data[k+2]*v})`; c.save(); c.translate((i+0.5)*size,(j+0.5)*size); c.rotate(0.25*(pick()-0.5)); c.fillRect(-size*0.43,-size*0.43,size*0.86,size*0.86); c.restore(); }
}
