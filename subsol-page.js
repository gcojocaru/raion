// Subsol (subsol.html): the fight club that begins in the basement of the block and goes on through three other raions, a game of its own that the start screen of Raion leads to. Nothing of it gets into the story, and nothing of the story is needed for it.
// The places are in subsol-place.js, the opponents and the crowd in world/fight-folk.js, the rules are world/fight-plan.js, and how somebody boxes is boxer.js. Here are whoever stands around, the camera over the shoulder, the cards and the keys.
import * as THREE from 'three';
import { createCharacter, growCharacter } from './character/character-three.js';
import { parseCharacter } from './character/character.js';
import { detail,thin } from './character/detail.js';
import { FIRST } from './people.js';
import { photosReady } from './world/stock.js';
import { flow } from './world/light.js';
import { createLook } from './look.js';
import { FOES, MOST, RAIONS, STATS, WORN, contactAt, createFight, foeLevels, levelsOf, priceOf } from './world/fight-plan.js';
import { BOXERS, WATCH } from './world/fight-folk.js';
import { buildPlace } from './subsol-place.js';
import { cheerOf, createBoxer } from './boxer.js';
import { hush, play, roar, sound, wake } from './fight-sound.js';
import { fold } from './paper.js';

const $ = id => document.getElementById(id), canvas = $('view'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, clamp = (v,a,b) => Math.max(a,Math.min(b,v));
let renderer; try { renderer = new THREE.WebGLRenderer({ canvas,antialias:false,reversedDepthBuffer:true,powerPreference:'high-performance' }); } catch (error) { $('loading').textContent = 'Jocul are nevoie de WebGL, da’ browserul ista îl are oprit.'; throw error; }
// See main.js.
const corner = renderer.getContext().getExtension('WEBGL_provoking_vertex'); corner?.provokingVertexWEBGL(corner.FIRST_VERTEX_CONVENTION_WEBGL);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50,1,0.08,700), look = createLook(renderer,scene,camera);
const breathe = () => new Promise(done=>setTimeout(done));
const SAVED = 'raion-subsol-v1', read = key => { try { return localStorage.getItem(key); } catch { return null; } }, write = (key,value) => { try { localStorage.setItem(key,value); } catch { /* then it lasts as long as the page */ } };

// The circle round the face of whoever swings, or round his belly if he aims at yours, because that is where one looks and nothing ever hides it: yellow for a quick one, red for a heavy one. It closes in, and is as big as his head when the punch lands.
const mark = new THREE.Mesh(new THREE.RingGeometry(0.93,1,64),new THREE.MeshBasicMaterial({ transparent:true,opacity:0,depthWrite:false,depthTest:false })); mark.renderOrder = 9; scene.add(mark);
// Drops that fly off whoever is hit.
const DROPS = 60, drops = Array.from({ length:DROPS },()=>({ t:9 })), wet = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0045,6,5),new THREE.MeshBasicMaterial({ color:'#a89c86' }),DROPS), spot = new THREE.Matrix4(); wet.frustumCulled = false; let next = 0;
const splash = (x,y,z,dx,dz,n) => { for (let i=0;i<n;i++) Object.assign(drops[next++%DROPS],{ t:0,x,y,z,vx:dx*(1+2*Math.random())+(Math.random()-0.5)*1.6,vy:1+1.8*Math.random(),vz:dz*(1+2*Math.random())+(Math.random()-0.5)*1.6 }); };

// `at`: how many he has beaten. `trained`: a stat for every level that was added, and `free`: how many he may still add without paying. `told`: what has been said, because nobody says anything twice.
const NEW = () => ({ at:0,lei:20,bet:5,free:0,trained:[],told:[] }), state = { ...NEW(),mode:'load' }, crowd = [], boxers = {};
try { const kept = JSON.parse(read(SAVED)); if (kept && Number.isInteger(kept.at) && kept.at>=0 && kept.at<=FOES.length && Number.isInteger(kept.lei) && kept.lei>=0 && Array.isArray(kept.trained) && Array.isArray(kept.told)) Object.assign(state,kept); } catch { /* an unreadable save is a new beginning */ }
const save = () => write(SAVED,JSON.stringify({ at:state.at,lei:state.lei,free:state.free,trained:state.trained,told:state.told }));
let gloves = read('raion-subsol-gloves')==='1';
function equipment() {
  $('gloves').textContent = gloves ? 'Scoate mănușile' : 'Pune mănușile';
}
$('gloves').onclick = () => {
  gloves = !gloves; write('raion-subsol-gloves',gloves ? '1' : '0'); equipment();
  me.wear(gloves); for (const one of Object.values(boxers)) one.wear(gloves);
};
equipment();
let look0 = FIRST; try { const json = read('raion-character-v1'); if (json) look0 = parseCharacter(json); } catch { /* an unreadable save is no reason to stay at home */ }
if (read('raion-sound-v1')==='0') hush(true);
let fight = null, freeze = 0, slow = 0, shake = 0, hurt = 0, spin = 0, clock = 0, paused = false, cut = true, wait = 0, said = 0, called = 0, excited = 0, me = null, foe = null, ratio = Math.min(devicePixelRatio || 1,1.5);
// Everything of the fight counts from the middle of the ring (`arena`), wherever that is.
const here = RAIONS.find(r=>r.id===FOES[Math.min(state.at,FOES.length-1)].raion);
const eye = new THREE.Vector3(0.7,1.8,3.4), mid = new THREE.Vector3(0,1.2,0), over = new THREE.Vector3();

const size = () => { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w,h,false); look.resize(w,h,ratio); camera.aspect = w/h; camera.fov = w<h*1.1 ? 62 : 47; camera.updateProjectionMatrix(); }; addEventListener('resize',size); size();
// The hero is there first, because in the House of Culture the whole hall reckons with him.
const body = createCharacter(look0), ring = await buildPlace(here.id,scene,{ renderer,hero:body }), { arena } = ring; body.root.traverse(o=>{ if (o.isMesh) o.castShadow = o.receiveShadow = true; }); for (const _ of thin(body.root)); arena.add(body.root,wet); me = createBoxer(body,'#a8281f',gloves);
// Everybody also gets the coarser bodies of character/detail.js: for whoever stands further away, and for every shadow.
const add = (look,colour,own) => { const person = createCharacter(look); person.root.traverse(o=>{ if (o.isMesh) o.castShadow = o.receiveShadow = true; }); for (const _ of thin(person.root)); arena.add(person.root); return createBoxer(person,colour,gloves,own); };

// Whoever watches (world/fight-folk.js): one next to the other around the ring, with a gap where the camera mostly is.
async function gather() {
  for (const [nth,{ name,look:his,act }] of WATCH[here.id].entries()) {
    const a = 0.55+0.6*nth, r = 3.05+0.35*((nth*7)%3)/2, steps = (function* () { const made = yield* growCharacter(his,{ shadows:true }); yield* thin(made.root); return made; })(); let step;
    // Yield between small batches while the spectators arrive.
    do {
      const until = performance.now()+3;
      do { step = steps.next(); } while (!step.done && performance.now()<until);
      await breathe();
    } while (!step.done);
    const person = step.value; detail(person.root,2.1); person.root.traverse(o=>{ if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } }); person.root.position.set(Math.sin(a)*r,0,Math.cos(a)*r); person.root.rotation.y = a; arena.add(person.root); crowd.push({ name,person,act,nth,yaw:a,up:0,x:Math.sin(a)*r,z:Math.cos(a)*r,elapsed:0,late:Math.random()*0.3 });
  }
}

// ---------- What is said ----------
const say = (text,secs = 1.7) => { if (!text || state.told.includes(text)) return; state.told.push(text); save(); $('say').textContent = text; $('say').classList.add('on'); said = secs; }, call = (text,secs = 0.8) => { $('call').textContent = text; $('call').classList.add('on'); called = secs; };
const maybe = (list,p) => { if (said<=0 && Math.random()<p) say(list?.find(text=>!state.told.includes(text))); };
const NUMBERS = ['','Unu!','Doi!','Trei!','Patru!','Cinci!','Șase!','Șapte!','Opt!','Nouă!','Zece!'];
const KEYS = '<kbd>WASD</kbd>te miști &nbsp; <kbd>clic stînga</kbd>dai repede &nbsp; <kbd>clic dreapta</kbd>dai greu &nbsp; <kbd>Q</kbd><kbd>E</kbd>la burtă &nbsp; <kbd>Shift</kbd>garda &nbsp; <kbd>Spațiu</kbd>te ferești &nbsp; <kbd>Esc</kbd>pauză';

// ---------- The cards ----------
// Where one is stands before the live picture, like the start screen of the game. Everything around a fight is a sheet out of the notebook: it unfolds, stays while one turns to something else on it, and goes back into the pocket when the fight begins.
const sheet = $('card').firstElementChild;
function card(html,mode) {
  const paper = mode!=='title', comes = paper && ($('card').hidden || !sheet.classList.contains('paper')); state.mode = mode; held.clear(); $('card').hidden = false; sheet.className = paper ? 'paper' : ''; sheet.innerHTML = html; sheet.scrollTop = 0; $('card').scrollTop = 0; $('top').hidden = true; $('keys').textContent = ''; said = called = 0; $('say').classList.remove('on'); $('call').classList.remove('on'); $('combo').classList.remove('on'); const first = () => { if (!$('card').hidden) sheet.querySelector('button:not(:disabled)')?.focus({ preventScroll:true }); }; first();
  if (comes) { play.paper(true); fold(sheet,true).then(()=>{ if (!sheet.contains(document.activeElement)) first(); }); }
}
const away = () => { if (sheet.classList.contains('paper')) { play.paper(false); fold(sheet,false); } $('card').hidden = true; };
// Where one is, and what is still to come.
const way = () => `<p class="way">${RAIONS.map(r=>r===here ? `<b>${r.name}</b>` : RAIONS.indexOf(r)<RAIONS.indexOf(here) ? `<s>${r.name}</s>` : r.name).join(' · ')}</p>`;
function start() {
  const on = state.at>0 && state.at<FOES.length, over = state.at>=FOES.length;
  card(`<h1>${here.name}</h1>${way()}${here.intro.map(text=>`<p>${text}</p>`).join('')}<ul><li><kbd>WASD</kbd>te miști în jurul lui</li><li><kbd>Clic stînga</kbd>sau <kbd>J</kbd>dai repede, și iar, și iar</li><li><kbd>Clic dreapta</kbd>sau <kbd>K</kbd>dai greu</li><li><kbd>Q</kbd>repede la burtă, <kbd>E</kbd>greu la coaste: pe sub gardă, și îi iei aeru’</li><li><kbd>Shift</kbd>ții garda. Dacă o ridici exact cînd vine, îl deschizi</li><li><kbd>Spațiu</kbd>te ferești, cu <kbd>A</kbd><kbd>D</kbd>într-o parte, și lovești mai tare</li><li><kbd>Clic dreapta</kbd>după ce te-ai ferit: dai de jos, la barbă</li></ul>${on ? `<button class="go" id="go">Hai<small>Urmează ${FOES[state.at].name}</small></button><button id="new">De la început</button>` : `<button class="go" id="go">${over ? 'De la început' : 'Hai jos'}</button>`}<button id="home">Înapoi în Raion</button>`,'title');
  $('go').onclick = () => { wake(); if (over) Object.assign(state,NEW()); meet(); }; if (on) $('new').onclick = () => { wake(); Object.assign(state,NEW()); save(); meet(); }; $('home').onclick = home;
}
const home = () => { location.href = './'; };
// How much of everything somebody has, as squares filled in with a pen and a number. `his` puts a red line where the next one stands.
const marks = (n,his) => `<span class="level"><span class="marks" role="img" aria-label="${n} din ${MOST}${his ? `, el ${his}` : ''}" style="--n:${n}${his ? `;--his:${his}` : ''}"><i></i>${his ? '<u></u>' : ''}</span><b>${n}</b></span>`, short = who => who.name.split(' „')[0];
// Both beside each other before the fight, with a red ring round whatever one has more of.
function against(who) {
  const mine = levelsOf(state.trained), his = foeLevels(who); return `<div class="stats"><span></span><em>Eu</em><em>${short(who)}</em>${STATS.map(({ id,name })=>`<span>${name}</span><div${mine[id]>his[id] ? ' class="more"' : ''}>${marks(mine[id])}</div><div${his[id]>mine[id] ? ' class="more"' : ''}>${marks(his[id])}</div>`).join('')}</div>`;
}
const canPay = () => STATS.some(({ id })=>{ const n = levelsOf(state.trained)[id]; return n<MOST && priceOf(n+1)<=state.lei; });
// A week until the next fight: one level without paying after every fight that was won, and more for lei.
function training(head = '<h2>Antrenament</h2>',up = '') {
  const next = FOES[state.at], mine = levelsOf(state.trained), his = foeLevels(next), free = state.free>0;
  card(`${head}<p>${free ? 'Pînă vineri mai ai o săptămînă. Un lucru îl înveți degeaba. Ce faci?' : `Ai ${state.lei} lei. ${canPay() ? 'Dacă plătești, mai înveți ceva.' : 'Pentru altceva nu-ți ajunge.'}`} <span class="his">Linia roșie</span> arată cît are ${short(next)}.</p><div class="train">${STATS.map(({ id,name,does,trains })=>{ const n = mine[id], price = priceOf(n+1), full = n>=MOST; return `<button data-train="${id}"${id===up ? ' class="up"' : ''}${full || !free && price>state.lei ? ' disabled' : ''}><span>${name}</span><div>${marks(n,his[id])}</div><strong>${full ? 'gata' : free ? 'degeaba' : price+' lei'}</strong><small>${trains}. ${does}</small></button>`; }).join('')}</div>${free ? '' : `<button class="go" id="go">Vineri<small>Urmează ${next.name}</small></button>`}`,'train');
  for (const b of document.querySelectorAll('[data-train]')) b.onclick = () => { const { train } = b.dataset, n = levelsOf(state.trained)[train]; if (n>=MOST) return; if (state.free>0) state.free--; else { const price = priceOf(n+1); if (price>state.lei) return; state.lei -= price; play.coin(); } state.trained.push(train); save(); training(head,train); $('go')?.focus({ preventScroll:true }); };
  if (!free) $('go').onclick = meet;
}
// Another raion is another page: only one of them is ever built.
function meet() {
  if (state.free>0) return training(); const who = FOES[state.at]; if (who.raion!==here.id) { save(); location.reload(); return; }
  bring(who); cut = true; const least = Math.max(5,5*Math.round(here.lei/100)); if (state.lei<least) state.lei = least; const bets = [...new Set([least,Math.min(2*least,state.lei),Math.min(here.lei,state.lei)])];
  card(`<h2>${who.name}</h2><p>${who.hint}</p>${against(who)}<p>Marcel ține banii. Dacă cîștigi, primești de ${who.odds} ori mai mult. Ai ${state.lei} lei. Cît pui pe tine?</p>${bets.map((b,i)=>`<button data-bet="${b}"${i ? '' : ' class="go"'}>${b===state.lei ? `Tăt, ${b} lei` : b+' lei'}</button>`).join('')}`,'meet');
  for (const b of document.querySelectorAll('[data-bet]')) b.onclick = () => { state.bet = +b.dataset.bet; state.lei -= state.bet; play.coin(); round(); };
}
function bring(who) {
  const { name,look:his,gloves } = BOXERS[who.id]; if (foe) foe.person.root.visible = false; foe = boxers[who.id] ??= add(his,gloves,who.id); foe.person.root.visible = true; for (const one of crowd) one.away = !!name && one.name===name;
  fight = createFight(who,{ trained:state.trained }); fight.you.high = 1.5*foe.size; fight.him.high = 1.5*me.size; me.again(); foe.again(); $('foe').textContent = who.name; $('h1u').style.transform = $('h2u').style.transform = '';
}
function round() {
  away(); $('top').hidden = false; $('keys').innerHTML = KEYS; state.mode = 'ready'; canvas.focus(); say(fight.foe.lines.start,2.4); call('Gata?',1); wait = 1.5;
}
const go = () => { call('Hai!',0.7); play.bell(); roar(0.7); excited = 1; state.mode = 'fight'; };
function done() {
  const won = fight.over==='won', { foe:who } = fight; state.mode = 'after'; wait = won ? 3.2 : 2.6; $('keys').textContent = ''; $('combo').classList.remove('on'); (won ? me : foe).cheer(true); play.bell(); roar(1); excited = 4; say(won ? who.lines.lost : who.lines.won,3.4); call(won ? 'Gata!' : 'Zece!',1.4);
}
function after() {
  const won = fight.over==='won', { foe:who } = fight;
  if (!won) { save(); card(`<h2>De data asta el</h2><p>${who.hint}</p><p>Marcel ți-o luat ${state.bet} lei, da’ ți-o adus un scaun.</p><button class="go" id="go">Încă o dată</button>${canPay() ? '<button id="more">La antrenament</button>' : ''}<button id="home">Înapoi în Raion</button>`,'lost'); $('go').onclick = meet; if ($('more')) $('more').onclick = () => training(); $('home').onclick = home; return; }
  const gain = state.bet*who.odds; state.lei += gain; state.at++; if (state.at<FOES.length) state.free = 1; play.coin(); save();
  if (state.at>=FOES.length) { card(`<h2>Tăt orașu’ îi al tău<em class="stamp">gata</em></h2><p>Patru raioane, și ai ${state.lei} lei. Marcel zice că el o știut de la început.</p><p>Numa’ că mîine îi sîmbătă, și tanti Valentina vre să bată covoarele.</p><button class="go" id="go">De la început</button><button id="home">Înapoi în Raion</button>`,'end'); $('go').onclick = () => { Object.assign(state,NEW()); save(); meet(); }; $('home').onclick = home; return; }
  const next = RAIONS.find(r=>r.id===FOES[state.at].raion), far = next!==here;
  training(`<h2>${far ? here.name : short(who)}<em class="stamp">${far ? 'gata' : 'bătut'}</em></h2>${far ? `<p>Ai cîștigat ${gain} lei, și aicea nu mai este cu cine. Marcel zice că știe el un loc. Vineri: ${next.name}.</p>` : `<p>Ai cîștigat ${gain} lei.</p>`}`);
}

// ---------- The keys ----------
const held = new Set(), MOVE = { KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0] }; let queued = null;
const going = () => { let x = 0, z = 0; for (const k of held) if (MOVE[k]) { x += MOVE[k][0]; z += MOVE[k][1]; } return { x,z,guard:held.has('ShiftLeft') || held.has('ShiftRight') || held.has('KeyL') }; };
// A key that comes a moment too early still counts.
const want = what => { if (state.mode!=='fight' || paused) return; if (fight.press()) return; queued = { what,t:0.2 }; };
function stop() {
  if (state.mode!=='fight' && !paused) return; paused = !paused; held.clear(); $('pause').hidden = !paused; if (paused) { $('call').classList.remove('on'); $('on').focus({ preventScroll:true }); } else canvas.focus({ preventScroll:true });
}
$('on').onclick = stop; $('out').onclick = () => { stop(); state.lei += state.bet; save(); start(); };
addEventListener('keydown',e=>{ if (e.ctrlKey && !e.code.startsWith('Control') || e.metaKey || e.altKey) return; if (e.code==='KeyM' && !e.repeat) { hush(!sound.off); return write('raion-sound-v1',sound.off ? '0' : '1'); } if ((e.code==='KeyP' || e.code==='Escape') && !e.repeat) return stop(); if (!$('card').hidden || paused) return; if (MOVE[e.code] || e.code==='Space') e.preventDefault(); held.add(e.code); if (e.repeat) return; if (e.code==='KeyJ') want('quick'); if (e.code==='KeyK') want('hook'); if (e.code==='KeyQ' || e.code==='KeyU') want('dig'); if (e.code==='KeyE' || e.code==='KeyI') want('rib'); if (e.code==='Space') want('dodge'); });
addEventListener('keyup',e=>held.delete(e.code)); addEventListener('blur',()=>{ if (state.mode==='fight' && !paused) stop(); held.clear(); }); addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{ wake(); if (paused) return; want(e.button===2 ? 'hook' : 'quick'); });

// ---------- What happens, seen and heard ----------
const jolt = (much,who) => { freeze = Math.max(freeze,0.05+0.08*much); shake = Math.max(shake,0.35+0.65*much); const a = who.yaw; ring.knock(-Math.sin(a)*0.5*much,-Math.cos(a)*0.5*much); };
function react() {
  const { you,him,foe:{ lines } } = fight;
  for (const e of fight.events.splice(0)) {
    const mine = e.who==='you', who = mine ? you : him, to = mine ? him : you;
    if (e.kind==='wind') play.swing(e.heavy);
    if (e.kind==='block' || e.kind==='broken') (mine ? me : foe).pushed(who,{ much:e.kind==='broken' ? 1 : 0.6,gloves:true });
    if (e.kind==='hit') {
      const defender = mine ? foe : me;
      defender.pushed(to,{ much:e.heavy ? 1 : 0.5,side:e.hand==='left' ? 1 : -1,low:e.low,rises:e.rises }); if (e.awake) (mine ? me : foe).shoved(who); play.hit(e.heavy,e.low); jolt(e.heavy ? 1 : 0.25,who);
      if (!e.low) {
        const face = arena.worldToLocal(defender.person.anchors.head.localToWorld(over.set(0,-0.055,-0.1)));
        splash(face.x,face.y,face.z,-Math.sin(who.yaw)*(e.heavy ? 1.5 : 0.7),-Math.cos(who.yaw)*(e.heavy ? 1.5 : 0.7),e.heavy ? 16 : 5);
      }
      roar(e.heavy ? 0.8 : 0.25); if (e.heavy) excited = Math.max(excited,1.2); if (!mine) { hurt = e.heavy ? 1 : 0.55; maybe(lines.hit,0.4); } else { maybe(lines.hurt,e.heavy ? 0.5 : 0.12); if (e.combo>1 || e.back) { $('combo').textContent = e.rises ? 'De jos!' : e.back ? 'Răspuns!' : `${e.combo} la rînd`; $('combo').classList.add('on'); clearTimeout(jolt.t); jolt.t = setTimeout(()=>$('combo').classList.remove('on'),900); } } }
    if (e.kind==='block') { play.block(); shake = Math.max(shake,0.2); if (!mine) maybe(lines.block,0.35); } if (e.kind==='broken') { play.hit(true); jolt(0.6,to); roar(0.5); call(mine ? 'Garda!' : 'Deschis!',0.6); }
    if (e.kind==='parry') { play.parry(); freeze = 0.09; shake = 0.3; roar(0.5); if (mine) { slow = 0.35; call('Exact!',0.6); } }
    if (e.kind==='slipped') { play.slipped(); if (mine) { slow = e.heavy ? 0.55 : 0.28; roar(0.45); if (e.heavy) call('Amu!',0.5); } maybe(mine ? lines.miss : null,0.5); } if (e.kind==='miss' && !mine) maybe(lines.miss,0.35); if (e.kind==='fake' && !mine) maybe(lines.fake,0.5); if (e.kind==='spent') play.breath();
    if (e.kind==='down') { play.down(); slow = 0.9; shake = 1; excited = 3; roar(1); ring.knock(0.7,0.5); if (mine) $('keys').innerHTML = you.downs>you.ups ? '' : '<kbd>Spațiu</kbd>apasă, apasă, scoală-te!'; else setTimeout(()=>{ if (fight.him===who && !fight.over) say(lines.down,2.4); },900); }
    if (e.kind==='count') { play.count(e.n); call(NUMBERS[e.n],0.55); } if (e.kind==='up') { roar(0.8); excited = 1.5; $('keys').innerHTML = KEYS; } if (e.kind==='over') done();
  }
}
const sight = new THREE.Frustum(), seen = new THREE.Matrix4(), ball = new THREE.Sphere();
function film(delta) {
  // Over the right shoulder of the hero, with the other one always in the picture. Behind a card it goes slowly round the ring, and further to the side for a sheet, which hides more.
  const ends = !$('card').hidden; const { you,him } = fight ?? { you:{ x:0,z:0.95,yaw:0 },him:{ x:0,z:-0.95,yaw:Math.PI } }; spin += delta; const glide = rate => cut ? 1 : 1-Math.exp(-rate*delta);
  if (ends) { const a = 0.35*Math.sin(spin*0.12)+ring.card, side = innerWidth>innerHeight*1.1, m = !side ? 0 : sheet.className ? 1.45 : 1.05, far = side && sheet.className ? 3.5 : 2.9, ox = (you.x+him.x)/2, oz = (you.z+him.z)/2; eye.lerp(new THREE.Vector3(ox+Math.sin(a)*far,ring.low ? 0.95 : 1.62,oz+Math.cos(a)*far).clampLength(0,4.9),glide(3)); mid.lerp(new THREE.Vector3(ox-m*Math.cos(a),ring.low ? 1.62 : 1.15,oz+m*Math.sin(a)),glide(3)); cut = false; }
  else {
    const s = Math.sin(you.yaw), c = Math.cos(you.yaw), low = me.fallen, d = Math.hypot(you.x-him.x,you.z-him.z), side = 2.05-0.4*Math.min(2,d), far = 0.72+0.5*d, to = new THREE.Vector3(you.x+s*far+c*side,1.8-0.75*low,you.z+c*far-s*side), r = Math.hypot(to.x,to.z); if (r>4.7) { to.x *= 4.7/r; to.z *= 4.7/r; }
    const over = state.mode==='after' && fight.over==='won'; if (over) to.set(you.x-s*2.3+c*0.6,1.5,you.z-c*2.3-s*0.6);
    eye.lerp(to,1-Math.exp(-(over ? 2.2 : 7)*delta)); const k = over ? 0 : 0.55; mid.lerp(new THREE.Vector3(you.x+(him.x-you.x)*k+c*0.1,over ? 1.45 : 1.27-0.35*Math.max(low,foe?.fallen ?? 0),you.z+(him.z-you.z)*k-s*0.1),1-Math.exp(-9*delta));
  }
  shake = Math.max(0,shake-delta*3.6); const j = calm ? 0 : 0.035*shake*shake; camera.position.set(eye.x+j*Math.sin(clock*91),eye.y+j*Math.sin(clock*77),eye.z+j*Math.cos(clock*83)); arena.localToWorld(camera.position); camera.lookAt(arena.localToWorld(over.copy(mid))); if (raion.from) { camera.position.set(...raion.from[0]); camera.lookAt(...raion.from[1]); } camera.updateMatrixWorld();
  // The spectators are out of focus. Keep their coarser meshes even when the camera passes near.
  sight.setFromProjectionMatrix(seen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
  const cx = eye.x, cz = eye.z, tx = mid.x-cx, tz = mid.z-cz, len = tx*tx+tz*tz; for (const one of crowd) { const k = clamp(((one.x-cx)*tx+(one.z-cz)*tz)/len,0,1), off = Math.hypot(one.x-cx-tx*k,one.z-cz-tz*k); one.person.root.visible = !one.away && sight.intersectsSphere(ball.set(arena.localToWorld(over.set(one.x,0.95,one.z)),1.25)) && Math.hypot(one.x-cx,one.z-cz)>0.75 && (k>0.98 || off>0.5); }
}
let frames = 0, sum = 0;
// Everything that goes on in `real` seconds, and the picture of it.
function frame(real) {
  if (!me || !fight) return; clock += real; sum += real; frames++;
  let delta = real; if (paused) delta = 0; else if (freeze>0) { freeze -= real; delta = 0; } else if (slow>0) { slow -= real; delta = real*0.32; }
  const { you,him } = fight; you.far = him.far = Math.hypot(you.x-him.x,you.z-him.z); if (wait>0 && (wait -= real)<=0) (state.mode==='ready' ? go : after)();
  if (state.mode==='fight' && delta) {
    if (queued) { const go = going(); if (queued.what==='dodge' ? fight.dodge(you,Math.sign(go.x),go.x ? 0 : Math.sign(go.z)) : fight.punch(you,queued.what)) queued = null; else if ((queued.t -= delta)<=0) queued = null; }
    fight.step(delta,going()); react();
  } else if (state.mode==='after' && fight.over) for (const who of [you,him]) who.t += delta;
  if (delta || cut) {
    me.update(you,delta); foe.update(him,delta);
    me.aimAt(you,foe,him); foe.aimAt(him,me,you);
  }
  ring.update(delta || real*0.2); excited = Math.max(0,excited-real);
  for (const one of crowd) { one.up = clamp(one.up+(excited>one.late ? 3 : -1.6)*real,0,1); const face = Math.atan2(one.x-(you.x+him.x)/2,one.z-(you.z+him.z)/2); one.yaw += (face-one.yaw+Math.PI*3)%(2*Math.PI)-Math.PI; one.person.root.rotation.y = one.yaw;
    if (!one.person.root.visible) { one.elapsed = 0; continue; }
    one.elapsed += real;
    // Give each spectator a different phase of a 30 Hz clock.
    if ((clock+one.nth/300)%(1/30)>=real) continue;
    const elapsed = one.elapsed; one.elapsed = 0;
    one.person.advance(elapsed,{ speed:0,heading:one.yaw,act:one.up>0 ? { from:one.act,to:{ fight:cheerOf(one.nth,clock) },t:one.up } : one.act,smile:0.3+0.6*one.up,jaw:0.5*one.up*(0.5+0.5*Math.sin(clock*9+one.nth)) }); one.person.root.position.y = 0; }
  const swings = him.does==='punch' && !him.landed && him.t<him.wind+him.move.hit, lands = swings ? contactAt(him) : 0; mark.material.opacity += ((swings ? 0.85 : 0)-mark.material.opacity)*Math.min(1,(swings ? 14 : 25)*real);
  if (swings) { mark.material.color.set(him.move.heavy || him.name==='fake' ? '#ff3a22' : '#ffcf5a'); mark.scale.setScalar(0.17+0.33*Math.max(0,1-him.t/lands)); } if (him.move?.low) arena.localToWorld(mark.position.set(him.x,1.08*foe.size,him.z)); else { foe.person.anchors.head.getWorldPosition(mark.position); mark.position.y -= 0.03; }
  for (const [i,d] of drops.entries()) { d.t += delta; if (d.t<0.7) { d.vy -= 9.8*delta; d.x += d.vx*delta; d.y += d.vy*delta; d.z += d.vz*delta; } spot.makeTranslation(d.x ?? 0,d.t<0.7 ? d.y : -5,d.z ?? 0); wet.setMatrixAt(i,spot); } wet.instanceMatrix.needsUpdate = true;
  film(real); ring.around(real,camera,innerHeight*ratio); mark.quaternion.copy(camera.quaternion); renderer.info.reset(); look.render(ring.lamp,{ dusk:1,focus:Math.max(0.6,camera.position.distanceTo(arena.localToWorld(over.set(him.x,1.3,him.z)))),lens:$('card').hidden ? 0.12 : 0.45,rain:0,flash:0,now:clock,vivid:ring.vivid });
  hurt = Math.max(0,hurt-real*2.2); $('red').style.opacity = clamp(hurt*0.8+(state.mode==='fight' && you.hp/you.most<0.3 ? 0.3+0.1*Math.sin(clock*6) : 0),0,1);
  for (const [n,who] of [[1,you],[2,him]]) { const p = `scaleX(${clamp(who.hp/who.most,0,1)})`; $(`h${n}i`).style.transform = $(`h${n}u`).style.transform = p; $('a'+n).firstElementChild.style.transform = `scaleX(${who.breath})`; $('a'+n).lastElementChild.style.width = `${100*WORN.breath*who.worn}%`; $('a'+n).classList.toggle('out',who.spent>0); } $('lei').textContent = `Pe tine: ${state.bet} lei`;
  if (said>0 && !paused) { said -= real; if (said<=0) $('say').classList.remove('on'); } if (called>0 && !paused) { called -= real; if (called<=0) $('call').classList.remove('on'); }
  arena.localToWorld(over.set(him.x,foe.fallen>0.5 ? 0.7 : 2.02*Math.max(1,foe.size),him.z)).project(camera); $('say').style.left = clamp((over.x+1)*50,14,86)+'%'; $('say').style.top = clamp((1-over.y)*50,16,80)+'%';
  // A slow computer gets fewer pixels, not fewer frames.
  if (sum>2) { const rate = frames/sum; if (rate<40 && ratio>0.7) { ratio = Math.max(0.7,ratio*0.8); size(); } sum = frames = 0; }
}
// For looking around from the console and for checks, as in the game. `from` is a place for the camera and what it looks at, instead of its own.
window.raion = { renderer,scene,camera,look,flow,here,arena,light:ring.light,state,crowd,ring,frame,want,held,from:null,get fight() { return fight; },get me() { return me; },get foe() { return foe; } };
await breathe(); bring(FOES[Math.min(state.at,FOES.length-1)]); await photosReady(); await look.prepare(scene); start(); document.body.classList.add('ready');
let last = performance.now(); renderer.setAnimationLoop(now=>{ const real = Math.min(0.05,Math.max(0,(now-last)/1000)); last = now; if (!document.hidden) frame(real); });
await gather(); for (const one of crowd) one.away = !!one.name && one.name===BOXERS[fight.foe.id].name; document.body.dataset.crowd = crowd.length;
