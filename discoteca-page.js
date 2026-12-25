// The disco by itself (discoteca.html): the hero comes across the square, up the steps and into the hall, and dances. There is no story, and nobody speaks. Nothing in the game leads here yet, and `main.js` knows nothing of it.
// To make it a part of the game, give `buildDisco` the materials of the district, add its `root` and `solids` to those there and let `floorAt` of disco-plan.js answer for its ground. The crowd, the deck and the show ask for nothing but the scene.
import * as THREE from 'three';
import { createCharacter } from './character/character-three.js';
import { parseCharacter } from './character/character.js';
import { detail } from './character/detail.js';
import { DANCES } from './character/recorded-dance.js';
import { buildDisco } from './world/disco.js';
import { createShow, show } from './world/disco-lights.js';
import { createDeck } from './world/disco-music.js';
import { ARRIVE, BOUNDS, DESK, HALL, LAMPS, POSTS, depth, floorAt, toLocal, toWorld } from './world/disco-plan.js';
import { createCrowd } from './disco-crowd.js';
import { makeMaterials, groundMaterial } from './world/materials.js';
import { Stock, photosReady, snowy } from './world/stock.js';
import { distance } from './world/behind.js';
import { painted } from './world/blocks.js';
import { renderRoadsideTrees } from './world/roadside-trees.js';
import { trolleyLine, traffic } from './world/street.js';
import { createLight, flow } from './world/light.js';
import { createBreath } from './world/breath.js';
import { createSound, footing } from './world/sound.js';
import { flowUniforms, makeTex } from './world/world-kit.js';
import { rankFade } from './world/geom.js';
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

const materials = makeMaterials(), disco = buildDisco(materials), solids = disco.solids, lamps = createShow(disco.inside,scene), round = surroundings(); scene.add(disco.root);
// The sound knows the yard: two doors that bang and a lamp that hums. Here these are the door of the house, twice, and the first post.
const door = toWorld(0,0), post = toWorld(POSTS[0].x,POSTS[0].z), sound = createSound([[door.x,door.z],[door.x-4,door.z+0.6]],[post.x,6.7,post.z]), deck = createDeck({ on:read('raion-sound-v1')!=='0' });
for (const type of ['pointerup','keydown']) addEventListener(type,()=>{ if (deck.on) { deck.wake(); sound.wake(); } }); document.addEventListener('visibilitychange',()=>deck.pause(document.hidden));

// What stands around the square: the road with its trolleybus and cars, the blocks behind it, and trees.
function surroundings() {
  const stock = new Stock(materials), ground = makeTex(1024,1024,(c,w)=>{ c.fillRect(0,0,w,w); c.setTransform(w/680,0,0,w/680,w/2,w/2); c.fillStyle = '#f00'; c.fillRect(-340,44.5,680,7); c.fillRect(48,50,5,42); c.fillStyle = '#0f0'; c.fillRect(40,54,80,3); c.fillRect(40,88,80,3); },false);
  ground.flipY = false; const beyond = new THREE.Mesh(new THREE.PlaneGeometry(1200,1200).rotateX(-Math.PI/2),groundMaterial(ground,680)); beyond.position.y = -0.06; beyond.receiveShadow = true; scene.add(beyond);
  painted(stock,[[70,22,72,9,0],[34,72,54,5,Math.PI/2],[134,64,54,5,-Math.PI/2]],91); const trolley = trolleyLine({ stock:stock.at(),solids:[],scene }), cars = traffic(scene); stock.build(scene); distance(scene,materials,0);
  const trees = renderRoadsideTrees(scene,[[56,55.6,1.6,2,1],[66,55.9,1.4,2,1],[76,55.5,1.7,2,1],[85,55.4,1.5,2,1],[54,64,1.6,2,1],[53,76,1.8,2,1],[57,87.4,1.5,2,1],[67,88,1.7,2,1],[77,87.6,1.6,2,1],[92,55,1.5,2,1],[104,54.8,1.7,2,1]],()=>0,(m,kind)=>snowy(m,kind==='far' ? 0.18 : 0.5),60);
  return near => { if (near) trees(camera.position.x,camera.position.z); const now = flow.now.value+22; return { trolley:trolley(now),cars:cars(now) }; };
}

let look0 = FIRST; try { const json = read('raion-character-v1'); if (json) look0 = parseCharacter(json); } catch { /* an unreadable save is no reason to stay at home */ }
const hero = createCharacter(look0,{ shadows:true }), walker = { ...ARRIVE }, held = new Set(), breath = createBreath(scene), crowd = createCrowd(scene,solids); scene.add(hero.root);
const bulbs = Array.from({ length:4 },()=>{ const l = new THREE.PointLight('#ffb468',0,24,1.55); scene.add(l); return l; }), places = LAMPS.map(l=>{ const p = toWorld(l.at[0],l.at[2]); return { ...l,x:p.x,y:l.at[1],z:p.z,tone:new THREE.Color(l.colour) }; });

let yaw = ARRIVE.heading, pitch = 0.06, drag = null, stepped = 0, odd = false, ratio = Math.min(devicePixelRatio,1.5);
addEventListener('keydown',e=>{
  if (e.metaKey || e.ctrlKey || e.altKey) return; if (e.key==='Shift') held.add('Shift'); if (isWalkKey(e.code)) { held.add(e.code); document.body.classList.add('walked'); e.preventDefault(); }
  if (e.repeat) return; if (e.code==='KeyF') offer()?.does(); if (e.code==='KeyM') { deck.set(!deck.on); sound.set(deck.on); }
});
addEventListener('keyup',e=>{ held.delete(e.code); if (e.key==='Shift') held.delete('Shift'); }); addEventListener('blur',()=>held.clear());
canvas.onpointerdown = e => { drag = [e.clientX,e.clientY]; canvas.setPointerCapture(e.pointerId); }; canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
canvas.onpointermove = e => { if (!drag) return; yaw -= (e.clientX-drag[0])*0.0052; pitch = Math.max(-0.32,Math.min(1.1,pitch+(e.clientY-drag[1])*0.004)); drag = [e.clientX,e.clientY]; };
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth,innerHeight,false); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); look.resize(innerWidth,innerHeight,ratio); }
addEventListener('resize',resize); resize();

// The hero dances what they are told, each dance until F brings the next, and the first step on the way elsewhere ends it.
const KNOWN = ['twist','pot','kicks','arms','shuffle','jumps','ducks'], moves = { on:0,nth:-1,past:null,t:1,wants:false };
function dance() { const again = moves.wants && moves.on>0.2; moves.past = again ? KNOWN[moves.nth%KNOWN.length] : null; moves.t = again ? 0 : 1; moves.nth++; moves.wants = true; }
function dancing(delta) {
  if (held.size && steer(held).some(Boolean)) moves.wants = false; moves.on = Math.max(0,Math.min(1,moves.on+(moves.wants ? delta/0.7 : -delta/0.28))); moves.t += delta/0.7; if (!moves.on) return null;
  const { beat,song } = deck, at = name => ({ dance:name,at:beat/DANCES[name].beats,on:moves.on,much:1 }), now = at(song.together && moves.wants && moves.nth%2===0 ? song.together : KNOWN[moves.nth%KNOWN.length]); return moves.past && moves.t<1 ? { ...now,past:at(moves.past),t:moves.t } : now;
}
// What F does here. The first that fits wins.
function offer() {
  const p = toLocal(walker.x,walker.z), inside = depth(walker.x,walker.z)>0.97; if (!inside) return null;
  if (Math.hypot(p.x-DESK.x,p.z-HALL.far)<2.2) return { says:'F – altă melodie',does:()=>deck.another() };
  return { says:moves.wants ? 'F – alt dans' : 'F – dansează',does:dance };
}

const sight = new THREE.Frustum(), seen = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(),2.5), base = {}, tone = new THREE.Color();
function frame(delta) {
  stepWalker(walker,delta,{ aim:steer(held),yaw,jog:held.has('Shift'),solids,yard:BOUNDS }); if (!drag) yaw = trail(yaw,walker,delta);
  const deep = depth(walker.x,walker.z), away = Math.hypot(walker.x-door.x,walker.z-door.z), act = dancing(delta), happy = act ? 0.55*moves.on : 0;
  deck.step(delta,{ depth:deep,away }); const { song,beat } = deck, near = Math.min(1,Math.max(deep,0.35*(1-away/30))), heard = lamps.step(delta,song,beat,near); crowd.step(delta,song,beat);
  hero.root.position.set(walker.x,walker.height,walker.z); hero.root.rotation.y = walker.heading; hero.advance(delta,{ speed:walker.speed,heading:walker.heading,act,heed:[0,0,0],sneak:0,smile:happy,focus:undefined,jaw:0 });
  const foot = Math.floor(hero.motion.phase*2); if (foot!==stepped) { stepped = foot; if (walker.speed>0.3) sound.foot(walker.height>0.05 ? (deep>0.2 ? 'floor' : 'stone') : footing(disco.ground(walker.x,walker.z),false,light.air.snow),walker.speed); }
  const { eye,target } = chase(walker,yaw,pitch,3.3,solids,hero.value.height/176,{ height:walker.height }); camera.position.set(...eye); camera.lookAt(...target); camera.updateMatrixWorld();
  // The house has no windows one sees through, so whoever is outside does not draw the hall, and the other way round.
  disco.outside.visible = deep<0.985; disco.inside.visible = deep>0.01 || away<26; sight.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
  for (const one of crowd.all.values()) {
    crowd.go(one,delta,walker); const { root } = one.character; ball.center.copy(root.position); ball.center.y += 0.9;
    // Whoever is right at the camera would fill the picture.
    if (root.visible = Math.abs(depth(one.at.x,one.at.z)-deep)<0.8 && Math.hypot(root.position.x-eye[0],root.position.z-eye[2])>1 && sight.intersectsSphere(ball)) { crowd.live(one,delta,song,beat,hero); detail(root,camera.position.distanceTo(ball.center)*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))); }
  }
  const height = innerHeight*ratio, wind = flowUniforms.flowWind; light.step(delta,walker.x,walker.z,30); illuminate(deep,heard);
  flowUniforms.flowTime.value += delta; wind.value = Math.min(1,flow.wind.value*(1.17+0.83*Math.sin(flow.now.value*0.21))); flow.blown.value += delta*1.85*flow.wind.value;
  const { trolley,cars } = round(deep<0.9); if (deep<0.9) light.fall(delta,camera,height); const says = offer()?.says ?? ''; if (label.textContent!==says) label.textContent = says;
  breath(delta,deep>0.2 ? [] : [hero,...Array.from(crowd.all.values(),one=>one.character).filter(c=>c.root.position.y<1 && depth(c.root.position.x,c.root.position.z)<0.2)],{ camera,air:light.air,cover:0,height,share:1,lamps:0.6 });
  sound.step(delta,{ camera,title:false,talking:false,cover:deep,home:false,radio:null,air:light.air,dusk:flow.dusk.value,asleep:flow.asleep.value,gust:wind.value,strikes:light.strikes,trolley,power:flow.power.value }); sound.traffic(delta,{ cars,ear:camera.position,rain:light.air.rain });
  odd = !odd; renderer.shadowMap.autoUpdate = odd && deep<0.45; renderer.info.reset(); look.render(light.sun,{ dusk:flow.dusk.value,focus:camera.position.distanceTo(hero.root.position),lens:0,rain:0,flash:0,now:flow.now.value,vivid:0.15+0.85*deep });
}
// Night outside, and inside only what burns there: the sky gives way to the light that comes back from the walls.
function illuminate(deep,heard) {
  const dark = 1-deep; light.sun.intensity = base.sun*dark*dark; scene.environmentIntensity = base.env*(0.06+0.94*dark*dark); light.sky.color.copy(base.sky).multiplyScalar(dark).add(tone.copy(show.wash.value).multiplyScalar(9*deep*deep)); light.sky.groundColor.copy(base.earth).multiplyScalar(dark).add(tone.multiplyScalar(0.45)); light.sky.intensity = base.fill*(0.5*dark+0.5)+0.4*deep;
  scene.fog.color.copy(base.fog).multiplyScalar(dark).add(tone.copy(show.wash.value).multiplyScalar(0.3*deep)); scene.fog.density = base.haze+(0.017-base.haze)*deep;
  const open = places.map(p=>({ p,d:Math.hypot(p.x-walker.x,p.z-walker.z)/Math.sqrt(p.power)/(p.pull ?? 1),much:Math.min(1,Math.max(0,(deep-p.from)/0.12))*Math.min(1,Math.max(0,(p.to-deep)/0.12)) })).filter(o=>o.much>0).sort((a,b)=>a.d-b.d), weigh = rankFade(open.map(o=>o.d),4);
  bulbs.forEach((bulb,i)=>{ const o = open[i]; bulb.intensity = 0; if (!o) return; const { p,much } = o; bulb.position.set(p.x,p.y,p.z); bulb.color.copy(p.tone); bulb.distance = p.reach; bulb.intensity = p.power*much*weigh[i]*(p.show ? 0.15+1.1*heard[p.show] : 1); });
}

// For looking around from the console and for checks, as in the game. `stand` puts the hero somewhere as in disco-plan.js, and `at` says where the song is.
window.raion = { renderer,scene,camera,look,light,sound,flow,walker,hero,crowd,folk:crowd,disco,solids,frame,deck,lamps,show,dance,view(v) { if (v.yaw!==undefined) yaw = v.yaw; if (v.pitch!==undefined) pitch = v.pitch; },stand(x,z,heading) { const p = toWorld(x,z); Object.assign(walker,p,{ speed:0,height:floorAt(p.x,p.z).height,slide:undefined }); if (heading!==undefined) walker.heading = yaw = heading+ARRIVE.heading; } };
await photosReady(); light.set('night',0); light.weather('overcast',false); flow.wet.value = 0.78; Object.assign(base,{ sun:light.sun.intensity,env:scene.environmentIntensity,sky:light.sky.color.clone(),earth:light.sky.groundColor.clone(),fill:light.sky.intensity,fog:scene.fog.color.clone(),haze:scene.fog.density });
performance.mark('built'); const pause = () => new Promise(done=>setTimeout(done)); await Promise.all([deck.ready(),crowd.gather(crowd.first,pause)]); await look.prepare(scene); performance.mark('ready'); document.body.classList.add('ready'); canvas.focus({ preventScroll:true });
// shortcut: draws the same number of pixels on every machine, as on the page of the bazaar.
let last = performance.now(); renderer.setAnimationLoop(now=>{ const delta = Math.min(0.05,Math.max(0,(now-last)/1000)); last = now; if (!document.hidden) frame(delta); });
// For the checks: everybody is there.
await crowd.gather(crowd.later,pause); performance.mark('peopled'); document.body.dataset.crowd = crowd.all.size;
