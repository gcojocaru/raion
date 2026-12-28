// The five jars of the lady with the pickles at the bazaar: F at her counter. On a sheet stands what goes into a jar, in ink what her mother-in-law wrote and in pencil what she made of it. One takes from the bowls, pours the brine on and turns the lid with the key, in circles: too little, and the jar weeps when it stands on its head, too much, and it cracks.
// About one thing the two hands on the sheet do not agree, a leaf of the cherry. It is never wrong, and nobody says anything about it, but whoever puts it in will hear something from her. What is right is in world/pickle-plan.js.
import * as THREE from 'three';
import { TALKS } from './world/bazaar-talk.js';
import { CHERRY, CLOSED, closed } from './world/stall-goods.js';
import { AWAY, BENCH, BOWLS, BREAKS, CREAKS, DOOR, HERS, JAR, JARS, KEY, MOST, NAMES, SHEET, SPOT, STALL, TOP, bowlAt, filled, further, inWorld, state, wage, wrong } from './world/pickle-plan.js';
import { COUNT, jug, level, lies, piece, put, restOf, settle, weeping } from './world/pickles.js';
import { WALK, headFor, turnTo } from './walk.js';
import { el } from './tools/dom.js';

const ID = 'bazaar-jars', LAST = '4', LINES = TALKS.jars, CLOSE = 0.8, DOES = { does:'închizi borcane' };
// Seconds: a jar flies, the hand goes to a bowl and back, a thing falls, the brine comes, a lid is fetched, and how long a jar stands on its head before one knows.
const FLIES = 0.75, REACH = 0.3, BRINGS = 0.34, RESTS = 0.28, FALLS = 0.2, POURS = 1.7, LID = 0.9, TIPS = 0.7, STANDS = 1.3, SPEED = 0.62;
const TAU = 2*Math.PI, glide = t => t*t*(3-2*t), part = (v,a,b) => Math.max(0,Math.min(1,(v-a)/(b-a))), key = textContent => el('kbd',{ textContent }), lei = n => `${n} ${n===1 ? 'leu' : 'lei'}`;

export function createPickling(game,root,torch) {
  const { walker,story,sound,hero,calm,camera } = game, tried = new WeakSet(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), ray = new THREE.Raycaster(), point = new THREE.Vector2(), mouse = { at:null };
  let run = null, share = 0, shown = '', did = false, laid = null, pitcher = null, tears = null, shot = null;
  const wares = () => game.place.kiosks?.find(k=>k.goods==='jars')?.wares, who = () => { const one = game.people?.all.get(ID); return one?.here && one.at ? one : null; }, near = (o,far) => Math.hypot(walker.x-o.x,walker.z-o.z)<far;
  const ready = () => !run && !story.has(CLOSED) && !tried.has(game.place) && story.heard(ID,LAST) && !!wares()?.jars && !!who() && !who().runs, says = line => { const one = who(); if (!one || story.heard(ID,line.id)) return true; if (!game.remark) game.once(one,line); return false; };
  const now = () => JARS[run.n], jar = () => run.all.jars[now().id], list = () => run.lists[now().id], bowl = kind => run.all.own.getObjectByName('bowl '+kind);

  function start() {
    if (!ready()) return; pitcher ??= jug(); tears ??= weeping(); wares().own.add(pitcher,tears); pitcher.visible = tears.visible = false; settle(wares(),false); run = { place:game.place,all:wares(),part:'come',phase:'comes',t:0,p:0,n:0,holds:0,said:false,lists:{},turns:{},broken:{},cried:{},pick:0,way:null,falls:[],next:[],hand:[0,TOP+0.33,0.38] }; did = true; tried.add(game.place); game.held.clear(); delete walker.leg;
  }
  function stop() { if (!run) return; if (!story.has(CLOSED) && run.part!=='out') tried.delete(run.place); clean(); settle(run.all,story.has(CLOSED),story.has(CHERRY)); run = null; delete walker.leg; share = 0; shot = null; card(); }
  function clean() { for (const f of run.falls) f.o.removeFromParent(); run.falls = []; run.has?.removeFromParent(); run.has = null; torch.lend = null; pitcher.removeFromParent(); tears.removeFromParent(); BOWLS.forEach((k,i)=>bowl(k).position.set(...bowlAt(i))); }

  // --- One jar after the other ---
  const phase = to => { run.phase = to; run.p = 0; run.from = null; }, place = ({ at,turn }) => ({ at:new THREE.Vector3(...at),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)) }), here = o => ({ at:o.position.clone(),q:o.quaternion.clone() });
  function fly(o,to,k) { run.from ??= here(o); const e = glide(k); o.position.lerpVectors(run.from.at,to.at,e).y += 0.3*Math.sin(Math.PI*e); o.quaternion.slerpQuaternions(run.from.q,to.q,e); }
  // F: his hand goes to the bowl and takes something. What is pressed while it is on its way still, up to three things, it does after that.
  function take(i = run?.pick,over = false) {
    if (!run || run.part!=='work' || run.phase!=='fills' || run.sheet) return; run.pick = i; if (run.way || run.rests!==undefined) { if (run.next.length<3) run.next.push(i); return; } const kind = BOWLS[i]; if (kind==='tomatoes' && list().includes(kind)) return game.cheer('Pătlăgele îs deja, pînă la umăr.',true); if (list().length>=MOST) return game.cheer('Nu mai încape nică.',true); run.way = { kind,t:0,left:COUNT[kind],drops:0,from:over ? 'over' : 'waits' };
  }
  function reaches(delta) {
    if (run.rests!==undefined && (run.rests += delta)>=RESTS) { delete run.rests; goOn(false); } const w = run.way; if (!w) return; const was = w.t; w.t += delta; if (was<REACH && w.t>=REACH) { run.has = piece(w.kind,list().length); run.all.own.add(run.has); }
    // Eight tomatoes fall out of one hand, one after the other.
    if (w.t>=REACH+BRINGS && (w.drops -= delta)<=0) {
      const { kind } = w, i = COUNT[kind]-w.left, o = i ? piece(kind,i+list().length) : run.has, to = lies(list(),kind,i); if (i) { run.all.own.add(o); o.position.set(run.hand[0]+0.01*(i%3-1),run.hand[1]-0.03,run.hand[2]); } run.falls.push({ o,kind,i,t:0,from:o.position.clone(),to }); run.has = null; w.drops = 0.1; if (!--w.left) { list().push(kind); run.way = null; if (!goOn(true)) run.rests = 0; }
    }
  }
  function goOn(over) { while (run.next.length && !run.way) take(run.next.shift(),over); return !!run.way; }
  function falling(delta) {
    for (const f of run.falls) { f.t += delta; const k = part(f.t,0,FALLS)**1.6, [x,y,z] = f.to.at; f.o.position.lerpVectors(f.from,a.set(SPOT[0]+x,SPOT[1]+y,SPOT[2]+z),k); f.o.rotation.set(...f.to.turn.map(v=>v*k)); if (f.t>=FALLS) { f.o.position.set(x,y,z); jar().userData.inside.add(f.o); f.done = true; sound.drops(inWorld(SPOT),f.kind==='tomatoes' ? 1 : f.kind==='garlic' || f.kind==='horseradish' ? 0.5 : 0.15); } } run.falls = run.falls.filter(f=>!f.done);
  }
  function lid() { if (!run || run.part!=='work' || run.phase!=='fills' || run.sheet || run.way || run.next.length || run.falls.length) return; if (!list().includes('tomatoes')) return game.cheer('Fără pătlăgele îi numa’ apă cu sare.',true); delete run.rests; phase('pours'); }
  const done = () => { if (run?.part==='work' && run.phase==='closes' && run.p>0.3 && run.turns[now().id]>0.4) { phase('tips'); mouse.at = null; } };
  // The key goes around. It is heavier the tighter the lid is, and one hears it before the glass goes.
  function turn(by) {
    if (!run || run.phase!=='closes' || run.part!=='work' || by<=0) return; const id = now().id, was = run.turns[id], is = Math.min(BREAKS,was+by); run.turns[id] = is; if (Math.floor(9*was)!==Math.floor(9*is)) sound.twist(inWorld(SPOT),is/BREAKS); if (is>CREAKS && Math.floor(12*was)!==Math.floor(12*is)) sound.strains(inWorld(SPOT),part(is,CREAKS,BREAKS));
    if (is>=BREAKS) { run.broken[id] = true; jar().userData.crack.visible = true; sound.cracks(inWorld(SPOT)); game.cheer('A crăpat. La 4 crapă, scrie.',true); phase('breaks'); }
  }
  function work(delta) {
    run.p += delta; const o = jar(), id = now().id; falling(delta);
    if (run.phase==='comes') { if (!run.from) { run.lists[id] ??= []; run.turns[id] ??= 0; } fly(o,place({ at:SPOT,turn:[0,0,0] }),Math.min(1,run.p/FLIES)); if (run.p>=FLIES) { phase('fills'); run.pick = 0; sound.settle('glass',0); } }
    else if (run.phase==='fills') { reaches(delta); }
    else if (run.phase==='pours') {
      if (run.p-delta===0) { sound.trickle(POURS-0.5); } const k = run.p, tip = glide(part(k,0.3,0.6))-glide(part(k,POURS-0.35,POURS-0.05)); pitcher.visible = true; const r = -1.15*tip, e = glide(part(k,0,0.3))-glide(part(k,POURS-0.1,POURS+0.2)); pitcher.userData.tip(r); const [lx,ly] = pitcher.userData.lip(r); pitcher.position.set(SPOT[0]-0.005-lx-0.2*(1-e),TOP+JAR.h+0.055-ly+0.03*(1-tip),SPOT[2]); const full = part(k,0.55,POURS-0.3); level(o,full); pitcher.userData.stream.visible = tip>0.8; if (tip>0.8) { pitcher.userData.stream.position.set(lx,ly,0); pitcher.userData.stream.scale.y = Math.max(0.02,pitcher.position.y+ly-TOP-0.01-JAR.h*0.88*full); }
      if (k>=POURS+0.2) { pitcher.visible = pitcher.userData.stream.visible = false; phase('lids'); }
    } else if (run.phase==='lids') {
      // A lid from the heap, and then the key.
      const { lid } = o.userData, k = run.p; lid.visible = k>LID*0.35; if (k<LID*0.85) { const [x,y,z] = run.hand; lid.position.set(x-SPOT[0],y-0.05-TOP,z-SPOT[2]); } else { lid.position.set(0,JAR.h,0); if (!run.pat) { run.pat = true; sound.settle('tin',2); } } const g = part(k,LID,LID+0.4), { key:tool } = run.all; tool.position.lerpVectors(a.set(...KEY),b.set(SPOT[0],TOP+JAR.h-0.022,SPOT[2]),glide(g)).y += 0.16*Math.sin(Math.PI*g); if (g>=1) { run.pat = false; phase('closes'); }
    } else if (run.phase==='closes') { const h = game.held; if (h.has('KeyD') || h.has('ArrowRight')) turn(SPEED*delta); wrench(o); }
    else if (run.phase==='breaks') { level(o,1-0.85*part(run.p,0.1,1.3)); wrench(o); if (run.p>1.5) phase('goes'); }
    else if (run.phase==='tips') {
      // Upside down above the counter, and one waits whether it weeps.
      const { key:tool } = run.all; tool.position.lerp(a.set(...KEY),1-Math.exp(-9*delta)); const up = glide(part(run.p,0,TIPS)), wet = state(run.turns[id])==='wet'; o.position.set(SPOT[0],SPOT[1]+(JAR.h+0.055)*up,SPOT[2]); o.rotation.set(Math.PI*up,0,0); const t = run.p-TIPS; tears.visible = wet && t>0.25; tears.position.set(SPOT[0],TOP,SPOT[2]); if (tears.visible) tears.userData.step(t-0.25); if (wet && !run.weeps && t>0.3) { run.weeps = true; sound.trickle(0.7); game.cheer(run.cried[id] ? 'Tot plînge.' : 'Plînge. Mai strînge.',true); } if (!wet && !run.dry && t>0.5) { run.dry = true; sound.click(true); }
      if (t>STANDS) { tears.visible = false; run.weeps = run.dry = false; if (wet && !run.cried[id]) { run.cried[id] = true; run.back = true; phase('back'); } else phase('goes'); }
    } else if (run.phase==='back') { const k = 1-glide(part(run.p,0,TIPS)); o.position.set(SPOT[0],SPOT[1]+(JAR.h+0.055)*k,SPOT[2]); o.rotation.set(Math.PI*k,0,0); if (run.p>=TIPS) { run.all.key.position.set(SPOT[0],TOP+JAR.h-0.022,SPOT[2]); phase('closes'); } }
    else if (run.phase==='goes') { const gone = run.broken[id]; run.all.key.position.lerp(a.set(...KEY),1-Math.exp(-9*delta)); fly(o,place(gone ? { at:[0.5,0.3,-0.75],turn:[0.6,0,0.4] } : restOf(id,true)),Math.min(1,run.p/FLIES)); if (run.p>=FLIES) { o.visible = !gone; sound.settle(gone ? 'tin' : 'glass',1); if (++run.n>=JARS.length) { run.n--; ends(); } else phase('comes'); } }
  }
  // Its arm is where his hand is.
  function wrench(o) { const tool = run.all.key, [x,,z] = run.hand; tool.position.set(SPOT[0],TOP+JAR.h-0.022,SPOT[2]); tool.rotation.y = Math.atan2(x-SPOT[0],z-SPOT[2]); o.userData.lid.rotation.y = -TAU*run.turns[now().id]; }
  function ends() {
    run.part = 'ends'; run.t = run.p = 0; run.sheet = false; mouse.at = null; const all = JARS.filter((j,i)=>i<run.n || i===run.n && run.phase==='goes'); run.done = all; run.right = all.filter(j=>!run.broken[j.id] && state(run.turns[j.id])==='dry' && filled(j,run.lists[j.id])).length; run.wrong = run.quit ? [] : all.filter(j=>!run.broken[j.id] && !filled(j,run.lists[j.id])); run.hers = all.find(j=>!run.broken[j.id] && run.lists[j.id].includes('cherry')) ?? null; clean();
  }
  // One word for each that is not as it should be, over that jar.
  function tell(delta) { if (run.quit || !run.wrong.length) return true; run.p -= delta; if (run.p<=0) { if (run.telling) { run.wrong.shift(); run.telling = false; run.p = 0.25; return !run.wrong.length; } const j = run.wrong[0]; run.telling = true; run.p = 2.3; game.cheer(wrong(j,run.lists[j.id]),true); sound.knock?.(); } return false; }
  function pay() { run.paid = true; if (!run.done.length) { tried.delete(run.place); settle(run.all,false); return; } const many = wage(run.right); story.set(CLOSED); for (let k=1;k<=many;k++) story.set(closed(k)); if (many) { game.cheer(`${run.right} din ${JARS.length}. ${lei(many)}`); sound.rustle(); } settle(run.all,true); }
  // She takes the one with the leaf from the row and puts it behind the others, for herself.
  function hers(delta) {
    if (!run.hers) return true; run.h = (run.h ?? 0)+delta; const o = run.all.jars[run.hers.id]; if (run.h<0.8) return false; if (run.h<0.8+FLIES) { fly(o,place({ at:HERS,turn:[0,0,0] }),part(run.h,0.8,0.8+FLIES)); return false; } if (!run.put) { run.put = true; run.from = null; settle(run.all,true,run.hers.id); sound.settle('glass',3); } if (!says(LINES.cherry) || game.remark) return run.h>18; if (!story.has(CHERRY)) { story.set(CHERRY); sound.paper(true); } return true;
  }

  function card() {
    const on = run?.part==='work' && share>0.6, id = on && now().id, text = on ? [run.n,run.phase,run.pick,list()?.length,!!run.sheet,!!run.cried[id]].join() : ''; if (text===shown) return; shown = text; root.hidden = !on; if (!on) return; root.classList.remove('dear','had','low'); root.classList.add('aside'); const title = `Borcanu’ ${run.n+1} din ${JARS.length}${now().label ? ' – '+now().label : ''}`, inside = (list() ?? []).map(k=>NAMES[k]).join(', ');
    if (run.sheet) root.replaceChildren(el('h3',{ textContent:title }),el('footer',{},key('1'),'înapoi la borcan'));
    else if (['closes','breaks'].includes(run.phase)) root.replaceChildren(el('h3',{ textContent:title }),el('p',{ textContent:run.cried[id] ? 'Încă un pic.' : 'Învîrte capacu’. Ascultă-l.' }),el('footer',{},'mausu’ în cerc sau',key('D'),'strîngi',key('F'),'îl întorci cu fundu’ în sus'));
    else if (run.phase!=='fills') root.replaceChildren(el('h3',{ textContent:title }),el('p',{ textContent:run.phase==='tips' ? 'Plînge, ori nu plînge?' : inside ? 'Înăuntru: '+inside : 'Gol.' }));
    else root.replaceChildren(el('h3',{ textContent:title }),el('p',{ textContent:inside ? 'Înăuntru: '+inside : 'Gol. Pe foaie scrie ce merge pe fund.' }),el('footer',{},'mausu’ sau',key('A'),key('D'),'alegi',key('F'),NAMES[BOWLS[run.pick]],key('1'),'foaia',key('2'),'saramura și capacu’',key('Esc'),'te duci'));
  }
  const aims = e => { if (e.target.tagName!=='CANVAS') return null; ray.setFromCamera(point.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera); return ray.ray; };
  const nearest = e => { const r = run?.part==='work' && run.phase==='fills' && !run.sheet && aims(e); if (!r) return -1; let best = -1, least = 0.085; BOWLS.forEach((_,i)=>{ const [x,y,z] = bowlAt(i), d = r.distanceToPoint(a.set(...inWorld([x,y+0.03,z]))); if (d<least) { least = d; best = i; } }); return best; };
  // Where the mouse is around the lid, as one sees it. On the screen y goes down, and so an angle that grows is the way the lid goes.
  function around(e) { const v = a.set(...inWorld([SPOT[0],TOP+JAR.h,SPOT[2]])).project(camera), x = e.clientX-(v.x+1)/2*innerWidth, y = e.clientY-(1-v.y)/2*innerHeight; if (Math.hypot(x,y)<0.03*innerHeight) return; const at = Math.atan2(y,x); if (mouse.at!==null) { let d = (at-mouse.at)/TAU; d -= Math.round(d); if (Math.abs(d)<0.24) turn(further(mouse.at,at)); } mouse.at = at; }
  if (typeof addEventListener==='function') {
    addEventListener('pointermove',e=>{ if (!run || e.target.tagName!=='CANVAS') return; if (run.phase==='closes') return around(e); const i = nearest(e); if (i>=0) run.pick = i; });
    addEventListener('click',e=>{ const i = nearest(e); if (i>=0) take(i); else if (run?.sheet && e.target.tagName==='CANVAS') run.sheet = false; });
  }

  return {
    get on() { return !!run && !run.free; },get held() { return did; },get near() { return share; },get state() { return run; },start,stop,take,lid,turn,done,
    get called() { return !did && !game.talking && near(DOOR,3) && ready(); },
    // What his arms do, for hero.advance().
    get act() {
      if (!run || run.holds<=0.01) return null; const at = { from:'waits',to:'waits',k:0,turns:0,keys:0,holds:glide(run.holds) }, w = run.way;
      if (run.part==='work') { if (run.phase==='fills' && run.rests!==undefined) Object.assign(at,{ from:'over',k:glide(run.rests/RESTS) }); else if (run.phase==='fills' && w) { const out = w.t<REACH; Object.assign(at,{ from:out ? w.from : w.kind,to:out ? w.kind : 'over',k:glide(out ? w.t/REACH : part(w.t,REACH,REACH+BRINGS)) }); } else if (run.phase==='lids') { const out = run.p<LID*0.35; Object.assign(at,{ from:out ? 'waits' : 'lids',to:out ? 'lids' : 'over',k:glide(out ? run.p/(LID*0.35) : part(run.p,LID*0.35,LID*0.85)) }); if (run.p>LID) at.keys = glide(part(run.p,LID,LID+0.4)); at.turns = run.turns[now().id]; } else if (['closes','breaks','tips','back'].includes(run.phase)) Object.assign(at,{ from:'over',to:'over',keys:run.phase==='tips' ? 1-glide(part(run.p,0,0.3)) : run.phase==='back' ? glide(part(run.p,TIPS-0.3,TIPS)) : 1,turns:run.turns[now().id] }); else if (run.phase==='goes') Object.assign(at,{ from:'over',k:glide(part(run.p,0,0.4)) }); }
      return { does:'close',at,steady:at.holds };
    },
    offer:{ where:['quarter'],find:()=>near(DOOR,CLOSE) && ready() ? DOES : null,act:()=>start() },
    key(e) {
      if (!run || run.free || run.part!=='work') return false; if (e.key==='Escape') { if (run.sheet) run.sheet = false; else { run.quit = true; if (run.phase!=='goes') run.n--; if (run.n<0) { run.n = 0; run.phase = 'none'; } else run.phase = 'goes'; ends(); } return true; }
      if (e.code==='Digit1') { if (!e.repeat && run.phase==='fills') run.sheet = !run.sheet; return true; } if (e.code==='Digit2') { if (!e.repeat) lid(); return true; }
      if (/^(KeyF|Enter|Space)$/.test(e.code)) { if (!e.repeat) { if (run.sheet) run.sheet = false; else if (run.phase==='closes') done(); else take(); } return true; }
      if (/^(Key[WASD]|Arrow)/.test(e.code)) { if (run.phase==='fills') { const col = run.pick%3, row = Math.floor(run.pick/3); if (/D$|Right/.test(e.code)) run.pick = row*3+Math.max(0,col-1); else if (/A$|Left/.test(e.code)) run.pick = row*3+Math.min(2,col+1); else run.pick = /W$|Up/.test(e.code) ? col : 3+col; } else game.held.add(e.code); return true; } return false;
    },
    up() {},rest() {},
    way(delta) {
      if (!run || run.free) return false; walker.slide = undefined; const go = (to,most,t) => headFor(walker,delta,[to],{ pace:WALK,solids:game.solids,yard:game.edges }) || t>most && !!Object.assign(walker,{ x:to.x,z:to.z,heading:to.turn });
      if (run.part==='out') { if (go(AWAY,5,run.t)) { walker.speed = 0; run.free = true; delete walker.leg; game.held.clear(); game.turn(0,0.1); } return true; } if (run.stands ||= go(DOOR,6,run.t)) { walker.speed = 0; walker.heading = turnTo(walker.heading,DOOR.turn,5*delta); const k = 1-Math.exp(-6*delta); walker.x += (DOOR.x-walker.x)*k; walker.z += (DOOR.z-walker.z)*k; } return true;
    },
    step(delta) {
      const all = wares(); if (laid!==game.place && all?.jars) { laid = game.place; settle(all,story.has(CLOSED),story.has(CHERRY)); } if (!run) return card(); if (!all?.jars || game.mode!=='walk' || game.place!==run.place || !who()) return stop();
      run.t += delta; const joint = hero.anchors?.rightHand, full = run.part==='work' || run.part==='come' && run.stands; run.holds = Math.max(0,Math.min(1,run.holds+(full ? 2 : -2.4)*delta)); if (joint) { joint.updateWorldMatrix(true,false); b.set(0,-0.07,0).applyQuaternion(joint.getWorldQuaternion(q)); a.setFromMatrixPosition(joint.matrixWorld).add(b); run.hand = [a.x-STALL.x,a.y,a.z-STALL.z]; } if (run.has) run.has.position.set(run.hand[0],run.hand[1]-0.015,run.hand[2]);
      if (run.part==='come') { run.said ||= says(LINES.leaves) || run.t>12; if (run.stands && run.holds===1 && run.said) { run.part = 'work'; run.t = 0; phase('comes'); game.held.clear(); } }
      else if (run.part==='work') { torch.lend = { from:inWorld([0.35,1.95,-0.75]),to:inWorld([0.12,0.98,0.34]),much:0.6*glide(run.holds),far:3.5,angle:0.5 }; BOWLS.forEach((k,i)=>{ const o = bowl(k), up = TOP+BENCH+(run.phase==='fills' && !run.sheet && i===run.pick ? 0.016 : 0); o.position.y += (up-o.position.y)*(1-Math.exp(-14*delta)); }); work(delta); }
      else if (run.part==='ends') { run.waits = (run.waits ?? 0)+delta; if (!run.paid) { if (run.t>0.5 && tell(delta)) { run.asks = (run.asks ?? 0)+delta; if (run.right<JARS.length || says(LINES.right) && !game.remark || run.asks>12) pay(); } } else if (hers(delta) && (run.after = (run.after ?? 0)+delta)>0.6) { run.part = 'out'; run.t = 0; delete walker.leg; } }
      else if (run.part==='out' && run.free) run = null;
      card();
    },
    // From her side, or close at the sheet, which one sees first while she speaks: a cut, for it is on the other side.
    view(delta) {
      const open = !!run && (['work','ends'].includes(run.part) && !(run.after>0) || run.part==='come' && run.stands); share = calm.matches ? +open : Math.max(0,Math.min(1,share+(open ? 1.4 : -1.6)*delta)); if (!share || !run) return shot = null; const reads = run.sheet || run.part==='come';
      const lid = ['lids','closes','breaks','tips','back'].includes(run.phase) && run.part==='work', want = run.part==='ends' ? WAYS.row : lid ? WAYS.lid : WAYS.fill; run.shot = run.shot ? mix(run.shot,want,1-Math.exp(-4*delta)) : want; const s = reads ? WAYS.sheet : run.shot, creaks = run.phase==='closes' && !calm.matches ? 0.0012*part(run.turns[now().id],CREAKS,BREAKS)*Math.sin(60*run.p) : 0;
      return shot = { eye:inWorld(s.eye.map(v=>v+creaks)),aim:inWorld(s.aim),fov:s.fov,share:glide(share) };
    }
  };
}
const mix = (a,b,k) => ({ eye:a.eye.map((v,i)=>v+(b.eye[i]-v)*k),aim:a.aim.map((v,i)=>v+(b.aim[i]-v)*k),fov:a.fov+(b.fov-a.fov)*k });
// Where one looks from: over the counter from her side, at his hands, the jar and the bowls, closer at the lid, and along the row. The sheet one reads from his side.
const WAYS = { fill:{ eye:[0.26,1.56,-0.56],aim:[0.3,0.93,0.36],fov:42 },lid:{ eye:[0.16,1.56,-0.42],aim:[0.13,1.0,0.38],fov:31 },row:{ eye:[0.16,1.62,-1.0],aim:[0.18,0.98,0.1],fov:46 },sheet:{ eye:[SHEET.x,TOP+0.132+0.44*Math.sin(SHEET.lean),SHEET.z-0.06+0.44*Math.cos(SHEET.lean)],aim:[SHEET.x,TOP+0.132,SHEET.z-0.06],fov:42 } };
