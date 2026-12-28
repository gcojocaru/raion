// What the man with the apples sells, once it is the player’s. Apples are eaten on the way: Q takes one out of the bag and bites, and the core stays in his hand until X throws it to the pigeons. Walnuts are cracked at home in the door of the kitchen, as everybody does it: F holds the door against the nut, and one lets go when it cracks. The grapes hang in the alcove and become raisins while one plays. The crate from Leningrad stands beside the bed.
// What was bought, eaten and cracked are flags. How many bites are out of the apple in his hand, and how dry the grapes are, is saved here.
import * as THREE from 'three';
import { APPLES, BITES, CRATE_HOME, GRAPES, KILO, LETTER, NUTS, NUTS_IN, appleGone, atHome, bought, nutGone } from './world/stall-goods.js';
import { CRATE_AT, GRAPES_AT, KITCHEN_DOOR as DOOR, NUT_AT, flatSolids, place } from './world/flat-plan.js';
import { apple, drop } from './world/apples.js';
import { CRUNCH, STREW } from './character/acts.js';
import { createCloseup, inWorld } from './closeup.js';
import { pushOut } from './world/solid.js';

const SAVED = 'raion-fruit-v1', part = (v,a,b) => Math.max(0,Math.min(1,(v-a)/(b-a))), glide = t => t*t*(3-2*t);
// Seconds of play until the grapes are raisins, and the wasp has been at this apple.
export const DRIES = 2400, STUNG = 3;
// The nut in the door: seconds from the first pressure to the hardest, how hard each has to be pressed, of 1, and how long one may go on after the crack.
export const PRESSES = 2.4, needs = n => [0.5,0.38,0.62,0.45,0.7,0.56][n%6], LATE = 0.34, SHOWS = 1.9;
const CRACKED = ['Întreagă! Așa o iese și la bunica.','Dulce.','Vecinu’ bate în perete.','Ista-i cu două inimi.','Ușa scîrțîie, da’ ține.','Asta-i ultima. S-a făcut și ușa mai largă.'], CRUMBS = 'Făină de nucă.';
const TASTES = [[0.12,'Proaspătă. Da’ îi pentru Anu’ Nou.'],[0.45,'Mai dulce ca ieri.'],[0.85,'Aproape stafidă.'],[2,'Stafidă. Cu sîmbure, ca viața.']];
export const tasteOf = dry => TASTES.find(([to])=>dry<to)[1];

export function createFruit(game,torch) {
  const { scene,hero,walker,story,sound,store } = game, has = id => story.has(id), here = w => has(atHome(w)), close = createCloseup(0.6), hand = new THREE.Group(), a = new THREE.Vector3(); hand.name = 'apple in hand'; hand.position.set(-0.012,-0.1,-0.022); hand.visible = false; hero.anchors.rightHand.add(hand);
  let bites = 0, dry = 0, kept = 0, does = null, can = false, holds = false, throws = false, night = false, shown = '', used = false, flies = null, nut = null, tasted = 0, lent = null;
  try { ({ bites = 0,dry = 0 } = JSON.parse(store.get(SAVED)) ?? {}); } catch { /* unreadable: nobody has bitten yet, and the grapes are fresh */ }
  const save = () => store.set(SAVED,JSON.stringify({ bites,dry:Math.round(dry) })), root = () => game.place.root ?? scene;
  // Which apple it is, counted from 1, and how many nuts are gone.
  const nth = () => { if (!has(bought(APPLES))) return 0; let n = 1; while (n<=KILO && has(appleGone(n))) n++; return n<=KILO ? n : 0; }, cracked = () => { let n = 0; while (n<NUTS_IN && has(nutGone(n+1))) n++; return n; };
  const kindOf = n => (n-1)%3, core = () => bites>=BITES;

  function eat() {
    if (does) return true; const n = nth(); if (!can || !n) return false; used = true;
    if (core()) { game.cheer('Cotoru’ îi pentru hulubi: X.',true); return true; } does = { does:'crunch',at:0,done:false }; return true;
  }
  function toss() {
    if (!can || !nth() || !core() || does?.does==='strew') return false; if (!throws || night) { game.cheer(throws ? 'Hulubii dorm.' : 'Nu aici.',true); return true; } does = { does:'strew',at:0,done:false }; return true;
  }
  const next = () => { const n = nth(); bites = 0; save(); story.set(appleGone(n)); };
  function fling() {
    const s = Math.sin(walker.heading), c = Math.cos(walker.heading), [x,z] = pushOut(game.solids,walker.x-2.6*s,walker.z-2.6*c,0.3), y = (walker.height ?? 0)+0.02, thing = apple({ kind:kindOf(nth()),bites:BITES }); drop(flies?.thing); root().add(thing); hero.anchors.rightHand.localToWorld(a.set(-0.012,-0.1,-0.022)); flies = { thing,from:a.toArray(),to:[x,y,z],t:0 }; next(); const come = game.birds?.flock.feed(x,z) ?? 0; if (!come) game.cheer('Nu-i nimeni.',true);
  }
  function mouth(delta) {
    if (flies) { flies.t += delta; const { thing,from,to,t } = flies, k = part(t,0,0.62); thing.position.set(...from.map((v,i)=>v+(to[i]-v)*k)); thing.position.y += 1.5*k*(1-k); thing.rotation.set(9*k,2,5*k); if (k===1 && !flies.lies) { flies.lies = true; sound.scatter(to); } if (t>40 || thing.parent!==root()) { drop(thing); flies = null; } }
    if (does && !can) does = null; if (does) { does.at += delta; if (does.does==='crunch') { if (!does.done && does.at>0.95) { does.done = true; bites++; save(); sound.crack(); sound.chew(); if (bites===1 && nth()===STUNG) game.cheer('Ista-i cel mușcat de viespe. Cel mai dulce.'); else if (core()) game.cheer('Numa’ cotoru’. X – la hulubi.',true); } if (does.at>CRUNCH) does = null; } else { if (!does.done && does.at>0.98) { does.done = true; fling(); } if (does?.at>STREW) does = null; } }
    // The one he has bitten into stays in his hand.
    const n = nth(), on = !!n && (does || bites>0 && holds) && !(does?.does==='strew' && does.done), key = on ? [n,bites].join() : ''; if (key!==shown) { shown = key; for (const o of [...hand.children]) drop(o); if (on) { const one = apple({ kind:kindOf(n),bites,wasp:n===STUNG && bites<BITES,fine:2 }); one.rotation.set(0.3,1.9,0.2); hand.add(one); } } hand.visible = on;
  }

  // --- At home ---
  const sees = ({ a,b },reach,much = 0.85) => { const [x,z] = place(a,b), dx = x-walker.x, dz = z-walker.z, far = Math.hypot(dx,dz); return far<reach && (far<0.3 || -(dx*Math.sin(game.yaw)+dz*Math.cos(game.yaw))/far>much); };
  const HANG = { does:'atîrnă poama în cămară',act() { dry = 0; story.set(atHome(GRAPES)); sound.settle('cloth',2); save(); } }, TASTE = { does:'guști o boabă',act() { sound.chew(); tasted++; game.cheer(tasted%6===0 ? 'Lasă și pentru Anu’ Nou.' : tasteOf(dry/DRIES)); } }, STAND = { does:'pune lada lîngă pat',act() { story.set(CRATE_HOME); sound.settle('cloth',4); } };
  const CRACK = { does:'spargi o nucă în ușă',act() { nut = { n:cracked(),t:0,press:0,down:false,part:'waits' }; sound.click(false); if (!nut.n) game.cheer('Ține F și apasă. Cînd pocnește, lasă.',true); } };
  function find() {
    if (nut || !game.flat?.fruit) return null; if (has(bought(GRAPES)) && !here(GRAPES) && sees(GRAPES_AT,1.9,0.7)) return HANG; if (here(GRAPES) && sees(GRAPES_AT,1.5,0.85)) return TASTE; if (has(LETTER) && !has(CRATE_HOME) && sees(CRATE_AT,1.7,0.8)) return STAND; if (has(bought(NUTS)) && cracked()<NUTS_IN && sees(NUT_AT,1.05,0.8)) return CRACK; return null;
  }
  // The light of the hall is over his shoulder, and so the hinge gets some of its own (torch.js).
  const LAMP = { from:inWorld([NUT_AT.a+0.5,1.1,NUT_AT.b-0.5]),to:inWorld([NUT_AT.a+0.02,0.02,NUT_AT.b]),far:3,angle:0.42 };
  const VIEW = { eye:inWorld([NUT_AT.a+0.21,NUT_AT.y+0.27,NUT_AT.b-0.29]),aim:inWorld([NUT_AT.a+0.03,NUT_AT.y,NUT_AT.b+0.01]),fov:34 };
  function door(delta) {
    const { flat } = game, f = flat.fruit; let to = DOOR.open; f.nut.visible = f.good.visible = f.bad.visible = false; if (nut) {
      nut.t += delta; const need = needs(nut.n); to = nut.part==='waits' ? DOOR.meets+(nut.t<0.35 && !nut.down ? 0.25 : 0)-0.05*nut.press : nut.part==='cracks' ? DOOR.meets-0.05-(DOOR.meets-DOOR.shuts)*part(nut.t,0,LATE) : 1.75; if (nut.part==='waits') f.nut.visible = true; else if (nut.part==='opens') (nut.whole ? f.good : f.bad).visible = true;
      if (nut.part==='waits') { const was = nut.press; nut.press = Math.max(0,Math.min(1,was+(nut.down && nut.t>0.6 ? delta/PRESSES : -2.5*delta))); if (Math.floor(9*was)<Math.floor(9*nut.press) && nut.press>need-0.24) sound.strains([f.at.x,f.at.y,f.at.z],nut.press); if (nut.press>=need) { nut.part = 'cracks'; nut.t = 0; sound.crack(); sound.nut([f.at.x,f.at.y,f.at.z]); } else { nut.most = Math.max(nut.most ?? 0,nut.press); if (nut.press===0 && nut.most>0.12) { nut.most = 0; game.cheer('Nică. Mai tare.',true); } } }
      // Whoever holds on for too long has flour.
      else if (nut.part==='cracks') { f.nut.visible = true; if (nut.down) nut.press = Math.min(1,nut.press+delta/PRESSES); if (!nut.down || nut.t>LATE) { nut.whole = !nut.down; nut.part = 'opens'; nut.t = 0; if (!nut.whole) sound.rips([f.at.x,f.at.y,f.at.z]); story.set(nutGone(nut.n+1)); game.cheer(nut.whole || nut.n===2 ? CRACKED[nut.n] : CRUMBS,!nut.whole); } }
      else { nut.press = Math.max(0,nut.press-2.5*delta); if (nut.n===2 && !nut.bangs && nut.t>0.5) { nut.bangs = true; sound.knock(); } if (nut.whole && !nut.eaten && nut.t>1.2) { nut.eaten = true; sound.chew(); } if (nut.eaten) f.good.visible = false; if (nut.t>SHOWS) { if (cracked()<NUTS_IN) nut = { n:cracked(),t:0,press:0,down:false,part:'waits' }; else nut = null; } }
    }
    const now = f.door.rotation.y; f.door.rotation.y = Math.abs(to-now)<1e-4 ? to : now+(to-now)*(1-Math.exp(-(nut ? 11 : 5)*delta));
  }
  const presses = e => /^(KeyF|Space|Enter)$/.test(e.code);
  if (typeof addEventListener==='function') { addEventListener('pointerdown',e=>{ if (nut && e.target.tagName==='CANVAS') nut.down = true; }); addEventListener('pointerup',()=>{ if (nut) nut.down = false; }); }

  return {
    eat,toss,offer:{ where:['flat'],find,act(what) { game.held.clear(); what.act(); } },view:close.view,
    get on() { return !!nut; },get near() { return close.near; },get state() { return nut; },get has() { return !!nth(); },get used() { return used; },get busy() { return !!does; },get bites() { return bites; },get dry() { return dry/DRIES; },get act() { return does ? { does:does.does,at:does.at } : undefined; },
    // The crate stands on the floor, and one walks around it.
    get solids() { return has(CRATE_HOME) ? TABLE : flatSolids; },
    key(e) { if (!nut || e.code==='KeyM') return false; if (e.key==='Escape') { nut = null; return true; } if (presses(e) && !e.repeat) nut.down = true; return true; },
    up(e) { if (nut && presses(e)) nut.down = false; },rest() { if (nut) nut.down = false; },
    step(delta,{ can:free,holds:carries,throws:open,night:dark }) {
      can = free; holds = carries; throws = open; night = dark; mouth(delta); close.step(delta,nut ? VIEW : null); if (close.k>0 && game.flat) torch.lend = lent = { ...LAMP,much:0.8*close.k }; else if (lent) { if (torch.lend===lent) torch.lend = null; lent = null; } if (here(GRAPES) && dry<DRIES) { dry = Math.min(DRIES,dry+delta); if ((kept += delta)>15) { kept = 0; save(); } }
      const { flat } = game; if (!flat?.fruit) { nut = null; return; } flat.fruit.show({ hangs:here(GRAPES),dry:dry/DRIES,stands:has(CRATE_HOME) }); door(delta);
    }
  };
}
const TABLE = (([x,z])=>[...flatSolids,{ x,z,w:0.36,d:0.19,turn:0 }])(place(CRATE_AT.a,CRATE_AT.b));
