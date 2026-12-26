// The disco by itself (discoteca.html): the hero comes across the square, up the steps and into the hall, and dances. There is no story, and nobody speaks. In the game the trolleybus goes there (ride.js), and both have it from disco-place.js.
import * as THREE from 'three';
import { createCharacter } from './character/character-three.js';
import { parseCharacter } from './character/character.js';
import { detail } from './character/detail.js';
import { buildClub } from './disco-place.js';
import { show } from './world/disco-lights.js';
import { ARRIVE, BOUNDS, depth, floorAt, toWorld } from './world/disco-plan.js';
import { photosReady } from './world/stock.js';
import { createLight, flow } from './world/light.js';
import { createBreath } from './world/breath.js';
import { createSound, footing } from './world/sound.js';
import { flowUniforms } from './world/world-kit.js';
import { createLook } from './look.js';
import { steer, isWalkKey, stepWalker, chase, trail } from './walk.js';
import { FIRST } from './people.js';

const canvas = document.getElementById('view'), label = document.getElementById('near'), read = key => { try { return localStorage.getItem(key); } catch { return null; } };
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas,antialias:false,reversedDepthBuffer:true,powerPreference:'high-performance' }); }
catch (error) { document.getElementById('loading').textContent = 'Jocul are nevoie de WebGL, da’ browserul ista îl are oprit.'; throw error; }
// See main.js.
const corner = renderer.getContext().getExtension('WEBGL_provoking_vertex'); corner?.provokingVertexWEBGL(corner.FIRST_VERTEX_CONVENTION_WEBGL);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(48,1,0.1,700), light = createLight(renderer,scene), look = createLook(renderer,scene,camera);

let look0 = FIRST; try { const json = read('raion-character-v1'); if (json) look0 = parseCharacter(json); } catch { /* an unreadable save is no reason to stay at home */ }
const hero = createCharacter(look0,{ shadows:true }), walker = { ...ARRIVE }, held = new Set(), breath = createBreath(scene); scene.add(hero.root);
const bulbs = Array.from({ length:4 },()=>{ const l = new THREE.PointLight('#ffb468',0,24,1.55); scene.add(l); return l; });
const disco = buildClub(scene,hero,read('raion-sound-v1')!=='0'), { solids,crowd,deck } = disco, sound = createSound(disco.doors,disco.lamps[0].slice(0,3)); disco.listen(deck.on,true);
for (const type of ['pointerup','keydown']) addEventListener(type,()=>{ if (deck.on) { deck.wake(); sound.wake(); } });

let yaw = ARRIVE.heading, pitch = 0.06, drag = null, stepped = 0, odd = false, ratio = Math.min(devicePixelRatio,1.5);
addEventListener('keydown',e=>{
  if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key==='Shift') held.add('Shift'); if (isWalkKey(e.code)) { held.add(e.code); document.body.classList.add('walked'); e.preventDefault(); }
  if (e.repeat) return; if (e.code==='KeyF') disco.offer(walker)?.act(); if (e.code==='KeyM') { deck.set(!deck.on); sound.set(deck.on); }
});
addEventListener('keyup',e=>{ held.delete(e.code); if (e.key==='Shift') held.delete('Shift'); }); addEventListener('blur',()=>held.clear());
canvas.onpointerdown = e => { drag = [e.clientX,e.clientY]; canvas.setPointerCapture(e.pointerId); }; canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
canvas.onpointermove = e => { if (!drag) return; yaw -= (e.clientX-drag[0])*0.0052; pitch = Math.max(-0.32,Math.min(1.1,pitch+(e.clientY-drag[1])*0.004)); drag = [e.clientX,e.clientY]; };
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth,innerHeight,false); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); look.resize(innerWidth,innerHeight,ratio); }
addEventListener('resize',resize); resize();

const sight = new THREE.Frustum(), seen = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(),2.5);
function frame(delta) {
  stepWalker(walker,delta,{ aim:steer(held),yaw,jog:held.has('Shift'),solids,yard:BOUNDS }); if (!drag) yaw = trail(yaw,walker,delta);
  const deep = depth(walker.x,walker.z), act = disco.does(delta,held.size && steer(held).some(Boolean));
  hero.root.position.set(walker.x,walker.height,walker.z); hero.root.rotation.y = walker.heading; hero.advance(delta,{ ground:disco.steps(walker),speed:walker.speed,heading:walker.heading,act,heed:[0,0,0],sneak:0,smile:disco.happy,focus:undefined,jaw:0 });
  const foot = Math.floor(hero.motion.phase*2); if (foot!==stepped) { stepped = foot; if (walker.speed>0.3) sound.foot(walker.height>0.05 ? (deep>0.2 ? 'floor' : 'stone') : footing(disco.ground(walker.x,walker.z),false,light.air.snow),walker.speed); }
  const { eye,target } = chase(walker,yaw,pitch,3.3,solids,hero.value.height/176,{ height:walker.height }); camera.position.set(...eye); camera.lookAt(...target); camera.updateMatrixWorld();
  sight.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
  for (const one of crowd.all.values()) {
    crowd.go(one,delta,walker); const { root } = one.character; ball.center.copy(root.position); ball.center.y += 0.9;
    if (root.visible = !disco.hides(one,camera.position) && sight.intersectsSphere(ball)) { disco.folk.live(one,delta); detail(root,camera.position.distanceTo(ball.center)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))); }
  }
  const height = innerHeight*ratio, wind = flowUniforms.flowWind; light.step(delta,walker.x,walker.z,30); disco.illuminate(light,scene,bulbs,walker);
  disco.step(delta,camera,height,walker); if (deep<0.9) light.fall(delta,camera,height); const now = disco.offer(walker), says = now ? `F – ${now.does}` : ''; if (label.textContent!==says) label.textContent = says;
  breath(delta,deep>0.2 ? [] : [hero,...Array.from(crowd.all.values()).filter(one=>!disco.warm(one.at)).map(one=>one.character)],{ camera,air:light.air,cover:0,height,share:1,lamps:0.6 });
  sound.step(delta,{ camera,title:false,talking:false,cover:deep,home:false,radio:null,air:light.air,dusk:flow.dusk.value,asleep:flow.asleep.value,gust:wind.value,strikes:light.strikes,trolley:disco.trolley,power:flow.power.value }); sound.traffic(delta,{ cars:disco.cars,ear:camera.position,rain:light.air.rain });
  odd = !odd; renderer.shadowMap.autoUpdate = odd && deep<0.45; renderer.info.reset(); look.render(light.sun,{ dusk:flow.dusk.value,focus:camera.position.distanceTo(hero.root.position),lens:0,rain:0,flash:0,now:flow.now.value,vivid:disco.vivid });
}
// For looking around from the console and for checks, as in the game. `stand` puts the hero somewhere as in disco-plan.js, and `at` says where the song is.
window.raion = { renderer,scene,camera,look,light,sound,flow,walker,hero,crowd,folk:crowd,disco,solids,frame,deck,show,view(v) { if (v.yaw!==undefined) yaw = v.yaw; if (v.pitch!==undefined) pitch = v.pitch; },stand(x,z,heading) { const p = toWorld(x,z); Object.assign(walker,p,{ speed:0,height:floorAt(p.x,p.z).height,slide:undefined }); if (heading!==undefined) walker.heading = yaw = heading+ARRIVE.heading; } };
await photosReady(); light.set('night',0); light.weather('overcast',false); flow.wet.value = 0.78;
performance.mark('built'); const pause = () => new Promise(done=>setTimeout(done)); await Promise.all([deck.ready(),crowd.gather(crowd.first,pause)]); await look.prepare(scene); performance.mark('ready'); document.body.classList.add('ready'); canvas.focus({ preventScroll:true });
// shortcut: draws the same number of pixels on every machine, as on the page of the bazaar.
let last = performance.now(); renderer.setAnimationLoop(now=>{ const delta = Math.min(0.05,Math.max(0,(now-last)/1000)); last = now; if (!document.hidden) frame(delta); });
// For the checks: everybody is there.
await crowd.gather(crowd.later,pause); performance.mark('peopled'); document.body.dataset.crowd = crowd.all.size;
