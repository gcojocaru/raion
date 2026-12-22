// Raion: make someone, then walk around the yard as them.
import * as THREE from 'three';
import { createCharacter } from './character/character-three.js';
import { mountEditor } from './character/character-editor.js';
import { serializeCharacter, parseCharacter } from './character/character.js';
import { buildDistrict, YARD, START } from './world/district.js';
import { ENTRY, stairAt, porchCeiling } from './world/stair-plan.js';
import { createLight, flow } from './world/light.js';
import { WEATHERS } from './world/weather.js';
import { photosReady } from './world/stock.js';
import { powerAt, STAIRS, STREET, FAILING } from './world/power.js';
import { createBreath } from './world/breath.js';
import { createSound, footing } from './world/sound.js';
import { flowUniforms } from './world/world-kit.js';
import { rankFade } from './world/geom.js';
import { createLook } from './look.js';
import { steer, isWalkKey, stepWalker, chase, turnTo } from './walk.js';
import { FIRST, RESIDENTS, stranger } from './people.js';

const SAVED = 'raion-character-v1', EVENING = 'raion-evening-v1', WEATHER = 'raion-weather-v1', SOUND = 'raion-sound-v1', $ = id => document.getElementById(id);
const store = { get(key) { try { return localStorage.getItem(key); } catch { return null; } },set(key,value) { try { localStorage.setItem(key,value); } catch { /* private window */ } } };
const canvas = $('view');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas,antialias:false,reversedDepthBuffer:true,powerPreference:'high-performance' }); }
catch (error) { $('loading').textContent = 'This page needs WebGL, which this browser has switched off.'; throw error; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30,1,0.1,700);
const light = createLight(renderer,scene), look = createLook(renderer,scene,camera), district = buildDistrict(scene), sound = createSound(district.doors,district.lamps.find(p=>p[3]===FAILING));

let value = FIRST;
try { const json = store.get(SAVED); if (json) value = parseCharacter(json); } catch { /* an unreadable save starts over */ }
const hero = createCharacter(value,{ shadows:true }), walker = { x:START[0],z:START[1],heading:Math.PI,speed:0 };
scene.add(hero.root);
const everyone = [], breath = createBreath(scene);

// Four lamps really light the yard: the nearest ones. Another warms the portrait in the evening.
const bulbs = Array.from({ length:4 },()=>{ const l = new THREE.PointLight('#ffb468',0,26,1.55); scene.add(l); return l; });
const portrait = new THREE.PointLight('#ffb878',0,9,1.6); scene.add(portrait);
const rim = new THREE.PointLight('#ffbf86',0,5,1.4); scene.add(rim);
for (const [i,[x,z]] of district.doors.entries()) district.lamps.push([x+(Math.abs(z+23)<2 ? 0 : x<0 ? 0.6 : -0.6),2.9,z,STAIRS+i]);

// Two camera set-ups, and `k` to glide between them.
let mode = 'create', k = 0, close = false, zoom = 0, turn = 0.32, yaw = 0, pitch = 0.1, ready = false;
const held = new Set(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
const sight = new THREE.Frustum(), seen = new THREE.Matrix4(), ball = new THREE.Sphere(new THREE.Vector3(),2.5);
const glide = t => t*t*(3-2*t);

function portraitView() {
  const s = hero.value.height/176, wide = innerWidth>820, panel = wide ? $('panel').offsetWidth/innerWidth : 0, low = wide ? 0 : 0.27;
  const tall = THREE.MathUtils.lerp(2.5*s,0.68,glide(zoom))/(wide ? 1 : 0.55), y = THREE.MathUtils.lerp(1.0*s,1.585*s,glide(zoom)), d = tall/2/Math.tan(THREE.MathUtils.degToRad(15));
  // Stand to the side of the panel, looking slightly up at the blocks.
  const side = panel*d*Math.tan(THREE.MathUtils.degToRad(15))*camera.aspect, down = low*tall;
  eye.set(walker.x+side,y-0.1*d*0.6-down,walker.z+d); aim.set(walker.x+side,y-down,walker.z); eye.y = Math.max(0.35,eye.y);
}

// The portrait camera needs several metres of space. Keep the walker's place on the stairs.
let paused;
function setMode(next) {
  if (next==='create' && stairAt(walker.x,walker.z,walker.height).height>0) {
    paused = { ...walker,yaw,pitch }; walker.x = START[0]; walker.z = START[1]; walker.height = 0; k = 0;
  }
  mode = next; held.clear(); document.body.dataset.mode = next;
  $('panel').inert = $('bar').inert = next!=='create'; $('hud').inert = next!=='walk';
  if (next==='walk') {
    walker.heading = Math.PI-turn; yaw = 0; pitch = 0.08;
    if (paused) {
      ({ yaw,pitch } = paused);
      Object.assign(walker,{ x:paused.x,z:paused.z,height:paused.height,heading:paused.heading,speed:0 });
      paused = null; k = 1;
    }
    quiet = -5; canvas.focus({ preventScroll:true });
  } else { turn = 0.32; close = false; showClose(); }
}
const editor = mountEditor($('editor'),{ value:hero.value,onChange(next) { hero.setAppearance(next,{ glide:true }); store.set(SAVED,serializeCharacter(hero.value)); },
  onSectionChange(section) { close = section!=='body' && section!=='outfit'; showClose(); } });
function showClose() { $('close').setAttribute('aria-pressed',close); $('full').setAttribute('aria-pressed',!close); }
function setEvening(on,smooth = true) { light.set(on,smooth); store.set(EVENING,on ? '1' : '0'); for (const el of document.querySelectorAll('[data-time]')) el.setAttribute('aria-pressed',(el.dataset.time==='evening')===on); }
$('full').onclick = () => { close = false; showClose(); }; $('close').onclick = () => { close = true; showClose(); };
$('random').onclick = () => { hero.setAppearance(stranger()); editor.setValue(hero.value); store.set(SAVED,serializeCharacter(hero.value)); };
$('go').onclick = () => setMode('walk'); $('back').onclick = () => setMode('create');
let sky = 'overcast';
function setWeather(kind,smooth = true) { sky = WEATHERS.some(w=>w.kind===kind) ? kind : 'overcast'; light.weather(sky,smooth); store.set(WEATHER,sky); for (const el of document.querySelectorAll('[data-weather]')) el.value = sky; }
for (const el of document.querySelectorAll('[data-weather]')) { el.append(...WEATHERS.map(w=>new Option(w.label,w.kind))); el.onchange = () => { setWeather(el.value); if (mode==='walk') canvas.focus({ preventScroll:true }); }; }
for (const el of document.querySelectorAll('[data-time]')) el.onclick = () => setEvening(el.dataset.time==='evening');
function setSound(on) { sound.set(on); store.set(SOUND,on ? '1' : '0'); for (const el of document.querySelectorAll('[data-sound]')) el.setAttribute('aria-pressed',on); }
for (const el of document.querySelectorAll('[data-sound]')) el.onclick = () => setSound(!sound.on);
if (store.get(SOUND)==='0') setSound(false);
for (const type of ['pointerup','keydown']) addEventListener(type,sound.wake);
setEvening(store.get(EVENING)==='1',false); setWeather(store.get(WEATHER),false); showClose(); setMode('create');

addEventListener('keydown',e=>{
  if (mode!=='walk' || e.metaKey || e.ctrlKey || e.altKey || e.target.matches?.('select')) return;
  if (isWalkKey(e.code) || e.key==='Shift') { held.add(e.key==='Shift' ? 'Shift' : e.code); if (e.key!=='Shift') e.preventDefault(); }
  else if (e.code==='KeyC') setMode('create'); else if (e.code==='KeyT') setEvening(!isEvening()); else if (e.code==='KeyM') setSound(!sound.on);
  else if (e.code==='KeyE') setWeather(WEATHERS[(WEATHERS.findIndex(w=>w.kind===sky)+1)%WEATHERS.length].kind);
});
const isEvening = () => document.querySelector('[data-time=evening]').getAttribute('aria-pressed')==='true';
addEventListener('keyup',e=>held.delete(e.key==='Shift' ? 'Shift' : e.code)); addEventListener('blur',()=>held.clear());
let drag = null;
canvas.onpointerdown = e => { drag = [e.clientX,e.clientY]; canvas.setPointerCapture(e.pointerId); };
canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
canvas.onpointermove = e => { if (!drag) return; const dx = e.clientX-drag[0], dy = e.clientY-drag[1]; drag = [e.clientX,e.clientY]; if (mode==='create') turn += dx*0.009; else { yaw -= dx*0.0052; pitch = Math.max(-0.32,Math.min(1.1,pitch+dy*0.004)); } };

const SHARP = Math.min(devicePixelRatio,1.5); let odd = false, ratio = SHARP, slow = 0, good = 0, patience = 400;
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth,innerHeight,false); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); look.resize(innerWidth,innerHeight,ratio); }
addEventListener('resize',resize); resize();

const lit = line => Math.max(0,flow.power.value[line]), calm = matchMedia('(prefers-reduced-motion:reduce)');
// Seconds spent outside after dark. The power holds while the character is being made.
let evening = 0;
function lightLamps(delta,stairs) {
  evening = flow.dusk.value>0.95 && mode==='walk' ? evening+delta : 0; flow.power.value = powerAt(evening,calm.matches);
  const near = district.lamps.map(p=>({ p,d:Math.hypot(p[0]-walker.x,p[2]-walker.z) })).sort((x,y)=>x.d-y.d), weigh = rankFade(near.map(n=>n.d),bulbs.length);
  bulbs.forEach((bulb,i)=>{ bulb.position.set(...near[i].p); bulb.intensity = 34*flow.dusk.value*weigh[i]*lit(near[i].p[3])*(near[i].p[1]<4 ? 0.35 : 1); });
  district.lamp.intensity = 4.2*lit(ENTRY.line);
  portrait.position.set(walker.x-1.5,2.1,walker.z+1.9); portrait.intensity = 4.2*flow.dusk.value*(1-k);
  // While walking, the light of a lamp somewhere to the left draws an edge around the hero.
  rim.position.set(walker.x-0.35*Math.sin(yaw)-1.6*Math.cos(yaw),2.5,walker.z-0.35*Math.cos(yaw)+1.6*Math.sin(yaw)); rim.intensity = 11*flow.dusk.value*k*lit(STREET)*(1-stairs.close);
}

let stepped = 0, quiet = 0;
for (const type of ['pointermove','pointerdown','focusin']) addEventListener(type,()=>{ quiet = Math.min(quiet,0); });
function frame(delta) {
  zoom += ((close ? 1 : 0)-zoom)*(1-Math.exp(-delta*5)); k = Math.max(0,Math.min(1,k+(mode==='walk' ? 1 : -1)*delta/1.7));
  if (mode==='walk') { if (k>0.35) stepWalker(walker,delta,{ aim:steer(held),yaw,jog:held.has('Shift'),solids:district.solids,yard:YARD }); }
  else { walker.speed = 0; walker.heading = turnTo(walker.heading,Math.PI+turn,delta*9); if (drag) walker.heading = Math.PI+turn; }
  const stairs = stairAt(walker.x,walker.z,walker.height);
  hero.root.visible = stairs.close<0.81;
  hero.root.position.set(walker.x,stairs.height,walker.z); hero.root.rotation.y = walker.heading;
  hero.advance(delta,{ speed:walker.speed });
  // Two steps in every stride.
  const foot = Math.floor(hero.motion.phase*2);
  if (foot!==stepped) {
    stepped = foot;
    if (walker.speed>0.3) sound.foot(stairs.height>0 ? 'stone' : footing(district.ground(walker.x,walker.z),district.leafy(walker.x,walker.z),light.air.snow),walker.speed);
  }
  // The buttons leave the picture when nobody has touched the mouse for a while.
  quiet += delta; document.body.classList.toggle('quiet',quiet>4);
  portraitView(); let focus = eye.distanceTo(aim);
  if (k>0) {
    const view = chase(walker,yaw,pitch,3.3,district.solids,hero.value.height/176,stairs), t = glide(k); a.set(...view.eye); b.set(...view.target);
    eye.lerp(a,t); aim.lerp(b,t); camera.fov = 30+(18+22*stairs.close)*t; focus = focus+(a.distanceTo(b)-focus)*t;
  } else camera.fov = 30;
  if (!stairs.inside) eye.y = Math.min(eye.y,porchCeiling(eye.x,eye.z));
  camera.updateProjectionMatrix(); camera.position.copy(eye); camera.lookAt(aim); camera.updateMatrixWorld();
  // A neighbour is a hundred thousand triangles, so only those in view (or just outside, for their shadow) are drawn.
  sight.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
  for (const c of everyone) { ball.center.copy(c.root.position).setY(0.9); if (c.root.visible = sight.intersectsSphere(ball)) c.advance(delta,{ speed:0 }); }
  light.step(delta,k>0.5 ? walker.x : START[0]+(walker.x-START[0]),walker.z,k>0.02 ? 30 : 22); lightLamps(delta,stairs); district.step(delta,camera); light.fall(delta,camera,innerHeight*ratio);
  breath(delta,[hero,...everyone],{ camera,air:light.air,cover:stairs.cover,height:innerHeight*ratio,share:0.5+0.5*k,lamps:lit(STREET) });
  sound.step(delta,{ camera,cover:stairs.cover,air:light.air,dusk:flow.dusk.value,gust:flowUniforms.flowWind.value,strikes:light.strikes,trolley:district.trolley,power:flow.power.value });
  // While walking, the shadows are drawn on every second frame.
  renderer.shadowMap.autoUpdate = k<1 || (odd = !odd); renderer.info.reset(); look.render(light.sun,{ dusk:flow.dusk.value,focus,lens:1-glide(k),rain:0.16*light.air.rain*glide(k)*(1-stairs.close),flash:light.flash,now:flow.now.value });
}

// For looking around from the console and for checks.
window.raion = { renderer,scene,camera,look,light,sound,flow,walker,hero,district,frame,setMode,after(seconds) { evening = seconds; },setEvening,setWeather,view(v) { if (v.yaw!==undefined) yaw = v.yaw; if (v.pitch!==undefined) pitch = v.pitch; if (v.k!==undefined) k = v.k; } };
let last = 0;
renderer.setAnimationLoop(now=>{
  const delta = Math.min(0.05,Math.max(0,(now-last)/1000)), real = now-last; last = now;
  if (!ready || document.hidden) return;
  frame(delta);
  // Draw fewer pixels while the machine cannot keep up, and try more again after a good while, each time a longer one.
  const late = real>27 && real<400; slow = late ? slow+1 : Math.max(0,slow-0.5); good = late ? 0 : good+1;
  if (slow>50 && ratio>0.75) { ratio = Math.max(0.75,ratio-0.25); slow = good = 0; resize(); }
  else if (good>patience && ratio<SHARP) { ratio = Math.min(SHARP,ratio+0.25); slow = good = 0; patience *= 2; resize(); }
});

await photosReady(); light.set(isEvening(),false);
await renderer.compileAsync(scene,camera); ready = true;
document.body.classList.add('ready');
// The neighbours arrive one at a time so that the page never stalls for long.
for (const { x,z,turn:heading,look:who } of RESIDENTS) {
  await new Promise(done=>setTimeout(done,260));
  const c = createCharacter(who,{ shadows:true }); c.root.position.set(x,0,z); c.root.rotation.y = heading; c.advance(everyone.length*1.7,{ speed:0 });
  scene.add(c.root); everyone.push(c); district.solids.push({ x,z,r:0.26 });
}
document.body.dataset.residents = everyone.length;
