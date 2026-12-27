// Holding the lamp for the man with the car parts at the bazaar: F at the wing of his Zhiguli. He leans over the engine from the other side and takes four things off it, and the light has to be where his hands are: the mouse moves it, or W A S D. Left in the dark for a second he stops, and drops a nut, which only shows in the light. For every part he holds out his hand, and one gives him the spanner from the wing. The one of 13 is missing (world/lamp-plan.js).
import * as THREE from 'three';
import { TALKS } from './world/bazaar-talk.js';
import { COIN, LAMP, SHOUTED, lamp as leu } from './world/stall-goods.js';
import { AWAY, BEHIND, DARK, DOOR, FINDS, GOES, HIS, HOME, NEAR, NUTS, OFF, PARTS, REACH, ROW, SPEED, STALL, WIDE, WORKS, inWorld, kept, lit, sway, tries, wage } from './world/lamp-plan.js';
import { ROLL, handLamp, toolRoll } from './world/spares.js';
import { WALK, headFor, turnTo } from './walk.js';
import { el } from './tools/dom.js';

const ID = 'bazaar-spares', LAST = '4', LINES = TALKS.spares, CLOSE = 0.75, LAMP_MUCH = 7, DOES = { does:'ții lampa' }, glide = t => t*t*(3-2*t), key = textContent => el('kbd',{ textContent }), lei = n => `${n} ${n===1 ? 'leu' : 'lei'}`, part = (v,a,b) => Math.max(0,Math.min(1,(v-a)/(b-a)));
// Where he stands to reach a bolt, in the measures of the car: at the other wing, a little to its left. His hand stops short of it by the length of the spanner.
const STANDS = -1.02, ASIDE = 0.15, SHORT = 0.18, FLIES = 0.4, TRIES = 0.95;
// Where the four lie in the end, on the newspaper beside the car: [x, y, z, turned].
const LAID = { battery:[-0.58,0.1,1.42,0.3],distributor:[-0.28,0.055,1.3,0.9],generator:[-0.02,0.08,1.45,0.5],carburettor:[0.2,0.078,1.26,-0.4] };
// What is seen while he works, and while one looks for a spanner.
const SEES = { work:{ eye:[-1.5,1.6,0.98],aim:[-1.6,0.88,-0.3],fov:50 },ask:{ eye:[-1.68,1.74,1.36],aim:[-1.68,0.93,0.08],fov:56 } };

export function createHoldLamp(game,root,torch) {
  const { walker,story,sound,hero,calm,camera } = game, tried = new WeakSet(), ray = new THREE.Raycaster(), a = new THREE.Vector3(), b = new THREE.Vector3(), X = new THREE.Vector3(1,0,0), point = new THREE.Vector2();
  let run = null, share = 0, shown = '', held = false, tools = null, light = null, nut = null, bolt = null, laid = null, asks = 0;
  const wares = () => game.place.kiosks?.find(k=>k.goods==='spares')?.wares, who = () => { const one = game.people?.all.get(ID); return one?.here && one.at ? one : null; };
  const ready = () => !run && !story.has(LAMP) && !tried.has(game.place) && story.heard(ID,LAST) && !!wares()?.car && !!who() && !who().runs, now = () => PARTS[run.n], phase = to => { run.phase = to; run.p = 0; };
  const says = line => { if (story.heard(ID,line.id)) return true; if (!game.remark) game.once(run.one,line); return false; };
  // What he has taken off lies beside the car from then on.
  function lay(all = wares()) { if (!all?.parts) return; const done = story.has(LAMP); for (const p of PARTS) { const o = all.parts[p.id]; if (done) rests(o,p); else { o.position.set(...p.at); o.rotation.set(0,0,0); } } }
  const rests = (o,p) => { const [x,y,z,t] = LAID[p.id]; o.position.set(x,y,z); o.rotation.set(p.id==='distributor' ? Math.PI/2 : 0,t,0,'YXZ'); };

  function start() {
    if (!ready()) return; const one = who(), all = wares(); tools ??= toolRoll(); light ??= handLamp(); const steel = new THREE.MeshStandardMaterial({ color:'#c9c6bc',roughness:0.25,metalness:0.6,emissive:'#fff2cf',emissiveIntensity:0 });
    nut ??= new THREE.Mesh(new THREE.CylinderGeometry(0.013,0.013,0.01,6),steel); bolt ??= new THREE.Mesh(new THREE.CylinderGeometry(0.0006,0.0006,0.009,6),new THREE.MeshStandardMaterial({ color:'#b3aea2',roughness:0.35,metalness:0.5 })); all.car.add(tools.root,light,nut,bolt); light.visible = nut.visible = bolt.visible = false; for (const o of Object.values(tools.items)) { o.position.copy(o.userData.rests); o.userData.turn ??= o.quaternion.clone(); o.quaternion.copy(o.userData.turn); }
    run = { place:game.place,all,one,part:'come',t:0,n:0,phase:'ask',p:0,j:0,dark:0,stops:0,whole:0,aim:[-1.4,-0.1],shine:[-1.4,-0.1],on:0,pick:0,high:REACH.y,hand:null,out:0,looks:0,down:0,x:PARTS[0].spots[0][0]+ASIDE,at:[ASIDE,0.55],coin:false,solids:null }; held = true; tried.add(game.place); game.held.clear(); delete walker.leg; delete one.at.leg; one.runs = move;
  }
  function stop() {
    if (!run) return; const { one,all } = run; one.runs = undefined; one.act = undefined; Object.assign(one.at,{ x:one.person.x,z:one.person.z,heading:one.person.turn,speed:0 }); delete one.at.leg; delete walker.leg; tools.root.removeFromParent(); for (const o of [light,nut,bolt]) o.removeFromParent(); torch.lend = null; if (!story.has(LAMP) && !['ends','out'].includes(run.part)) tried.delete(run.place); lay(all); run = null; share = 0; card();
  }

  // He goes round the nose of his car, bends over the other wing, and in the end comes back the same way.
  function move(delta) {
    const { one } = run, { at } = one, walk = way => { at.leg ??= 0; return headFor(at,delta,way,{ pace:WALK,solids:game.solids.filter(s=>s!==one.solid),yard:game.edges }); };
    if (run.part==='come') { one.act = undefined; run.set ||= walk(HIS) || run.t>9 && !!Object.assign(at,{ x:HIS[2].x,z:HIS[2].z,heading:HIS[2].turn }); if (run.set) at.speed = 0; return; }
    const [wx,,wz] = inWorld([run.x,0,STANDS]); run.down = Math.max(0,Math.min(1,run.down+(run.part==='work' ? 1.3 : -1.3)*delta));
    if (run.part==='work' || run.down) {
      const k = glide(run.down); at.speed = 0; at.heading = turnTo(at.heading,0,3*delta); at.x += (wx-at.x)*(1-Math.exp(-4*delta)); const z = HIS[2].z+(wz-HIS[2].z)*k; at.z += (z-at.z)*(1-Math.exp(-6*delta)); delete at.leg;
      one.act = { does:'mend',at:{ at:run.at,out:glide(run.out),looks:glide(run.looks),turns:run.turns ?? 0,down:k } }; return;
    }
    one.act = undefined; if (!run.paid && run.part==='ends') return; run.there ||= walk([HIS[1],HIS[0],{ ...HOME,turn:one.person.turn }]) || run.t>14 && !!Object.assign(at,{ x:HOME.x,z:HOME.z,heading:one.person.turn }); if (run.there) at.speed = 0;
  }

  // --- What is given to him ---
  const place = (o,[x,y,z],k) => { o.position.lerp(a.set(x,y,z),k); };
  function give(i = run.pick) {
    if (run.phase!=='ask' || run.p<0.3) return; run.pick = i; const what = ROW[i], done = tries(now().size,what,run.hand); if (what===run.hand) return;
    if (done==='gone') { sound.tap(); return game.cheer('Locu’ îi gol.',true); } if (done==='money') { sound.jingle?.(); return game.cheer('Banu’ singur nu strînge nică.',true); }
    if (done==='wedged') { run.coin = true; story.set(COIN); sound.ding?.([...inWorld(now().spots[0])],0.8); } else { back(); run.hand = what; } run.does = done; sound.click(true); phase('try');
  }
  // The one he had goes back to its place on the cloth.
  function back() { if (run.hand===null) return; const o = tools.items[run.hand]; o.position.copy(o.userData.rests); o.quaternion.copy(o.userData.turn); run.hand = null; }

  // --- The work itself ---
  function work(delta) {
    const { one } = run, p = now(), spot = p.spots[run.j], bright = lit(run.shine,spot); run.p += delta; let [out,looks,turns] = [0,0,0]; light.visible = true; run.on = Math.min(1,run.on+2*delta);
    if (run.phase==='ask') { out = looks = 1; if (run.p>0.3 && !run.asked) { run.asked = true; sound.clack(0.3); } }
    else if (run.phase==='try') {
      // It fits, or it does not: too small it does not go on, and too large it slips round.
      if (run.p>FLIES+0.25 && run.p-delta<=FLIES+0.25) sound.clack(0.35); if (run.does==='large' && run.p>FLIES+0.3) turns = Math.sin(14*run.p);
      if (run.p>FLIES+TRIES) { if (run.does==='small' || run.does==='large') { game.cheer(run.does==='small' ? 'Mică. Nu intră.' : 'Mare. Se învîrte în gol.',true); if (run.does==='small' || p.size!==13 || run.hand!==14) back(); phase('ask'); } else { if (run.does==='spoils') { sound.crack(); game.cheer('Cleștele a ros șurubu’!',true); } phase('turn'); } }
    } else if (run.phase==='turn') {
      turns = Math.sin(5*run.p); if (bright) { run.dark = Math.max(0,run.dark-2*delta); run.done = (run.done ?? 0)+delta; if (Math.floor(run.done*1.6)!==Math.floor((run.done-delta)*1.6)) sound.ratchet(0.22); } else if ((run.dark += delta)>DARK) { run.stops++; run.dark = 0; sound.ding(inWorld(NUTS[(run.stops-1)%NUTS.length]),0.9); phase('nut'); run.found = 0; }
      if (run.coin && run.j===0 && run.done>0.9) says(LINES.coin); if (run.done>WORKS) { run.done = 0; run.j++; if (run.j>=p.spots.length) { run.j = p.spots.length-1; phase('off'); back(); sound.clack(0.6); } else phase('go'); }
    } else if (run.phase==='go') { if (run.p>GOES) { run.dark = 0; phase('turn'); } }
    else if (run.phase==='nut') {
      // He looks up, and waits until somebody has found it for him.
      looks = 1; const at = NUTS[(run.stops-1)%NUTS.length]; if (!story.heard(ID,LINES.shouts.id)) says(LINES.shouts); story.set(SHOUTED); if (run.p>0.7 && lit(run.shine,at,NEAR)) run.found += delta; else run.found = Math.max(0,run.found-delta); if (run.found>FINDS) { nut.visible = false; sound.ding(inWorld(at),0.5); game.cheer('Piulița!'); phase('go'); }
    } else if (run.phase==='off') {
      const o = run.all.parts[p.id], k = glide(part(run.p,0.15,OFF)), [x,y,z] = p.at, [X2,Y2,Z2] = LAID[p.id]; o.position.set(x+(X2-x)*k,y+(Y2-y)*k+0.55*Math.sin(Math.PI*Math.min(1,1.15*k)),z+(Z2-z)*k); if (run.p>=OFF) { rests(o,p); sound.tap(); if (run.does!=='spoils') { run.whole++; game.cheer('+1 leu'); } run.asked = run.coin = false; run.does = null; run.n++; run.j = 0; if (run.n>=PARTS.length) { run.n--; return ends(); } phase('ask'); }
    }
    // His hands: on the way to the next bolt, on it, or held out.
    const s = 1-Math.exp(-7*delta), next = now().spots[run.j], goal = [ASIDE+0.03*turns,next[2]-STANDS-SHORT]; run.x += (next[0]+ASIDE-run.x)*s*0.6; run.at = [run.at[0]+(goal[0]-run.at[0])*s,run.at[1]+(goal[1]-run.at[1])*s]; run.turns = turns; run.out += (out-run.out)*s; run.looks += (looks-run.looks)*s;
    const { size } = now(); bolt.visible = !['off','nut'].includes(run.phase); bolt.position.set(...next).y -= 0.012; bolt.scale.set(size,1+size/14,size); bolt.rotation.y = run.phase==='turn' ? 0.5*(run.done ?? 0) : 0; if (run.phase==='nut') { const at = NUTS[(run.stops-1)%NUTS.length], near = Math.max(0,1-Math.hypot(run.shine[0]-at[0],run.shine[1]-at[2])/(1.6*WIDE)); nut.visible = near>0; nut.position.set(...at); nut.rotation.set(0.5,0,0.3); nut.material.emissiveIntensity = 1.6*near*(0.5+0.5*Math.sin(9*run.p))**2; }
    grip(one);
  }
  // The spanner lies between his fist and the bolt, or stands out of the fist while he holds it out. The coin is wedged beside the bolt.
  function grip(one) {
    const anchor = one.character.anchors?.rightHand; if (!anchor) return; anchor.updateWorldMatrix(true,false); const fist = run.all.car.worldToLocal(a.setFromMatrixPosition(anchor.matrixWorld)), at = now().spots[run.j]; fist.y -= 0.075; fist.z += 0.02;
    if (run.hand!==null) { const o = tools.items[run.hand], k = run.phase==='try' ? glide(part(run.p,0,FLIES)) : 1, half = run.hand==='pliers' ? 0.075 : (0.075+0.0058*run.hand)/2, on = 1-run.out; b.set(at[0],at[1]-0.006,at[2]).sub(fist); if (on<0.5 && run.phase!=='try') b.set(0.1,0.5,0.6); b.normalize(); const q = turned.setFromUnitVectors(X,b), to = run.phase==='try' || on>0.5 ? spotAt.set(at[0],at[1]-0.006,at[2]).addScaledVector(b,-half) : spotAt.copy(fist).addScaledVector(b,0.6*half); if (k<1) { o.position.lerpVectors(o.userData.rests,to,k).y += 0.12*Math.sin(Math.PI*k); o.quaternion.slerpQuaternions(o.userData.turn,q,k); } else { o.position.copy(to); o.quaternion.copy(q); } }
    const c = tools.items.coin; if (run.coin && ['try','turn','go'].includes(run.phase)) { const k = run.phase==='try' ? glide(part(run.p,0,FLIES)) : 1; c.position.lerpVectors(c.userData.rests,spotAt.set(at[0]+0.009,at[1],at[2]),k).y += 0.1*Math.sin(Math.PI*k); c.rotation.z = 1.5*k; } else { c.position.copy(c.userData.rests); c.rotation.z = 0; }
    // What one is about to give him comes up from the cloth a little.
    if (run.phase==='ask') ROW.forEach((w,i)=>{ const o = tools.items[w]; if (o && w!==run.hand) place(o,[o.userData.rests.x,o.userData.rests.y+(i===run.pick ? 0.03 : 0),o.userData.rests.z+(i===run.pick ? 0.012 : 0)],0.25); });
  }
  const turned = new THREE.Quaternion(), spotAt = new THREE.Vector3();

  function ends() { run.part = 'ends'; run.t = 0; bolt.visible = nut.visible = false; back(); }
  function pay() {
    run.paid = true; if (run.quit && !run.n) { tried.delete(run.place); return; } const many = run.quit ? run.whole : wage(run.whole,run.stops); story.set(LAMP); for (let n=1;n<=many;n++) story.set(leu(n)); for (const p of PARTS) rests(run.all.parts[p.id],p); if (many>run.whole) game.cheer('Nici n-a strigat. +1 leu'); else if (many) game.cheer(lei(many)); sound.rustle();
  }

  // The light goes where the mouse points or the keys push it, and sways because an arm gets tired. While he holds out his hand one shows him the bolt, and then looks for the spanner with it, from nearer, because the wing is higher than the engine.
  function shine(delta) {
    const h = game.held, x = +(h.has('KeyD') || h.has('ArrowRight'))-(h.has('KeyA') || h.has('ArrowLeft')), z = +(h.has('KeyS') || h.has('ArrowDown'))-(h.has('KeyW') || h.has('ArrowUp')); if (run.phase!=='ask' && (x || z)) run.aim = kept([run.aim[0]+x*SPEED*delta,run.aim[1]+z*SPEED*delta]);
    const [u,v] = calm.matches || run.phase==='ask' ? [0,0] : sway(run.t), k = 1-Math.exp(-11*delta), to = run.phase!=='ask' ? null : run.p<1 && run.hand===null ? now().spots[0] : ROLL.at(run.pick), goal = to ? [to[0],to[2]] : [run.aim[0]+u,run.aim[1]+v]; run.shine = run.shine.map((w,i)=>w+(goal[i]-w)*k); run.high += ((to ? to[1] : REACH.y)-run.high)*k;
    const [sx,sz] = run.shine, over = Math.max(0,Math.min(1,(run.high-REACH.y)/0.12)), hang = -1.06+0.35*(sx+1.4), from = [hang+over*(sx+0.27-hang),1.17+0.17*over,0.5+0.25*Math.min(0.5,sz)-0.12*over]; light.position.set(...from); light.lookAt(...inWorld([sx,run.high,sz])); torch.lend = { from:inWorld(from),to:inWorld([sx,run.high,sz]),much:LAMP_MUCH*run.on*Math.hypot(from[0]-sx,from[1]-run.high,from[2]-sz)**1.6,far:4,angle:0.27 };
  }

  function card() {
    const on = run?.part==='work' && share>0.6, asks = on && run.phase==='ask', text = on ? [run.n,asks,run.whole,asks && run.pick].join() : ''; if (text===shown) return; shown = text; root.hidden = !on; if (!on) return; root.classList.remove('dear','had','low'); root.classList.add('aside'); const w = ROW[run.pick];
    root.replaceChildren(el('h3',{ textContent:now().name }),el('strong',{ textContent:lei(run.whole) }),el('p',{ textContent:asks ? `Întinde mîna. ${typeof w==='number' ? w===13 ? '13: numai locu’' : 'Cheia de '+w : w==='coin' ? 'Un ban' : 'Cleștele'}?` : 'Lumina – unde-i sînt mînile.' }),el('footer',{},...(asks ? [key('A'),key('D'),'alegi',key('F'),'i-o dai'] : ['mausu’ sau',key('W'),key('A'),key('S'),key('D'),'miști lampa']),key('Esc'),'te duci'));
  }
  // Where the mouse points: at the engine, or at one of the things on the cloth.
  const aims = e => { if (run?.part!=='work' || e.target.tagName!=='CANVAS') return null; ray.setFromCamera(point.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera); return ray.ray; };
  const nearest = e => { const r = aims(e); if (!r || run.phase!=='ask') return -1; let best = -1, least = 0.075; ROW.forEach((_,i)=>{ const d = r.distanceToPoint(a.set(...inWorld(ROLL.at(i)))); if (d<least) { least = d; best = i; } }); return best; };
  const choose = i => { if (i===run.pick) return; run.pick = i; sound.tap(); };
  if (typeof addEventListener==='function') {
    addEventListener('pointermove',e=>{ const r = aims(e); if (!r) return; if (run.phase==='ask') { const n = nearest(e); if (n>=0) choose(n); } const far = (REACH.y-r.origin.y)/r.direction.y; if (far>0) { r.at(far,a); run.aim = kept([STALL.x-a.x,STALL.z-a.z-BEHIND]); } });
    addEventListener('click',e=>{ const n = nearest(e); if (n>=0) { choose(n); give(n); } });
  }

  return {
    get on() { return !!run && !run.free; },get held() { return held; },get near() { return share; },get state() { return run; },start,stop,give,lay,
    get called() { return !held && !game.talking && Math.hypot(walker.x-DOOR.x,walker.z-DOOR.z)<3.5 && ready(); },
    offer:{ where:['quarter'],find:()=>Math.hypot(walker.x-DOOR.x,walker.z-DOOR.z)<CLOSE && ready() && DOES,act:start },
    key(e) {
      if (!run || run.free) return false; if (run.part!=='work') return false; if (e.key==='Escape') { run.quit = true; ends(); return true; } if (run.phase!=='ask') return false;
      if (/^(KeyA|ArrowLeft|KeyD|ArrowRight)$/.test(e.code)) { choose((run.pick+(/A$|Left/.test(e.code) ? ROW.length-1 : 1))%ROW.length); return true; } if (/^(KeyF|Enter|Space)$/.test(e.code)) { if (!e.repeat) give(); return true; } if (/^Digit[1-8]$/.test(e.code)) { choose(+e.code.at(-1)-1); return true; } return false;
    },
    up() {},rest() {},
    // He stands at the wing with the lamp, and a step away from it afterwards.
    way(delta) {
      if (!run || run.free) return false; walker.slide = undefined; const go = to => headFor(walker,delta,[to],{ pace:WALK,solids:game.solids,yard:game.edges });
      if (run.part==='come') { run.stands ||= go(DOOR) || run.t>7 && !!Object.assign(walker,{ x:DOOR.x,z:DOOR.z,heading:DOOR.turn }); if (run.stands) { walker.speed = 0; walker.heading = turnTo(walker.heading,DOOR.turn,4*delta); } } else if (run.part==='out') { if (go(AWAY) && Math.cos(walker.heading-AWAY.turn)>0.98 || run.t>6) { run.free = true; delete walker.leg; game.held.clear(); game.turn(Math.atan2(walker.x-HOME.x,walker.z-HOME.z),0.12); } } else walker.speed = 0; return true;
    },
    step(delta) {
      if (laid!==game.place && wares()?.parts) { laid = game.place; lay(); } if (!run) return; run.t += delta; if (game.mode!=='walk' || game.place!==run.place || !run.one.here || !run.one.at) return stop();
      if (run.part==='come') { run.said ||= says(LINES.leaves) || run.t>14; if (run.set && run.stands && run.said) { run.part = 'work'; run.t = 0; phase('ask'); game.held.clear(); sound.click(true); } }
      else if (run.part==='work') { shine(delta); work(delta); }
      else if (run.part==='ends') { run.on = Math.max(0,run.on-3*delta); if (torch.lend) torch.lend = { ...torch.lend,much:Math.min(torch.lend.much,LAMP_MUCH*run.on) }; if (!run.on) { torch.lend = null; light.visible = false; } if (run.t>0.9) { const sorry = !run.quit && story.has(SHOUTED); if (!run.paid && (!sorry || says(LINES.sorry) && !game.remark || run.t>14)) pay(); if (run.paid && run.t>1.4) { run.part = 'out'; run.t = 0; delete walker.leg; tools.root.removeFromParent(); torch.lend = null; } } }
      else if (run.part==='out' && run.there && run.free) { const { one } = run; one.runs = undefined; one.act = undefined; delete one.at.leg; for (const o of [light,nut,bolt]) o.removeFromParent(); run = null; } card();
    },
    // Over the wing, at the engine and at him behind it, and a little back while one looks for a spanner.
    view(delta) {
      const open = !!run && ['work','ends'].includes(run.part) && !run.paid; share = calm.matches ? +open : Math.max(0,Math.min(1,share+(open ? 1.3 : -1.6)*delta)); if (!share) return null; if (share>0.5) hero.root.visible = false; asks = calm.matches ? +(run?.phase==='ask') : Math.max(0,Math.min(1,asks+(run?.part==='work' && run.phase==='ask' ? 1.8 : -1.8)*delta)); const k = glide(asks), mix = (p,q) => p.map((v,i)=>v+(q[i]-v)*k); return { eye:inWorld(mix(SEES.work.eye,SEES.ask.eye)),aim:inWorld(mix(SEES.work.aim,SEES.ask.aim)),fov:SEES.work.fov+(SEES.ask.fov-SEES.work.fov)*k,share:glide(share) };
    }
  };
}
