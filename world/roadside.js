// What stands around the bazaar and around the House of Culture (stops.js): the ground, the road with its trolleybus and cars, blocks seen from behind, and trees.
// Answers with what `buildDistrict` does (district.js), as far as there is such a thing here, so that the game can take one for the other.
import * as THREE from 'three';
import { Stock, snowy } from './stock.js';
import { groundMaterial } from './materials.js';
import { painted } from './blocks.js';
import { distance } from './behind.js';
import { renderRoadsideTrees } from './roadside-trees.js';
import { trolleyLine, traffic } from './street.js';
import { saloon } from './car.js';
import { boards } from './timetable.js';
import { flow } from './light.js';
import { flowUniforms, makeTex } from './world-kit.js';
import { SIDES, across, landing, overThere } from './stops.js';

export function buildRoadside(scene,materials,id) {
  const { turn,sign,edges,seed,blocks,ways,trees,parked } = SIDES[id], stock = new Stock(materials), solids = trees.map(([x,z,s])=>({ x,z,r:0.2*s }));
  const ground = makeTex(1024,1024,(c,w)=>{ c.fillRect(0,0,w,w); c.setTransform(w/680,0,0,w/680,w/2,w/2); for (const [colour,...at] of ways) { c.fillStyle = colour; c.fillRect(...at); } },false); ground.flipY = false;
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(1200,1200).rotateX(-Math.PI/2),groundMaterial(ground,680)); beyond.position.y = -0.06; beyond.receiveShadow = true; scene.add(beyond);
  painted(stock,blocks,seed); stock.build(scene); distance(scene,materials,0);
  // The line is built as it is in the yard and then turned round.
  const side = new THREE.Group(), kit = { stock:new Stock(materials),solids:[],scene:side,stop:sign }, line = trolleyLine(kit), cars = traffic(side); kit.stock.build(side); side.rotation.y = Math.PI; side.position.set(turn[0],0,turn[1]); scene.add(side);
  for (const s of kit.solids) solids.push(overThere(turn,s));
  if (parked) { const car = saloon(parked.colour); car.position.set(parked.x,0,parked.z); car.rotation.y = parked.turn; scene.add(car); solids.push({ x:parked.x,z:parked.z,turn:parked.turn,w:4.2,d:1.7 }); }
  const crowns = renderRoadsideTrees(scene,trees,()=>0,(m,kind)=>snowy(m,kind==='far' ? 0.18 : 0.5),60);
  return { solids,line,yard:edges,off:landing(SIDES[id]),trolley:null,cars:[],late:0,leafy:()=>false,
    boards:(who,trolley)=>boards(across(turn,who),trolley && [turn[0]-trolley[0],trolley[1]]),
    step(delta,camera) {
      flowUniforms.flowTime.value += delta; flowUniforms.flowWind.value = Math.min(1,flow.wind.value*(1.17+0.83*Math.sin(flow.now.value*0.21))); flow.blown.value += delta*1.85*flow.wind.value;
      crowns(camera.position.x,camera.position.z); const now = flow.now.value+22+this.late, at = line(now);
      this.trolley = at && [turn[0]-at[0],at[1]]; this.cars = cars(now).map(c=>c && { ...c,...across(turn,c),speed:-c.speed });
    } };
}
