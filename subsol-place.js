// Where the fights of Subsol take place (subsol-page.js): the basement, the pitch at La Macara, the square of the bazaar after closing, and the dance floor of the House of Culture. The last three are the places of the game (world/quarter.js, bazaar-place.js, disco-place.js) without the people who live there.
// The carpets stay in the basement: elsewhere the ring is made of what lies about there (world/rings.js). Only one place is built, and the page is loaded again for the next one.
import * as THREE from 'three';
import { buildRing, hangLamp } from './world/basement.js';
import { cartons, tape, tyres } from './world/rings.js';
import { createLight, flow } from './world/light.js';
import { rankFade } from './world/geom.js';

// Whatever stands there throws no shadow at night, or it would be drawn once more for the lamp of the ring and once for a moon that nobody sees.
const quiet = (scene,light) => { light.sun.castShadow = false; scene.traverse(o=>{ if (o.isMesh) o.castShadow = false; }); };
// Two poles and a wire for the lamp.
function poles(all,high,turn) {
  const wood = new THREE.MeshStandardMaterial({ color:'#6b5a44',roughness:0.95 }), cord = new THREE.MeshStandardMaterial({ color:'#161616',roughness:0.8 }), group = new THREE.Group(), reach = 4.35, top = high+0.35;
  for (const s of [-1,1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.06,top,10),wood); p.position.set(s*reach,top/2,0); p.rotation.z = -0.02*s; group.add(p); }
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-reach,top-0.05,0),new THREE.Vector3(0,high-0.35,0),new THREE.Vector3(reach,top-0.05,0)),24,0.009,6),cord)); group.rotation.y = turn; all.add(group);
}
// The nearest street lamps really light the place.
function street(scene,lamps,count,power,{ x,z }) {
  const near = lamps.map(p=>({ p,d:Math.hypot(p[0]-x,p[2]-z) })).sort((a,b)=>a.d-b.d), weigh = rankFade(near.map(n=>n.d),count);
  return near.slice(0,count).map(({ p },i)=>{ const bulb = new THREE.PointLight('#ffb468',0,26,1.55); bulb.position.set(p[0],p[1],p[2]); scene.add(bulb); return { bulb,line:p[3],much:power*weigh[i] }; });
}

// Each answers with where the ring is, the lamp over it, and what goes on around it. `card` is the angle from which the cards see the ring, so that what is worth seeing stands to the right of the text, and `low` ones look up, because the crane is tall.
const BUILD = {
  async subsol(scene,arena) { flow.dusk.value = 1; flow.wet.value = 0; flow.rain.value = 0; return { ...buildRing(arena),card:1.1,vivid:0.75 }; },
  async macara(scene,arena,{ renderer }) {
    const { buildQuarter } = await import('./world/quarter.js'), { PITCH } = await import('./world/quarter-parts.js'), at = { x:PITCH.x+3,y:0,z:PITCH.z,turn:-0.25 }, light = createLight(renderer,scene), quarter = buildQuarter(scene); quiet(scene,light);
    light.set('evening',0); light.weather('overcast',false); const lit = street(scene,quarter.lamps,3,34,at); poles(arena,3.5,0.5);
    return { ...outside(arena,3.5,14,tyres),at,light,card:-0.72,low:true,vivid:0.45,around(delta,camera,height) { light.step(delta,at.x,at.z,30); quarter.step(delta,camera); light.fall(delta,camera,height); for (const { bulb,line,much } of lit) bulb.intensity = much*Math.max(0,flow.power.value[line]); } };
  },
  async bazar(scene,arena,{ renderer }) {
    const { buildMarket } = await import('./bazaar-place.js'), at = { x:-32.9,y:0,z:63.2,turn:-Math.PI/2 }, light = createLight(renderer,scene), bazaar = buildMarket(scene,{ has:()=>false,heard:()=>false,over:()=>false,affords:()=>false }); quiet(scene,light);
    light.set('evening',0); light.weather('overcast',false); const lit = street(scene,bazaar.lamps,3,16,at); poles(arena,3.3,0.1);
    return { ...outside(arena,3.3,7,cartons),at,light,card:0.3,vivid:0.45,around(delta,camera,height) { light.step(delta,at.x,at.z,30); bazaar.step(delta,camera,height); light.fall(delta,camera,height); for (const { bulb,line,much } of lit) bulb.intensity = much*Math.max(0,flow.power.value[line]); } };
  },
  async casa(scene,arena,{ renderer,hero }) {
    const { buildClub } = await import('./disco-place.js'), { BALL,FLOOR,PLACE,toWorld } = await import('./world/disco-plan.js'), at = { ...toWorld(BALL.x,BALL.z),y:FLOOR,turn:PLACE.turn }, light = createLight(renderer,scene), bulbs = Array.from({ length:3 },()=>{ const l = new THREE.PointLight('#ffb468',0,24,1.55); scene.add(l); return l; });
    // The music has stopped, and only the lamps go on.
    const club = buildClub(scene,hero,false); quiet(scene,light); light.set('night',0); light.weather('overcast',false);
    tape(arena); return { ...spotlight(arena),at,light,card:0.35,vivid:0.8,around(delta,camera,height) { light.step(delta,at.x,at.z,30); club.illuminate(light,scene,bulbs,at); club.step(delta,camera,height,at); } };
  }
};
// `power` is how bright the lamp has to be there: next to a street lamp or among coloured ones it needs less.
function outside(arena,high,power,floor) { floor(arena); const spill = new THREE.PointLight('#ffc78a',0.09*power,9,1.1); spill.position.set(0,2.3,0); arena.add(spill); return hangLamp(arena,high,power); }

// Nobody hangs a bulb on a wire over a dance floor: one of the lamps of the hall is turned to the middle, and that one does not swing.
function spotlight(arena) {
  const lamp = new THREE.SpotLight('#ffe6c4',32,14,0.56,0.35,1.2); lamp.position.set(0.6,5.4,3); lamp.castShadow = true; lamp.shadow.mapSize.set(2048,2048); lamp.shadow.camera.near = 1; lamp.shadow.camera.far = 11; lamp.shadow.bias = 0.0004; lamp.shadow.normalBias = 0.012; lamp.shadow.radius = 3; arena.add(lamp,lamp.target);
  const spill = new THREE.PointLight('#ffd9ae',0.9,9,1.1); spill.position.set(0,2.6,0); arena.add(spill); return { lamp,knock() {},update() {} };
}

export async function buildPlace(id,scene,page) {
  const arena = new THREE.Group(); arena.name = 'ring'; scene.add(arena); const place = await BUILD[id](scene,arena,page), { x,y,z,turn } = place.at ?? { x:0,y:0,z:0,turn:0 }; arena.position.set(x,y,z); arena.rotation.y = turn; arena.updateMatrixWorld(true);
  return { around() {},...place,id,arena,turn };
}
