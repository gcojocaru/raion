// Twenty heads of cabbage for a canteen: F at the man with the cabbages. He throws them over the counter, and one has to stand where they come down and close his arms at the right moment. They come faster and faster, some two at a time, and one is a pumpkin, which one has to hold on to. What falls rolls away to the neighbours. The rules are in world/cabbage-plan.js.
import * as THREE from 'three';
import { TALKS } from './world/bazaar-talk.js';
import { ANSWERED, CAUGHT, caught } from './world/stall-goods.js';
import { AWAY, DOOR, FROM, HANDS, HEAVY, MANY, MOUSE, PACE, SIDE, STALL, START, THROWS, flight, inWorld, meets, rests, spotOf, wage } from './world/cabbage-plan.js';
import { settle, thrown } from './world/cabbages.js';
import { WALK, headFor, turnTo } from './walk.js';
import { el } from './tools/dom.js';

const ID = 'bazaar-cabbage', LAST = '3', LINES = TALKS.cabbage, CLOSE = 0.8, DOES = { does:'prinzi verze' };
// Seconds: he lifts one before he throws it, it goes on into the crate, and it falls and rolls.
const LIFTS = 0.72, STOWS = 0.55, FALLS = 0.34, ROLLS = 1.5;
const glide = t => t*t*(3-2*t), part = (v,a,b) => Math.max(0,Math.min(1,(v-a)/(b-a))), mixed = (a,b,k) => a.map((v,i)=>v+(b[i]-v)*k), key = textContent => el('kbd',{ textContent }), lei = n => `${n} ${n===1 ? 'leu' : 'lei'}`;
const DOWN = ['Jos. S-a dus la vecina.','Încă una pe drum.','Asta amu-i salată.','Tanti de la murături o pune la butoi.'], RIGHT = { 5:'Cinci.',10:'Jumate de borș.',15:'Mai îs cinci.' };
// Over the shoulder of the man who throws, so that one sees where each goes, and at the end what is in the crate.
export const VIEW = { eye:[0.42,2.18,-2.05],aim:[0.27,0.98,1.3],fov:47 }, CRATE = { eye:[2.75,1.62,2.75],aim:[0.62,0.7,0.55],fov:42 };

export function createCatching(game,root,torch) {
  const { walker,story,sound,hero,calm } = game, tried = new WeakSet(), a = new THREE.Vector3(), b = new THREE.Vector3(); let run = null, share = 0, shown = '', did = false, laid = null;
  const wares = () => game.place.kiosks?.find(k=>k.goods==='cabbage')?.wares, who = () => { const one = game.people?.all.get(ID); return one?.here && one.at ? one : null; }, near = (o,far) => Math.hypot(walker.x-o.x,walker.z-o.z)<far;
  const ready = () => !run && !story.has(CAUGHT) && !tried.has(game.place) && story.heard(ID,LAST) && !!wares()?.own && !!who() && !who().runs, says = line => { const one = who(); if (!one || story.heard(ID,line.id)) return true; if (!game.remark) game.once(one,line); return false; };
  // How many lie in the crate when one comes back another time, by what one got for them.
  const inCrate = () => [0,8,13,17,18,MANY][[1,2,3,4,5].filter(n=>story.has(caught(n))).length];

  function start() { if (!ready()) return; settle(wares()); run = { place:game.place,all:wares(),part:'come',t:0,x:0,want:0,v:0,holds:0,right:0,down:0,row:0,since:99,shut:0,pressed:false,keys:new Set(),heads:[],next:0 }; did = true; tried.add(game.place); game.held.clear(); delete walker.leg; }
  function release() { const one = who(); if (one && run?.acts) one.act = undefined; }
  function stop() { if (!run) return; const done = story.has(CAUGHT); torch.lend = null; if (!done && run.part!=='out') tried.delete(run.place); release(); settle(run.all,done ? run.right : 0,story.has(ANSWERED)); run = null; delete walker.leg; share = 0; card(); }
  function closes(on) { if (!run) return; if (on && !run.pressed && run.part==='work' && !run.stows && !run.has) run.since = 0; run.pressed = on; }
  // Between the two hands of somebody, as the stall sees it, or where they should be.
  function hands(anchors,ahead,or) { const r = anchors?.rightHand, l = anchors?.leftHand; if (!r || !l) return or; r.updateWorldMatrix(true,false); l.updateWorldMatrix(true,false); a.setFromMatrixPosition(r.matrixWorld).add(b.setFromMatrixPosition(l.matrixWorld)).multiplyScalar(0.5); return [a.x-STALL.x,a.y-0.02,a.z-STALL.z+ahead]; }

  function lost(o,why) {
    const side = o.g.position.x<run.x+0.02 ? -1 : 1, n = run.down++; run.row = 0; Object.assign(o,{ state:'down',s:0,from:o.g.position.toArray(),to:[o.g.position.x+side*(why==='past' ? 0.1 : 0.25),0.1,why==='past' ? 2.05 : 1.75],rest:rests(run.sides?.[side] ?? 0,side) }); (run.sides ??= {})[side] = (run.sides[side] ?? 0)+1;
    game.cheer(o.heavy ? 'Bostanu’! Pe picior.' : why==='early' ? 'Prea devreme.' : DOWN[Math.min(n,DOWN.length-1)] ?? '',true);
  }
  function takes(o) { o.state = 'has'; o.s = 0; run.has = o; run.right++; run.row++; sound.catches(o.heavy); if (!o.heavy && RIGHT[run.right]) game.cheer(RIGHT[run.right]); }
  function heads(delta) {
    const one = who(); while (run.next<MANY && run.t>=THROWS[run.next].at-LIFTS) { const i = run.next++, g = thrown(i), o = { ...THROWS[i],i,g,state:'lifts',t:0 }; run.all.own.add(g); run.all.lies.push(g); run.heads.push(o); if (o.heavy) game.cheer('Bostan! Ține F.'); }
    let act = null; for (const o of run.heads) {
      const t = run.t-o.at, g = o.g;
      if (o.state==='lifts') { const k = part(t,-LIFTS,-0.32), out = part(t,-0.3,0); act = { shut:1,side:1-glide(k),out:glide(out),heavy:o.heavy ? 1 : 0 }; g.visible = t>-LIFTS+0.12; const at = hands(one?.character?.anchors,0.05,FROM); g.position.set(...mixed(at,FROM,glide(part(t,-0.12,0)))); g.rotation.set(0.4,o.i*2,0.2); if (t>=0) { o.state = 'flies'; sound.throws(inWorld(FROM)); } }
      else if (o.state==='flies') { g.position.set(...flight(o,Math.min(1.12,t/o.fly))); g.rotation.x += (o.heavy ? 3 : 6)*delta; g.rotation.z += 1.5*delta; const what = meets(o,t,o.x-run.x,run.has || run.stows ? 99 : run.since); if (what==='caught') takes(o); else if (what) lost(o,what); if (t<0.34) act ??= { shut:1-part(t,0,0.1),side:0,out:1-glide(part(t,0.08,0.34)),holds:1 }; }
      else if (o.state==='has') { o.s += delta; const at = hands(hero.anchors,-0.05,[run.x,HANDS.y,HANDS.z]), k = part(o.s,0,0.1); g.position.set(...mixed(g.position.toArray(),at,k)); if (!o.heavy && o.s>0.1 || o.s>HEAVY) { o.state = 'stows'; o.s = 0; run.stows = o; run.has = null; if (o.heavy) game.cheer('L-ai ținut!'); } else if (o.heavy && !run.pressed) { run.has = null; run.right--; lost(o,'late'); } }
      else if (o.state==='stows') { o.s += delta; const k = part(o.s,0.16,STOWS), to = spotOf(o.nth ??= run.stowed = (run.stowed ?? -1)+1); if (k===0) { o.from = g.position.toArray(); g.position.set(...hands(hero.anchors,-0.05,o.from)); } else { g.position.set(...mixed(o.from,to,k)); g.position.y += 0.35*4*k*(1-k)*(1-0.4*k); g.rotation.z -= 4*delta; } if (k>=1) { o.state = 'lies'; g.position.set(...to); sound.lands(inWorld(to)); } if (o.s>0.34 && run.stows===o) run.stows = null; }
      // It falls, jumps twice, and rolls away along the street.
      else if (o.state==='down') { o.s += delta; if (o.s<FALLS) { const k = part(o.s,0,FALLS); g.position.set(...mixed(o.from,o.to,k)); g.position.y = o.from[1]+(o.to[1]-o.from[1])*k*k; } else { if (!o.hit) { o.hit = true; sound.lands(inWorld(o.to),true); } const s = part(o.s,FALLS,FALLS+ROLLS), k = 1-(1-s)**2, x = g.position.x; g.position.set(...mixed(o.to,o.rest,k)); g.position.y = 0.1+0.16*Math.abs(Math.sin(Math.PI*2.5*Math.min(1,s*1.6)))*Math.max(0,1-1.6*s)**1.5; g.rotation.z -= (g.position.x-x)/0.11; if (s>=1) o.state = 'lies'; } }
    }
    if (one && one.character) { run.throws = Math.max(0,Math.min(1,(run.throws ?? 0)+(act ? 5 : -3)*delta)); if (act) run.last = act; one.act = run.throws>0.01 && run.last ? { does:'catch',steady:1,at:{ ...run.last,holds:glide(run.throws) } } : undefined; run.acts = true; }
  }
  function moves(delta) {
    // Seen from the other side of the counter, right is left.
    const h = run.keys, keys = (h.has('KeyA') || h.has('ArrowLeft') ? 1 : 0)-(h.has('KeyD') || h.has('ArrowRight') ? 1 : 0); if (keys) run.want = run.x+keys*0.2; run.want = Math.max(-SIDE,Math.min(SIDE,run.want)); const was = run.x, off = run.want-run.x, most = PACE*delta*(run.has?.heavy ? 0.25 : 1); run.x += Math.max(-most,Math.min(most,off*(1-Math.exp(-16*delta)))); run.v += ((run.x-was)/Math.max(delta,1e-4)-run.v)*(1-Math.exp(-14*delta));
    run.since += delta; const shut = run.has || run.stows ? 1 : run.since<0.5 ? Math.min(1,run.since/0.09) : 0; run.shut += (shut-run.shut)*(1-Math.exp(-22*delta));
  }

  function pay() { run.paid = true; if (!run.next) { tried.delete(run.place); return; } const many = wage(run.right); story.set(CAUGHT); for (let k=1;k<=many;k++) story.set(caught(k)); if (many) { game.cheer(`${run.right} din ${MANY}. ${lei(many)}`); sound.rustle(); } else game.cheer('Cantina o să facă salată de pe jos.',true); }
  const ends = () => { run.part = 'ends'; run.t = 0; run.keys.clear(); run.pressed = false; run.since = 99; };

  function card() {
    const on = share>0.6 && run?.part==='work', text = on ? [run.next,run.right,run.has?.heavy].join() : ''; if (text===shown) return; shown = text; root.hidden = !on; if (!on) return; root.classList.remove('dear','had','low'); root.classList.add('aside');
    root.replaceChildren(el('h3',{ textContent:`Varza ${Math.max(1,run.next)} din ${MANY}` }),el('p',{ textContent:run.has?.heavy ? 'Ține! Îi bostan.' : run.down ? `Prinse: ${run.right}. Pe jos: ${run.down}.` : run.right ? `Prinse: ${run.right}.` : 'Stai unde cade, și strînge brațele cînd ajunge.' }),el('footer',{},'mausu’ sau',key('A'),key('D'),'te muți',key('F'),'strîngi',key('Esc'),'te duci'));
  }
  if (typeof addEventListener==='function') {
    addEventListener('pointermove',e=>{ if (run?.part==='work') run.want = Math.max(-SIDE,Math.min(SIDE,run.want-Math.max(-0.4,Math.min(0.4,MOUSE*(e.movementX || 0))))); });
    addEventListener('pointerdown',e=>{ if (run && e.target.tagName==='CANVAS') closes(true); }); addEventListener('pointerup',()=>closes(false));
  }

  return {
    get on() { return !!run && !run.free; },get held() { return did; },get near() { return 0; },get state() { return run; },start,stop,closes,move(to) { if (run) run.want = to; },
    get called() { return !did && !game.talking && near(DOOR,3) && ready(); },
    // What his arms do, for hero.advance().
    get act() {
      if (!run || run.holds<=0.01) return null; const o = run.stows, side = o ? glide(part(o.s,0,0.18))*(1-glide(part(o.s,0.24,0.5))) : 0; run.side = (run.side ?? 0)+(side-(run.side ?? 0))*0.5; return { does:'catch',steady:glide(run.holds)*0.8,at:{ shut:run.shut*(1-0.5*side),side:run.side,out:0,heavy:run.has?.heavy ? 1 : 0,holds:glide(run.holds) } };
    },
    offer:{ where:['quarter'],find:()=>near(DOOR,CLOSE) && ready() ? DOES : null,act:()=>start() },
    key(e) { if (!run || run.free) return false; const go = /^(KeyF|Enter|Space)$/.test(e.code); if (run.part!=='work') return go; if (e.key==='Escape') { ends(); return true; } if (go) { if (!e.repeat) closes(true); return true; } if (!/^(Key[WASD]|Arrow)/.test(e.code)) return false; run.keys.add(e.code); return true; },
    up(e) { if (!run) return; run.keys.delete(e?.code); if (/^(KeyF|Enter|Space)$/.test(e?.code)) closes(false); },rest() { if (run) { run.keys.clear(); closes(false); } },
    way(delta) {
      if (!run || run.free) return false; walker.slide = undefined; const go = (to,most,t) => headFor(walker,delta,[to],{ pace:WALK,solids:game.solids,yard:game.edges }) || t>most && !!Object.assign(walker,{ x:to.x,z:to.z,heading:to.turn });
      if (run.part==='out') { if (go(AWAY,4,run.t)) { walker.speed = 0; run.free = true; delete walker.leg; game.held.clear(); game.turn(0,0.1); } return true; }
      if (run.part==='work') { const v = Math.max(-1,Math.min(1,run.v/1.4)); Object.assign(walker,{ x:STALL.x+run.x,z:START.z,speed:Math.abs(run.v)<0.12 ? 0 : 0.7*Math.abs(run.v) }); walker.heading = turnTo(walker.heading,START.turn-0.5*v,9*delta); return true; }
      if (run.stands ||= go(START,6,run.t)) { walker.speed = 0; walker.heading = turnTo(walker.heading,START.turn,5*delta); const k = 1-Math.exp(-6*delta), x = run.part==='ends' ? STALL.x+run.x : START.x; walker.x += (x-walker.x)*k; walker.z += (START.z-walker.z)*k; } return true;
    },
    step(delta) {
      const all = wares(); if (laid!==game.place && all?.own) { laid = game.place; settle(all,story.has(CAUGHT) ? inCrate() : 0,story.has(ANSWERED)); } if (!run) return card(); if (!all?.own || game.mode!=='walk' || game.place!==run.place || !who()) return stop();
      run.t += delta; torch.lend = share>0 ? { from:inWorld([0.9,2.6,0.3]),to:inWorld([0,1.05,1.6]),much:0.8*glide(share),far:5,angle:0.6 } : null; run.holds = Math.max(0,Math.min(1,run.holds+(run.part==='work' || run.part==='come' && run.stands ? 2.4 : -2)*delta));
      if (run.part==='come') { run.said ||= says(LINES.catches) || run.t>12; if (run.stands && run.holds===1 && run.said) { run.part = 'work'; run.t = 0; game.held.clear(); } }
      else if (run.part==='work') { moves(delta); heads(delta); if (run.next===MANY && run.heads.every(o=>o.state==='lies')) ends(); }
      else if (run.part==='ends') {
        // What is still in the air when somebody leaves comes down by itself.
        for (const o of run.heads) if (['lifts','flies','has','stows'].includes(o.state)) { o.g.visible = false; if (o.state==='has') run.right--; o.state = 'lies'; } run.shut *= 0.8; const one = who(); if (one.act && (run.throws = (run.throws ?? 0)-3*delta)<=0) one.act = undefined; else if (one.act) one.act = { does:'catch',steady:1,at:{ ...run.last,holds:glide(Math.max(0,run.throws)) } };
        if (!run.paid) { if (run.t>0.5) { run.asks = (run.asks ?? 0)+delta; if (run.right<MANY || says(LINES.right) && !game.remark || run.asks>12) pay(); } } else if ((run.after = (run.after ?? 0)+delta)>1.5) { release(); run.part = 'out'; run.t = 0; delete walker.leg; }
      } else if (run.part==='out' && run.free) { torch.lend = null; run = null; }
      card();
    },
    view(delta) { const open = !!run && (run.part==='come' && run.stands || ['work','ends'].includes(run.part) && !(run.after>1.2)); share = calm.matches ? +open : Math.max(0,Math.min(1,share+(open ? 1.4 : -1.6)*delta)); if (!share || !run) return null; const { eye,aim,fov } = run.paid && run.next ? CRATE : VIEW; return { eye:inWorld(eye),aim:inWorld(aim),fov,share:glide(share) }; }
  };
}
