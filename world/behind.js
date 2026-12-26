// What lies behind the long block, before the windows of flat 79: a drive with cars, a pitch, garages, small houses and the blocks across. Nobody ever walks there,
// so nothing of it can be bumped into, and it is drawn only for who is at home. What is far away and seen from everywhere is here too.
import * as THREE from 'three';
import { Stock } from './stock.js';
import { DOORWAY } from './doors.js';
import { block, painted, chimneys, FAR, FACING } from './blocks.js';
import { PROPS, garages } from './props.js';
import { SKYLINE_AT } from './materials.js';
import { saloon } from './car.js';
import { seeded } from './geom.js';
import { flow } from './light.js';
import { CITY, LINES } from './power.js';

// The layer of what only the windows of the flat show (see YARD_SIDE in district.js).
export const HOME_SIDE = 3;

// Asphalt for the plan of the ground: the drives behind the block and the roads that leave the quarter. Each with its width.
export const LANES = [['M-46.5 -14 V-57 H98 M27 -57 V-107 M-40 -107 H98 M-52 -57 V-340 M-46.5 -57 H-54',5],['M-340 48 H340 M-89 -40 V48',7]];
export const APRONS = [...FAR,...FACING].map(([x,z,w,,turn])=>({ x,z,w,d:w<20 ? w : 12,turn }));

// [x, z, width, turn, colour of the walls, of the roof]: small houses from before the blocks came, each in its garden.
export const HOUSES = [[-71,-104,9,0.1,'#b9b7a4','#6b4436'],[-88,-122,8,0.3,'#8fa3a6','#5c5a55'],[-68,-128,10,-0.15,'#c4b795','#74503f'],[-80,-149,9,0.05,'#aeb39c','#66625a'],[-62,-152,8,0.4,'#c9bfa6','#6b4436'],[-100,-160,10,-0.1,'#9fa9ae','#5c5a55'],[-74,-176,9,0.2,'#bfae8a','#74503f'],[-60,-186,9,0,'#b3b7ae','#5e4a40'],[-105,-190,9,0.3,'#c4b795','#6b4436']];

// Trees as in `plant` (district.js), with the set they belong to. Those near the windows have all their twigs.
export const TREES = (()=>{
  const pick = seeded(1987), near = [[-13,-51,1.25,2,1],[-1,-51,0.95,2,0.9],[20.5,-51.2,1.3,2,1],[31,-50.4,1.15,2,1],[-26,-62.5,1.9,2,0.5],[-3,-63,1.7,2,0.55],[17,-64.5,1.45,2,1],[35.5,-62,1.8,2,0.5]];
  const far = [];
  const row = (n,x0,z0,x1,z1,size,wide,loose = 1.5) => { for (let i=0;i<n;i++) { const t = (i+0.5)/n; if (pick()<0.88) far.push([x0+(x1-x0)*t+loose*(pick()-0.5)*2,z0+(z1-z0)*t+loose*(pick()-0.5),size*(0.8+0.4*pick()),2,wide]); } };
  row(4,22.5,-70,22.5,-101,1.5,0.9); row(5,32,-68,32,-103,1.7,0.55,0.6); row(9,-13,-110.8,74,-109,1.35,0.95); row(6,-36,-101,14,-103,1.5,1); row(6,-57,-66,-57,-108,1.8,0.55,0.6); row(5,40,-65.5,96,-61,1.4,0.95);
  row(5,-116,-48,-72,-49,1.5,1); row(8,-46,-118,-46,-215,1.9,0.55,0.8); row(7,-130,-200,-60,-215,1.8,1,6); row(6,-24,-172,30,-184,1.8,1,5); row(6,85,-100,150,-90,1.7,1,7); row(4,88,-128,120,-150,1.7,1,6);
  // Gardens: fruit trees around the houses, and a spruce or two.
  for (const [x,z] of HOUSES) { far.push([x-7.5+2*pick(),z+3-5*pick(),0.62+0.2*pick(),2,1.2],[x+7+2*pick(),z-4+6*pick(),0.7+0.25*pick(),2,1.15]); if (pick()<0.3) far.push([x+4,z-8,1.2,1,0.9]); }
  far.push([-41,-88,1.35,1,0.9],[13.5,-94,1.2,1,0.9]);
  const room = ([x,z]) => !HOUSES.some(([a,b,w])=>Math.hypot(x-a,z-b)<w*0.5+2.5);
  return [...near.map(t=>[...t,false,0,'near']),...far.filter(room).map(t=>[...t,false,0,'far'])];
})();

export const LAMPS = [-38,-17,4,22,44,66].map(x=>[x,-60.4,1]).concat([[24,-76,0],[24,-97,0]]);
// x, z, turn, colour: parked along the drives, one with two wheels on the grass.
export const CARS = [[-20,-55.4,0.02,'#a9382b'],[-5.6,-55.3,Math.PI-0.03,'#c9c1a6'],[4.6,-55.5,0.03,'#4d6a80'],[21,-55.2,-0.05,'#8f9a72'],[41,-55.4,Math.PI,'#d0cdc3'],[-10.5,-58.9,0.02,'#a5884a'],[29.4,-83,Math.PI/2,'#5c3a34'],[3,-108.8,0,'#c9c1a6'],[46,-108.7,Math.PI,'#486152'],[55,-105.2,0.03,'#a9382b']];

const only = (group,layer) => { group.traverse(o=>{ o.layers.set(layer); o.castShadow = false; }); return group; };

// Seen from the yard and from the flat: the blocks all around, the chimneys of the power station and the hills.
export function distance(scene,materials,yard) {
  const stock = new Stock(materials), all = new THREE.Group(); painted(stock,FAR,515); chimneys(stock); stock.build(all);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(SKYLINE_AT,SKYLINE_AT,62,72,1,true).translate(0,30,0),materials.skyline); ring.position.set(0,0,-20); ring.name = 'skyline'; all.add(ring);
  all.traverse(o=>{ o.castShadow = false; }); scene.add(all);
  // The three blocks across, as the yard sees them.
  const across = new Stock(materials), plain = new THREE.Group(); painted(across,FACING,88); across.build(plain); scene.add(only(plain,yard));
}

export function behind(scene,materials) {
  const stock = new Stock(materials,{ ...DOORWAY,gable }), kit = { stock,solids:[],doors:[] }, all = new THREE.Group();
  FACING.forEach(([x,z,w,floors,turn],i)=>block(kit,{ x,z,turn,sections:w/18,floors,tone:['#a39d92','#aaa294','#b0a48c'][i],seed:411+i*37,line:CITY,afar:true }));
  garages(stock.at(-22,-94,0),9,23);
  // The transformer house, humming behind two iron doors.
  stock.at(2,-86,0.02).box('brick',[0,1.8,0],[5.2,3.6,4.2],'#b7a27c'); stock.box('concrete',[0,3.68,0],[5.7,0.18,4.7],'#8f897d');
  for (const s of [-1,1]) { stock.box('sheet',[s*1.25,1.2,2.12],[1.5,2.2,0.06],'#5d6b6b'); stock.box('paint',[s*1.25,1.6,2.16],[0.26,0.22,0.01],'#c9a52c'); stock.box('tar',[s*1.25,3,2.11],[0.9,0.4,0.02],'#1c1b19'); }
  // Two goals without nets, a frame for carpets, washing, half-buried tyres.
  for (const s of [-1,1]) { stock.at(-15+15*s,-75,0); for (const z of [-2.5,2.5]) stock.bar('oldpaint',[0,0,z],[0,2.1,z],0.1,'#c4c0b2','tube'); stock.bar('oldpaint',[0,2.1,-2.55],[0,2.1,2.55],0.1,'#c4c0b2','tube'); }
  PROPS.carpet.draw(stock.at(11.5,-67,0.2)); PROPS.washing.draw(stock.at(14,-73,0.35)); PROPS.tyres.draw(stock.at(-15,-66.5,0));
  stock.at(); for (let x=-44;x<96;x+=1.5) for (const z of [-54.4,-59.6]) if (Math.abs(x-27)>4 || z>-55) stock.box('concrete',[x,0.05,z],[1.46,0.14,0.15],'#a09a8d',[0,0.01*((x*37)%5-2),0]);
  // A low fence around what the ground floor has planted.
  for (let x=-20;x<=34;x+=1.8) stock.bar('oldpaint',[x,0,-52.6],[x,0.6,-52.6],0.05,'#4d7156'); for (const y of [0.3,0.57]) stock.bar('oldpaint',[-20,y,-52.6],[34,y,-52.6],0.035,'#4d7156');
  for (const [x,z,s] of LAMPS) {
    stock.add('cone','concrete',[x,3.6,z],[0.26,7.2,0.26],'#a5a094'); const hx = x+(s ? 0 : 1.35), hz = z+1.35*s;
    stock.bar('metal',[x,6.9,z],[hx,7.35,hz],0.06,'#6e6b63'); stock.box('metal',[hx,7.36,hz],[0.36,0.14,0.36],'#77746c'); stock.add('ball','bulb',[hx,7.26,hz],[0.26,0.16,0.26],'#fff0d2',undefined,[CITY,0,0,0]);
  }
  for (let i=0;i<5;i++) for (const o of [0,0.3]) { const a = LAMPS[i][0], b = LAMPS[i+1][0]; let last; for (let n=0;n<=6;n++) { const t = n/6, p = [a+(b-a)*t,7-o-3*t*(1-t),-60.4]; if (last) stock.bar('tar',last,p,0.03,'#1c1b1a'); last = p; } }
  const pick = seeded(640);
  for (const [x,z,w,turn,walls,roof] of HOUSES) {
    stock.at(x,z,turn).box('plaster',[0,1.6,0],[w,3.2,7],walls); stock.add('gable','sheet',[0,3.2,0],[w+0.8,2.5,8],roof); stock.box('brick',[w*0.2,5.4,0.8],[0.5,1.5,0.5],'#8a5a44');
    for (const s of [-0.28,0.05,0.32]) stock.box('pane',[s*w,1.75,3.52],[1.1,1.25,0.05],'#ffffff',undefined,[pick(),10*CITY,1.1,1.25]);
    stock.box('wood',[0,0.75,8.5],[w+7,1.5,0.06],'#6b665a');
  }
  stock.build(all); all.add(cars(),pools()); all.name = 'behind'; scene.add(only(all,HOME_SIDE));
  scene.getObjectsByProperty('name','roadside_tree_branchesnear').concat(scene.getObjectsByProperty('name','roadside_tree_silhouettesnear')).forEach(g=>only(g,HOME_SIDE));
  scene.getObjectsByProperty('name','roadside_tree_silhouettesfar').forEach(g=>g.traverse(o=>{ o.castShadow = false; }));
}

// A saddle roof, one by one by one, standing on its eaves with the ridge along x.
function gable() {
  const shape = new THREE.Shape([[-0.5,0],[0.5,0],[0,1]].map(p=>new THREE.Vector2(...p)));
  return new THREE.ExtrudeGeometry(shape,{ depth:1,bevelEnabled:false }).translate(0,0,-0.5).rotateY(Math.PI/2);
}

// All the parked cars are one saloon, drawn as often as needed.
function cars() {
  const all = new THREE.Group(), m = new THREE.Matrix4(), tint = new THREE.Color();
  saloon('#ffffff',{ far:true }).children.forEach((part,k)=>{
    const mesh = new THREE.InstancedMesh(part.geometry,part.material,CARS.length); mesh.receiveShadow = true; all.add(mesh);
    CARS.forEach(([x,z,turn,colour],i)=>{ mesh.setMatrixAt(i,m.makeRotationY(turn).setPosition(x,0,z)); if (!k) mesh.setColorAt(i,tint.set(colour)); }); mesh.computeBoundingSphere();
  });
  return all;
}

// The light of the lamps on the ground, which is only painted there.
function pools() {
  const material = new THREE.ShaderMaterial({ transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{ dusk:flow.dusk,power:flow.power },
    vertexShader:'varying vec2 vAt; void main() { vAt = uv*2.0-1.0; gl_Position = projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0); }',
    fragmentShader:`uniform float dusk, power[${LINES}]; varying vec2 vAt; void main() { float d = dot(vAt,vAt); gl_FragColor = vec4(vec3(0.16,0.1,0.045)*dusk*max(0.0,power[${CITY}])*max(0.0,1.0-d)/(1.0+7.0*d),1.0); }` });
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(18,18).rotateX(-Math.PI/2),material,LAMPS.length), m = new THREE.Matrix4();
  LAMPS.forEach(([x,z,s],i)=>mesh.setMatrixAt(i,m.makeTranslation(x+(s ? 0 : 1.35),0.16,z+1.35*s))); mesh.computeBoundingSphere(); mesh.name = 'pools'; return mesh;
}
