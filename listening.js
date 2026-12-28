// He talks to his cabbages. Whoever has caught them for him and stays behind the pile hears it, and with F one of them answers. He knows who it is, and wants to hear it again. The game does not say that one can stand there.
import * as THREE from 'three';
import { TALKS } from './world/bazaar-talk.js';
import { ANSWERED, CAUGHT } from './world/stall-goods.js';
import { BEHIND, LISTENS, STALL, inWorld } from './world/cabbage-plan.js';
import { turnTo } from './walk.js';
import { el } from './tools/dom.js';

const ID = 'bazaar-cabbage', LINES = TALKS.cabbage, glide = t => t*t*(3-2*t), part = (v,a,b) => Math.max(0,Math.min(1,(v-a)/(b-a)));
// Seconds until he thinks that nobody is there, and how long he looks for where it came from.
export const WAITS = 1.6, STARTLED = 1.3, BRINGS = 1.5;
const SHOTS = { both:{ eye:[1.35,1.5,1.75],aim:[-0.62,0.98,-0.25],fov:40 },head:{ eye:[0.12,1.32,0.62],aim:[-0.38,1.06,-0.4],fov:40 } }, ANSWER = { does:'răspunzi din varză' };

export function createListening(game,root) {
  const { walker,story,sound,calm } = game, a = new THREE.Vector3(), b = new THREE.Vector3(); let still = 0, run = null, share = 0, shot = null, shown = false;
  const wares = () => game.place.kiosks?.find(k=>k.goods==='cabbage')?.wares, who = () => { const one = game.people?.all.get(ID); return one?.here && one.at ? one : null; }, heard = line => story.heard(ID,line.id), here = far => Math.hypot(walker.x-BEHIND.x,walker.z-BEHIND.z)<far;
  const open = () => story.has(CAUGHT) && !story.has(ANSWERED) && !!wares()?.own && !!who() && !who().runs && !game.talking;
  // `me` speaks from where the pile is.
  const me = () => ({ person:{ id:ID,name:'Varza' },at:{ x:BEHIND.x,z:BEHIND.z,height:-0.6 } }), next = to => { run.part = to; run.t = 0; run.said = false; };
  const says = (one,line) => { if (run.said) return !game.remark; if (heard(line)) { run.said = true; return false; } if (!game.remark) { game.once(one,line); run.said = true; } return false; };
  function card() { const on = run?.part==='asks'; if (on===shown) return; shown = on; root.hidden = !on; if (!on) return; root.classList.remove('dear','had','low'); root.classList.add('aside'); root.replaceChildren(el('h3',{ textContent:'Varza' }),el('p',{ textContent:'Nu se vede cine-i. Da’ se știe.' }),el('footer',{},el('kbd',{ textContent:'F' }),'mai zici o dată',el('kbd',{ textContent:'Esc' }),'taci')); }
  function begin() { run = { part:'answers',t:0,place:game.place,all:wares() }; walker.speed = 0; game.held.clear(); }
  function stop() { if (!run) return; const one = who(); if (one) one.act = undefined; const { all } = run; if (all.listens) { all.listens.visible = story.has(ANSWERED); all.listens.position.set(...LISTENS); } run = null; share = 0; shot = null; card(); }
  // He takes it from under the counter, where it is warm, and puts it down before him.
  function shows(one) {
    const { t,all } = run, k = part(t,0.45,BRINGS), o = all.listens, r = one.character?.anchors?.rightHand, l = one.character?.anchors?.leftHand; one.act = { does:'catch',steady:1,at:{ shut:1,side:1-glide(part(t,0.2,0.9)),out:0.7*glide(part(t,0.8,BRINGS)),holds:glide(part(t,0,0.35)*(1-part(t,BRINGS+0.1,BRINGS+0.6))) } }; if (t>BRINGS+0.6) one.act = undefined;
    o.visible = t>0.45; if (k<1 && r && l) { a.setFromMatrixPosition(r.matrixWorld).add(b.setFromMatrixPosition(l.matrixWorld)).multiplyScalar(0.5); o.position.lerpVectors(a.set(a.x-STALL.x,a.y-0.1,a.z-STALL.z+0.05),b.set(...LISTENS),glide(part(k,0.55,1))); } else o.position.set(...LISTENS); if (k>=1 && !run.down) { run.down = true; sound.settle('cloth',3); }
  }
  return {
    get on() { return !!run; },get held() { return !!run; },get near() { return 0; },get state() { return run; },stop,up() {},rest() {},
    // He is down behind the counter as long as it is the cabbage that speaks.
    get act() { return run && !(run.part==='keeps' && run.t>0.3) ? 'squat' : null; },
    offer:{ where:['quarter'],find:()=>!run && open() && heard(LINES.nobody) && !game.remark && here(0.75) ? ANSWER : null,act:()=>begin() },
    key(e) { if (!run) return false; const go = /^(KeyF|Enter|Space)$/.test(e.code); if (run.part==='asks') { if (go && !e.repeat) next('once more'); if (e.key==='Escape') stop(); return go || e.key==='Escape'; } return go || /^(Key[WASDX]|Arrow)/.test(e.code) || e.key==='Escape'; },
    way(delta) { if (!run) return false; const k = 1-Math.exp(-7*delta); walker.speed = 0; walker.slide = undefined; walker.x += (BEHIND.x-walker.x)*k; walker.z += (BEHIND.z-walker.z)*k; walker.heading = turnTo(walker.heading,BEHIND.turn ?? 0,6*delta); return true; },
    step(delta) {
      const one = who(); if (!run) { still = open() && here(0.6) && !(walker.speed>0.05) && !game.remark ? still+delta : 0; if (still>WAITS && !heard(LINES.nobody)) { game.once(one,LINES.nobody); still = 0; } return; }
      if (game.mode!=='walk' || game.place!==run.place || !one || !run.all.own) return stop(); run.t += delta;
      if (run.part==='answers') { if (run.t>0.8 && says(me(),LINES.answers) || run.t>9) next('startled'); }
      else if (run.part==='startled') { one.act = 'scratch'; if (run.t>STARTLED) { one.act = undefined; next('again'); } }
      else if (run.part==='again') { if (says(one,LINES.again) || run.t>12) next('asks'); }
      else if (run.part==='once more') { if (says(me(),{ ...LINES.answers,id:'answers_again' }) || run.t>9) next('shows'); }
      else if (run.part==='shows') { shows(one); if (run.t>BRINGS+0.6) next('keeps'); }
      else if (run.part==='keeps') { if ((says(one,LINES.keeps) || run.t>12) && run.t>2.5) { story.set(ANSWERED); stop(); share = 1; } }
      card();
    },
    view(delta) { const on = !!run; share = calm.matches ? +on : Math.max(0,Math.min(1,share+(on ? 1.3 : -1.6)*delta)); if (!share) return shot = null; const want = SHOTS[run ? ['shows','keeps'].includes(run.part) ? 'head' : 'both' : 'head'], k = 1-Math.exp(-3.5*delta), mix = (p,q) => p.map((v,i)=>v+(q[i]-v)*k); shot = shot ? { eye:mix(shot.eye,want.eye),aim:mix(shot.aim,want.aim),fov:shot.fov+(want.fov-shot.fov)*k } : want; return { eye:inWorld(shot.eye),aim:inWorld(shot.aim),fov:shot.fov,share:glide(share) }; }
  };
}
