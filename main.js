// Raion: make someone, then walk around the yard as them.
import * as THREE from 'three';
import { createCharacter } from './character/character-three.js';
import { mountEditor } from './character/character-editor.js';
import { serializeCharacter, parseCharacter } from './character/character.js';
import { buildDistrict, YARD, START } from './world/district.js';
import { ENTRY, BACK, HOME, stairAt, porchCeiling } from './world/stair-plan.js';
import { flatSolids, atDoor, INSIDE, LANDING, BEDSIDE, switchAt } from './world/flat-plan.js';
import { createLight, flow } from './world/light.js';
import { WEATHERS } from './world/weather.js';
import { photosReady } from './world/stock.js';
import { powerAt, STAIRS, STREET, FAILING } from './world/power.js';
import { createBreath } from './world/breath.js';
import { createSound, footing } from './world/sound.js';
import { flowUniforms } from './world/world-kit.js';
import { rankFade } from './world/geom.js';
import { createLook } from './look.js';
import { steer, isWalkKey, stepWalker, chase, trail, turnTo } from './walk.js';
import { FIRST, stranger } from './people.js';
import { createFolk } from './folk.js';
import { low } from './character/acts.js';
import { mountTalk } from './talk.js';
import places from './world/places.js';
import { mountJournal, quests, finished, settled } from './journal.js';
import { lesson, unseen } from './lessons.js';
import { eggAt, pinupAt, heard, BLACKOUT, IDLE, SNOW } from './eggs.js';
import VOICED from './world/find-voices.js';
import { createPillowcase } from './world/pillowcase.js';
import { createPlay } from './world/play.js';
import { hold } from './character/held.js';
import { mountReport, fresh } from './report.js';
import { el } from './tools/dom.js';

const SAVED = 'raion-character-v1', EVENING = 'raion-evening-v1', WEATHER = 'raion-weather-v1', SOUND = 'raion-sound-v1', STORY = 'raion-story-v1', STATS = 'raion-stats-v1', LEARNED = 'raion-learned-v1', FPS = 'raion-fps-v1', $ = id => document.getElementById(id);
const TITLE = document.title, store = { get(key) { try { return localStorage.getItem(key); } catch { return null; } },set(key,value) { try { localStorage.setItem(key,value); } catch { /* private window */ } } };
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
// What has happened so far: the flags that replies have set, without those the yard no longer knows.
const flags = new Set();
try { for (const id of JSON.parse(store.get(STORY)) ?? []) if (places.flags.some(f=>f.id===id)) flags.add(id); } catch { /* an unreadable story starts over */ }
// What the player did in the chapter, what was found on the way, and which hints are no longer needed.
let stats = fresh(), known = new Set(), did = unseen(), ended = false, starts = false, news = [], saved = 0;
try { stats = { ...stats,...JSON.parse(store.get(STATS)) }; known = new Set(JSON.parse(store.get(LEARNED))); } catch { /* unreadable: count and explain anew */ }
const counting = () => mode==='walk' && (ended || !flags.has('chapter_one')), keep = () => { store.set(STATS,JSON.stringify(stats)); store.set(LEARNED,JSON.stringify([...known])); };
const story = { has:id=>flags.has(id),over:id=>settled(places.flags,flags,id),set(id,on = true) { if (on) flags.add(id); else flags.delete(id); if (on && mode==='walk') { if (id==='chapter_one') ended = true; if (id==='key_back') starts = true; } tell(); } };
const report = mountReport($('report')), showReport = (first = false) => { held.clear();
  // Tanti Liuba’s knees have never lied.
  if (first) $('report').addEventListener('close',()=>{ setWeather('snow'); say(SNOW); },{ once:true });
  sound[first ? 'chapter' : 'stamp'](0.5); report.show(stats,new Set(places.people.filter(p=>p.talk?.length).map(p=>p.name)).size,flags.has('pillowcase_quiet')); };
const journal = mountJournal({ page:$('journal'),track:$('track'),flags:()=>places.flags,set:flags,over:()=>flags.has('chapter_one'),found:()=>stats.found,onReport:()=>showReport(),onFold:open=>sound.paper(open),onNews({ name,done },count) { news = news.filter(n=>n.name!==name); news.push({ name,done,count,left:done ? 6 : 7 }); quiet = -5; } });
function tell() {
  if (finished(places.flags,flags) && places.flags.some(f=>f.id==='yard_known')) flags.add('yard_known');
  did.notes = quests(places.flags,flags).length; journal.draw(); keep(); store.set(STORY,JSON.stringify([...flags])); $('again').parentElement.hidden = !flags.size; builder?.tell();
}
const breath = createBreath(scene), folk = createFolk(scene,district.solids,story), talk = mountTalk($('talk'),story,()=>{ canvas.focus({ preventScroll:true }); if (starts) { starts = false; sound.engine(nearestCar()); } if (ended) { ended = false; keep(); showReport(true); } },
  // The player is heard first, close by, and then the person from where they are. In the editor the camera may be anywhere, so all is close by.
  (line,reply)=>{
    if (reply && counting()) { stats.replies++; did.replies++; }
    sound.say([[reply?.sound],[line?.sound,line && mode==='walk' && [talk.person.x,1.6,talk.person.z]]].filter(([name])=>name));
  });
// The editor saves through `npm run dev`, so the published page does not offer it.
const local = ['localhost','127.0.0.1'].includes(location.hostname); $('edit').parentElement.hidden = !local;
let builder = null, near = null; $('again').onclick = () => { if (!confirm('Start the story again? What you have done so far is lost.')) return; if (sky==='snow') setWeather('overcast'); flags.clear(); stats = fresh(); known.clear(); did = unseen(); news = []; paused = BEDSIDE; journal.toggle(false); tell(); }; tell();

// The car the walker stands beside.
const nearestCar = () => places.props.filter(p=>p.kind==='car').sort((a,b)=>Math.hypot(a.x-walker.x,a.z-walker.z)-Math.hypot(b.x-walker.x,b.z-walker.z))[0];
const pillowcase = createPillowcase(scene,places.props), play = createPlay(scene,{ ...district,yard:YARD },places.props,sound), OFF = { does:'dă-te jos' }; let tool = null;
// Small things to find (eggs.js). What there is to say about one stands where the hints do, for as long as it takes to read.
let remark = null; // A neighbour is heard through their door, once the bell is done.
const say = (says,{ door,at,y,wait = door ? 1.1 : 0.4 } = {}) => {
  const list = heard(says,door).map(([who,text])=>[VOICED[who+': '+text],...(who==='me' ? [] : [[at[0],y+1.5,at[1]],true])]).filter(([name])=>name);
  remark = { says,left:list.length ? 3.5+0.09*says.length : 2.5+0.06*says.length,list,wait };
};
function find(egg) {
  const times = stats.found[egg.id] ?? 0, n = times%egg.says.length, noise = Array.isArray(egg.sound) ? egg.sound[n] : egg.sound;
  stats.found[egg.id] = times+1; say(egg.says[n],noise==='strum' ? { ...egg,wait:2 } : egg); // the guitar first, then the words
  if (egg.play) { held.clear(); play.start(egg.play,walker); } if (noise) sound[noise](); if (!times) sound.pencil(); journal.draw(); keep();
}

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

// The portrait camera needs several metres of space. Keep the walker's place on the stairs or at home, where the game begins.
let paused = BEDSIDE;
function setMode(next) {
  const from = mode; talk.end(); play.stop(); meet(null); closeDoor();
  if (from==='build' && next!=='build') builder.close();
  if (next==='create' && stairAt(walker.x,walker.z,walker.height).height>0) {
    paused = { ...walker,yaw,pitch }; walker.x = START[0]; walker.z = START[1]; walker.height = 0; k = 0;
  }
  mode = next; held.clear(); document.body.dataset.mode = next;
  $('panel').inert = $('bar').inert = next!=='create'; $('hud').inert = next!=='walk';
  if (next==='walk') {
    walker.heading = Math.PI-turn; yaw = 0; pitch = 0.08;
    if (from==='build') {
      const { x,z,yaw:facing } = builder.spot; paused = null; k = 1; yaw = facing;
      Object.assign(walker,{ x,z,height:0,heading:facing,speed:0 });
    } else if (paused) {
      ({ yaw,pitch } = paused);
      Object.assign(walker,{ x:paused.x,z:paused.z,height:paused.height,heading:paused.heading,speed:0 });
      paused = null; k = 1;
    }
    quiet = -5; canvas.focus({ preventScroll:true });
  } else if (next==='build') builder.open();
  else { turn = 0.32; close = false; showClose(); }
}
async function build() {
  if (!local || !ready) return;
  builder ??= (await import('./tools/editor.js')).createEditor({ canvas,camera,places,folk,props:district.props,solids:district.solids,talk,story,play:()=>setMode('walk') });
  setMode('build');
}
// The hero's own flat. On every way into it or out of it the picture is dark.
const DOOR = {}; let flat = null, making = null;
async function makeFlat() {
  const { buildFlat } = await import('./world/flat.js'), next = buildFlat(); next.root.visible = false;
  await Promise.all([photosReady(),look.prepare(next.root)]); scene.add(next.root); flat = next;
}
async function through(says,move,dark = 350) {
  held.clear(); meet(null);
  ready = false; $('loading').textContent = says; document.body.classList.remove('ready');
  await new Promise(done=>setTimeout(done,dark));
  try {
    await (making ??= makeFlat());
    move();
  } catch (error) { making = null; throw error; } finally { ready = true; document.body.classList.add('ready'); }
}
// Through the front door: the key, the door swings open, and behind it is a blurred picture of the other side, which one walks into. `crossing` is where that began and how long ago.
let crossing = null; const share = (at,long) => glide(Math.max(0,Math.min(1,(crossing.t-at)/long)));
function pass() {
  const inside = stairAt(walker.x,walker.z,walker.height).home;
  held.clear(); sound.key();
  if (calm.matches || !flat) return through(flat ? '' : 'Opening the door…',()=>{
    // The way back to the character may have been taken meanwhile.
    if (mode==='walk') { arrive(inside); sound.shut(!inside); }
  },900);
  const { x,z } = walker, from = { inside,x,z,yaw,pitch }; glimpse(inside); Object.assign(walker,{ x,z,heading:from.yaw }); meet(null); crossing = { ...from,t:0 };
}
function arrive(inside) { Object.assign(walker,inside ? LANDING : INSIDE,{ speed:0 }); yaw = walker.heading; pitch = 0.08; }
// Draws one frame from the other side and keeps it. The next frame is drawn before anyone sees this one.
function glimpse(inside) {
  arrive(inside); if (!inside) liveIn(0.3); odd = false; frame(0); look.keep(); odd = false;
  (inside ? flat : district).door.behind.material = look.pane;
}
function cross(delta) {
  const c = crossing, { inside } = c, before = c.t, [wall,out,turn,leaf,wide] = inside ? [HOME.near,-1,Math.PI,flat.door,-1.3] : [ENTRY.z-BACK,1,0,district.door,1.75];
  c.t += delta; if (before<0.75 && c.t>=0.75) sound.hinge();
  if (c.t>2.45) { closeDoor(); arrive(inside); sound.shut(!inside); canvas.animate([{ filter:'blur(1.5vh)',transform:'scale(1.03)' },{ filter:'blur(0)',transform:'none' }],{ duration:750,easing:'ease-out' }); return; }
  // First back, out of the way of the door, then past it.
  const back = share(0,0.7), on = share(1.5,1), mix = THREE.MathUtils.lerp, { x,z } = walker;
  walker.x = mix(mix(c.x,HOME.door-0.12,back),HOME.door,on); walker.z = wall+out*mix(mix(Math.abs(c.z-wall),1.4,back),0.25,on);
  yaw = walker.heading = mix(c.yaw,turnTo(c.yaw,turn,Infinity),back); pitch = mix(c.pitch,0.16,back);
  walker.speed = delta && Math.hypot(walker.x-x,walker.z-z)/delta;
  leaf.rotation.y = wide*share(0.75,1.25);
}
// Also for whoever leaves for the character or the editor halfway.
function closeDoor() { crossing = null; district.door.rotation.y = 0; if (flat) flat.door.rotation.y = 0; }
function go() {
  if (!paused || !stairAt(paused.x,paused.z,paused.height).home) return setMode('walk');
  // Without the flat there is still the yard.
  if (ready) through('Waking up…',()=>setMode('walk')).catch(error=>{ paused = null; setMode('walk'); throw error; });
}
// Offer a talk with whoever stands close, something to look at, a light switch, or the way through the hero's own door.
function meet(who) { if (who?.room) { near = who; const says = flat.isOn(who.room) ? 'F – stinge lumina' : 'F – aprinde lumina'; if ($('near').textContent!==says) $('near').textContent = says; return; } if (who===near) return; near = who; if (who?.does) return $('near').textContent = `F – ${who.does}`; if (who===DOOR) return $('near').textContent = stairAt(walker.x,walker.z,walker.height).home ? 'F – ieși pe scară' : 'F – intră acasă, ap. 79'; if (who) sound.prepare(who.talk.flatMap(l=>[l,...l.replies].map(o=>o.sound))); $('near').textContent = who ? `F – vorbește cu ${who.name}` : ''; }
const editor = mountEditor($('editor'),{ value:hero.value,onChange(next) { hero.setAppearance(next,{ glide:true }); store.set(SAVED,serializeCharacter(hero.value)); },
  onSectionChange(section) { close = section!=='body' && section!=='outfit'; showClose(); } });
function showClose() { $('close').setAttribute('aria-pressed',close); $('full').setAttribute('aria-pressed',!close); }
function setEvening(on,smooth = true) { light.set(on,smooth); store.set(EVENING,on ? '1' : '0'); for (const el of document.querySelectorAll('[data-time]')) el.setAttribute('aria-pressed',(el.dataset.time==='evening')===on); }
$('full').onclick = () => { close = false; showClose(); }; $('close').onclick = () => { close = true; showClose(); };
$('random').onclick = () => { hero.setAppearance(stranger()); editor.setValue(hero.value); store.set(SAVED,serializeCharacter(hero.value)); };
$('go').onclick = go; $('back').onclick = () => setMode('create'); $('edit').onclick = build;
let sky = 'overcast';
function setWeather(kind,smooth = true) { sky = WEATHERS.some(w=>w.kind===kind) ? kind : 'overcast'; light.weather(sky,smooth); store.set(WEATHER,sky); $('weather').value = sky; }
$('weather').append(...WEATHERS.map(w=>new Option(w.label,w.kind))); $('weather').onchange = e => setWeather(e.target.value);
for (const el of document.querySelectorAll('[data-time]')) el.onclick = () => setEvening(el.dataset.time==='evening');
function setSound(on) { sound.set(on); store.set(SOUND,on ? '1' : '0'); $('sound').checked = on; }
$('sound').onchange = e => setSound(e.target.checked);
if (store.get(SOUND)==='0') setSound(false);
function setFps(on) { $('fps').hidden = !on; $('show-fps').checked = on; store.set(FPS,on ? '1' : '0'); }
$('show-fps').onchange = e => setFps(e.target.checked); setFps(store.get(FPS)==='1');
const menu = $('menu'), openMenu = () => { held.clear(); menu.showModal(); };
for (const el of document.querySelectorAll('[data-menu]')) el.onclick = openMenu;
menu.onclose = () => { if (mode==='walk') canvas.focus({ preventScroll:true }); };
fetch('./package.json').then(r=>r.json()).then(({ version })=>{ $('version').textContent = version; }).catch(()=>{ $('version').textContent = 'unknown'; });
for (const type of ['pointerup','keydown']) addEventListener(type,sound.wake);
setEvening(store.get(EVENING)==='1',false); setWeather(store.get(WEATHER),false); showClose(); setMode('create');

// The character controls live in a shadow root, so ask for the element inside it.
const typing = e => e.composedPath()[0].matches?.('select,textarea,input:not([type=range],[type=checkbox],[type=color])');
const switches = { KeyT:()=>setEvening(!isEvening()),KeyM:()=>setSound(!sound.on),KeyP:()=>setFps($('fps').hidden),
  KeyE:()=>setWeather(WEATHERS[(WEATHERS.findIndex(w=>w.kind===sky)+1)%WEATHERS.length].kind) };
addEventListener('keydown',e=>{
  if (e.metaKey || e.ctrlKey || e.altKey || typing(e) || report.open) return;
  if (menu.open || e.code==='KeyP') return switches[e.code]?.();
  if (talk.person) return talk.key(e);
  if (e.code==='KeyB') return mode==='build' ? setMode('walk') : build();
  if (mode==='walk' && (e.code==='KeyJ' || e.key==='Escape' && journal.open)) return openJournal();
  // The same key press would close the menu again. While building, Escape belongs to the editor.
  if (e.key==='Escape' && mode!=='build') { e.preventDefault(); return openMenu(); }
  if (mode==='create') return;
  if (e.code==='KeyF' && near===DOOR) return ready && pass();
  if (e.code==='KeyF' && near?.room) { flat.flip(near.room); sound.click(flat.isOn(near.room)); return meet(null); }
  if (e.code==='KeyF' && near===OFF) return play.leave();
  if (e.code==='KeyF' && near?.does) return find(near);
  if (e.code==='KeyF' && near) { if (counting()) stats.talks[near.name] = (stats.talks[near.name] ?? 0)+1; held.clear(); talk.start(near); return meet(null); }
  if (isWalkKey(e.code) || e.key==='Shift') { held.add(e.key==='Shift' ? 'Shift' : e.code); if (e.key!=='Shift') e.preventDefault(); }
  else if (e.code==='KeyC') setMode('create'); else switches[e.code]?.();
});
function openJournal() { journal.toggle(); did.opened++; news = []; }
$('notes').onclick = () => { openJournal(); canvas.focus({ preventScroll:true }); };
const isEvening = () => document.querySelector('[data-time=evening]').getAttribute('aria-pressed')==='true';
addEventListener('keyup',e=>held.delete(e.key==='Shift' ? 'Shift' : e.code)); addEventListener('blur',()=>held.clear());
let drag = null;
canvas.onpointerdown = e => { if (mode==='build') return; drag = [e.clientX,e.clientY]; canvas.setPointerCapture(e.pointerId); };
canvas.onpointerup = canvas.onpointercancel = () => { drag = null; };
canvas.onpointermove = e => { if (!drag) return; const dx = e.clientX-drag[0], dy = e.clientY-drag[1]; drag = [e.clientX,e.clientY]; if (mode==='create') turn += dx*0.009; else { did.turned += Math.abs(dx)*0.0052; yaw -= dx*0.0052; pitch = Math.max(-0.32,Math.min(1.1,pitch+dy*0.004)); } };

const SHARP = Math.min(devicePixelRatio,1.5); let odd = false, ratio = SHARP, slow = 0, good = 0, patience = 400;
function resize() { renderer.setPixelRatio(ratio); renderer.setSize(innerWidth,innerHeight,false); camera.aspect = innerWidth/innerHeight; camera.updateProjectionMatrix(); look.resize(innerWidth,innerHeight,ratio); }
addEventListener('resize',resize); resize();

const lit = line => Math.max(0,flow.power.value[line]), calm = matchMedia('(prefers-reduced-motion:reduce)');
// Seconds spent outside after dark. The power holds while the character is being made.
let evening = 0, dark = false;
function lightLamps(delta,stairs,spot) {
  evening = flow.dusk.value>0.95 && mode==='walk' ? evening+delta : 0; flow.power.value = powerAt(evening,calm.matches);
  const out = flow.power.value[STREET]<=0; if (out!==dark) { dark = out; if (evening) { sound.crowd(!out); if (out) find(BLACKOUT); else say(BLACKOUT.back); } }
  const near = district.lamps.map(p=>({ p,d:Math.hypot(p[0]-spot.x,p[2]-spot.z) })).sort((x,y)=>x.d-y.d), weigh = rankFade(near.map(n=>n.d),bulbs.length);
  bulbs.forEach((bulb,i)=>{ bulb.position.set(...near[i].p); bulb.intensity = (stairs.home ? 0 : 34)*flow.dusk.value*weigh[i]*lit(near[i].p[3])*(near[i].p[1]<4 ? 0.35 : 1); });
  district.lamp.intensity = 4.2*lit(ENTRY.line);
  portrait.position.set(walker.x-1.5,2.1,walker.z+1.9); portrait.intensity = mode==='build' ? 0 : 4.2*flow.dusk.value*(1-k);
  // While walking, the light of a lamp somewhere to the left draws an edge around the hero.
  rim.position.set(walker.x-0.35*Math.sin(yaw)-1.6*Math.cos(yaw),2.5,walker.z-0.35*Math.cos(yaw)+1.6*Math.sin(yaw)); rim.intensity = 11*flow.dusk.value*k*lit(STREET)*(1-stairs.close);
}

// A new note is a line and a pencil. A finished errand is a slip of paper that gets its stamp.
let told = null;
function tellNews(one) {
  $('done').replaceChildren(...(one?.done ? [el('b',{ textContent:one.name }),el('span',{ textContent:one.count }),el('em',{ className:'stamp',textContent:'gata' })] : []));
  if (one?.done) sound.done(0.5); else if (one) sound.pencil();
}

let stepped = 0, quiet = 0, trod = [0,0], still = 0;
// Counts what the player does outside, and shows the hint that is due, or that the journal has something new.
function follow(delta) {
  const step = Math.hypot(walker.x-trod[0],walker.z-trod[1]), run = held.has('Shift'); trod = [walker.x,walker.z];
  if (mode!=='walk') return;
  did.home = !!stairAt(walker.x,walker.z,walker.height).home;
  // Anything longer is a way through a door, not a step.
  if (step<1) { did.walked += step; if (run) did.jogged += step; }
  if (counting()) { stats.seconds += delta; if (step<1) { stats.metres += step; if (run) stats.jogged += step; } if ((saved += delta)>5) { saved = 0; keep(); } }
  if (step) { if (still>60 && !did.home) find(IDLE); still = 0; } else still = talk.person || play.busy || did.home ? 0 : still+delta;
  did.talking = !!talk.person; if (remark && !did.talking && !report.open) { if (remark.list) { sound.say(remark.list,remark.wait); remark.list = null; } if ((remark.left -= delta)<0) remark = null; }
  const hint = lesson(known,did), one = did.talking || report.open || remark ? null : news[0]; if (one && (one.left -= delta)<0) news.shift();
  if (one!==told) { told = one; tellNews(one); }
  const text = remark && !did.talking ? remark.says : one ? one.done ? '' : `Jurnal: ${one.name}${known.has('journal') ? '' : ' · J – deschide'}` : hint?.says ?? '';
  if ($('hint').textContent!==text) $('hint').textContent = text;
}
for (const type of ['pointermove','pointerdown','focusin']) addEventListener(type,()=>{ quiet = Math.min(quiet,0); });
const liveIn = delta => flat.step(delta,{ dusk:flow.dusk.value,power:flow.power.value,walker,camera,calm:calm.matches });
function frame(delta) {
  const indoors = stairAt(walker.x,walker.z,walker.height).home;
  zoom += ((close ? 1 : 0)-zoom)*(1-Math.exp(-delta*5)); k = Math.max(0,Math.min(1,k+(mode==='walk' ? 1 : -1)*delta/1.7));
  if (play.busy && steer(held).some(Boolean)) play.leave();
  // Whoever is on a swing or at the carpet is moved by play.js until they are done.
  const busy = play.step(delta,walker,{ height:innerHeight*ratio,wind:flowUniforms.flowWind.value }), way = talk.person || busy || crossing ? [0,0] : steer(held);
  if (busy?.heading!==undefined) walker.heading = turnTo(walker.heading,busy.heading,delta*6);
  tool = hold(hero,tool,busy?.act?.beat===undefined ? null : 'beat');
  if (talk.person && mode==='walk') walker.heading = turnTo(walker.heading,Math.atan2(walker.x-talk.person.x,walker.z-talk.person.z),delta*5);
  if (crossing) cross(delta); else if (mode==='walk') { if (k>0.35 && !busy) stepWalker(walker,delta,{ aim:way,yaw,jog:held.has('Shift'),solids:indoors ? flatSolids : district.solids,yard:indoors ? HOME : YARD }); }
  else { walker.speed = 0; walker.heading = turnTo(walker.heading,Math.PI+turn,delta*9); if (drag) walker.heading = Math.PI+turn; }
  // While building, everything happens around the spot the editor looks at.
  const building = mode==='build', spot = building ? builder.spot : walker, stairs = building ? stairAt(...START) : stairAt(walker.x,walker.z,walker.height);
  if (mode==='walk' && !drag) yaw = trail(yaw,walker,delta,way.some(Boolean) ? stairs.close : 0);
  hero.root.visible = !building && stairs.close<0.81; if (flat) flat.root.visible = !!stairs.home;
  if (mode==='walk' && !talk.person && !crossing) meet(busy ? busy.riding ? OFF : null : stairs.height>0 ? stairs.home && flat && (switchAt(walker,yaw) || pinupAt(walker,yaw)) || (atDoor(walker) ? DOOR : eggAt(walker,district)) : folk.near(walker.x,walker.z) ?? eggAt(walker,district));
  hero.root.position.set(walker.x,stairs.height,walker.z); hero.root.rotation.set(busy?.tilt ?? 0,walker.heading,0,'YXZ'); if (busy?.k) hero.root.position.lerp(a.set(...busy.at),busy.k);
  hero.advance(delta,{ speed:walker.speed,act:busy?.act });
  follow(delta); pillowcase(story.has('pillowcase_told'),walker);
  // Two steps in every stride.
  const foot = Math.floor(hero.motion.phase*2);
  if (foot!==stepped) {
    stepped = foot;
    if (walker.speed>0.3) sound.foot(stairs.home ? 'floor' : stairs.height>0 ? 'stone' : footing(district.ground(walker.x,walker.z),district.leafy(walker.x,walker.z),light.air.snow),walker.speed);
  }
  // The buttons leave the picture when nobody has touched the mouse for a while.
  quiet += delta; document.body.classList.toggle('quiet',quiet>4);
  portraitView(); let focus = eye.distanceTo(aim);
  if (building) { builder.fly(delta,steer(held),held.has('Shift'),eye,aim); focus = eye.distanceTo(aim); camera.fov = 40; }
  else if (k>0) {
    const view = chase(busy?.k ? { x:walker.x+(busy.rest[0]-walker.x)*busy.k,z:walker.z+(busy.rest[1]-walker.z)*busy.k } : walker,yaw,pitch,3.3,district.solids,hero.value.height/176,stairs), t = glide(k); a.set(...view.eye); b.set(...view.target);
    eye.lerp(a,t); aim.lerp(b,t); camera.fov = 30+(18+22*stairs.close)*t; focus = focus+(a.distanceTo(b)-focus)*t;
  } else camera.fov = 30;
  if (!stairs.inside && !building) eye.y = Math.min(eye.y,porchCeiling(eye.x,eye.z));
  camera.updateProjectionMatrix(); camera.position.copy(eye); camera.lookAt(aim); camera.updateMatrixWorld();
  // A neighbour is a hundred thousand triangles, so only those in view (or just outside, for their shadow) are drawn, and none from the flat, which looks the other way.
  sight.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
  for (const one of folk.all.values()) {
    const { character:c,person } = one;
    if (!building) c.root.rotation.y = turnTo(c.root.rotation.y,talk.person===person && !low(person.act) ? Math.atan2(person.x-walker.x,person.z-walker.z) : person.turn,delta*4);
    ball.center.copy(c.root.position).setY(0.9); const inView = sight.intersectsSphere(ball);
    // People come and go behind the walker's back, never before their eyes.
    if (mode==='create' || mode==='walk' && !inView && talk.person!==person) folk.settle(one);
    if (c.root.visible = one.here && inView && !stairs.home) folk.live(one,delta,mode==='walk' && walker);
  }
  light.step(delta,spot.x,spot.z,building || k>0.02 ? 30 : 22); lightLamps(delta,stairs,spot); if (flat && stairs.home && liveIn(delta)) sound.match(); district.step(delta,camera); light.fall(delta,camera,innerHeight*ratio);
  breath(delta,[hero,...Array.from(folk.all.values(),one=>one.character)],{ camera,air:light.air,cover:stairs.cover,height:innerHeight*ratio,share:0.5+0.5*k,lamps:lit(STREET) });
  sound.step(delta,{ camera,talking:!!talk.person,cover:stairs.cover,home:stairs.home,air:light.air,dusk:flow.dusk.value,gust:flowUniforms.flowWind.value,strikes:light.strikes,trolley:district.trolley,power:flow.power.value });
  // While walking, the shadows are drawn on every second frame.
  renderer.shadowMap.autoUpdate = k<1 || (odd = !odd); renderer.info.reset(); look.render(light.sun,{ dusk:flow.dusk.value,focus,lens:building ? 0 : 1-glide(k),rain:0.16*light.air.rain*glide(k)*(1-stairs.close),flash:light.flash,now:flow.now.value });
}

addEventListener('visibilitychange',()=>{ document.title = document.hidden ? 'Ăi! Unde te-ai dus?' : TITLE; });

// For looking around from the console and for checks.
window.raion = { renderer,scene,camera,look,light,sound,flow,walker,hero,district,folk,places,talk,story,frame,setMode,get flat() { return flat; },after(seconds) { evening = seconds; },setEvening,setWeather,view(v) { if (v.yaw!==undefined) yaw = v.yaw; if (v.pitch!==undefined) pitch = v.pitch; if (v.k!==undefined) k = v.k; } };
let last = 0, frames = 0, since = 0;
renderer.setAnimationLoop(now=>{
  const delta = Math.min(0.05,Math.max(0,(now-last)/1000)), real = now-last; last = now;
  if (!ready || document.hidden) return;
  frame(delta);
  // The pixel ratio stands beside the rate, because the page lowers it to keep the rate up.
  frames++; if (now-since>500) { $('fps').textContent = `${Math.round(frames*1000/(now-since))} fps, ${ratio}x pixels`; frames = 0; since = now; }
  // Draw fewer pixels while the machine cannot keep up, and try more again after a good while, each time a longer one.
  const late = real>27 && real<400; slow = late ? slow+1 : Math.max(0,slow-0.5); good = late ? 0 : good+1;
  if (slow>50 && ratio>0.75) { ratio = Math.max(0.75,ratio-0.25); slow = good = 0; resize(); }
  else if (good>patience && ratio<SHARP) { ratio = Math.min(SHARP,ratio+0.25); slow = good = 0; patience *= 2; resize(); }
});

await photosReady(); light.set(isEvening(),false);
await look.prepare(scene); ready = true;
document.body.classList.add('ready');
// The game begins in the flat, so it is built while the player looks at the character. If that fails, `go` tries again.
making = makeFlat(); making.catch(()=>{ making = null; });
// The neighbours arrive one at a time so that the page never stalls for long.
for (let i=1;i<=places.people.length;i++) {
  await new Promise(done=>setTimeout(done,260));
  folk.show(places.people.slice(0,Math.max(i,folk.all.size)),mode==='build');
}
document.body.dataset.residents = folk.all.size;
// What they wear is compiled now, not when the first of them comes into view.
look.prepare(scene);
