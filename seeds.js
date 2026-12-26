// The sunflower seeds from the bazaar (world/seeds.js) once they are paid for: the cornet in his left hand, Q that eats them and X that throws a handful to the pigeons (world/flock.js), and the glass with which Lena’s grandmother fills it.
// Which cornets are empty are flags, and an empty one is a piece of newspaper (scrap.js). How much is left in the one that is open is saved here.
import * as THREE from 'three';
import { Stock } from './world/stock.js';
import { TALKS } from './world/bazaar-talk.js';
import { CORNET, bought, eaten } from './world/stall-goods.js';
import { FINE_SEEDS, GLASS, LONG, cornetMaterials, cornetOf, glassOf } from './world/seeds.js';
import { fromKiosk } from './world/kiosk-goods.js';
import { CHEW, SCOOP, STREW } from './character/acts.js';
import { pushOut } from './world/solid.js';

const SAVED = 'raion-seeds-v1', GOODS = 'seeds';
// So many mouthfuls are in a cornet, and so many of them in a handful for the birds.
export const FULL = 24, HANDFUL = 6;
// When the handful leaves his fingers, how far before him it falls, how wide it scatters, and how many seeds one sees.
const FLIES = 0.98, AHEAD = 1.75, SCATTER = 0.75, MANY = 64, KEEPS = 60;
const LEAN = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.28,0,0.1));
const cornets = CORNET.series.map((_,i)=>i+1), id = n => `${bought(CORNET)}_${n}`;
// The cornets that still have something in them, the open one first.
export const filled = has => cornets.filter(n=>has(id(n)) && !has(eaten(n)));

export function createSeeds(game,kiosks,scrap) {
  const { scene,camera,hero,walker,story,sound,store } = game, has = i => story.has(i), a = new THREE.Vector3(), q = new THREE.Quaternion(), dummy = new THREE.Object3D(), before = new THREE.Group(), hand = new THREE.Group(); hand.name = 'cornet'; hand.position.set(0.02,-0.085,0); hero.anchors.leftHand.add(hand);
  let left = FULL, of = 0, can = false, holds = false, throws = false, night = false, does = null, shown = '', cone = null, paints = null, had = null, scoop = null, glass = null, grains = null, dwell = 0, ate = false, strewn = 0;
  try { ({ left = FULL,of = 0 } = JSON.parse(store.get(SAVED)) ?? {}); } catch { /* unreadable: it is full again */ }
  const save = () => store.set(SAVED,JSON.stringify({ left,of })), materials = () => paints ??= cornetMaterials(), drop = g => { g?.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); g?.removeFromParent(); }, root = () => game.place.root ?? scene;
  const open = () => { const [n] = filled(has); if ((n ?? 0)!==of) { of = n ?? 0; left = FULL; } return n; };
  function use(much) { left = Math.max(0,left-much); if (left>0) return save(); const n = of; does = does?.does==='munch' ? null : does; sound.paper(false); of = 0; left = FULL; save(); story.set(eaten(n)); }

  function eat() {
    if (does?.does==='munch') { does = null; return true; } if (does || !can) return false;
    if (!open()) return scrap.open(); does = { does:'munch',at:0,bites:0 }; ate = true; return true;
  }
  function toss() { if (!can || does?.does==='strew' || !open()) return false; if (!throws || night) { game.cheer(throws ? 'Hulubii dorm.' : 'Nu aici.',true); return true; } does = { does:'strew',at:0,flown:false }; ate = true; return true; }
  // The handful in the air and on the ground. `gone` counts those that have been eaten.
  function fling() {
    const s = Math.sin(walker.heading), c = Math.cos(walker.heading), [x,z] = pushOut(game.solids,walker.x-AHEAD*s,walker.z-AHEAD*c,0.35), y = (walker.height ?? 0)+0.012, home = root(); hero.anchors.rightHand.localToWorld(a.set(-0.02,-0.12,-0.02));
    if (grains?.home!==home) clear(); grains ??= { home,seeds:[],mesh:null,idle:0,most:1 }; grains.seeds = grains.seeds.slice(-2*MANY); grains.idle = 0;
    for (let i=0;i<MANY;i++) { const r = SCATTER*Math.sqrt(Math.random()), w = 2*Math.PI*Math.random(), to = [x+r*Math.cos(w),y,z+r*Math.sin(w)], late = 0.09*Math.random(), long = 0.42+0.22*Math.random(); grains.seeds.push({ from:a.toArray(),to,t:-late,long,turn:6.3*Math.random(),spin:20*Math.random()-10 }); }
    // On dark asphalt only their stripes can be seen, so these are lighter than those in the paper.
    if (!grains.mesh) { const g = FINE_SEEDS.kernel(); grains.mesh = new THREE.InstancedMesh(g,materials().hull,3*MANY); grains.mesh.name = 'seeds'; grains.mesh.frustumCulled = false; grains.mesh.castShadow = false; const tone = new THREE.Color(); for (let i=0;i<3*MANY;i++) grains.mesh.setColorAt(i,tone.set(['#8f8775','#5d574c','#b9b09a'][i%3])); home.add(grains.mesh); }
    sound.scatter([x,y,z]); use(HANDFUL); strewn++; const come = game.birds?.flock.feed(x,z) ?? 0; grains.most = game.birds?.flock.meal?.left ?? 1; grains.fed = come>0; if (!come) game.cheer('Nu-i nimeni.',true);
  }
  function clear() { if (!grains) return; grains.mesh?.geometry.dispose(); grains.mesh?.dispose(); grains.mesh?.removeFromParent(); grains = null; }
  function fall(delta) {
    if (!grains) return; if (grains.home!==root()) return clear(); const meal = game.birds?.flock.meal, { seeds,mesh } = grains; grains.idle += delta;
    // What is on the ground goes as fast as they eat it, and what nobody wants is trodden into the mud.
    const lying = seeds.filter(s=>s.t>=s.long), flying = seeds.length-lying.length, keep = meal ? Math.ceil(lying.length*Math.min(1,meal.left/grains.most)) : grains.idle<(grains.fed ? 4 : KEEPS) ? lying.length : Math.max(0,lying.length-Math.ceil(40*delta));
    if (meal) grains.most = Math.max(meal.left,1e-3); for (let k=lying.length;k>keep;k--) seeds.splice(seeds.findIndex(s=>s.t>=s.long),1); if (!seeds.length && !flying) return clear();
    seeds.forEach((s,i)=>{ s.t += delta; const k = Math.min(1,Math.max(0,s.t/s.long)); dummy.position.set(...s.from.map((v,d)=>v+(s.to[d]-v)*k)); dummy.position.y += 1.2*s.long*k*(1-k); dummy.rotation.set(k<1 ? s.spin*k : 0,s.turn,k<1 ? s.spin*k*0.7 : 0); dummy.scale.setScalar(s.t<0 ? 0 : 0.0175); dummy.updateMatrix(); mesh.setMatrixAt(i,dummy.matrix); }); mesh.count = seeds.length; mesh.instanceMatrix.needsUpdate = true;
  }

  // She takes the glass out of the sack, fills it, and pours it into a cornet that he then has.
  const lady = () => { const one = game.people.all.get('bazaar-'+GOODS); return one?.here ? one : null; };
  const rests = () => { const k = game.place.kiosks?.find(k=>k.goods===GOODS); return k ? [k,fromKiosk(k,GLASS)] : null; };
  function serve(delta) {
    const at = rests(); if (!at) { if (glass) { drop(glass.empty); drop(glass.full); glass = null; } scoop = null; return; }
    if (!glass) { glass = { empty:glassOf(Stock,materials(),false),full:glassOf(Stock,materials(),true) }; root().add(glass.empty,glass.full); } const n = cornets.filter(n=>has(id(n))).length, one = lady();
    if (had!==null && n>had && kiosks.on && one) { drop(scoop?.cone); scoop = { t:0,one,cone:cornetOf(1,Stock,materials()),empty:cornetOf(0,Stock,materials()),third:n>=3 }; for (const g of [scoop.cone,scoop.empty]) { g.position.set(0.02,-0.085,0); one.character.anchors.leftHand.add(g); } one.act = undefined; } had = n;
    const [kiosk,[x,y,z]] = at; let full = false, parent = root(); if (scoop) {
      scoop.t += delta; const { t } = scoop; one && (scoop.one.act = t<SCOOP.ends ? 'sit scoop' : undefined); full = t>SCOOP.dips && t<SCOOP.pours; scoop.empty.visible = t>SCOOP.takes && t<SCOOP.pours; scoop.cone.visible = t>=SCOOP.pours && t<SCOOP.gives; for (const g of [scoop.empty,scoop.cone]) upright(g,scoop.one.character.anchors.leftHand,scoop.one.character.root,-LONG*0.55);
      if (t>SCOOP.grips && t<SCOOP.back && scoop.one.here) parent = scoop.one.character.anchors.rightHand; if (!scoop.said && t>SCOOP.gives) { scoop.said = true; if (scoop.third) game.praise(GOODS,'third'); }
      if (t>SCOOP.ends || !scoop.one.here) { scoop.one.act = undefined; drop(scoop.cone); drop(scoop.empty); scoop = null; }
    }
    for (const g of [glass.empty,glass.full]) { if (g.parent!==parent) parent.add(g); if (parent===root()) { g.position.set(x,y,z); g.rotation.set(0.16,kiosk.turn,0.1); } else { g.position.set(-0.035,-0.13,-0.03); g.rotation.set(-1.45,0,0.2); } } glass.full.visible = full; glass.empty.visible = !full;
  }
  // Upright in a hand, however the wrist is turned.
  function upright(g,joint,body,down) { g.quaternion.copy(joint.getWorldQuaternion(q)).invert().multiply(body.getWorldQuaternion(q)).multiply(LEAN); g.position.set(0.02,-0.085,0).add(a.set(0,down,0).applyQuaternion(g.quaternion)); }

  return {
    eat,toss,filled:() => filled(has),get many() { return filled(has).length; },get left() { return left; },get used() { return ate; },get busy() { return !!does; },get strewn() { return strewn; },
    // What his hands do: while he eats or throws that comes before everything else he carries, and otherwise after it.
    get act() { return does && { does:does.does,at:does.at }; },get held() { return cone && holds ? 'cornet' : undefined; },
    // `can`: his hands are free for it, standing, walking or on a bench. `throws`: there is ground before him, under the sky. `night`: the birds sleep.
    step(delta,{ can:free,holds:carries,throws:outside,night:dark }) {
      can = free; holds = carries; throws = outside; night = dark; const n = open(), { bites = 0 } = does ?? {}; serve(delta); fall(delta);
      if (does && (!free || walker.speed>2.4)) does = null;
      if (does) { does.at += delta; if (does.does==='munch') { const now = Math.floor((does.at+0.2*CHEW)/CHEW); if (now>bites) { does.bites = now; sound.crack(); use(1); } } else { if (!does.flown && does.at>FLIES) { does.flown = true; fling(); } if (does?.at>STREW) does = null; } }
      const level = n ? Math.ceil(8*left/FULL)/8 : 0, key = n ? String(level) : ''; if (key!==shown) { shown = key; drop(cone); cone = n ? cornetOf(level,Stock,materials()) : null; if (cone) hand.add(cone); }
      const { act } = hero.motion, now = act?.does ?? act?.to?.does ?? act?.to ?? act?.snack?.does ?? act; hand.visible = !!cone && ['cornet','munch','strew'].includes(now); if (hand.visible) { hand.position.set(0,0,0); upright(cone,hero.anchors.leftHand,hero.root,-LONG*0.6); }
      if (!n || !free) { dwell = 0; } else {
        // Lena knows the paper, and her grandmother counts who eats.
        const lena = holds && [...game.people.all.values()].find(o=>o.here && o.person.name==='Lena' && Math.hypot(o.at.x-walker.x,o.at.z-walker.z)<2.6 && Math.abs((o.at.height ?? 0)-(walker.height ?? 0))<0.5); dwell = lena && !game.remark && !game.talking ? dwell+delta : 0; if (dwell>0.7) { dwell = -1e9; game.once({ person:{ id:GOODS,name:'Lena' },at:lena.at },TALKS.seeds.lena); }
      }
      if (game.birds?.flock.meal?.eating>=3 && lady() && !game.remark && !game.talking && Math.hypot(lady().at.x-walker.x,lady().at.z-walker.z)<14) game.praise(GOODS,'flock');
    }
  };
}
