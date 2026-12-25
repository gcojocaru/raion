// The trailer inside the game: a camera of its own, and what stands before it in each shot. ../trailer.mjs loads this into the page
// and asks for one frame after another, however long each takes to draw. What comes when is in cut.js.
import { place as spot } from '../../world/flat-plan.js';
import { HOME } from '../../world/stair-plan.js';
import { FPS,SHOTS,SIZE,VOICES } from './cut.js';

const R = window.raion, cam = R.camera, LEVEL = HOME.height, wait = ms => new Promise(done=>setTimeout(done,ms));
// The jacket and pullover from the neighbours: November is no weather for a tee.
const CLOTHES = { jacket:'denim',jacketColour:'#5b7391',top:'cable sweater',shirt:'#a89a7c' };
// `at` is the camera ({ eye,aim,fov,lens,dry }: `lens` blurs what is out of focus, `dry` keeps the drops off it), `does` what the hero is made to do, `says` who speaks, `before` what happens
// just before a picture is drawn. While `mute` nothing is drawn at all: so the neighbours, who come one by one, are there in seconds.
const rig = { mute:true,hero:true };

// The game works out from an eye of its own who is hidden behind the shop, so that goes where the camera is.
{ const look = cam.lookAt.bind(cam), project = cam.updateProjectionMatrix.bind(cam), copy = cam.position.copy.bind(cam.position); let own;
  cam.position.copy = v => { own = v; return copy(v); };
  cam.updateProjectionMatrix = () => { if (rig.at) cam.fov = rig.at.fov; project(); };
  cam.lookAt = (...a) => { if (!rig.at) return look(...a); own?.set(...rig.at.eye); cam.position.set(...rig.at.eye); look(...rig.at.aim); }; }
{ const draw = R.look.render, live = R.folk.live, advance = R.hero.advance;
  R.look.render = (light,o) => {
    if (rig.mute) return; if (!rig.hero) R.hero.root.visible = false; rig.before?.();
    if (rig.at) { const { eye,aim,lens = 0,dry } = rig.at; o = { ...o,lens,focus:Math.hypot(...eye.map((v,i)=>v-aim[i])) }; if (dry) o.rain = 0; }
    draw.call(R.look,light,o);
  };
  R.folk.live = (one,delta,hero,saying,speaker) => live(one,delta,hero,rig.says?.who===one.person.name ? rig.says : saying,speaker);
  R.hero.advance = (delta,o) => advance(delta,{ ...o,...rig.does }); }

const mix = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*t), soft = t => t*t*(3-2*t);
const pan = (a,b,ease = t=>t) => t => ({ ...a,eye:mix(a.eye,b.eye,ease(t)),aim:mix(a.aim,b.aim,ease(t)),fov:a.fov+(b.fov-a.fov)*ease(t) });
// Some time goes by and nobody sees it.
const pass = seconds => { rig.mute = true; for (let t=0;t<seconds;t+=1/FPS) R.frame(1/FPS); rig.mute = false; };
const also = what => { const was = rig.before; rig.before = () => { was?.(); what(); }; };
const hero = (x,z,heading = 0,height = 0) => Object.assign(R.walker,{ x,z,heading,height,speed:0,slide:undefined });
const who = name => [...R.folk.all.values()].find(o=>o.person.name===name && o.here);
const key = (type,code) => dispatchEvent(new KeyboardEvent(type,{ code,key:code.at(-1).toLowerCase(),bubbles:true }));
// So close to a face its breath would hide it.
const thinBreath = k => { const { thick } = R.scene.getObjectByName('breath').material.uniforms; also(()=>{ thick.value *= k; }); };
const noRings = () => { const rings = R.scene.children.filter(m=>['RingGeometry','CircleGeometry'].includes(m.geometry?.type)); also(()=>{ for (const m of rings) m.visible = false; }); };
// Keeps the hero where the ground or a bench would push him away.
const pinned = (x,z,heading) => also(()=>{ const { root } = R.hero; root.position.set(x,0,z); root.rotation.set(0,heading,0,'YXZ'); root.visible = true; });
// Places in flat 79, from its plan.
const at79 = ([a,y,b]) => { const [x,z] = spot(a,b); return [x,LEVEL+y,z]; };

const DONE = ['eight','inside','written','paid','served','sugar','home','sugar_got'];
// Into the queue as a player comes to it: over the card, which a key sends away. Then he stands `u` places from its end and nobody looks round.
async function inQueue(u) {
  if (!R.line.staged) {
    for (const f of [...DONE,'tin','tin_lost','carpet','left_carpet','carpet_home','unpack']) R.story.set(f,false); for (const f of ['in_line','ira_behind']) R.story.set(f);
    hero(44.4,4.7); R.restage(); R.hero.setAppearance({ ...R.hero.value,...CLOTHES }); R.startLine();
    for (let n=0;!(R.line.staged && R.line.now && document.body.classList.contains('ready'));n++) { if (n>300) throw new Error('the queue does not begin'); await wait(200); if (n%5===3 && !R.line.staged) { key('keydown','KeyG'); key('keyup','KeyG'); } }
    pass(0.2);
  }
  const q = R.line.now; Object.assign(q,{ over:false,phase:'calm',wait:1e9,t:0,u,left:50,seen:0 }); R.setHour('night',0); R.setWeather('rain',false);
  for (let i=0;i<3;i++) R.line.step(0.5,R.walker,0,false); q.u = u; R.view({ k:1 });
}
// The day after the queue, with the sugar at home.
function dayAfter() { R.line.stop(); for (const f of DONE) R.story.set(f); R.restage(); for (const o of R.folk.all.values()) R.folk.settle(o,true); R.setHour('day',0); R.setWeather('clear',false); }

// Each shot: `cam` is the camera from 0 to 1, `setup` what stands before it, `step` what happens in each frame, `after` puts back what the next one would trip over.
const TAKES = {
  // He waves every nine seconds, so it waits for that. Halfway it cuts closer.
  marcel:{ setup() { thinBreath(0.25); hero(2.9,3.3,-0.35); rig.hero = false; R.view({ yaw:-0.35 }); pass(1); const now = () => who('Marcel').character.motion.seconds%9; for (let n=0;n<400 && !(now()>1.7 && now()<1.76);n++) pass(1/FPS); },
    cam:t=>t<0.5 ? pan({ eye:[2.95,1.5,3.25],aim:[4,1.42,0.2],fov:44,lens:0.35 },{ eye:[3.05,1.5,3],aim:[4,1.44,0.2],fov:43 })(t*2) : pan({ eye:[3.3,1.56,1.95],aim:[4,1.5,0.2],fov:34,lens:0.7 },{ eye:[3.36,1.56,1.8],aim:[4,1.51,0.2],fov:33 })(t*2-1) },
  yard:{ setup() { R.hero.setAppearance({ ...R.hero.value,...CLOTHES }); hero(-15.6,12.6,-0.42); R.view({ yaw:-0.42 }); key('keydown','KeyW'); pass(1.2); },after() { key('keyup','KeyW'); },
    cam:pan({ eye:[-17.5,1.1,18],aim:[1,8,-24],fov:64 },{ eye:[-16.9,1.8,16.8],aim:[1,8.6,-24],fov:64 }) },
  vasile:{ setup() { rig.hero = false; thinBreath(0.25); hero(-20.3,-13.6,-0.4); pass(1.5); },cam:pan({ eye:[-20.35,1.72,-12.5],aim:[-18.35,1.1,-17.6],fov:43 },{ eye:[-20.15,1.7,-12.8],aim:[-18.35,1.1,-17.6],fov:41 }) },
  valentina:{ setup() { thinBreath(0.4); hero(-40,40); pass(1); },cam:pan({ eye:[12.7,1.4,25.7],aim:[15.95,1.25,27.3],fov:46 },{ eye:[12.95,1.4,25.8],aim:[15.95,1.25,27.3],fov:45 }) },
  iurii:{ setup() { const o = who('Iurii'), stays = { x:36.4,z:6.75,heading:2.16,speed:0 }; o.runs = () => { Object.assign(o.at,stays); }; o.runs(); thinBreath(0.3); hero(34.4,7.9,-1.1); rig.hero = false; R.view({ yaw:-1.1 }); pass(2.5); },
    // He sways and leans: the camera drifts along with his face, a little right of the middle.
    step(i) {
      let head; who('Iurii').character.root.traverse(b=>{ if (b.name==='head') head = b; }); const m = head.matrixWorld.elements, { eye,aim } = rig.at, dx = aim[0]-eye[0], dz = aim[2]-eye[2], l = Math.hypot(dx,dz), right = [-dz/l,dx/l];
      const off = (m[12]-eye[0])*right[0]+(m[14]-eye[2])*right[1]-0.05; rig.drift = i ? rig.drift+(off-rig.drift)*0.12 : off; for (const p of [eye,aim]) { p[0] += right[0]*rig.drift; p[2] += right[1]*rig.drift; }
    },
    cam:pan({ eye:[34.75,1.58,7.75],aim:[36.33,1.44,6.62],fov:37,lens:0.6 },{ eye:[34.95,1.58,7.62],aim:[36.33,1.46,6.62],fov:35 }) },
  line:{ async setup() { await inQueue(0); rig.hero = false; noRings(); pass(1); },cam:pan({ eye:[24.5,1.5,20.5],aim:[38,2.5,11.6],fov:60,dry:true },{ eye:[26,1.55,19.6],aim:[38,2.5,11.6],fov:59 }) },
  faces:{ async setup() { await inQueue(0); rig.hero = false; noRings(); pass(1); },cam:pan({ eye:[35.3,1.62,17.9],aim:[38.2,1.42,13.9],fov:47,dry:true },{ eye:[35.4,1.6,17.3],aim:[38.2,1.42,13.3],fov:47 }) },
  // He steps past one of them, and Marcel turns round.
  sneak:{ async setup() { await inQueue(9.85); thinBreath(0.4); pass(0.6); },
    step(i) { const q = R.line.now; if (i<25) Object.assign(q,{ u:9.85+0.62*soft(i/25),t:0 }); else if (i===25) Object.assign(q,{ who:'Marcel',phase:'look',t:0.3 }); else q.u = 10.47; },
    cam:pan({ eye:[36.5,1.8,5.5],aim:[37.7,0.95,10.4],fov:54,dry:true },{ eye:[36.7,1.7,6.3],aim:[37.85,1.08,10.7],fov:48 },soft) },
  // The flat is there only once somebody is in it.
  carpet:{ async setup() { dayAfter(); for (const f of ['left_carpet','carpet']) R.story.set(f); const [x,z] = spot(5.5,4.4); hero(x,z,Math.PI/2,LEVEL); rig.hero = false; do { pass(1/FPS); await wait(50); } while (!R.flat); pass(0.5); R.flat.isOn('living') || R.flat.flip('living'); R.flat.laying.start('carpet'); pass(1.05); },
    cam:pan({ eye:at79([5.7,1.5,2.7]),aim:at79([2.95,1.3,3.76]),fov:62 },{ eye:at79([5.4,1.48,2.8]),aim:at79([2.95,1.3,3.76]),fov:61 }) },
  bench:{ setup() { dayAfter(); hero(4.83,-20.65,-Math.PI/2); rig.does = { act:{ sit:1 },speed:0,heed:[0.75,1,0] }; thinBreath(0.25); for (const o of R.folk.all.values()) if (o.person.name==='Tanti Liuba') o.gaze = [-0.7,0]; pinned(4.83,-20.65,-Math.PI/2); pass(2); },
    cam:pan({ eye:[9.3,1.35,-20],aim:[4.8,1.12,-21.05],fov:40 },{ eye:[9.6,1.45,-19.8],aim:[4.8,1.2,-21.05],fov:40 }) },
  // The start screen, at dusk and with the static of an old tape.
  end:{ setup() { rig.at = null; R.setMode('start'); pass(0.3); },after() { rig.at = null; toYard(); },cam:pan({ eye:[17,2.2,21],aim:[-14,9.5,-20],fov:60 },{ eye:[16.2,2.3,20.2],aim:[-14,9.8,-20],fov:59 }) }
};
const toYard = () => { R.setMode('walk'); R.view({ k:1 }); pass(0.5); };

// Waits for all the neighbours, and takes the clock away from the game.
export async function ready() {
  while (!(document.body.dataset.residents && R.flat)) await wait(200);
  R.renderer.setAnimationLoop(null); R.renderer.setPixelRatio(1); R.renderer.setSize(...SIZE,false); cam.aspect = SIZE[0]/SIZE[1]; R.look.resize(...SIZE,1);
  // One glaring pixel on wet ground would light up the whole picture for a frame.
  const glow = R.look.bloom.materialHighPassFilter; glow.fragmentShader = glow.fragmentShader.replace(/texture2D\(\s*tDiffuse,\s*vUv\s*\)/,'min( texture2D( tDiffuse, vUv ), vec4( 6.0 ) )'); glow.needsUpdate = true;
}
let take, voice, length, began;
// `lips` is what the mouth does in each frame of the line that belongs to the shot: [open, wide].
export async function begin(id,lips) {
  const n = SHOTS.findIndex(s=>s[0]===id); began = SHOTS.slice(0,n).reduce((sum,s)=>sum+s[2],0); length = SHOTS[n][2]; take = TAKES[id]; const said = VOICES.find(v=>v.seen===id); voice = said && { ...said,lips };
  Object.assign(rig,{ hero:true,before:undefined,does:undefined,says:undefined }); if (document.body.dataset.mode!=='walk') toYard(); rig.at = take.cam(0); await take.setup();
}
// Draws one frame, and gives it as a jpeg in base64.
export function frame(i) {
  rig.at = take.cam(i/(length-1)); take.step?.(i); if (voice) rig.says = { who:voice.who,tone:voice.tone,lips:voice.lips[began+i-Math.round(voice.at*FPS)] ?? [0,0.5] };
  R.frame(1/FPS); const picture = R.renderer.domElement.toDataURL('image/jpeg',0.96); if (i===length-1) { rig.says = undefined; take.after?.(); } return picture.slice(picture.indexOf(',')+1);
}
