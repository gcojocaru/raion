// The basement of the block: concrete, pipes, a boiler, a lamp on a wire, and carpets on the floor that nobody misses until Sunday.
import * as THREE from 'three';
import { photo } from './stock.js';
import { carpetWeave } from './carpet-weaves.js';

const WALL = 5.4, HIGH = 2.75;
function stuff(file,x,y,colour = '#ffffff',rough = 0.95,normal) { const map = photo(file).map.clone(), m = new THREE.MeshStandardMaterial({ map,color:colour,roughness:rough }); map.repeat.set(x,y); if (normal) { m.normalMap = photo(normal,false).map.clone(); m.normalMap.repeat.set(x,y); } return m; }
export function buildRing(scene) {
  const all = new THREE.Group(), mesh = (geo,m,x,y,z,shadow = true) => { const o = new THREE.Mesh(geo,m); o.position.set(x,y,z); o.castShadow = o.receiveShadow = shadow; all.add(o); return o; }, box = (w,h,d,m,x,y,z) => mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);
  const floor = mesh(new THREE.PlaneGeometry(2*WALL,2*WALL),stuff('concrete_layers_02.jpg',5,5,'#8c877d',0.9,'concrete_layers_02_nor.jpg'),0,0,0); floor.rotation.x = -Math.PI/2; floor.castShadow = false;
  const top = mesh(new THREE.PlaneGeometry(2*WALL,2*WALL),stuff('concrete_wall_008.jpg',4,4,'#6d6a64'),0,HIGH,0); top.rotation.x = Math.PI/2; top.castShadow = false;
  // Oil paint up to the shoulder, as in every stairwell, and whitewash over it.
  const low = stuff('plastered_wall_02.jpg',5,0.7,'#3f6f68',0.5,'plastered_wall_02_nor.jpg'), high = stuff('plastered_wall_02.jpg',5,0.6,'#a59f90',0.95,'plastered_wall_02_nor.jpg');
  for (let i=0;i<4;i++) { const a = i*Math.PI/2, x = Math.sin(a)*WALL, z = Math.cos(a)*WALL; for (const [m,h,y] of [[low,1.5,0.75],[high,HIGH-1.5,1.5+(HIGH-1.5)/2]]) { const w = mesh(new THREE.PlaneGeometry(2*WALL,h),m,x,y,z); w.rotation.y = a+Math.PI; w.castShadow = false; } }
  const rust = new THREE.MeshStandardMaterial({ color:'#6b3a22',roughness:0.8,metalness:0.3 }), lag = new THREE.MeshStandardMaterial({ color:'#8f8a7c',roughness:1 }), iron = new THREE.MeshStandardMaterial({ color:'#2c2d2c',roughness:0.6,metalness:0.5 });
  const pipe = (m,r,len,x,y,z,axis) => { const p = mesh(new THREE.CylinderGeometry(r,r,len,14),m,x,y,z); if (axis==='x') p.rotation.z = Math.PI/2; if (axis==='z') p.rotation.x = Math.PI/2; return p; };
  pipe(lag,0.13,10.6,0,2.45,-4.9,'x'); pipe(rust,0.05,10.6,0,2.2,-5.15,'x'); pipe(lag,0.11,10.6,-4.85,2.42,0,'z'); pipe(rust,0.045,10.6,-5.15,2.1,0,'z'); for (const [x,z] of [[-3.6,-5.15],[2.4,-5.15],[4.9,-5.1]]) pipe(rust,0.05,HIGH,x,HIGH/2,z); for (const x of [-4,-1.2,1.6,4]) box(0.05,0.36,0.05,iron,x,2.6,-4.9);
  const wheel = mesh(new THREE.TorusGeometry(0.11,0.017,8,22),new THREE.MeshStandardMaterial({ color:'#a5322a',roughness:0.5 }),2.4,1.35,-5.02); wheel.rotation.z = 0.4;
  // The boiler with a fire behind its door.
  const boiler = mesh(new THREE.CylinderGeometry(0.75,0.75,2.1,28),stuff('green_metal_rust.jpg',2,1,'#8b8f88',0.7,'green_metal_rust_nor.jpg'),4.35,1.05,-3.9); boiler.rotation.y = 1; const glow = new THREE.MeshStandardMaterial({ color:'#1a0800',emissive:'#ff7a2a',emissiveIntensity:3.2 }), door = box(0.34,0.24,0.06,glow,3.8,0.62,-3.36); door.rotation.y = -0.8; const frame = box(0.44,0.05,0.1,iron,3.79,0.77,-3.35); frame.rotation.y = -0.8;
  const fire = new THREE.PointLight('#ff8438',2.2,5,1.8); fire.position.set(3.4,0.8,-3); all.add(fire);
  // Five carpets make the ring.
  const deer = new THREE.MeshStandardMaterial({ map:carpetWeave('deer'),roughness:1 }), roses = new THREE.MeshStandardMaterial({ map:carpetWeave('roses'),roughness:1 }), rug = new THREE.MeshStandardMaterial({ map:carpetWeave('rug'),roughness:1 });
  for (const [m,x,z,a,w,h,y] of [[roses,-1.15,-1.05,0.04,2.7,1.9,0.008],[deer,1.2,-0.95,-0.05,2.7,1.9,0.013],[deer,-1.2,1,-0.03,2.7,1.9,0.018],[roses,1.15,1.05,0.06,2.7,1.9,0.023],[rug,0,0,1.52,2.5,1.35,0.028]]) { const c = mesh(new THREE.BoxGeometry(w,0.012,h),m,x,y,z); c.rotation.y = a; c.castShadow = false; }
  const wood = stuff('wood_peeling_paint_weathered.jpg',1,1,'#8a6a45'); for (const [x,z,h,a] of [[-4.5,3.9,0.42,0.3],[-4.3,3.9,0.8,0.1],[-3.8,4.5,0.42,0.7],[4.5,3.6,0.5,0.2],[-4.55,-3.6,0.5,0.5]]) { const c = box(0.6,0.4,0.42,wood,x,h-0.2,z); c.rotation.y = a; }
  // What is written on the wall.
  const c = document.createElement('canvas'); c.width = 1024; c.height = 256; const s = c.getContext('2d'); s.fillStyle = '#7d1d18'; s.font = '700 92px "Arial Narrow",Arial,sans-serif'; s.textAlign = 'center'; s.fillText('SUBSOL. LUMINA SE STINGE!',512,120); s.fillStyle = '#22303a'; s.font = 'italic 54px "Comic Sans MS",cursive'; s.fillText('și aici tot Taison îi primu’ — V.',560,205); const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const sign = mesh(new THREE.PlaneGeometry(3.3,0.82),new THREE.MeshStandardMaterial({ map,transparent:true,roughness:0.9 }),-0.7,1.86,-WALL+0.02,false); sign.castShadow = false;
  // A window under the ceiling, and the street lamp behind it.
  const pane = box(1.1,0.34,0.03,new THREE.MeshStandardMaterial({ color:'#050a12',emissive:'#5f86b8',emissiveIntensity:0.35 }),-WALL+0.03,2.35,1.6); pane.rotation.y = Math.PI/2; const moon = new THREE.PointLight('#7ea2d6',2.4,8,1.6); moon.position.set(-4.6,2.2,1.6); all.add(moon);
  // The lamp hangs on its wire and swings whenever something happens.
  const hang = new THREE.Group(), bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045,16,12),new THREE.MeshBasicMaterial({ color:new THREE.Color('#ffd9a0').multiplyScalar(3) })), shade = new THREE.Mesh(new THREE.ConeGeometry(0.27,0.17,28,1,true),new THREE.MeshStandardMaterial({ color:'#31453f',roughness:0.5,side:THREE.DoubleSide })), wire = new THREE.Mesh(new THREE.CylinderGeometry(0.006,0.006,0.34),iron); hang.position.set(0,HIGH,0); bulb.position.y = -0.44; shade.position.y = -0.37; wire.position.y = -0.17; hang.add(bulb,shade,wire);
  const lamp = new THREE.SpotLight('#ffcf94',10,11,1.22,0.55,1.1); lamp.position.y = -0.4; lamp.castShadow = true; lamp.shadow.mapSize.set(2048,2048); lamp.shadow.camera.near = 0.15; lamp.shadow.camera.far = 8; lamp.shadow.bias = 0.0004; lamp.shadow.normalBias = 0.012; lamp.shadow.radius = 3; hang.add(lamp); lamp.target.position.set(0,-3,0); hang.add(lamp.target); all.add(hang);
  const spill = new THREE.PointLight('#ffc78a',1.5,9,1.1); spill.position.set(0,1.95,0); all.add(spill,new THREE.HemisphereLight('#5a6472','#3a2c20',0.75)); scene.add(all); scene.background = new THREE.Color('#050505');
  let sx = 0.05, sz = 0, vx = 0, vz = 0, t = 0;
  return { lamp,knock:(x,z)=>{ vx += z; vz -= x; },update(delta) { t += delta; vx += (-14*sx-0.55*vx)*delta; vz += (-14*sz-0.55*vz)*delta; sx += vx*delta; sz += vz*delta; hang.rotation.set(sx,0,sz); fire.intensity = 2.2+0.4*Math.sin(t*9)*Math.sin(t*5.3); glow.emissiveIntensity = fire.intensity*0.7; } };
}
