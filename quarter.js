// The other quarter (world/quarter.js) on a page of its own, to look at it without the game: one walks about, and that is all. In the game the trolleybus goes there (ride.js). `npm run dev`, then /quarter.html.
// The hero is the one of the game, if this browser has one. Nothing is saved here.
import * as THREE from 'three';
import { createCharacter } from './character/character-three.js';
import { parseCharacter } from './character/character.js';
import { FIRST } from './people.js';
import { buildQuarter, START, YARD } from './world/quarter.js';
import { createLight, flow } from './world/light.js';
import { HOURS } from './world/hours.js';
import { WEATHERS } from './world/weather.js';
import { photosReady } from './world/stock.js';
import { FAILING, powerAt } from './world/power.js';
import { about } from './world/birds.js';
import { createSound, footing } from './world/sound.js';
import { flowUniforms } from './world/world-kit.js';
import { rankFade } from './world/geom.js';
import { createLook } from './look.js';
import { steer, isWalkKey, stepWalker, chase, trail } from './walk.js';

const canvas = document.getElementById('view'), calm = matchMedia('(prefers-reduced-motion:reduce)'), renderer = new THREE.WebGLRenderer({ canvas,antialias:false,reversedDepthBuffer:true,powerPreference:'high-performance' });
const corner = renderer.getContext().getExtension('WEBGL_provoking_vertex'); corner?.provokingVertexWEBGL(corner.FIRST_VERTEX_CONVENTION_WEBGL); // as in main.js
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(48,1,0.1,700), light = createLight(renderer,scene), look = createLook(renderer,scene,camera), quarter = buildQuarter(scene), sound = createSound(quarter.doors,quarter.lamps.find(p=>p[3]===FAILING));
let kept = FIRST; try { kept = parseCharacter(localStorage.getItem('raion-character-v1')); } catch { /* nobody was made yet, or it cannot be read */ }
const hero = createCharacter(kept,{ shadows:true }), walker = { ...START,height:0,speed:0 }, held = new Set(); scene.add(hero.root);
const bulbs = Array.from({ length:4 },()=>{ const l = new THREE.PointLight('#ffb468',0,26,1.55); scene.add(l); return l; });

const HOUR = Object.keys(HOURS); let hour = 'day', sky = 'overcast', yaw = START.heading, pitch = 0.02, drag = null, stepped = 0, odd = false, evening = 0;
const setHour = (kind,seconds) => { hour = kind; light.set(kind,seconds); }, setWeather = (kind,smooth) => { sky = kind; light.weather(kind,smooth); };
const next = (list,now) => list[(list.indexOf(now)+1)%list.length], keys = { KeyT:()=>setHour(next(HOUR,hour)),KeyE:()=>setWeather(next(WEATHERS.map(w=>w.kind),sky)),KeyM:()=>sound.set(!sound.on) };
addEventListener('keydown',e=>{
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (isWalkKey(e.code) || e.key==='Shift') { held.add(e.key==='Shift' ? 'Shift' : e.code); e.preventDefault(); } else if (!e.repeat) keys[e.code]?.();
});
addEventListener('keyup',e=>held.delete(e.key==='Shift' ? 'Shift' : e.code)); addEventListener('blur',()=>held.clear());
for (const type of ['pointerup','keydown']) addEventListener(type,sound.wake);
canvas.onpointerdown = e => { drag = [e.clientX,e.clientY]; canvas.setPointerCapture(e.pointerId); }; canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
canvas.onpointermove = e => { if (!drag) return; yaw -= (e.clientX-drag[0])*0.0052; pitch = Math.max(-0.32,Math.min(1.1,pitch+(e.clientY-drag[1])*0.004)); drag = [e.clientX,e.clientY]; };
function resize() { const ratio = Math.min(devicePixelRatio,1.5); renderer.setPixelRatio(ratio); renderer.setSize(innerWidth,innerHeight,false); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); look.resize(innerWidth,innerHeight,ratio); }
addEventListener('resize',resize); resize();

// `shot` is a view { eye, aim, fov } for a picture, in place of the one behind the walker.
let shot = null;
function frame(delta) {
  const way = steer(held); stepWalker(walker,delta,{ aim:way,yaw,jog:held.has('Shift'),solids:quarter.solids,yard:YARD }); if (!drag) yaw = trail(yaw,walker,delta);
  hero.root.position.set(walker.x,0,walker.z); hero.root.rotation.set(0,walker.heading,0); hero.advance(delta,{ speed:walker.speed,heading:walker.heading,act:null,heed:[0,0,0],sneak:0,smile:0,jaw:0 });
  const foot = Math.floor(hero.motion.phase*2); if (foot!==stepped) { stepped = foot; if (walker.speed>0.3) sound.foot(footing(quarter.ground(walker.x,walker.z),quarter.leafy(walker.x,walker.z),light.air.snow),walker.speed); }
  const { eye,target } = chase(walker,yaw,pitch,3.3,quarter.solids,hero.value.height/176); camera.fov = shot?.fov ?? 48; camera.updateProjectionMatrix(); camera.position.set(...shot?.eye ?? eye); camera.lookAt(...shot?.aim ?? target); camera.updateMatrixWorld();
  evening = hour==='evening' && flow.dusk.value>0.95 ? evening+delta : 0; flow.power.value = powerAt(evening,calm.matches);
  // The nearest lamps really light the yard.
  const spot = shot ? { x:(shot.eye[0]+shot.aim[0])/2,z:(shot.eye[2]+shot.aim[2])/2 } : walker, near = quarter.lamps.map(p=>({ p,d:Math.hypot(p[0]-spot.x,p[2]-spot.z) })).sort((a,b)=>a.d-b.d), weigh = rankFade(near.map(n=>n.d),bulbs.length);
  bulbs.forEach((bulb,i)=>{ const [x,y,z,line] = near[i].p; bulb.position.set(x,y,z); bulb.intensity = 34*flow.dusk.value*weigh[i]*Math.max(0,flow.power.value[line])*(y<4 ? 0.35 : 1); });
  light.step(delta,spot.x,spot.z,30); quarter.step(delta,camera); light.fall(delta,camera,renderer.domElement.height);
  sound.step(delta,{ camera,title:false,talking:false,air:light.air,dusk:flow.dusk.value,asleep:flow.asleep.value,gust:flowUniforms.flowWind.value,strikes:light.strikes,trolley:quarter.trolley,power:flow.power.value,caller:quarter.birds.caller });
  const up = quarter.birds.step(delta,{ people:[walker],here:about(light.air,flow.dusk.value,flow.asleep.value) }); for (const kind of new Set(up.map(b=>b.kind))) { const some = up.filter(b=>b.kind===kind); sound.flutter(some[0].at,kind,some.length); }
  sound.traffic(delta,{ cars:quarter.cars,ear:camera.position,rain:light.air.rain });
  renderer.shadowMap.autoUpdate = odd = !odd; renderer.info.reset(); look.render(light.sun,{ dusk:flow.dusk.value,focus:9,lens:0,rain:0.16*light.air.rain,flash:light.flash,now:flow.now.value,fuzz:0 });
}
// For looking around from the console and for checks.
window.quarter = { ...quarter,renderer,scene,camera,walker,hero,held,frame,setHour,setWeather,YARD,view(v) { shot = v; },turn(y,p = pitch) { yaw = y; pitch = p; } };
setHour('day',0); setWeather('overcast',false); await photosReady(); await look.prepare(scene); document.body.classList.add('ready');
let last = performance.now(); renderer.setAnimationLoop(now=>{ const delta = Math.min(0.05,Math.max(0,(now-last)/1000)); last = now; if (!document.hidden) frame(delta); });
