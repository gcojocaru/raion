// The pots of the lady with the thermos flasks at the bazaar: F at her stall. A pot comes out of the crate, one holds it by its ear and knocks on it: a good one rings long, a cracked one coughs, and the drops on it tremble for as long as it rings. Turned against the lamp a hole shows as a point of light, however well it rings. With 1 it is a pot, with 2 it is for flowers.
// The good ones stand in a row by height from then on, and so they are a scale. Now and then she taps a few notes on two of them, without thinking. Whoever knocks them back to her hears how it goes on. The game says nothing about it (world/pot-plan.js).
import * as THREE from 'three';
import { TALKS } from './world/bazaar-talk.js';
import { KNOCKED, SNAIL, knocked } from './world/stall-goods.js';
import { AWAY, DOOR, PLAYS, POTS, REST, ROW, SHELF, SHELF_Z, STALL, START, TAPS, TOP, TUNE, eyeOf, good, handOf, held, hums, inWorld, kept, shines, wage } from './world/pot-plan.js';
import { drops, ladle, restOf, settle, spark } from './world/kitchenware.js';
import { WALK, headFor, turnTo } from './walk.js';
import { el } from './tools/dom.js';

const ID = 'bazaar-kitchen', LAST = '3', LINES = TALKS.kitchen, CLOSE = 0.8, DOES = { does:'ciocănești în oale' }, TAPPING = { does:'bați în oale' };
// Seconds: how long a pot flies, when the knuckles are on it and back again, how long a good one rings and a cracked one coughs, and how long she waits between two times that she taps.
const FLIES = 0.75, HITS = 0.13, BACK = 0.34, RINGS = 1.7, COUGHS = 0.16, WAITS = [16,26], TURN = 1.25;
const glide = t => t*t*(3-2*t), part = (v,a,b) => Math.max(0,Math.min(1,(v-a)/(b-a))), key = textContent => el('kbd',{ textContent }), lei = n => `${n} ${n===1 ? 'leu' : 'lei'}`, nth = id => ROW.findIndex(p=>p.id===id);
// How far his knuckles are out, `t` seconds after F.
export const knuckles = t => t<HITS ? glide(t/HITS) : t<BACK ? 1-glide((t-HITS)/(BACK-HITS)) : 0;
// How much a pot still trembles, `t` seconds after the blow.
export const trembles = (pot,t) => pot.cracked ? Math.max(0,1-t/COUGHS) : Math.exp(-2.6*t)*Math.max(0,1-t/RINGS);

export function createPots(game,root,torch) {
  const { walker,story,sound,hero,calm,camera } = game, tried = new WeakSet(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), p = new THREE.Quaternion(), Y = new THREE.Vector3(0,1,0), X = new THREE.Vector3(1,0,0), ray = new THREE.Raycaster(), point = new THREE.Vector2();
  let run = null, play = null, share = 0, shown = '', did = false, laid = null, light = null, wet = null, spoon = null, own = null, mind = { next:9,t:0,list:null,i:0,holds:0,far:0,up:1 }, shot = null; const rung = {};
  const wares = () => game.place.kiosks?.find(k=>k.goods==='kitchen')?.wares, who = () => { const one = game.people?.all.get(ID); return one?.here && one.at ? one : null; }, near = (o,far) => Math.hypot(walker.x-o.x,walker.z-o.z)<far;
  const ready = () => !run && !play && !story.has(KNOCKED) && !tried.has(game.place) && story.heard(ID,LAST) && !!wares()?.pots && !!who() && !who().runs, says = line => { const one = who(); if (!one || story.heard(ID,line.id)) return true; if (!game.remark) game.once(one,line); return false; };
  const now = () => POTS[run.n], thing = id => wares().pots[id], where = id => inWorld([SHELF[id],TOP+0.1,SHELF_Z]);

  function start() {
    if (!ready()) return; light ??= spark(); wet ??= drops(); wares().own.add(light,wet); light.visible = wet.visible = false; settle(wares().pots,false); wares().pots.sol.userData.before.visible = false; run = { place:game.place,all:wares(),part:'come',phase:'comes',t:0,p:0,n:0,turn:[...START],aim:[...START],hit:9,rings:9,holds:0,said:false,judged:{},wrong:[],hand:handOf(hero.value?.height) }; run.eye = [...run.hand]; did = true; tried.add(game.place); game.held.clear(); delete walker.leg;
  }
  function stop() { if (run) { if (!story.has(KNOCKED) && run.part!=='out') tried.delete(run.place); settle(run.all.pots,story.has(KNOCKED)); light.removeFromParent(); wet.removeFromParent(); torch.lend = null; run = null; } if (play) { play = null; own?.removeFromParent(); } delete walker.leg; share = 0; shot = null; card(); }

  // --- One pot after the other ---
  const phase = to => { run.phase = to; run.p = 0; }, from = (o,at,turn) => { o.position.set(...at); o.rotation.set(...turn); return { at:o.position.clone(),q:o.quaternion.clone() }; };
  // The bulb is behind the pot, and so it is dark in there. What the wet street and his shirt throw back is the light of the torch, which nobody needs meanwhile.
  const glow = () => { const [x,y,z] = run.eye; torch.lend = { from:inWorld([x+0.35,y+0.1,z+1.1]),to:inWorld([x+0.15,y,z]),much:0.55*glide(run.holds),far:3,angle:0.6 }; };
  // From one place to another in an arc.
  function fly(o,one,to,k) { const e = glide(k); o.position.lerpVectors(one.at,to.at,e).y += 0.32*Math.sin(Math.PI*e); o.quaternion.slerpQuaternions(one.q,to.q,e); }
  const inHand = () => ({ at:a.set(...held(now(),[0,0,0],run.turn,run.hand)).clone(),q:q.setFromAxisAngle(Y,run.turn[0]).multiply(p.setFromAxisAngle(X,run.turn[1]+Math.PI/2)).clone() });
  // Where he has put it: in the row by height or on the heap. What does not belong there stands before the row, or beside the heap, until she has put it right.
  function put(pot,as) { const right = (as==='pot')===good(pot), k = run.wrong.length; if (right) return restOf(pot.id,true); return as==='pot' ? { at:[0.62+0.26*k,TOP,0.24],turn:[0,1.2,0] } : { at:[1.82+0.3*(k%2),pot.h,0.78+0.1*k],turn:[Math.PI,k,0] }; }
  function knock() { if (!run || run.part!=='work' || run.phase!=='holds' || run.hit<BACK) return; run.hit = 0; run.knocks = (run.knocks ?? 0)+1; }
  function judge(as) {
    if (!run || run.part!=='work' || run.phase!=='holds' || run.p<0.25) return; const pot = now(); run.judged[pot.id] = as; const { at,turn } = put(pot,as), o = thing(pot.id); run.from = { at:o.position.clone(),q:o.quaternion.clone() }; if ((as==='pot')!==good(pot)) run.wrong.push(pot.id); run.to = { at:new THREE.Vector3(...at),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)) }; light.visible = wet.visible = false; sound.click(as==='pot'); phase('goes');
  }
  // The drops hang from the rim, on the side that is down, and jump along with it.
  function trembling(pot) {
    const much = run.hit<BACK && run.rings>9 ? 0 : trembles(pot,run.rings); wet.visible = true; wet.children.forEach((o,i)=>{ const at = 0.5+0.268*i, R = pot.r+0.0065+0.011*much*Math.abs(Math.sin(37*run.rings+1.7*i)), [x,y,z] = held(pot,[R*Math.cos(at),pot.h*(0.985-0.05*(i%3)),R*Math.sin(at)],run.turn,run.hand); o.position.set(x,y,z); });
  }
  function hold(delta) {
    const pot = now(), o = thing(pot.id), h = game.held, x = +(h.has('KeyD') || h.has('ArrowRight'))-(h.has('KeyA') || h.has('ArrowLeft')), y = +(h.has('KeyS') || h.has('ArrowDown'))-(h.has('KeyW') || h.has('ArrowUp')); if (x || y) run.aim = kept([run.aim[0]+x*TURN*delta,run.aim[1]+y*TURN*delta]);
    // For the blow he holds it still, and straight.
    const still = run.hit<BACK ? 0.35 : 1, k = 1-Math.exp(-(run.hit<BACK ? 16 : 9)*delta); run.turn = run.turn.map((v,i)=>v+(run.aim[i]*still-v)*k); const was = run.hit; run.hit += delta; run.rings += delta; if (was<HITS && run.hit>=HITS) { run.rings = 0; sound.pot(inWorld(run.hand),pot.hz,{ cracked:pot.cracked }); }
    const at = inHand(), shake = 0.006*trembles(pot,run.rings)*Math.sin(95*run.rings); o.position.copy(at.at).y += shake; o.quaternion.copy(at.q); trembling(pot);
    const much = shines(pot,run.turn,run.hand); light.visible = much>0; if (much) { light.position.set(...held(pot,[pot.hole[0],pot.hole[1]+0.002,pot.hole[2]],run.turn,run.hand)); light.material.opacity = 0.4+0.6*much; light.scale.setScalar(0.05+0.11*much); if (!run.found) { run.found = pot.id; } }
  }
  function work(delta) {
    run.p += delta; const o = thing(now().id);
    if (run.phase==='comes') { if (!run.from) { const { at,turn } = restOf(now().id,false); run.from = from(o,at,turn); run.turn = [...START]; run.aim = [...START]; run.hit = run.rings = 9; sound.pot(inWorld(at),now().hz*1.5,{ cracked:true,loud:0.25 }); } fly(o,run.from,inHand(),Math.min(1,run.p/FLIES)); if (run.p>=FLIES) { run.from = null; phase('holds'); } }
    else if (run.phase==='holds') hold(delta);
    else if (run.phase==='goes') { fly(o,run.from,run.to,Math.min(1,run.p/FLIES)); if (run.p>=FLIES) { run.from = null; sound.pot(inWorld(o.position.toArray()),now().hz,{ cracked:now().cracked,loud:0.35 }); if (++run.n>=POTS.length) { run.n--; ends(); } else phase('comes'); } }
  }
  function ends() { torch.lend = null; run.part = 'ends'; run.t = 0; run.p = 0; run.from = null; run.right = Object.entries(run.judged).filter(([id,as])=>(as==='pot')===good(POTS.find(p=>p.id===id))).length; light.visible = wet.visible = false; }
  // She takes what does not belong where it is, one by one, and knocks on it, so that one hears why.
  function correct(delta) {
    const id = run.wrong[0]; if (!id || run.quit) return true; const pot = POTS.find(p=>p.id===id), o = thing(id); if (!run.from) { run.from = { at:o.position.clone(),q:o.quaternion.clone() }; const { at,turn } = restOf(id,true); run.to = { at:new THREE.Vector3(...at),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)) }; run.p = 0; sound.pot(inWorld(o.position.toArray()),pot.hz,{ cracked:pot.cracked,loud:0.8 }); game.cheer(pot.cracked ? 'Asta tușește.' : pot.hole ? 'Asta-i cu bortă. Trebuia la bec.' : 'Da’ asta cîntă!',true); }
    run.p += delta; if (run.p>1) fly(o,run.from,run.to,Math.min(1,(run.p-1)/FLIES)); if (run.p>1+FLIES+0.35) { run.from = null; run.wrong.shift(); } return false;
  }
  function pay() {
    run.paid = true; const n = Object.keys(run.judged).length; if (run.quit && !n) { tried.delete(run.place); settle(run.all.pots,false); return; } const many = wage(run.right); story.set(KNOCKED); for (let k=1;k<=many;k++) story.set(knocked(k)); if (many) { game.cheer(`${run.right} din ${POTS.length}. ${lei(many)}`); sound.rustle(); } settle(run.all.pots,true);
  }

  // --- The row ---
  // Whoever is before it knocks with a spoon of hers.
  function begin() { play = { place:game.place,list:[],pick:2,t:0,quiet:0,hit:9,on:2,part:'come' }; own ??= ladle(); wares().own.add(own); own.visible = false; game.held.clear(); delete walker.leg; mind.list = null; }
  function strike(i,mine = true) { const pot = ROW[i]; rung[pot.id] = 0; sound.pot(where(pot.id),pot.hz,{ loud:mine ? 1 : 0.8 }); }
  function touch(i) {
    if (!play || play.part!=='plays') return; play.pick = play.on = i; play.hit = 0; play.quiet = 0; strike(i); play.list.push(ROW[i].id); if (play.list.length>12) play.list.shift();
    if (hums(play.list) && !story.has(SNAIL)) { play.part = 'answers'; play.t = 0; }
  }
  // --- What she does without thinking ---
  function tapping(delta) {
    const one = who(), s = mind, idle = one && story.has(KNOCKED) && !run && !game.talking && !game.remark && !one.runs && near(one.at,6); s.t += delta;
    if (play?.part==='answers' && !s.list && play.t>0.75) { s.list = REST; s.t = 0; s.i = 0; } else if (!s.list && idle && (!play || play.part==='plays' && play.quiet>7) && (s.next -= delta)<0) { s.list = TUNE.map((id,i)=>[TAPS[i],id]); s.t = -0.7; s.i = 0; s.next = WAITS[0]+(WAITS[1]-WAITS[0])*Math.random(); }
    if (s.list && (!one || game.talking && play?.part!=='answers')) s.list = null; const next = s.list?.[s.i]; s.holds = Math.max(0,Math.min(1,s.holds+(s.list ? 2.2 : -1.6)*delta)); if (!s.holds) { if (s.busy) { s.busy = false; if (one && one.act?.does==='tap') one.act = undefined; spoon?.removeFromParent(); } return; }
    // The ladle is over the pot that comes next, and on it when its time is there.
    if (next) { const far = next[1]==='sol' ? 0 : next[1]==='la' ? -0.35 : 1, left = next[0]-s.t; s.far += (far-s.far)*(1-Math.exp(-14*delta)); s.up = left>0.09 ? Math.min(1,s.up+9*delta) : Math.max(0,left/0.09); if (left<=0) { strike(nth(next[1]),false); s.up = 0; if (++s.i>=s.list.length) { s.list = null; if (play?.part==='answers') { play.part = 'thanks'; play.t = 0; } } } } else s.up = Math.min(1,s.up+6*delta);
    if (!one) return; s.busy = true; one.act = { does:'tap',at:{ far:s.far,up:s.up,holds:glide(s.holds) } }; const joint = one.character?.anchors?.rightHand, mine = wares()?.own; if (!joint || !mine) return; spoon ??= ladle(); if (spoon.parent!==mine) mine.add(spoon); joint.updateWorldMatrix(true,false); mine.worldToLocal(a.setFromMatrixPosition(joint.matrixWorld)); b.set(0,-0.07,0).applyQuaternion(joint.getWorldQuaternion(q)).applyQuaternion(p.copy(mine.quaternion).invert()); a.add(b);
    const x = SHELF.sol+(SHELF.mi-SHELF.sol)*s.far, h = 0.133+(0.145-0.133)*Math.max(0,s.far), r = 0.096; b.set(x,TOP+h+0.012+0.09*s.up,SHELF_Z-r).sub(a).normalize(); spoon.position.copy(a); spoon.quaternion.setFromUnitVectors(X,b); spoon.visible = s.holds>0.25;
  }
  function ringing(delta) { const all = wares()?.pots; if (!all || !story.has(KNOCKED) || run) return; for (const pot of ROW) { if (!(rung[pot.id]<RINGS)) continue; rung[pot.id] += delta; const t = rung[pot.id], { at,turn } = restOf(pot.id,true), o = all[pot.id], much = trembles(pot,t); o.position.set(...at); o.rotation.set(turn[0]+0.045*much*Math.sin(34*t),turn[1],0.03*much*Math.sin(29*t+1)); } }

  function card() {
    const on = (run?.part==='work' || !!play && play.part==='plays') && share>0.6, text = on ? run ? [run.n,run.knocks>0].join() : 'row'+play.pick : ''; if (text===shown) return; shown = text; root.hidden = !on; if (!on) return; root.classList.remove('dear','had','low'); root.classList.add('aside'); 
    if (run) root.replaceChildren(el('h3',{ textContent:`Oala ${run.n+1} din ${POTS.length}` }),el('p',{ textContent:run.n || run.knocks ? 'Bate, și uită-te prin dînsa la bec.' : 'Bate în dînsa, și ascultă.' }),el('footer',{},'mausu’ sau',key('W'),key('A'),key('S'),key('D'),'o întorci',key('F'),'bați',key('1'),'oală',key('2'),'ghiveci',key('Esc'),'te duci'));
    else root.replaceChildren(el('h3',{ textContent:'Oalele' }),el('p',{ textContent:'Pe înălțime, ca la grădiniță.' }),el('footer',{},key('A'),key('D'),'alegi',key('F'),'bați',key('1'),'–',key('5'),'drept',key('Esc'),'te duci'));
  }
  const aims = e => { if (e.target.tagName!=='CANVAS') return null; ray.setFromCamera(point.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera); return ray.ray; };
  const nearest = e => { const r = play?.part==='plays' && aims(e); if (!r) return -1; let best = -1, least = 0.13; ROW.forEach((pot,i)=>{ const [x,y,z] = inWorld([SHELF[pot.id],TOP+pot.h/2,SHELF_Z]), d = r.distanceToPoint(a.set(x,y,z)); if (d<least) { least = d; best = i; } }); return best; };
  if (typeof addEventListener==='function') {
    addEventListener('pointermove',e=>{ if (run?.part==='work' && run.phase==='holds' && e.target.tagName==='CANVAS') run.aim = kept([(e.clientX/innerWidth-0.5)*2.4,(e.clientY/innerHeight-0.5)*2.5]); const i = nearest(e); if (i>=0) play.pick = i; });
    addEventListener('click',e=>{ const i = nearest(e); if (i>=0) touch(i); else if (run && e.target.tagName==='CANVAS') knock(); });
  }

  return {
    get on() { return !!run && !run.free || !!play; },get held() { return did; },get near() { return share; },get state() { return run; },get row() { return play; },get hums() { return mind; },start,stop,knock,judge,begin,touch,
    get called() { return !did && !game.talking && near(DOOR,3) && ready(); },
    // What his arms do, for hero.advance().
    get act() { return run && run.holds>0.01 ? { does:'knock',at:{ small:part(now().r,0.13,0.085),hits:knuckles(run.hit),holds:glide(run.holds) } } : null; },
    offer:{ where:['quarter'],find:()=>near(DOOR,CLOSE) && ready() ? DOES : !run && !play && story.has(KNOCKED) && !!wares()?.pots && !!who() && near(PLAYS,0.7) && facing() ? TAPPING : null,act:what=>what===TAPPING ? begin() : start() },
    key(e) {
      if (play) { if (play.part!=='plays') return false; if (e.key==='Escape') { leave(); return true; } if (/^Digit[1-5]$/.test(e.code)) { if (!e.repeat) touch(+e.code.at(-1)-1); return true; } if (/^(KeyA|ArrowLeft|KeyD|ArrowRight)$/.test(e.code)) { play.pick = Math.max(0,Math.min(4,play.pick+(/A$|Left/.test(e.code) ? -1 : 1))); return true; } if (/^(KeyF|Enter|Space)$/.test(e.code)) { if (!e.repeat) touch(play.pick); return true; } return false; }
      if (!run || run.free || run.part!=='work') return false; if (e.key==='Escape') { run.quit = true; ends(); return true; } if (/^(KeyF|Enter|Space)$/.test(e.code)) { if (!e.repeat) knock(); return true; } if (e.code==='Digit1' || e.code==='Digit2') { if (!e.repeat) judge(e.code==='Digit1' ? 'pot' : 'flowers'); return true; } if (/^(Key[WASD]|Arrow)/.test(e.code)) { game.held.add(e.code); return true; } return false;
    },
    up() {},rest() {},
    // He stands before the counter, a little to the left of what he looks at.
    way(delta) {
      if (!run && !play || run?.free) return false; walker.slide = undefined; const go = (to,most,t) => headFor(walker,delta,[to],{ pace:WALK,solids:game.solids,yard:game.edges }) || t>most && !!Object.assign(walker,{ x:to.x,z:to.z,heading:to.turn });
      if (play) { if (play.stands ||= go(PLAYS,5,play.t)) { walker.speed = 0; walker.heading = turnTo(walker.heading,PLAYS.turn,5*delta); } return true; }
      if (run.part==='out') { if (go(AWAY,5,run.t)) { walker.speed = 0; run.free = true; delete walker.leg; game.held.clear(); game.turn(0,0.1); } return true; } if (run.stands ||= go(DOOR,6,run.t)) { walker.speed = 0; walker.heading = turnTo(walker.heading,DOOR.turn,5*delta); } return true;
    },
    step(delta) {
      const all = wares(); if (laid!==game.place && all?.pots) { laid = game.place; settle(all.pots,story.has(KNOCKED)); } if (!all?.pots) { if (run || play) stop(); return; } if ((run ?? play) && (game.mode!=='walk' || game.place!==(run ?? play).place || !who())) return stop(); tapping(delta); ringing(delta);
      if (play) {
        play.t += delta; play.quiet += delta; play.hit += delta; if (play.part==='come' && play.stands) { play.part = 'plays'; play.t = 0; } play.x = (play.x ?? SHELF.mi)+(SHELF[ROW[play.pick].id]-(play.x ?? SHELF.mi))*(1-Math.exp(-16*delta)); const down = play.hit<0.12 ? 1-play.hit/0.12*0.6 : Math.max(0,0.4-1.6*(play.hit-0.12)), at = ROW[play.pick]; own.visible = play.part==='plays' && share>0.5; own.position.set(play.x+0.1,TOP+at.h+0.1+0.02*(1-down),SHELF_Z+at.r+0.2); a.set(play.x,TOP+at.h*0.8+0.07*(1-down),SHELF_Z+at.r+0.018).sub(own.position).normalize(); own.quaternion.setFromUnitVectors(X,a);
        if (play.part==='thanks' && play.t>0.8 && (says(LINES.snail) && !game.remark || play.t>16)) { story.set(SNAIL); sound.settle('glass',4); leave(); }
      }
      if (run) {
        run.t += delta; const joint = hero.anchors?.leftHand, full = run.part==='work' || run.part==='come' && run.stands; run.holds = Math.max(0,Math.min(1,run.holds+(full ? 2 : -2.4)*delta)); if (joint && run.holds>0.99) { joint.updateWorldMatrix(true,false); b.set(0,-0.07,0).applyQuaternion(joint.getWorldQuaternion(q)); a.setFromMatrixPosition(joint.matrixWorld).add(b); run.hand = [a.x-STALL.x,a.y,a.z-STALL.z]; } run.eye = run.eye.map((v,i)=>v+(run.hand[i]-v)*(1-Math.exp(-3*delta)));
        if (run.part==='come') { run.said ||= says(LINES.leaves) || run.t>12; if (run.stands && run.holds===1 && run.said) { run.part = 'work'; run.t = 0; phase('comes'); game.held.clear(); } }
        else if (run.part==='work') { glow(); work(delta); }
        else if (run.part==='ends') { if (run.t>0.4 && correct(delta) && !run.paid) { const all8 = run.right===POTS.length; run.waits = (run.waits ?? 0)+delta; if (!all8 || says(LINES.right) && !game.remark || run.waits>12) pay(); } if (run.paid && (run.after = (run.after ?? 0)+delta)>0.5) { run.part = 'out'; run.t = 0; delete walker.leg; light.removeFromParent(); wet.removeFromParent(); } }
        else if (run.part==='out' && run.free) run = null;
      }
      card();
    },
    // Past his right shoulder at the pot, with the lamp behind it. Before the row from above.
    view(delta) {
      const open = !!run && ['work','ends'].includes(run.part) && !run.paid || !!play && play.part!=='come'; share = calm.matches ? +open : Math.max(0,Math.min(1,share+(open ? 1.4 : -1.6)*delta)); if (!share) return shot = null;
      if (run) { const eye = eyeOf(run.eye), ends = run.part==='ends', [x,y,z] = run.eye; shot = ends ? { eye:inWorld([0.7,1.62,1.75]),aim:inWorld([1.15,0.8,0]),fov:50 } : { eye:inWorld(eye),aim:inWorld([x+0.27,y-0.03,z]),fov:52 }; } else if (play) { shot = { eye:inWorld([0.72,1.56,0.86]),aim:inWorld([0.8,0.93,-0.16]),fov:52 }; if (share>0.5) hero.root.visible = false; }
      return shot && { ...shot,share:glide(share) };
    }
  };
  function facing() { const at = inWorld([SHELF.mi,1,SHELF_Z]), dx = at[0]-walker.x, dz = at[2]-walker.z, far = Math.hypot(dx,dz); return -(dx*Math.sin(game.yaw)+dz*Math.cos(game.yaw))/far>0.8; }
  function leave() { play = null; own.removeFromParent(); delete walker.leg; game.held.clear(); }
}
