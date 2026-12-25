// What drives and what waits: a car, the trolleybus (trolleybus.js) on the road behind the garages, its wires and its stop.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { surface } from './stock.js';
import { board, font } from './board.js';
import { seeded } from './geom.js';
import { FAST, STOP, LANE, trolleyAt, doorsAt, carsAt } from './timetable.js';
import { at, box, drum, part, trolleybus } from './trolleybus.js';
import { flow } from './light.js';
import { cab } from './fall.js';
import { TOP } from './seats.js';
import { shelterSolids } from './stops.js';
import { makeTex } from './world-kit.js';

// A side view with wheel arches cut out, given its width.
function hull(points,wheels,r,sill,width,bevel) {
  const shape = new THREE.Shape(points.map(p=>new THREE.Vector2(...p)));
  for (const x of wheels) { const a = Math.asin(Math.min(1,(sill-r*0.93)/r)); shape.absarc(x,r*0.93,r,Math.PI-a,a,true); }
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape,{ depth:width-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:10,steps:1 }).translate(0,0,bevel-width/2);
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
  const between = (s,t,up) => corner(0,up,s).map((v,d)=>v+(corner(1,up,s)[d]-v)*t);
  const quad = (a,b,c,d) => { const g = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([...a,...b,...c,...a,...c,...d],3)).setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2)); g.computeVertexNormals(); return g; };
  glass.push(quad(corner(0,0,-1),corner(0,0,1),corner(0,1,1),corner(0,1,-1)),quad(corner(1,0,1),corner(1,0,-1),corner(1,1,-1),corner(1,1,1)),quad(between(1,0.53,0),corner(1,0,1),corner(1,1,1),between(1,0.5,1)),quad(corner(1,0,-1),corner(0,0,-1),corner(0,1,-1),corner(1,1,-1)));
  const strut = (a,b,w) => { const from = new THREE.Vector3(...a), way = new THREE.Vector3(...b).sub(from), g = new THREE.BoxGeometry(w,way.length()+w*0.5,w); struts.push(g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),way.clone().normalize())).translate(...from.addScaledVector(way,0.5).toArray())); };
  for (const s of [-1,1]) { for (const k of [0,1]) strut(corner(k,0,s),corner(k,1,s),0.06); strut(between(s,0.53,0),between(s,0.5,1),0.055); strut(corner(0,1,s),corner(1,1,s),0.055); strut(corner(0,0,s),corner(1,0,s),0.045); }
  for (const k of [0,1]) for (const u of [0,1]) strut(corner(k,u,-1),corner(k,u,1),0.05);
  const roof = hull([[0.84,1.355],[0.78,1.4],[0.2,1.425],[-0.28,1.4],[-0.36,1.355]],[],0,0,1.22,0.02);
  // Between the windscreen and the rear window the body has no lid, or whoever sits inside would look out of a table.
  const shell = toCreasedNormals(body,0.6), at3 = shell.attributes.position, open = []; for (let i=0;i<at3.count;i+=3) if (![0,1,2].every(k=>at3.getY(i+k)>0.9 && at3.getX(i+k)>-0.99 && at3.getX(i+k)<1.29 && Math.abs(at3.getZ(i+k))<0.77)) open.push(i,i+1,i+2); shell.setIndex(open);
  part(car,[shell.toNonIndexed(),toCreasedNormals(roof,0.6),...struts],surface({ rough:0.36,metal:0.1,color:colour,age:PAINTWORK }));
  // The pane beside the driver is one of its own, for whoever sits there and winds it down (`restage` in main.js). While somebody is in it the other panes let one look in, and its lamps are on. Behind it are a seat, the wheel, and the lining of the doors, the dashboard and the shelf at the back.
  const pane = new THREE.MeshStandardMaterial({ color:'#11171a',roughness:0.05,metalness:0.35 }), window = new THREE.Group(); window.name = 'window'; part(car,glass,pane); part(window,[quad(corner(0,0,1),between(1,0.53,0),between(1,0.5,1),corner(0,1,1))],pane); car.add(window);
  const inside = new THREE.MeshStandardMaterial({ color:'#2a2420',roughness:0.95,emissive:'#ffa552',emissiveIntensity:0 });
  part(car,[at(box(0.14,0.42,0.46,0,0,0),0.3,0.96,0.36,0,0,-0.2),at(new THREE.TorusGeometry(0.18,0.012,8,24),-0.52,0.95,0.36,0,Math.PI/2,0),...[-1,1].map(s=>box(2.2,0.24,0.03,0.15,0.83,0.73*s)),box(0.3,0.2,1.44,-0.84,0.83,0),box(0.3,0.2,1.44,1.12,0.83,0)],inside);
  const lens = new THREE.MeshStandardMaterial({ color:'#cfd4cf',roughness:0.12,metalness:0.2,emissive:'#ffdb9e',emissiveIntensity:0 }), back = new THREE.MeshStandardMaterial({ color:'#6e130d',roughness:0.25,emissive:'#ff1a0c',emissiveIntensity:0 }); window.userData.live = on => { window.visible = !on; Object.assign(pane,{ transparent:on,opacity:on ? 0.22 : 1,depthWrite:!on,needsUpdate:true }); lens.emissiveIntensity = on ? 1.6 : 0; back.emissiveIntensity = on ? 0.5 : 0; inside.emissiveIntensity = on ? 0.16 : 0; };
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
  part(car,tyre,new THREE.MeshStandardMaterial({ color:'#1b1a19',roughness:0.95 })); part(car,lamp,driven ? surface({ rough:0.12,color:'#cfd4cf',age:HEADLIGHT }) : lens,false); part(car,red,driven ? surface({ rough:0.25,color:'#6e130d',age:TAIL }) : back,false);
  return car;
}

// Answers with what moves the trolleybus: `bus` is the vehicle, and `inside` as in trolleybus.js.
export function trolleyLine(kit) {
  const { stock,scene } = kit, { bus,open,drive,inside } = trolleybus(), y = 5.55, blue = spark(), light = beam(12.9); light.add(spill()); bus.rotation.y = Math.PI; bus.add(blue,light); scene.add(bus);
  // The road runs on past the edge of the district.
  for (const s of [-1,1]) { const road = new THREE.Mesh(new THREE.PlaneGeometry(400,8).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({ color:'#4a4946',roughness:0.95 })); road.position.set(s*285,-0.03,48.4); road.receiveShadow = true; scene.add(road); }
  stock.at(); const posts = []; for (let x=-196;x<=196;x+=28) posts.push(x+6);
  for (const x of posts) { stock.add('cone','concrete',[x,3.7,53.4],[0.3,7.4,0.3],'#a19c90'); stock.bar('metal',[x,6.5,53.4],[x,6.1,LANE-0.6],0.05,'#4c4a45'); stock.bar('tar',[x,7.2,53.4],[x,6.15,LANE],0.018,'#222'); for (const s of [-0.3,0.3]) stock.bar('tar',[x,6.12,LANE+s],[x,y,LANE+s],0.03,'#222'); }
  for (let i=1;i<posts.length;i++) for (const s of [-0.3,0.3]) { const mid = (posts[i-1]+posts[i])/2; stock.bar('tar',[posts[i-1],y,LANE+s],[mid,y-0.07,LANE+s],0.022,'#1c1b1a'); stock.bar('tar',[mid,y-0.07,LANE+s],[posts[i],y,LANE+s],0.022,'#1c1b1a'); }
  shelter(kit,STOP,42.6);
  return Object.assign(seconds => {
    const now = trolleyAt(seconds); if (!(bus.visible = !!now)) { cab.value.y = -1e3; return now; } bus.position.set(now[0],0.0013*Math.sin(seconds*9)*now[1],LANE); bus.getWorldPosition(cab.value); open(doorsAt(seconds)); drive(seconds,...now,{ slows:now[0]>=STOP && now[1]<FAST,leaves:now[0]<STOP && now[1]<FAST }); light.visible = flow.dusk.value>0.02;
    // The shoes jump where the wire hangs from a post, and there it sparks.
    const past = (((now[0]+6.7-posts[0])%28)+28)%28; if (blue.visible = now[1]>1 && Math.min(past,28-past)<0.7) { blue.position.z = past<14 ? 0.3 : -0.3; blue.scale.setScalar(0.35+0.5*Math.abs(Math.sin(seconds*91))); } return now;
  },{ bus,inside });
}
function spark() {
  const map = makeTex(64,64,(c,w)=>{ const g = c.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2); g.addColorStop(0,'#fff'); g.addColorStop(0.15,'#bfd4ff'); g.addColorStop(0.45,'#2a4fb0'); g.addColorStop(1,'#000'); c.fillStyle = g; c.fillRect(0,0,w,w); });
  const one = new THREE.Sprite(new THREE.SpriteMaterial({ map,color:new THREE.Color(5,6,9),blending:THREE.AdditiveBlending,depthWrite:false,fog:false })); one.name = 'spark'; one.position.set(-6.7,5.53,0.3); one.visible = false; return one;
}

// What the headlamps throw on the asphalt: one flat patch of light, as long as it is dark. `x` is its middle, and it gets brighter towards the car.
const beam = x => {
  const material = new THREE.ShaderMaterial({ transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{ dusk:flow.dusk,wet:flow.wet,haze:flow.haze },
    vertexShader:'varying vec2 vUv; varying float vFar; void main() { vUv = uv; vec4 p = modelViewMatrix*vec4(position,1.0); vFar = -p.z; gl_Position = projectionMatrix*p; }',
    fragmentShader:`uniform float dusk, wet, haze; varying vec2 vUv; varying float vFar;
    // Two lamps that run into one wide patch, brightest a few metres ahead. A wet road throws less of it back.
    void main() { float t = clamp(1.0-vUv.x,0.0,1.0), off = (abs(vUv.y-0.5)-0.08*(1.0-t))/(0.05+0.17*sqrt(t)); gl_FragColor = vec4(vec3(1.0,0.82,0.56)*0.3*dusk*(1.0-0.35*wet)*exp(-off*off)*smoothstep(0.03,0.4,t)*(1.0-t)*(1.0-t)*exp(-vFar*(0.008+0.03*haze)),1.0); }` });
  const light = new THREE.Mesh(new THREE.PlaneGeometry(15,9).rotateX(-Math.PI/2),material); light.position.set(x,0.03,0); if (x>0) light.rotation.y = Math.PI; return light;
};
// What falls on the road from its windows after dark, on both sides, no farther than the kerb.
function spill() {
  const material = new THREE.ShaderMaterial({ transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{ dusk:flow.dusk,haze:flow.haze },
    vertexShader:'varying vec2 vAt; varying float vFar; void main() { vAt = position.xz; vec4 p = modelViewMatrix*vec4(position,1.0); vFar = -p.z; gl_Position = projectionMatrix*p; }',
    fragmentShader:`uniform float dusk, haze; varying vec2 vAt; varying float vFar;
    void main() { float off = abs(vAt.y); gl_FragColor = vec4(vec3(1.0,0.7,0.38)*0.06*dusk*smoothstep(1.2,2.0,off)*pow(smoothstep(4.6,1.6,off),1.5)*smoothstep(7.2,4.0,abs(vAt.x))*exp(-vFar*(0.008+0.03*haze)),1.0); }` });
  // It hangs on the light of the lamps, which is turned round and ahead of the middle.
  const light = new THREE.Mesh(new THREE.PlaneGeometry(14.4,9.6).rotateX(-Math.PI/2),material); light.position.x = 12.9; return light;
}
// The cars that pass on the road. Each way has one, and it is another colour every time.
const PAINTS = ['#b9ac8a','#7b2119','#53707c','#d0cbbb','#5c6b45','#b5762f','#2f4a63','#c9c4a6'].map(c=>new THREE.Color(c));
export function traffic(scene) {
  const cars = [0,1].map(()=>{
    const car = saloon('#ffffff',{ driven:true }), light = beam(-9.2); car.add(light); car.name = 'passing'; car.visible = false; scene.add(car);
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
  stock.bar('oldpaint',[W/2-0.2,0,1.2],[W/2-0.2,2.55,1.2],0.12,'#4d6a6b','tube'); stock.box('concrete',[0.2,-0.03,0.4],[W+0.6,0.1,3.1],'#8f897d');
  for (const s of [-1.6,1.4]) stock.box('concrete',[s,0.21,-0.45],[0.14,0.42,0.4],'#8d887d'); for (let k=0;k<3;k++) stock.box('wood',[-0.1,TOP-0.0225,-0.6+0.15*k],[4,0.045,0.12],'#6b4a35');
  board(kit,[0.15,1.5,-0.742],[W-0.4,1.75],mosaic,{ rough:0.35 });
  stock.bar('oldpaint',[W/2+1.3,0,1.6],[W/2+1.3,2.9,1.6],0.07,'#8b8a82','tube');
  for (const turn of [Math.PI/2,-Math.PI/2]) board(kit,[W/2+1.3+Math.sign(turn)*0.03,2.6,1.6],[0.62,0.74],(c,w,h)=>{ c.fillStyle = '#e4dfce'; c.fillRect(0,0,w,h); c.fillStyle = '#23476b'; c.fillRect(0,0,w,h*0.62); c.fillStyle = '#e4dfce'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(h*0.5); c.fillText('T',w/2,h*0.33); c.fillStyle = '#23211d'; c.font = font(h*0.15); c.fillText('TROLEIBUZ',w/2,h*0.72,w*0.88); c.fillText('ТРОЛЛЕЙБУС',w/2,h*0.88,w*0.88); },{ turn });
  // The name of the stop, where a place has one, on the edge of the roof towards the road.
  if (kit.stop) { stock.box('sheet',[0.1,2.97,1.5],[3.5,0.5,0.05],'#77746c'); for (const s of [-1.3,1.5]) stock.bar('metal',[s,2.7,1.2],[s,3.1,1.46],0.03,'#4c4a45'); for (const s of [1,-1]) board(kit,[0.1,2.97,1.5+0.03*s],[3.4,0.42],(c,w,h)=>{ c.fillStyle = '#e4dfce'; c.fillRect(0,0,w,h); c.fillStyle = '#23476b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(h*0.68); c.fillText(kit.stop,w/2,h*0.55,w*0.9); },{ turn:s>0 ? 0 : Math.PI }); }
  solids.push(...shelterSolids(x,z));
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
