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
import { adviceOf, bestOf, keep, marksOf, newNotes, note, prizeOf, readBest, secondsOf } from './world/fight-notes.js';
import { createLessons, readLearned } from './world/fight-lessons.js';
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

// `at`: how many he has beaten. `trained`: a stat for every level that was added, and `free`: how many he may still add without paying. `told`: what has been said, because nobody says anything twice. `best`: the marks and the time against each (world/fight-notes.js), `learned`: how far he is with each lesson (world/fight-lessons.js), and `again`: whom he fights once more, if it is not the next one.
const NEW = () => ({ at:0,lei:20,bet:5,free:0,trained:[],told:[],best:{},again:null,learned:readLearned(null,0) }), state = { ...NEW(),mode:'load' }, crowd = [], boxers = {};
try { const kept = JSON.parse(read(SAVED)); if (kept && Number.isInteger(kept.at) && kept.at>=0 && kept.at<=FOES.length && Number.isInteger(kept.lei) && kept.lei>=0 && Array.isArray(kept.trained) && Array.isArray(kept.told)) Object.assign(state,kept,{ best:readBest(kept.best),learned:readLearned(kept.learned,kept.at),again:FOES.slice(0,kept.at).some(f=>f.id===kept.again) ? kept.again : null }); } catch { /* an unreadable save is a new beginning */ }
const save = () => write(SAVED,JSON.stringify({ at:state.at,lei:state.lei,free:state.free,trained:state.trained,told:state.told,best:state.best,again:state.again,learned:state.learned }));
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
let fight = null, notes = newNotes(), lessons = null, taught = 0, freeze = 0, slow = 0, shake = 0, hurt = 0, spin = 0, clock = 0, paused = false, cut = true, wait = 0, said = 0, called = 0, excited = 0, me = null, foe = null, ratio = Math.min(devicePixelRatio || 1,1.5);
// Everything of the fight counts from the middle of the ring (`arena`), wherever that is.
const whom = () => FOES.find(f=>f.id===state.again) ?? FOES[Math.min(state.at,FOES.length-1)], here = RAIONS.find(r=>r.id===whom().raion);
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

// Whoever still learns sees one thing at a time, and not all the keys at once. They are in the pause as well.
const keys = () => { $('keys').innerHTML = lessons.open && state.at===0 ? '' : KEYS; };
const shown = { text:'' };
function teach(now,real) {
  if (now?.did) { taught = 0.7; save(); } const held = taught>0 && !!shown.text; taught = Math.max(0,taught-real); $('lesson').classList.toggle('did',held && !now?.slow);
  // What went well stays for a moment, in green, unless something urgent comes.
  const text = held && !now?.slow ? shown.text : now?.text ?? ''; if (now?.slow) taught = 0; if (text && text!==shown.text) $('lesson').innerHTML = shown.text = text; $('lesson').classList.toggle('on',!!text);
  if (!text) shown.text = '';
}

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
  card(`<h1>${here.name}</h1>${way()}${here.intro.map(text=>`<p>${text}</p>`).join('')}<ul><li><kbd>WASD</kbd>te miști</li><li><kbd>Clic stînga</kbd>dai repede, <kbd>clic dreapta</kbd>dai greu</li><li><kbd>Spațiu</kbd>te ferești, <kbd>Shift</kbd>ții garda</li></ul>${over && !state.again ? '<button class="go" id="go">Revanșă</button>' : on || state.again ? `<button class="go" id="go">Hai<small>${state.again ? 'Revanșă cu' : 'Urmează'} ${whom().name}</small></button>` : '<button class="go" id="go">Hai jos</button>'}${on || over && state.again ? '<button id="rivals">Revanșă</button>' : ''}${on || over ? '<button id="new">De la început</button>' : ''}<button id="home">Înapoi în Raion</button>`,'title');
  $('go').onclick = () => { wake(); if (over && !state.again) rivals(); else meet(); }; if ($('rivals')) $('rivals').onclick = () => { wake(); rivals(); }; if ($('new')) $('new').onclick = () => { wake(); anew(); }; $('home').onclick = home;
}
// From the beginning again. What he has on the sheets and what he has learned stays his.
function anew() { Object.assign(state,NEW(),{ best:state.best,learned:state.learned }); save(); meet(); }
const home = () => { location.href = './'; };
// How much of everything somebody has, as squares filled in with a pen and a number. `his` puts a red line where the next one stands.
const marks = (n,his) => `<span class="level"><span class="marks" role="img" aria-label="${n} din ${MOST}${his ? `, el ${his}` : ''}" style="--n:${n}${his ? `;--his:${his}` : ''}"><i></i>${his ? '<u></u>' : ''}</span><b>${n}</b></span>`, short = who => who.name.split(' „')[0];
// Both beside each other before the fight, with a red ring round whatever one has more of.
function against(who) {
  const mine = levelsOf(state.trained), his = foeLevels(who); return `<div class="stats"><span></span><em>Eu</em><em>${short(who)}</em>${STATS.map(({ id,name })=>`<span>${name}</span><div${mine[id]>his[id] ? ' class="more"' : ''}>${marks(mine[id])}</div><div${his[id]>mine[id] ? ' class="more"' : ''}>${marks(his[id])}</div>`).join('')}</div>`;
}
// The three marks against somebody, as squares that are filled in or still empty. `fresh` are new, and what they brought stands beside them.
const squares = list => list.map(on=>`<i${on ? ' class="on"' : ''}></i>`).join(''), goals = (who,fresh = []) => `<ul class="goals${fresh.length ? ' won' : ''}">${marksOf(who).map((text,i)=>{ const on = bestOf(state.best,state.at,who).marks[i]; return `<li><i${on ? ' class="on"' : ''}></i>${text}${fresh[i] ? ` <b class="his">${i ? `+${prizeOf(who)} lei` : 'nou'}</b>` : ''}</li>`; }).join('')}</ul>`;
const canPay = () => STATS.some(({ id })=>{ const n = levelsOf(state.trained)[id]; return n<MOST && priceOf(n+1)<=state.lei; });
// A week until the next fight: one level without paying after every fight that was won, and more for lei.
function training(head = '<h2>Antrenament</h2>',up = '') {
  const next = FOES[state.at], mine = levelsOf(state.trained), his = foeLevels(next), free = state.free>0;
  card(`${head}<p>${free ? 'Pînă vineri mai ai o săptămînă. Un lucru îl înveți degeaba. Ce faci?' : `Ai ${state.lei} lei. ${canPay() ? 'Dacă plătești, mai înveți ceva.' : 'Pentru altceva nu-ți ajunge.'}`} <span class="his">Linia roșie</span> arată cît are ${short(next)}.</p><div class="train">${STATS.map(({ id,name,does,trains })=>{ const n = mine[id], price = priceOf(n+1), full = n>=MOST; return `<button data-train="${id}"${id===up ? ' class="up"' : ''}${full || !free && price>state.lei ? ' disabled' : ''}><span>${name}</span><div>${marks(n,his[id])}</div><strong>${full ? 'gata' : free ? 'degeaba' : price+' lei'}</strong><small>${trains}. ${does}</small></button>`; }).join('')}</div>${free ? '' : `<button class="go" id="go">Vineri<small>Urmează ${next.name}</small></button>${state.at ? '<button id="rivals">Revanșă</button>' : ''}`}`,'train');
  for (const b of document.querySelectorAll('[data-train]')) b.onclick = () => { const { train } = b.dataset, n = levelsOf(state.trained)[train]; if (n>=MOST) return; if (state.free>0) state.free--; else { const price = priceOf(n+1); if (price>state.lei) return; state.lei -= price; play.coin(); } state.trained.push(train); save(); training(head,train); $('go')?.focus({ preventScroll:true }); };
  if (!free) $('go').onclick = () => { state.again = null; meet(); }; if ($('rivals')) $('rivals').onclick = rivals;
}
// Another raion is another page: only one of them is ever built.
function meet() {
  if (state.free>0 && !state.again) return training(); const who = whom(); if (who.raion!==here.id) { save(); location.reload(); return; }
  bring(who); cut = true;
  if (state.again) { const { marks:has,time } = bestOf(state.best,state.at,who); state.bet = 0; card(`<h2>${who.name}</h2><p>${who.hint}</p>${against(who)}${goals(who)}<p>${has.every(Boolean) ? `Pătratele le ai pe tăte. Amu numa’ mai repede: ai bătut în ${secondsOf(Math.round(time))}.` : `Fără miză. Pentru fiecare pătrat nou Marcel îți dă ${prizeOf(who)} lei.`}</p><button class="go" id="go">Hai</button><button id="rivals">Altu’</button>`,'meet'); $('go').onclick = round; $('rivals').onclick = rivals; return; }
  const least = purse(), bets = [...new Set([least,Math.min(2*least,state.lei),Math.min(here.lei,state.lei)])];
  card(`<h2>${who.name}</h2><p>${who.hint}</p>${against(who)}${goals(who)}<p>Marcel ține banii. Dacă cîștigi, primești de ${who.odds} ori mai mult. Ai ${state.lei} lei. Cît pui pe tine?</p>${bets.map((b,i)=>`<button data-bet="${b}"${i ? '' : ' class="go"'}>${b===state.lei ? `Tăt, ${b} lei` : b+' lei'}</button>`).join('')}`,'meet');
  for (const b of document.querySelectorAll('[data-bet]')) b.onclick = () => bet(+b.dataset.bet);
}
// The least one can bet here. Marcel sees to it that everybody has that much.
function purse() { const least = Math.max(5,5*Math.round(here.lei/100)); if (state.lei<least) state.lei = least; return least; }
function bet(lei) { state.bet = lei; state.lei -= lei; play.coin(); round(); }
// Once more at once, with the same bet as far as there is money for it.
const same = () => Math.max(purse(),Math.min(state.bet,state.lei));
function retry() { const who = whom(); bring(who); cut = true; if (state.again) round(); else bet(same()); }
// Everybody he has beaten, with the marks and the best time. Who is somewhere else is fought there, and that is another page.
function rivals() {
  const on = state.at<FOES.length, all = FOES.slice(0,state.at), has = all.reduce((n,who)=>n+bestOf(state.best,state.at,who).marks.reduce((a,b)=>a+b),0);
  card(`<h2>Revanșă</h2><p>Ai ${has} din ${3*FOES.length} de pătrate. Pe cine îl mai chemi o dată?</p><div class="rivals">${all.map(who=>{ const { marks:list,time } = bestOf(state.best,state.at,who); return `<button data-rival="${who.id}" aria-label="${short(who)}, ${list.reduce((a,b)=>a+b)} din 3"><span>${short(who)}</span><span class="goals">${squares(list)}</span><small>${time ? `${Math.round(time)} s` : ''}</small></button>`; }).join('')}</div>${on ? `<button class="go" id="go">Mai departe<small>Urmează ${FOES[state.at].name}</small></button>` : ''}<button id="home">Înapoi în Raion</button>`,'rivals');
  for (const b of document.querySelectorAll('[data-rival]')) b.onclick = () => { state.again = b.dataset.rival; save(); meet(); }; if (on) $('go').onclick = onward; $('home').onclick = home;
}
// Back to whoever is next.
function onward() { state.again = null; save(); if (state.at>=FOES.length) return finale(); if (state.free>0 || canPay()) training(); else meet(); }
function bring(who) {
  const { name,look:his,gloves } = BOXERS[who.id]; if (foe) foe.person.root.visible = false; foe = boxers[who.id] ??= add(his,gloves,who.id); foe.person.root.visible = true; for (const one of crowd) one.away = !!name && one.name===name;
  fight = createFight(who,{ trained:state.trained }); notes = newNotes(); lessons = createLessons(state.learned,FOES.indexOf(who)); taught = 0; fight.you.high = 1.5*foe.size; fight.him.high = 1.5*me.size; me.again(); foe.again(); $('foe').textContent = who.name; $('h1u').style.transform = $('h2u').style.transform = '';
}
function round() {
  away(); $('top').hidden = false; keys(); state.mode = 'ready'; canvas.focus(); say(fight.foe.lines.start,2.4); call('Gata?',1); wait = 1.5;
}
const go = () => { call('Hai!',0.7); play.bell(); roar(0.7); excited = 1; state.mode = 'fight'; };
function done() {
  const won = fight.over==='won', { foe:who } = fight; state.mode = 'after'; wait = won ? 3.2 : 2.6; $('keys').textContent = ''; $('combo').classList.remove('on'); (won ? me : foe).cheer(true); play.bell(); roar(1); excited = 4; say(won ? who.lines.lost : who.lines.won,3.4); call(won ? 'Gata!' : 'Zece!',1.4);
}
function after() {
  const won = fight.over==='won', { foe:who } = fight, again = !!state.again, shots = notes.thrown ? `Ai nimerit ${notes.hits} din ${notes.thrown}${notes.row>1 ? `, cel mai mult ${notes.row} la rînd` : ''}.` : '', rest = `${state.at ? '<button id="rivals">Revanșă</button>' : ''}<button id="home">Înapoi în Raion</button>`;
  const ready = () => { $('go').onclick = retry; if ($('rivals')) $('rivals').onclick = rivals; $('home').onclick = home; };
  if (!won) {
    save(); const next = again ? 0 : same();
    card(`<h2>De data asta el</h2><p>${adviceOf(notes)}</p><p>${shots} ${again ? 'Marcel ți-o adus un scaun.' : `Marcel ți-o luat ${state.bet} lei, da’ ți-o adus un scaun.`}</p><button class="go" id="go">Încă o dată${again ? '' : `<small>Pui ${next} lei</small>`}</button>${again ? '' : '<button id="bets">Altă miză</button>'}${canPay() && !again ? '<button id="more">La antrenament</button>' : ''}${rest}`,'lost');
    ready(); if ($('bets')) $('bets').onclick = meet; if ($('more')) $('more').onclick = () => training(); return;
  }
  const { fresh,lei,quicker } = keep(state.best,state.at,who,notes,fight.t), gain = state.bet*who.odds+lei, full = bestOf(state.best,state.at,who).marks.every(Boolean); state.lei += gain; if (gain) play.coin(); if (!again) { state.at++; if (state.at<FOES.length) state.free = 1; } save();
  card(`<h2>${short(who)}<em class="stamp">bătut</em></h2>${goals(who,fresh)}<p>Gata în ${secondsOf(Math.round(fight.t))}${quicker ? ', <span class="his">mai repede ca altă dată</span>' : ''}. ${shots}</p>${gain ? `<p>Ai cîștigat ${gain} lei.</p>` : ''}<button class="go" id="go">${again && !full ? 'Încă o dată' : 'Mai departe'}</button>${again ? full ? '' : '<button id="on2">Mai departe</button>' : full ? '' : '<button id="redo">Încă o dată</button>'}${again ? rest : '<button id="home">Înapoi în Raion</button>'}`,'won');
  ready(); if (!again || full) $('go').onclick = again ? rivals : following; if ($('on2')) $('on2').onclick = onward; if ($('redo')) $('redo').onclick = () => { state.again = who.id; save(); retry(); };
}
// After somebody who was beaten for the first time: a week to train, and perhaps another raion.
function following() {
  if (state.at>=FOES.length) return finale(); const far = RAIONS.find(r=>r.id===FOES[state.at].raion);
  training(far===here ? undefined : `<h2>${here.name}<em class="stamp">gata</em></h2><p>Aicea nu mai este cu cine. Marcel zice că știe el un loc. Vineri: ${far.name}.</p>`);
}
function finale() {
  card(`<h2>Tăt orașu’ îi al tău<em class="stamp">gata</em></h2><p>Patru raioane, și ai ${state.lei} lei. Marcel zice că el o știut de la început.</p><p>Numa’ că mîine îi sîmbătă, și tanti Valentina vre să bată covoarele.</p><button class="go" id="go">Revanșă</button><button id="new">De la început</button><button id="home">Înapoi în Raion</button>`,'end'); $('go').onclick = rivals; $('new').onclick = anew; $('home').onclick = home;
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
    note(notes,e); if (lessons.hear(e)) { taught = 0.7; save(); }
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
    if (e.kind==='count') { play.count(e.n); call(NUMBERS[e.n],0.55); } if (e.kind==='up') { roar(0.8); excited = 1.5; keys(); } if (e.kind==='over') done();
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
  const now = state.mode==='fight' && !paused ? lessons.look(fight) : null; if (now) { fight.waits = now.waits; if (now.slow) delta *= now.slow; } teach(now,real);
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
  for (const [n,who] of [[1,you],[2,him]]) { const p = `scaleX(${clamp(who.hp/who.most,0,1)})`; $(`h${n}i`).style.transform = $(`h${n}u`).style.transform = p; $('a'+n).firstElementChild.style.transform = `scaleX(${who.breath})`; $('a'+n).lastElementChild.style.width = `${100*WORN.breath*who.worn}%`; $('a'+n).classList.toggle('out',who.spent>0); } $('lei').textContent = state.again ? 'Revanșă' : `Pe tine: ${state.bet} lei`;
  if (said>0 && !paused) { said -= real; if (said<=0) $('say').classList.remove('on'); } if (called>0 && !paused) { called -= real; if (called<=0) $('call').classList.remove('on'); }
  arena.localToWorld(over.set(him.x,foe.fallen>0.5 ? 0.7 : 2.02*Math.max(1,foe.size),him.z)).project(camera); $('say').style.left = clamp((over.x+1)*50,14,86)+'%'; $('say').style.top = clamp((1-over.y)*50,16,80)+'%';
  // A slow computer gets fewer pixels, not fewer frames.
  if (sum>2) { const rate = frames/sum; if (rate<40 && ratio>0.7) { ratio = Math.max(0.7,ratio*0.8); size(); } sum = frames = 0; }
}
// For looking around from the console and for checks, as in the game. `from` is a place for the camera and what it looks at, instead of its own.
window.raion = { renderer,scene,camera,look,flow,here,arena,light:ring.light,state,crowd,ring,frame,want,held,from:null,get fight() { return fight; },get me() { return me; },get foe() { return foe; } };
await breathe(); bring(whom()); await photosReady(); await look.prepare(scene); start(); document.body.classList.add('ready');
let last = performance.now(); renderer.setAnimationLoop(now=>{ const real = Math.min(0.05,Math.max(0,(now-last)/1000)); last = now; if (!document.hidden) frame(real); });
await gather(); for (const one of crowd) one.away = !!one.name && one.name===BOXERS[fight.foe.id].name; document.body.dataset.crowd = crowd.length;
