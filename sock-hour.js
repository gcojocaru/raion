// The hour behind the socks: the history teacher has a lesson at eight, and once he has told everything, F at the end of his counter puts the player behind it. One shopper after the other holds up a sock, and its mate is somewhere in the heap: A D W S go from one to the next, F hands it over. Whoever waits too long looks at their watch, crosses their arms and is gone.
// What is plainly another sock comes back over the counter. Black for navy does not, and nobody hears of that before he is back (world/sock-plan.js). For every right pair there is a leu, once, and whoever missed some can find those on another day.
import * as THREE from 'three';
import { Stock } from './world/stock.js';
import { TALKS } from './world/bazaar-talk.js';
import { LESSON, MARK, TEN, paired } from './world/stall-goods.js';
import { AWAY, COMES, DOOR, FRONT, HEAP, IN, LAID, LEAVES, LOOKS, NEXT, SHOPPERS, WANTED, WRONG, judge, mark, nextTo, patience, roundCounter } from './world/sock-plan.js';
import { SOCK_SHAPES, hangSock } from './world/socks.js';
import { fromKiosk } from './world/kiosk-goods.js';
import { lei } from './pockets.js';
import { el } from './tools/dom.js';
import { BODY, WALK, aside, headFor, turnTo } from './walk.js';

const ID = 'bazaar-socks', LAST = '4', LINES = TALKS.socks, DOES = { does:'stai tu la ciorapi cît îi el la lecție' }, HURRY = 1.75, HELD = 0.14, LIFT = 0.07, NEAR = 0.85, SHOWS = 2.4, EDGE = 0.006;
const STEPS = { KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0],KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1] }, glide = t => t*t*(3-2*t);

export function createSockHour(game,root) {
  const { walker,story,sound,calm,hero } = game, key = textContent => el('kbd',{ textContent }), q = new THREE.Quaternion(), a = new THREE.Vector3(), done = new WeakSet(); let run = null, share = 0, held = false, near = false;
  const his = () => { const one = game.people?.all.get(ID); return one?.here ? one : null; }, told = () => story.heard(ID,LAST), missing = () => WANTED.filter(look=>!story.has(paired(look))), kiosk = () => game.place.kiosks?.find(k=>k.goods==='socks');
  // Whoever has time. While somebody talks or runs they have none.
  const free = () => SHOPPERS.map(id=>game.people.all.get(id)).filter(o=>o?.here && o.at && !o.runs && !o.act && !run?.all.some(s=>s.one===o)).sort((o,p)=>Math.hypot(o.at.x-FRONT.x,o.at.z-FRONT.z)-Math.hypot(p.at.x-FRONT.x,p.at.z-FRONT.z));
  const ready = () => !run && his() && !his().runs && told() && !done.has(game.place) && kiosk()?.wares.heap && missing().length>0 && free().length>=Math.min(3,missing().length), part = to => { run.part = to; run.t = 0; };
  const says = line => { if (story.heard(ID,line.id)) return !game.remark; if (!game.remark) game.once(run.one,line); return false; };

  // Along the way, and around whoever stands in it.
  function go(one,delta,way,pace) {
    const { at } = one, goal = way[at.leg ??= 0], solids = [...game.solids.filter(s=>s!==one.solid),{ x:walker.x,z:walker.z,r:BODY }], far = Math.hypot(goal.x-at.x,goal.z-at.z), off = far>1.4 ? aside(solids,at,goal,0.32) : 0; if (!off) return headFor(at,delta,way,{ pace,solids,yard:game.edges });
    const to = Math.atan2(at.x-goal.x,at.z-goal.z)+off, round = [...way]; round[at.leg] = { x:at.x-2*Math.sin(to),z:at.z-2*Math.cos(to) }; if (at.leg===way.length-1) round.push(goal); headFor(at,delta,round,{ pace,solids,yard:game.edges }); at.leg = Math.min(at.leg,way.length-1); return false;
  }
  function drop(g) { if (!g) return; g.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); g.removeFromParent(); }

  // --- Those who buy ---
  function call() {
    const look = run.wanted[run.all.length], one = free()[0] ?? run.all.filter(s=>s.part==='home')[0]?.one; if (!look || !one) return; const { person,at } = one, s = { one,person,look,part:'comes',t:0,left:0,sock:null,home:{ x:at.x,z:at.z,turn:person.turn },way:roundCounter(person.id) };
    one.person = { ...person,act:'stand' }; delete at.leg; one.runs = delta => moves(s,delta); run.all.push(s);
  }
  const turnOf = s => run.all.indexOf(s);
  function moves(s,delta) {
    const { one } = s, { at } = one; s.t += delta; if (!run) return;
    if (s.part==='comes') {
      const mine = turnOf(s)===run.n, to = mine ? FRONT : NEXT; if (s.to!==to) { s.to = to; s.at = false; s.t = 0; const from = s.way; if (!s.out) { s.out = true; at.leg = 0; s.goes = [...from,to]; } else { at.leg = 0; s.goes = [to]; } }
      if (!s.at) s.at = go(one,delta,s.goes,HURRY) || s.t>26 && !!Object.assign(at,{ x:to.x,z:to.z,heading:to.turn,speed:0 }); else { at.speed = 0; at.heading = turnTo(at.heading,to.turn,4*delta); if (mine) { s.part = 'front'; s.t = 0; s.left = patience(run.n); hand(s); } }
    } else if (s.part==='front') { at.speed = 0; at.heading = turnTo(at.heading,FRONT.turn,4*delta); }
    else if (s.part==='goes') { const walks = !!s.person.walk; s.goes ??= [{ x:FRONT.x-1.1,z:FRONT.z+1.1 },...s.way.slice().reverse(),s.home]; if (go(one,delta,s.goes,WALK) || walks && at.leg>0 || s.t>60) release(s); }
  }
  function release(s) { const { one,person } = s; drop(s.sock); s.sock = null; one.act = undefined; one.runs = undefined; if (one.at) delete one.at.leg; if (one.person?.id===person.id) one.person = person; s.part = 'home'; }
  const sockOf = (look,both) => { const stock = new Stock(kiosk().stock.materials,SOCK_SHAPES), g = new THREE.Group(); hangSock(stock,look,[0,0,0],[0,0,0],HELD); if (both) hangSock(stock,both,[0.012,0.004,0.022],[0,0.2,0.06],HELD); stock.build(g); g.name = 'sock in hand'; return g; };
  // They hold it up by the cuff, and then it lies on the counter, beside the heap and in the same light.
  function hand(s,both) { drop(s.sock); s.sock = sockOf(s.look,both); s.one.character.anchors.rightHand.add(s.sock); s.one.act = 'point'; s.lies = false; }
  function lay(s) { if (s.lies) return; s.lies = true; const k = kiosk(), [x,y,z] = fromKiosk(k,[LAID.x,k.top+0.01,LAID.z]); s.sock.quaternion.setFromEuler(new THREE.Euler(-Math.PI/2,0,k.turn+Math.PI-0.1,'XYZ')); s.sock.position.set(x,y,z); (game.place.root).add(s.sock); }
  function level(s) { const g = s.sock, joint = s.one.character.anchors.rightHand, body = s.one.character.root; if (!g || s.lies) return; g.quaternion.copy(joint.getWorldQuaternion(q)).invert().multiply(body.getWorldQuaternion(q)); g.position.set(-0.01,-0.095,-0.012).add(a.set(0,0.012,-0.02).applyQuaternion(g.quaternion)); }
  function leaves(s) { s.part = 'goes'; s.t = 0; s.goes = null; s.one.act = undefined; delete s.one.at.leg; run.n++; run.wait = 0.5; if (run.n>=run.wanted.length) part('ends'); else while (run.all.length<Math.min(run.n+2,run.wanted.length)) { const had = run.all.length; call(); if (run.all.length===had) break; } }

  // --- The heap ---
  // Around the chosen one is the same frame as around goods (kiosk.js), because one black sock on another does not show.
  const frame = new THREE.Group(), paint = new THREE.MeshBasicMaterial({ color:'#7dea8d',toneMapped:false }); frame.name = 'chosen sock'; for (const [x,z,w,d] of [[0,-0.128,0.186,EDGE],[0,0.128,0.186,EDGE],[-0.09,0,EDGE,0.25],[0.09,0,EDGE,0.25]]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(w,EDGE,d),paint); bar.position.set(x,0,z); frame.add(bar); }
  function frames() { const p = run?.part==='serve' && share>0.6 && run.lies[run.chosen]>=0 ? heap().places[run.chosen] : null; if (!p) return frame.removeFromParent(); if (!frame.parent) (game.place.root).add(frame); const k = run.kiosk, [x,y,z] = fromKiosk(k,[p.x,k.top+0.018+run.high[run.chosen],p.z]); frame.position.lerp(a.set(x,y,z),frame.position.distanceTo(a)>0.5 ? 1 : 0.35); frame.rotation.y = k.turn; }
  const heap = () => run.kiosk.wares.heap, list = () => run.lies.map((n,i)=>n<0 ? null : heap().places[i]);
  function show(delta) { const h = heap(); run.lies.forEach((n,i)=>{ if (n<0) return; const goal = run.part==='serve' && i===run.chosen ? LIFT : 0, now = run.high[i], next = Math.abs(goal-now)<0.0005 ? goal : now+(goal-now)*(1-Math.exp(-14*delta)); if (next===now && run.drawn) return; run.high[i] = next; h.put(n,i,next); }); run.drawn = true; }
  function pick(i) { if (i===run.chosen) return; run.chosen = i; sound.click(false); }
  function give() {
    const s = run.all[run.n]; if (s?.part!=='front') return; const n = run.lies[run.chosen]; if (n===undefined || n<0) return; const how = judge(s.look,HEAP[n]);
    if (how==='no') { s.left -= WRONG; run.shakes = 0.5; sound.tap(); game.cheer('Nu-i asta!',true); return; }
    run.given++; if (how==='right') run.right.push(s.look); else run.wrong++; heap().hide(n); run.lies[run.chosen] = -1; if (s.lies) { s.sock.removeFromParent(); } hand(s,HEAP[n]); sound.rustle(); leaves(s); s.t = 0;
    // The one next to it is at hand.
    const all = list(), from = heap().places[run.chosen]; let best = 0, least = Infinity; all.forEach((p,i)=>{ if (p && Math.hypot(p.x-from.x,p.z-from.z)<least) { least = Math.hypot(p.x-from.x,p.z-from.z); best = i; } }); run.chosen = best;
  }

  function start() {
    const one = his(), k = kiosk(); if (!ready()) return; const { person,at } = one; run = { one,person,place:game.place,kiosk:k,home:{ x:at.x,z:at.z,turn:person.turn },part:'',t:0,wanted:missing(),all:[],n:0,given:0,right:[],wrong:0,lies:k.wares.heap.order.slice(),high:k.wares.heap.order.map(()=>0),chosen:8,wait:0,drawn:false };
    done.add(game.place); held = true; one.person = { ...person,act:'stand' }; one.runs = delta => goesHis(delta); part('come'); game.held.clear(); delete walker.leg; delete at.leg;
  }
  // Everything as it was before, at once.
  function stop() {
    if (!run) return; const { one,person,all,kiosk:k } = run; for (const s of all) if (s.part!=='home') { release(s); if (s.one.at && !s.person.walk) Object.assign(s.one.at,{ x:s.home.x,z:s.home.z,heading:s.home.turn,speed:0 }); }
    one.runs = undefined; if (one.person?.id===ID) one.person = person; one.at = { x:person.x,z:person.z,heading:person.turn,speed:0,height:0,stop:0,wait:0 }; if (run.behind && game.place===run.place) Object.assign(walker,{ x:AWAY.x,z:AWAY.z,speed:0,slide:undefined }); tidy(k); run = null; frames(); delete walker.leg; share = 0; root.hidden = true;
  }
  const tidy = k => k.wares.heap?.order.forEach((n,i)=>k.wares.heap.put(n,i,0));

  // His part: away through the gate, and an hour later the same way back.
  function goesHis(delta) {
    const { one,home } = run, { at } = one;
    if (run.part==='come' && !run.said) { at.speed = 0; at.heading = turnTo(at.heading,Math.atan2(at.x-walker.x,at.z-walker.z),4*delta); }
    else if (!run.back) { if (!run.gone) run.gone = go(one,delta,LEAVES,HURRY); else at.speed = 0; }
    else if (!run.there) { run.there = go(one,delta,[...COMES,home],HURRY); }
    else { at.speed = 0; at.heading = turnTo(at.heading,Math.atan2(at.x-walker.x,at.z-walker.z),4*delta); }
  }
  // What he finds: the money for the right pairs, and a mark for all there are by now.
  function counts() {
    const fresh = run.right.filter(look=>!story.has(paired(look))); for (const look of fresh) story.set(paired(look)); if (fresh.length) { sound.jingle(); game.say(`+ ${lei(fresh.length).toLowerCase()}`); } if (!story.has(LESSON)) story.set(LESSON);
    const all = WANTED.length-missing().length; sound.pencil(); game.cheer(`${all} din ${WANTED.length}. Nota ${mark(all)}.`,all<5); const slip = all===WANTED.length ? TEN : MARK; if (!story.has(slip)) story.set(slip);
  }

  function draw() {
    root.hidden = !run || run.part!=='serve' || share<0.6; if (root.hidden) return; const now = [run.given,run.n].join(); if (root.dataset.now===now && root.firstChild) return; root.dataset.now = now; root.classList.remove('dear','had','low');
    root.replaceChildren(el('h3',{ textContent:'Caută perechea' }),el('strong',{ textContent:`Perechi: ${run.given} din ${run.wanted.length}` }),el('footer',{},key('A'),key('D'),key('W'),key('S'),'alege',key('F'),'dă-i-l',key('Esc'),'ajunge'));
  }
  const ends = () => { part('ends'); run.t = 2; for (const s of run.all) if (['comes','front'].includes(s.part)) { drop(s.sock); s.sock = null; s.part = 'goes'; s.t = 0; s.goes = null; s.one.act = undefined; delete s.one.at.leg; } };

  return {
    // `on` is until he is out from behind the counter again, `serving` while somebody may want a sock, and `held` whether he ever did it.
    get on() { return !!run && !run.out; },get serving() { return run?.part==='serve'; },get held() { return held; },get state() { return run; },get near() { return share; },start,stop,
    // Whether there is something to explain.
    get called() { return !held && !game.talking && Math.hypot(walker.x-DOOR.x,walker.z-DOOR.z)<4.5 && ready(); },
    offer:{ where:['quarter'],find:()=>Math.hypot(walker.x-DOOR.x,walker.z-DOOR.z)<NEAR && ready() && DOES,act:start },
    key(e) {
      if (!run || run.out) return false; if (e.key==='Escape' && !document.querySelector('#pockets:not([hidden]),#journal:not([hidden]),#buletin:not([hidden])')) { if (run.part!=='serve') return false; ends(); return true; } if (run.part!=='serve') return false;
      const way = STEPS[e.code]; if (way) { if (!e.repeat) pick(nextTo(list(),run.chosen,...way)); return true; } if (['KeyF','Enter','Space'].includes(e.code)) { if (!e.repeat) give(); return true; } return e.key==='Shift' || e.code==='KeyB';
    },
    // He goes behind the counter by himself, and out again.
    way(delta) {
      if (!run || run.out) return false; const go = (goals,pace) => headFor(walker,delta,goals,{ pace,solids:run.part==='come' ? game.solids : game.solids.filter(s=>s!==run.one.solid),yard:game.edges });
      if (run.part==='come') { if (!run.behind) { run.behind = go([DOOR,...IN],WALK) || run.t>9 && !!Object.assign(walker,{ x:IN[1].x,z:IN[1].z,heading:IN[1].turn,slide:undefined }); } else { walker.speed = 0; walker.heading = turnTo(walker.heading,IN[1].turn,4*delta); } }
      else if (run.part==='out') { if (go([IN[0],DOOR,AWAY],WALK) || run.t>9 && Object.assign(walker,{ x:AWAY.x,z:AWAY.z,slide:undefined })) { run.out = true; delete walker.leg; game.held.clear(); game.turn(Math.atan2(walker.x-run.home.x,walker.z-run.home.z),0.12); } } else walker.speed = 0; return true;
    },
    step(delta) {
      if (!run) return; run.t += delta; if (game.mode!=='walk' || game.place!==run.place || !run.one.here || !run.one.at) return stop(); for (const s of run.all) if (s.part!=='home' && (!s.one.here || !s.one.at)) release(s); for (const s of run.all) level(s); show(delta); frames();
      if (run.part==='come') { run.said ||= says(LINES.leaves) || run.t>14; if (run.behind && run.said) { part('serve'); game.held.clear(); call(); call(); } }
      else if (run.part==='serve') {
        run.wait -= delta; const s = run.all[run.n]; if (!s) { call(); if (!run.all[run.n] && run.t>20) ends(); return; } if (s.part==='home') { run.n++; if (run.n>=run.wanted.length) ends(); return; } if (s.part!=='front') return;
        s.left -= delta; const spent = 1-s.left/patience(run.n); if (s.t>SHOWS) { lay(s); s.one.act = spent>LOOKS[1] ? 'cross' : spent>LOOKS[0] ? 'watch' : 'stand'; }
        if (s.left<=0) { hand(s); game.cheer('N-a mai așteptat!',true); leaves(s); }
      } else if (run.part==='ends') { if (run.t>1.6) { run.back = true; delete run.one.at.leg; part('out'); } }
      else if (run.part==='out') { if (run.out && run.there) { counts(); part('mark'); } else if (run.t>40) { Object.assign(run.one.at,{ x:run.home.x,z:run.home.z }); run.there = true; } }
      else if (run.part==='mark') {
        if (run.t<1.8) return; const line = run.wrong ? LINES.some : run.wanted.length===WANTED.length && run.right.length===WANTED.length || !missing().length ? LINES.all : null; if (line && !says(line) && run.t<16) return;
        if (run.all.some(s=>s.part!=='home')) return; const { one,person,kiosk:k } = run; one.person = person; one.runs = undefined; delete one.at.leg; tidy(k); run = null;
      }
    },
    // From behind the counter, over the heap, at whoever stands there.
    view(delta) {
      const open = !!run && ['serve','ends'].includes(run.part); share = calm.matches ? +open : Math.max(0,Math.min(1,share+(open ? 1.3 : -1.6)*delta)); draw(); if (!share) return null; if (share>0.5) hero.root.visible = false; const k = run?.kiosk ?? kiosk(); if (!k) return null;
      return { eye:fromKiosk(k,[-0.58,1.72,-0.98]),aim:fromKiosk(k,[-0.66,0.98,0.42]),fov:56,share:glide(share) };
    }
  };
}
