// The bazaar by itself (bazaar.html): the hero walks through it with the light, the camera, the sound and the talks of the game, and no story. Nothing in the game leads here yet, and `main.js` knows nothing of it.
// To make it a part of the game, give `buildBazaar` the materials of the district, add its `root` and `solids` to those there, and show SELLERS and CUSTOMERS with the rest of the people.
import * as THREE from 'three';
import { createCharacter } from './character/character-three.js';
import { parseCharacter } from './character/character.js';
import { detail } from './character/detail.js';
import { buildBazaar } from './world/bazaar.js';
import { ARRIVE, BOUNDS, CUSTOMERS, LAMPS, SELLERS, STALLS, STREET, at } from './world/bazaar-plan.js';
import { makeMaterials, groundMaterial } from './world/materials.js';
import { Stock, photosReady, snowy } from './world/stock.js';
import { painted } from './world/blocks.js';
import { distance } from './world/behind.js';
import { renderRoadsideTrees } from './world/roadside-trees.js';
import { trolleyLine } from './world/street.js';
import { createLight, flow } from './world/light.js';
import { createBreath } from './world/breath.js';
import { createSound, footing } from './world/sound.js';
import { flowUniforms, makeTex } from './world/world-kit.js';
import { createLook } from './look.js';
import { steer, isWalkKey, stepWalker, chase, closeUp, trail, turnTo } from './walk.js';
import { createFolk } from './folk.js';
import { mountTalk } from './talk.js';
import { express, plainly } from './mood.js';
import { low } from './character/acts.js';
import { FIRST } from './people.js';

const canvas = document.getElementById('view'), read = key => { try { return localStorage.getItem(key); } catch { return null; } };
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas,antialias:false,reversedDepthBuffer:true,powerPreference:'high-performance' }); }
catch (error) { document.getElementById('loading').textContent = 'Jocul are nevoie de WebGL, da’ browserul ista îl are oprit.'; throw error; }
// See main.js.
const corner = renderer.getContext().getExtension('WEBGL_provoking_vertex'); corner?.provokingVertexWEBGL(corner.FIRST_VERTEX_CONVENTION_WEBGL);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(48,1,0.1,700), light = createLight(renderer,scene), look = createLook(renderer,scene,camera);

const materials = makeMaterials(), bazaar = buildBazaar(materials), solids = bazaar.solids, round = surroundings(); scene.add(bazaar.root);
// The sound knows the yard: doors that bang, a waltz on a radio four metres beside the second of them, and a lamp that hums. Here these are the hall, the player among the cassettes, and the first post.
const player = at(STALLS.find(s=>s.goods==='cassettes'),0.9,0.1), sound = createSound([[STREET.right,STREET.z],[player.x-4,player.z+0.6]],[LAMPS[0].x,6,LAMPS[0].z]); if (read('raion-sound-v1')!=='0') for (const type of ['pointerup','keydown']) addEventListener(type,sound.wake);

// What one sees over the fences: the blocks of the yard from behind, the road with its trolleybus, and trees.
function surroundings() {
  const stock = new Stock(materials), ground = makeTex(1024,1024,(c,w)=>{ c.fillRect(0,0,w,w); c.setTransform(w/680,0,0,w/680,w/2,w/2); c.fillStyle = '#f00'; c.fillRect(-340,44.5,680,7); c.fillRect(-50,64.4,12,4.2); c.fillRect(-50,50,5,18.6); c.fillStyle = '#0f0'; c.fillRect(-60,54,110,4); c.fillRect(-60,75,110,3); },false);
  ground.flipY = false; const beyond = new THREE.Mesh(new THREE.PlaneGeometry(1200,1200).rotateX(-Math.PI/2),groundMaterial(ground,680)); beyond.position.y = -0.06; beyond.receiveShadow = true; scene.add(beyond);
  painted(stock,[[0,-30,72,9,0],[-58,12,72,5,Math.PI/2],[70,4,72,9,-Math.PI/2]],77); const trolley = trolleyLine({ stock:stock.at(),solids:[],scene }); stock.build(scene); distance(scene,materials,0);
  const trees = renderRoadsideTrees(scene,[[-30,56,1.6,2,1],[-12,56.5,1.4,2,1],[8,56,1.7,2,1],[27,56.4,1.5,2,1],[-38,76.4,1.8,2,1],[-21,76.6,1.5,2,1],[-3,76.2,1.7,2,1],[17,76.8,1.6,2,1],[35,76.4,1.5,2,1],[-46,60,1.6,2,1],[-47,73,1.4,2,1]],()=>0,(m,kind)=>snowy(m,kind==='far' ? 0.18 : 0.5),60);
  return () => { trees(camera.position.x,camera.position.z); return trolley(flow.now.value+22); };
}

let look0 = FIRST; try { const json = read('raion-character-v1'); if (json) look0 = parseCharacter(json); } catch { /* an unreadable save is no reason to stay at home */ }
const hero = createCharacter(look0,{ shadows:true }), walker = { ...ARRIVE }, held = new Set(), breath = createBreath(scene); scene.add(hero.root);
// What was said is known until the page is loaded again, because here is no new game to begin.
const said = new Set(), mine = plainly(); let answered = '';
const story = { has:()=>false,heard:(who,line)=>said.has(who+':'+line),over:()=>false,affords:()=>false };
const folk = createFolk(scene,solids,story,BOUNDS), talk = mountTalk(document.getElementById('talk'),story,()=>canvas.focus({ preventScroll:true }),(line,reply)=>{
  // The hero is heard first, close by, and then the seller from behind the stall, as in main.js.
  if (line) said.add(talk.person.id+':'+line.id); answered = reply?.tone; const at = line && folk.where(talk.person);
  return sound.say([[reply?.sound,null,false,false,true],[line?.sound,line && [at.x,at.height+1.6,at.z]]].filter(([name])=>name));
}), people = [...SELLERS,...CUSTOMERS].sort((a,b)=>a.x-b.x);

let yaw = ARRIVE.heading, pitch = 0.1, drag = null, stepped = 0, odd = false, ratio = Math.min(devicePixelRatio,1.5);
// Whoever stands before a stall can talk over its counter.
const REACH = 2.6, near = document.getElementById('near'); let who = null;
function meet(next) { if (next===who) return; who = next; near.textContent = who ? `F – vorbește cu ${who.name}` : ''; if (who) sound.prepare(who.talk.flatMap(l=>[l,...l.replies].map(o=>o.sound))); }
addEventListener('keydown',e=>{ if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.repeat && !isWalkKey(e.code) && e.key!=='Shift') { if (['Enter','Space'].includes(e.code)) e.preventDefault(); return; }
  if (talk.person) return talk.key(e); if (e.code==='KeyF' && who) { held.clear(); talk.start(who); return meet(null); } if (isWalkKey(e.code)) { held.add(e.code); document.body.classList.add('walked'); e.preventDefault(); } if (e.key==='Shift') held.add('Shift'); });
addEventListener('keyup',e=>{ held.delete(e.code); if (e.key==='Shift') held.delete('Shift'); }); addEventListener('blur',()=>held.clear());
canvas.onpointerdown = e => { drag = [e.clientX,e.clientY]; canvas.setPointerCapture(e.pointerId); }; canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
canvas.onpointermove = e => { if (!drag) return; yaw -= (e.clientX-drag[0])*0.0052; pitch = Math.max(-0.32,Math.min(1.1,pitch+(e.clientY-drag[1])*0.004)); drag = [e.clientX,e.clientY]; };
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth,innerHeight,false); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); look.resize(innerWidth,innerHeight,ratio); }
addEventListener('resize',resize); resize();

// The shot of whoever one talks with, and `cut` to glide there and back past the hero's shoulder, as in main.js.
const calm = matchMedia('(prefers-reduced-motion:reduce)'), face = new THREE.Vector3(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), a = new THREE.Vector3(); let shot = null, cut = 0;
function frameTalk(delta) {
  const { person } = talk;
  if (person) {
    const head = folk.all.get(person.id).character.anchors.head.getWorldPosition(a);
    if (shot?.person!==person || !cut) {
      const at = folk.where(person), toward = Math.atan2(at.x-walker.x,at.z-walker.z), x = Math.sin(toward), z = Math.cos(toward);
      shot = { person,...closeUp(at,low(person.act) ? turnTo(person.turn,toward,0.8) : toward,solids,2*Math.tan(THREE.MathUtils.degToRad(14))*camera.aspect) }; face.copy(head);
      shot.way = [x,z]; shot.past = (at.z+shot.eye[2]-walker.z)*x-(at.x+shot.eye[0]-walker.x)*z>0 ? [-z,x] : [z,-x];
    }
    face.lerp(head,1-Math.exp(-3*delta));
  }
  cut = calm.matches ? +!!person : Math.max(0,Math.min(1,cut+(person ? delta/1.1 : -delta/0.8))); hero.root.visible = true; camera.fov = 48;
  if (cut) {
    const t = cut*cut*(3-2*cut), out = 0.6*Math.sin(Math.PI*t); eye.lerp(a.set(...shot.eye).add(face),t); aim.lerp(a.set(...shot.target).add(face),t); camera.fov -= 20*t; eye.x += shot.past[0]*out; eye.z += shot.past[1]*out;
    if ((eye.x-walker.x)*shot.way[0]+(eye.z-walker.z)*shot.way[1]>-0.15 || cut>0.75) hero.root.visible = false;
  }
  camera.updateProjectionMatrix();
}
const sight = new THREE.Frustum(), seen = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(),2.5);
function frame(delta) {
  stepWalker(walker,delta,{ aim:talk.person ? [0,0] : steer(held),yaw,jog:held.has('Shift'),solids,yard:BOUNDS }); if (!drag) yaw = trail(yaw,walker,delta);
  if (talk.person) { const at = folk.where(talk.person); walker.heading = turnTo(walker.heading,Math.atan2(walker.x-at.x,walker.z-at.z),delta*5); } else meet(folk.near(walker.x,walker.z,0,REACH));
  hero.root.position.set(walker.x,0,walker.z); hero.root.rotation.y = walker.heading; hero.advance(delta,{ speed:walker.speed,heading:walker.heading,act:null,heed:[0,0,0],sneak:0,...(sound.speaking==='me' ? express(mine,delta,{ tone:answered,lips:sound.mouth(true) }) : { smile:0,focus:undefined,jaw:0 }) });
  const foot = Math.floor(hero.motion.phase*2); if (foot!==stepped) { stepped = foot; if (walker.speed>0.3) sound.foot(footing(bazaar.ground(walker.x,walker.z),false,light.air.snow),walker.speed); }
  const view = chase(walker,yaw,pitch,3.3,solids,hero.value.height/176); eye.set(...view.eye); aim.set(...view.target); frameTalk(delta); camera.position.copy(eye); camera.lookAt(aim); camera.updateMatrixWorld();
  // Only those in view are drawn, and from far away with fewer triangles, as in main.js.
  sight.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
  for (const one of folk.all.values()) {
    folk.go(one,delta,walker,talk.person===one.person); const { root } = one.character; ball.center.copy(root.position); ball.center.y += 0.9;
    if (root.visible = sight.intersectsSphere(ball)) { folk.live(one,delta,hero,talk.person===one.person && { tone:talk.line.tone,lips:sound.mouth() },talk.person && folk.all.get(talk.person.id)); detail(root,camera.position.distanceTo(ball.center)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))); }
  }
  const height = innerHeight*ratio, wind = flowUniforms.flowWind; light.step(delta,walker.x,walker.z,30);
  flowUniforms.flowTime.value += delta; wind.value = Math.min(1,flow.wind.value*(1.17+0.83*Math.sin(flow.now.value*0.21))); flow.blown.value += delta*1.85*flow.wind.value;
  const trolley = round(); bazaar.step(delta,height); light.fall(delta,camera,height);
  breath(delta,[hero,...Array.from(folk.all.values(),one=>one.character)],{ camera,air:light.air,cover:0,height,share:1-0.8*cut,lamps:0 });
  sound.step(delta,{ camera,title:false,talking:!!talk.person,cover:0,home:false,radio:null,air:light.air,dusk:flow.dusk.value,asleep:flow.asleep.value,gust:wind.value,strikes:light.strikes,trolley,power:flow.power.value });
  renderer.shadowMap.autoUpdate = odd = !odd; renderer.info.reset(); look.render(light.sun,{ dusk:flow.dusk.value,focus:camera.position.distanceTo(cut>0.5 ? face : hero.root.position),lens:0,rain:0.16*light.air.rain,flash:light.flash,now:flow.now.value });
}

// For looking around from the console and for checks, as in the game.
window.raion = { renderer,scene,camera,look,light,sound,flow,walker,hero,folk,talk,bazaar,solids,frame,view(v) { if (v.yaw!==undefined) yaw = v.yaw; if (v.pitch!==undefined) pitch = v.pitch; } };
await photosReady(); light.set('day',0); light.weather('overcast',false);
performance.mark('built'); await Promise.all(people.map(p=>folk.grow(p,()=>new Promise(done=>setTimeout(done))))); folk.show(people); performance.mark('peopled');
await look.prepare(scene); performance.mark('ready'); document.body.classList.add('ready'); canvas.focus({ preventScroll:true });
// shortcut: draws the same number of pixels on every machine, to be shared with main.js once this is a part of the game.
let last = performance.now(); renderer.setAnimationLoop(now=>{ const delta = Math.min(0.05,Math.max(0,(now-last)/1000)); last = now; if (!document.hidden) frame(delta); });
