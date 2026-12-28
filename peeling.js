// Five apples for the man with the apples at the bazaar, who dries them for the winter: F at his counter. One takes them out of the crate, whichever one likes, and turns them against the knife so that the peel comes off in one piece. The knife goes its own way, out of the peel or into the apple, and the hand on the mouse brings it back. Where a wasp has been it jumps.
// Whoever clears a corner of the crate sees that there is something under the paper. Nobody says anything about it. The rules are in world/apple-plan.js.
import * as THREE from 'three';
import { TALKS } from './world/bazaar-talk.js';
import { LETTER as FOUND, PEELED, peeled } from './world/stall-goods.js';
import { AWAY, CRATE, DOOR, HELD, KNIFE, LETTER, MANY, MOUSE, KEYS, NAILS, STALL, TOP, TURNS, WANTED, bare, between, carve, down, inWorld, meets, next, spotOf, wage } from './world/apple-plan.js';
import { drop, inBowl, kindOf, note, noted, ribbon, settle, workApple } from './world/apples.js';
import { WALK, headFor, turnTo } from './walk.js';
import { el } from './tools/dom.js';

const ID = 'bazaar-apples', LAST = '4', LINES = TALKS.apples, CLOSE = 0.8, DOES = { does:'cureți mere' };
// Seconds: the hand goes out for an apple and comes back with it, takes the knife, hangs up a peel, a torn one falls and is eaten, and the letter comes out of the crate.
const REACH = 0.42, BRINGS = 0.5, TAKES = 0.5, HANGS = 1.5, FALLS = 0.45, EATS = 2.6, SLIPS = 1.1;
const glide = t => t*t*(3-2*t), part = (v,a,b) => Math.max(0,Math.min(1,(v-a)/(b-a))), key = textContent => el('kbd',{ textContent }), lei = n => `${n} ${n===1 ? 'leu' : 'lei'}`, mixed = (a,b,k) => a.map((v,i)=>v+(b[i]-v)*k);
// What stands in the letter, as he reads it out.
export const SAYS = ['„Dragă nene cu merele! Mulțumim. Le-am mîncat cu tătă clasa, într-o recreație.','Unu’ era cu gaură și nu l-am dat la nimeni. Ista a fost cel mai dulce.','Da’ viespile la voi mușcă? La noi nu-s viespi, la noi plouă.','Katia, clasa a 3-a B, Leningrad, 1983.”'];

export function createPeeling(game,root,torch) {
  const { walker,story,sound,hero,calm,camera } = game, tried = new WeakSet(), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), ray = new THREE.Raycaster(), point = new THREE.Vector2(), ALONG = new THREE.Vector3(1,0,0);
  let run = null, share = 0, shown = '', did = false, laid = null;
  const wares = () => game.place.kiosks?.find(k=>k.goods==='apples')?.wares, who = () => { const one = game.people?.all.get(ID); return one?.here && one.at ? one : null; }, near = (o,far) => Math.hypot(walker.x-o.x,walker.z-o.z)<far;
  const ready = () => !run && !story.has(PEELED) && !tried.has(game.place) && story.heard(ID,LAST) && !!wares()?.whole && !!who() && !who().runs, says = line => { const one = who(); if (!one || story.heard(ID,line.id)) return true; if (!game.remark) game.once(one,line); return false; };
  const holding = () => !!run && (run.presses || ['KeyF','Space','Enter'].some(c=>run.keys.has(c)));

  function start() { if (!ready()) return; settle(wares()); run = { place:game.place,all:wares(),part:'come',phase:'picks',t:0,p:0,n:0,pick:5,gone:new Set(),right:0,ends:[],keys:new Set(),push:0,holds:0,hand:[0.2,TOP+0.3,0.36],knives:0 }; did = true; tried.add(game.place); game.held.clear(); delete walker.leg; }
  function stop() { if (!run) return; const done = story.has(PEELED); if (!done && run.part!=='out') tried.delete(run.place); clean(); settle(run.all,done && { whole:run.right },story.has(FOUND)); run = null; delete walker.leg; share = 0; card(); }
  // What is under way is dropped. The peels at the edge and the apples in the bowl belong to the counter.
  function clean() { torch.lend = null; drop(run.apple); drop(run.peel); run.apple = run.peel = null; }

  const phase = to => { run.phase = to; run.p = 0; };
  function take() { if (run?.part!=='work' || run.phase!=='picks' || run.gone.has(run.pick)) return; run.takes = run.pick; run.gone.add(run.pick); phase('takes'); }
  function begins() { const i = run.takes; run.all.whole[i].visible = false; run.apple = workApple(i); run.apple.position.set(...HELD); run.all.own.add(run.apple); run.widths = noted(); run.peel = ribbon(kindOf(i),run.widths); run.all.own.add(run.peel); run.peel.visible = false; run.cut = { cut:0,at:0 }; phase('knife'); sound.click(false); }
  function turns(delta) {
    const h = run.keys, keys = (h.has('KeyD') || h.has('ArrowRight') ? 1 : 0)-(h.has('KeyA') || h.has('ArrowLeft') ? 1 : 0); run.cut.at = Math.max(-0.99,Math.min(0.99,run.cut.at+run.push)); run.push = 0; if (!holding()) return; const was = run.cut.cut, i = run.takes; run.cut = carve(run.cut,i,run.n,delta,KEYS*keys); note(run.widths,was,run.cut.cut,run.cut.at);
    if (Math.floor(14*was)!==Math.floor(14*run.cut.cut)) sound.peels(inWorld(HELD),run.cut.at); if (!run.cut.end) return; run.ends.push(run.cut.end); run.presses = false;
    if (run.cut.end==='whole') { run.right++; phase('hangs'); sound.snip(); } else { phase('breaks'); sound.rips(inWorld(HELD)); game.cheer(run.cut.end==='torn' ? 'S-a rupt. Cine rupe coaja, o mănîncă.' : 'Jumate de măr a rămas pe coajă. O mănînci tu.',true); }
  }
  // Into the bowl, whatever has become of it.
  function rolls(k) { const to = inBowl(run.n), e = glide(k); run.apple.position.set(...mixed(HELD,to,e)); run.apple.position.y += 0.1*Math.sin(Math.PI*e); if (k>=1 && !run.lies) { run.lies = true; run.all.done.push(run.apple); sound.drops(inWorld(to),0.6); } }
  function after() { run.lies = false; run.apple = run.peel = null; run.n++; if (run.n>=WANTED) return ends(); while (run.gone.has(run.pick)) run.pick = (run.pick+1)%MANY; phase('picks'); }
  function work(delta) {
    run.p += delta; const { p,all } = run, i = run.takes;
    if (run.phase==='takes') { const o = all.whole[i], k = part(p,REACH,REACH+BRINGS); if (k>0) { if (!run.has) { run.has = true; run.from = o.position.toArray(); sound.drops(run.from && inWorld(run.from),0.35); } const [x,y,z] = run.hand; o.position.set(...mixed(mixed(run.from,[x,y-0.02,z],part(k,0,0.25)),HELD,glide(part(k,0.6,1)))); o.rotation.set(o.rotation.x*(1-k),o.rotation.y,o.rotation.z*(1-k)); } if (k>=1) { run.has = false; begins(); } }
    else if (run.phase==='knife') { if (p>=TAKES) phase('peels'); }
    else if (run.phase==='peels') turns(delta);
    else if (run.phase==='hangs') { rolls(part(p,0.3,0.8)); const to = NAILS[run.right-1], [x,y,z] = run.other ?? HELD; run.peel.position.set(...mixed(mixed(run.meets,[x,y,z+0.03],glide(part(p,0,0.25))),to,glide(part(p,0.6,0.9)))); run.peel.userData.lay(TURNS,{ sway:0.09*Math.sin(5*p)*part(p,0.1,0.4)*(1-part(p,1,HANGS)) }); if (p>=HANGS) { all.peels.push(run.peel); sound.click(true); after(); } }
    // It falls on the counter, and then he has to.
    else if (run.phase==='breaks') { const k = part(p,0,FALLS)**1.8; run.peel.position.set(run.meets[0],run.meets[1]+(TOP+0.07-run.meets[1])*k,run.meets[2]); run.peel.userData.lay(run.cut.cut,{ squash:1-0.75*k }); rolls(part(p,0.1,0.8)); if (p>=0.9) phase('eats'); }
    else if (run.phase==='eats') { const k = part(p,0.55,EATS-0.35), [x,y,z] = run.hand; if (p<0.35) run.peel.position.lerp(a.set(x,y+0.01,z),1-Math.exp(-14*delta)); else run.peel.position.set(x,y+0.01,z); run.peel.userData.lay(run.cut.cut,{ less:run.cut.cut*k,sway:0.05*Math.sin(7*p) }); const bites = Math.floor(3.99*k); if (bites>(run.bites ?? 0)) { run.bites = bites; sound.chew(); } if (p>=EATS) { run.bites = 0; drop(run.peel); after(); } }
    // The knife is at the apple, or lies there and waits.
    const at = run.phase==='peels' ? 1 : run.phase==='knife' ? glide(part(p,0.12,TAKES)) : run.phase==='hangs' || run.phase==='breaks' ? 1-glide(part(p,0,0.25)) : 0; blade(at); run.at = at;
    if (run.apple && ['knife','peels'].includes(run.phase)) { const { cut } = run.cut; run.apple.userData.cut(cut); run.peel.position.set(...run.meets); run.peel.userData.lay(cut,{ sway:0.05*Math.sin(2.1*run.t)*part(cut,1,4) }); }
    // An apple under his hand stands out a little from the others.
    all.whole.forEach((o,k)=>{ if (!o.visible || run.phase==='takes' && k===i) return; const [,y] = spotOf(k), up = y+(run.phase==='picks' && k===run.pick ? 0.035 : 0); o.position.y += (up-o.position.y)*(1-Math.exp(-14*delta)); });
  }
  // From his hand to where the edge is, and out or in by as much as it has gone wrong.
  function blade(k) {
    const o = run.all.knife, at = run.cut?.at ?? 0, [mx,my,mz] = run.meets = meets(run.cut?.cut ?? 0); const deep = 0.006*at, to = b.set(mx-deep*0.75,my,mz+deep*0.66), [x,y,z] = run.hand; a.set(x,y,z); const way = to.clone().sub(a), far = way.length(), from = to.addScaledVector(way.normalize(),-Math.max(0.055,Math.min(0.11,far-0.02))); q.setFromUnitVectors(ALONG,way);
    o.position.lerpVectors(a.set(...KNIFE),from,k); o.quaternion.setFromEuler(LIES).slerp(q,k);
  }
  const LIES = new THREE.Euler(Math.PI/2,0,0.5);

  function ends(quit = false) { run.part = 'ends'; run.t = run.p = 0; run.quit = quit; run.keys.clear(); run.presses = false; if (quit && run.apple && !run.lies) { drop(run.apple); drop(run.peel); run.apple = run.peel = null; } blade(0); torch.lend = null; }
  function pay() { run.paid = true; if (!run.ends.length) { tried.delete(run.place); return; } const many = wage(run.right); story.set(PEELED); for (let k=1;k<=many;k++) story.set(peeled(k)); if (many) { game.cheer(`${run.right} din ${WANTED}. ${lei(many)}`); sound.rustle(); } else game.cheer('Nici una întreagă. Da’ sătul ești.',true); }
  // The paper: one pulls it, or leaves it.
  const sees = () => run.paid && !run.quit && bare(run.gone) && !run.left;
  function pulls() { if (run?.part!=='ends' || !sees() || run.pulled!==undefined) return; run.pulled = 0; sound.paper(true); }
  function finds(delta) {
    if (!sees()) return true; if (run.pulled===undefined) return false; run.pulled += delta; const k = glide(part(run.pulled,0,SLIPS)), { paper,letter } = run.all; paper.children.forEach((o,i)=>{ o.position.x = (i ? 1 : -1)*(CRATE.w/4+0.002+0.05*k); o.rotation.z = (i ? 1 : -1)*0.3*k; });
    letter.position.set(CRATE.at[0]-0.005+(LETTER.x-CRATE.at[0]+0.005)*k,TOP+0.0095+0.2*Math.sin(Math.PI*k)*(1-k)+0.002*k,CRATE.at[2]+0.12+(LETTER.z-CRATE.at[2]-0.12)*k); letter.scale.z = 0.25+0.75*k; letter.rotation.set(-Math.PI/2+(Math.PI/2-LETTER.lean)*k,0,0.06*(1-k),'YXZ');
    if (k<1) return false; run.asked ||= says(LINES.reads) && !game.remark || run.pulled>14; if (!run.asked) return false; run.reads ??= 0; if (run.reads<SAYS.length) return false; run.under = (run.under ?? 0)+delta; if (!says(LINES.under) || game.remark) return run.under>18; if (!story.has(FOUND)) { story.set(FOUND); sound.paper(false); } return true;
  }
  const reading = () => run?.reads!==undefined && run.reads<SAYS.length;
  function reads() { run.reads++; sound.paper(run.reads<SAYS.length); }

  function card() {
    const ask = run?.part==='ends' && sees() && run.pulled===undefined, on = share>0.6 && (run?.part==='work' || ask || reading()), text = on ? [run.part,run.n,run.phase,ask,run.reads,holding()].join() : ''; if (text===shown) return; shown = text; root.hidden = !on; if (!on) return; root.classList.remove('dear','had','low'); root.classList.add('aside'); const title = el('h3',{ textContent:`Măru’ ${run.n+1} din ${WANTED}` });
    if (reading()) root.replaceChildren(el('h3',{ textContent:'O scrisoare' }),el('p',{ textContent:SAYS[run.reads] }),el('footer',{},key('F'),run.reads<SAYS.length-1 ? 'mai departe' : 'asta-i tot'));
    else if (ask) root.replaceChildren(el('h3',{ textContent:'Lada' }),el('p',{ textContent:'Sub hîrtie îi ceva.' }),el('footer',{},key('F'),'tragi hîrtia',key('Esc'),'o lași'));
    else if (run.phase==='picks') root.replaceChildren(title,el('p',{ textContent:run.n ? `Întregi: ${run.right}.` : 'Alege-ți unu’ din ladă.' }),el('footer',{},'mausu’ sau',key('A'),key('D'),key('W'),key('S'),'alegi',key('F'),'îl iei',key('Esc'),'te duci'));
    else if (['knife','peels'].includes(run.phase)) root.replaceChildren(title,el('p',{ textContent:'Ține coaja de-o lățime. Unde a fost viespea, cuțîtu’ sare.' }),el('footer',{},'ține',key('F'),'învîrți măru’',key('A'),key('D'),'sau mausu’: cuțîtu’ afară, înăuntru'));
    else root.replaceChildren(title,el('p',{ textContent:run.phase==='eats' ? 'Cu tot cu coajă.' : '' }));
  }
  const nearest = e => { if (run?.part!=='work' || run.phase!=='picks' || e.target.tagName!=='CANVAS') return -1; ray.setFromCamera(point.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera); let best = -1, least = 0.055; for (let i=0;i<MANY;i++) { if (run.gone.has(i)) continue; const d = ray.ray.distanceToPoint(a.set(...inWorld(spotOf(i)))); if (d<least) { least = d; best = i; } } return best; };
  if (typeof addEventListener==='function') {
    // Seen from his side of the counter, out of the peel is to the left.
    addEventListener('pointermove',e=>{ if (!run) return; if (run.phase==='peels') { run.push += Math.max(-0.5,Math.min(0.5,MOUSE*(e.movementX || 0))); return; } const i = nearest(e); if (i>=0) run.pick = i; });
    addEventListener('pointerdown',e=>{ if (!run || e.target.tagName!=='CANVAS') return; const i = nearest(e); if (i>=0) { run.pick = i; take(); } else if (['knife','peels'].includes(run.phase)) run.presses = true; else if (reading()) reads(); }); addEventListener('pointerup',()=>{ if (run) run.presses = false; });
  }
  const FROM = { takes:p=>p<REACH ? ['waits','crate',p/REACH] : ['crate','over',part(p,REACH,REACH+BRINGS)],knife:p=>['over','knife',part(p,0,TAKES)],peels:()=>['knife','knife',0],hangs:p=>['knife','waits',part(p,0.1,0.6)],breaks:p=>['knife','waits',part(p,0.2,0.8)],eats:()=>['waits','waits',0],picks:()=>['waits','waits',0] };

  return {
    get on() { return !!run && !run.free; },get held() { return did; },get near() { return share; },get state() { return run; },start,stop,take,pulls,reads,push(by) { if (run) run.push += by; },press(on) { if (run) run.presses = on; },
    get called() { return !did && !game.talking && near(DOOR,3) && ready(); },
    // What his arms do, for hero.advance().
    get act() {
      if (!run || run.holds<=0.01) return null; const [from,to,k] = run.part==='work' ? FROM[run.phase](run.p) : ['waits','waits',0], eats = run.phase==='eats' && run.part==='work' ? glide(part(run.p,0.2,0.6)*(1-part(run.p,EATS-0.4,EATS))) : 0, holds = glide(run.holds);
      return { does:'peel',steady:holds,at:{ from,to,k:glide(k),pick:run.takes===undefined ? [0,0] : between(run.takes),low:part(down(run.cut?.cut ?? 0),down(0),down(TURNS)),eats,holds,hangs:run.phase==='hangs' && run.part==='work' ? glide(part(run.p,0.1,0.65)*(1-part(run.p,0.95,HANGS))) : 0,nail:(run.right-1)/(WANTED-1) } };
    },
    offer:{ where:['quarter'],find:()=>near(DOOR,CLOSE) && ready() ? DOES : null,act:()=>start() },
    key(e) {
      if (!run || run.free) return false; const go = /^(KeyF|Enter|Space)$/.test(e.code);
      if (run.part==='ends') { if (reading() && run.asked) { if (go && !e.repeat) reads(); return go || e.key==='Escape'; } if (sees() && run.pulled===undefined) { if (go && !e.repeat) pulls(); if (e.key==='Escape') run.left = true; return go || e.key==='Escape'; } return go; }
      if (run.part!=='work') return false; if (e.key==='Escape') { ends(true); return true; } if (!go && !/^(Key[WASD]|Arrow)/.test(e.code)) return false;
      if (run.phase!=='picks') { if (!(go && e.repeat)) run.keys.add(e.code); return true; } if (go) { if (!e.repeat) take(); return true; }
      // From his side everything is the other way round.
      const way = /D$|Right/.test(e.code) ? [-1,0] : /A$|Left/.test(e.code) ? [1,0] : /W$|Up/.test(e.code) ? [0,1] : [0,-1]; run.pick = next(run.pick,...way,run.gone); return true;
    },
    up(e) { run?.keys.delete(e?.code); },rest() { if (run) { run.keys.clear(); run.presses = false; } },
    way(delta) {
      if (!run || run.free) return false; walker.slide = undefined; const go = (to,most,t) => headFor(walker,delta,[to],{ pace:WALK,solids:game.solids,yard:game.edges }) || t>most && !!Object.assign(walker,{ x:to.x,z:to.z,heading:to.turn });
      if (run.part==='out') { if (go(AWAY,5,run.t)) { walker.speed = 0; run.free = true; delete walker.leg; game.held.clear(); game.turn(0,0.1); } return true; } if (run.stands ||= go(DOOR,6,run.t)) { walker.speed = 0; walker.heading = turnTo(walker.heading,DOOR.turn,5*delta); const k = 1-Math.exp(-6*delta); walker.x += (DOOR.x-walker.x)*k; walker.z += (DOOR.z-walker.z)*k; } return true;
    },
    step(delta) {
      const all = wares(); if (laid!==game.place && all?.whole) { laid = game.place; settle(all,story.has(PEELED) && { whole:Array.from({ length:5 },(_,i)=>peeled(i+1)).filter(story.has).length },story.has(FOUND)); } if (!run) return card(); if (!all?.whole || game.mode!=='walk' || game.place!==run.place || !who()) return stop();
      run.t += delta; const full = run.part==='work' || run.part==='come' && run.stands; run.holds = Math.max(0,Math.min(1,run.holds+(full ? 2 : -2.4)*delta)); for (const [name,to] of [['rightHand','hand'],['leftHand','other']]) { const joint = hero.anchors?.[name]; if (!joint) continue; joint.updateWorldMatrix(true,false); b.set(0,-0.07,0).applyQuaternion(joint.getWorldQuaternion(q)); a.setFromMatrixPosition(joint.matrixWorld).add(b); run[to] = [a.x-STALL.x,a.y,a.z-STALL.z]; }
      if (run.part==='come') { run.said ||= says(LINES.peels) || run.t>12; if (run.stands && run.holds===1 && run.said) { run.part = 'work'; run.t = 0; run.meets = meets(0); phase('picks'); game.held.clear(); } }
      else if (run.part==='work') { torch.lend = { from:inWorld([0.35,1.95,-0.75]),to:inWorld([0.12,1.05,0.34]),much:0.9*glide(run.holds),far:3.5,angle:0.5 }; work(delta); }
      else if (run.part==='ends') { if (!run.paid) { if (run.t>0.5) { run.asks = (run.asks ?? 0)+delta; if (run.right<WANTED || says(LINES.right) && !game.remark || run.asks>12) pay(); } } else if (finds(delta) && (run.after = (run.after ?? 0)+delta)>1.4) { if (story.has(FOUND)) settle(all,{ whole:run.right },true); run.part = 'out'; run.t = 0; delete walker.leg; } }
      else if (run.part==='out' && run.free) { drop(run.apple); run = null; }
      card();
    },
    // From his side: over the crate, close at the knife, or back so that one sees who eats. The peels hang on the other side.
    view(delta) {
      const open = !!run && (['work','ends'].includes(run.part) && !(run.after>0.9) || run.part==='come' && run.stands); share = calm.matches ? +open : Math.max(0,Math.min(1,share+(open ? 1.4 : -1.6)*delta)); if (!share || !run) return null;
      const letter = run.pulled>SLIPS*0.7, want = run.part==='ends' ? letter ? WAYS.letter : sees() ? WAYS.crate : WAYS.row : run.part==='come' || ['picks','takes'].includes(run.phase) ? WAYS.pick : run.phase==='eats' || run.phase==='breaks' ? WAYS.eat : WAYS.knife, side = s => [WAYS.letter,WAYS.row].indexOf(s);
      if (!run.shot || side(want)!==side(run.want)) run.shot = want; else run.shot = mix(run.shot,want,1-Math.exp(-4*delta)); run.want = want; const s = run.shot; return { eye:inWorld(s.eye),aim:inWorld(s.aim),fov:s.fov,share:glide(share) };
    }
  };
}
const mix = (a,b,k) => ({ eye:mixed(a.eye,b.eye,k),aim:mixed(a.aim,b.aim,k),fov:a.fov+(b.fov-a.fov)*k });
const WAYS = { pick:{ eye:[0.36,1.72,-0.12],aim:[0.4,0.95,0.27],fov:44 },knife:{ eye:[0.06,1.5,-0.24],aim:[0.035,1.09,0.36],fov:27 },eat:{ eye:[0.3,1.62,-0.75],aim:[0.02,1.28,0.55],fov:38 },row:{ eye:[-1.25,1.45,1.55],aim:[-0.62,0.86,0.4],fov:38 },crate:{ eye:[0.34,1.62,-0.06],aim:[0.36,0.92,0.25],fov:38 },letter:{ eye:[LETTER.x-0.035,TOP+0.115+0.36*Math.sin(LETTER.lean),LETTER.z-0.05+0.36*Math.cos(LETTER.lean)],aim:[LETTER.x-0.035,TOP+0.105,LETTER.z-0.05],fov:42 } };
