// The chrysanthemums from the bazaar (world/flowers.js) once they are paid for: the bunch in his left hand, G that gives one of them to a neighbour without a word, the one that each of them wears from then on, and the jar on the kitchen sill.
// Which stem was given is a flag, and to whom is saved here beside it, so the flags decide: in a chapter that begins anew nobody wears one that was never given.
import * as THREE from 'three';
import { Stock } from './world/stock.js';
import { TALKS } from './world/bazaar-talk.js';
import { FREE_STEMS, STEMS, gone, jarred } from './world/stall-goods.js';
import { JAR_AT, place } from './world/flat-plan.js';
import { bunchOf, flowerMaterials, worn } from './world/flowers.js';
import { OFFER, TAKE, low } from './character/acts.js';
import { WALK, headFor, turnTo } from './walk.js';

const SAVED = 'raion-flowers-v1', GOODS = 'flowers', SHOWN = 15;
// How near one steps up, when the other hand comes and when it has the flower, when they say something, and when it is where they wear it.
const REACH = 1.9, SEATED = 2.9, STAND = 1.02, COMES = 0.45, HAS = 1.45, SAYS = 1.7, WORN = 2.35, UP = 0.7;
// How far under the flowers his fist is, and how they lean away from him.
const GRIP = 0.25, LEAN = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.32,0,0.16));
// Seconds of play until those in the jar are dry.
export const DRIES = 45*60;
// Who takes one, and what they say to it.
export const THANKS = new Map(TALKS.flowers.thanks.map(line=>[line.by ?? TALKS.flowers.name,line]));
// The stems he has: bought or given to him, and neither given away nor in the jar.
export const carried = has => STEMS.filter(s=>has(s.id) && !has(gone(s)) && !has(jarred(s)));
// Whether she adds one: he goes with an even number of them. Then it is the next of hers that he has not had.
export const evened = (has,before) => { const n = carried(has).length; return n>before && n%2===0 ? FREE_STEMS.find(s=>!has(s.id)) : undefined; };
// Whose hands are in an engine gets it behind the ear, from his hand. Everybody else takes it.
const EARED = 'Sandu', wornAt = ({ name,act }) => name===EARED ? HAS+0.1 : act==='sit car' ? HAS+0.3 : WORN;
// Who has one, by name: `to` says who got which stem.
export const wearers = (has,to) => new Map(STEMS.filter(s=>to[s.id] && has(gone(s))).map(s=>[to[s.id],s.of.tone]));
const glide = t => { const k = Math.min(1,Math.max(0,t)); return k*k*(3-2*k); };

// Where a flower is pinned to a coat, in the space of the ribs: the foremost cloth at one place on the left of the chest, and which way it looks there. Behind the ear is the same place on every head.
const CHEST = [-0.1,0.24], EAR = { at:new THREE.Vector3(-0.088,0.022,-0.004),out:new THREE.Vector3(-0.9,0.12,-0.42).normalize() };
function pinned(character) {
  const p = new THREE.Vector3(), n = new THREE.Vector3(), at = new THREE.Vector3(...CHEST,-0.13), out = new THREE.Vector3(0,0,-1), into = new THREE.Matrix4(), bone = character.anchors.chest.parent; let front = Infinity;
  character.root.traverse(o=>{
    if (!o.isSkinnedMesh || !o.visible) return; const nth = o.skeleton.bones.indexOf(bone), { position,normal } = o.geometry.attributes; if (nth<0) return; into.multiplyMatrices(o.skeleton.boneInverses[nth],o.bindMatrix);
    for (let i=0;i<position.count;i++) { p.fromBufferAttribute(position,i).applyMatrix4(into); if (Math.abs(p.x-CHEST[0])>0.03 || Math.abs(p.y-CHEST[1])>0.03 || p.z>=front) continue; front = p.z; at.copy(p); out.copy(n.fromBufferAttribute(normal,i).transformDirection(into)); }
  }); out.y = Math.max(-0.2,out.y); return { at,out:out.normalize() };
}

export function createFlowers(game,kiosks) {
  const { scene,camera,hero,walker,story,sound,store } = game, has = id => story.has(id), mine = () => carried(has), a = new THREE.Vector3(), b = new THREE.Vector3(), UPWARDS = new THREE.Vector3(0,1,0), turned = new THREE.Matrix4(), turn = new THREE.Quaternion();
  let to = {}, dry = 0, kept = 0, materials = null, can = false, holds = false, giving = null, near = null, looked = 0, bunch = null, shown = '', counted = null, given = false; const on = new Map(), hand = new THREE.Group(), before = new THREE.Group(); hand.name = 'bouquet'; hand.position.set(0.02,-0.085,0); hero.anchors.leftHand.add(hand); before.visible = false;
  try { ({ to = {},dry = 0 } = JSON.parse(store.get(SAVED)) ?? {}); } catch { /* unreadable: nobody remembers who gave it */ }
  const save = () => store.set(SAVED,JSON.stringify({ to,dry:Math.round(dry) })), paints = () => materials ??= flowerMaterials(), drop = g => { g?.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); g?.removeFromParent(); };
  const everybody = function* () { yield* game.folk.all.values(); if (game.people!==game.folk) yield* game.people.all.values(); };

  // The nearest one before him who has none yet.
  function find() {
    if (!can || giving || game.talking || game.remark || !mine().length) return null; const all = wearers(has,to); let best = null, least = Infinity;
    for (const one of game.people.all.values()) {
      const { person,here,at,runs } = one; if (!here || runs || !THANKS.has(person.name) || all.has(person.name)) continue; const dx = at.x-walker.x, dz = at.z-walker.z, far = Math.hypot(dx,dz);
      if (far<(low(person.act) ? SEATED : REACH) && far<least && Math.abs((at.height ?? 0)-(walker.height ?? 0))<0.5 && -(dx*Math.sin(game.yaw)+dz*Math.cos(game.yaw))/Math.max(far,0.01)>0.3) { best = one; least = far; }
    } return best;
  }
  function give() {
    const one = find(), stem = mine().at(-1); if (!one || !stem) return false; game.held.clear(); given = true; near = null;
    // The flower counts as given from the first moment, whatever comes between.
    to[stem.id] = one.person.name; story.set(gone(stem)); save(); const flower = bunchOf([stem.of.tone],Stock,paints()); (game.place.root ?? scene).add(flower); flower.visible = false;
    giving = { one,stem,flower,t:0,said:false,who:{ x:walker.x,z:walker.z,heading:walker.heading,speed:walker.speed,height:walker.height } }; sound.settle('cloth',2); return true;
  }
  // Steps up to whoever gets it, and looks at them.
  function way(delta) {
    if (!giving || giving.t>OFFER) return false; const { one,who } = giving, dx = walker.x-one.at.x, dz = walker.z-one.at.z, far = Math.hypot(dx,dz), { person } = one; if (giving.t<UP && !low(person.act) && far>STAND+0.2) { const k = STAND/far; headFor(who,delta,[{ x:one.at.x+dx*k,z:one.at.z+dz*k,turn:Math.atan2(dx,dz) }],{ pace:WALK,solids:game.solids,yard:game.edges }); Object.assign(walker,{ x:who.x,z:who.z,heading:who.heading,speed:who.speed,slide:undefined }); }
    else { walker.speed *= Math.exp(-9*delta); if (walker.speed<0.05) walker.speed = 0; walker.heading = turnTo(walker.heading,Math.atan2(dx,dz),6*delta); } return true;
  }
  const done = () => { if (!giving) return; const { one,flower } = giving; one.act = undefined; if (one.held?.thing) one.held.thing.visible = true; drop(flower); giving = null; };
  function hands(delta) {
    const { one,flower } = giving, { person,at,character } = one; giving.t += delta; const { t } = giving; if (!one.here) return done();
    const sits = low(person.act), takes = person.act!=='sit car' && person.name!==EARED, T = t-COMES; if (takes && T>0 && T<TAKE) one.act = sits ? person.act.split(' ')[0]+' take' : 'take'; else one.act = undefined; if (one.held?.thing) one.held.thing.visible = !one.act;
    if (!sits) at.heading = turnTo(at.heading,Math.atan2(at.x-walker.x,at.z-walker.z),6*delta);
    // From his fingers into theirs, in one small arc where the two do not quite meet.
    hero.anchors.rightHand.localToWorld(a.set(-0.02,-0.1,-0.02)); (takes ? character.anchors.rightHand.localToWorld(b.set(-0.02,-0.1,-0.02)) : person.name===EARED ? character.anchors.head.localToWorld(b.copy(EAR.at)).y -= 0.17 : b.set(...DASH)); const k = glide((t-HAS+0.25)/0.35); flower.position.lerpVectors(a,b,k); flower.position.y += 0.17+0.08*Math.sin(Math.PI*k); flower.rotation.set(0,walker.heading,0); flower.rotateX(-0.35*(1-k)+0.3*k); flower.visible = t>0.35 && t<wornAt(person);
    if (t>SAYS && !giving.said && !game.remark && !game.talking) { giving.said = true; const line = THANKS.get(person.name); game.once({ person:{ id:'flowers',name:person.name },at },{ ...line,id:'thanks '+person.name }); }
    if (t>COMES+TAKE && (giving.said || t>9)) done();
  }
  // Vasile’s goes on the dashboard, and Sandu’s behind the ear. The others wear theirs on the coat.
  const DASH = [-17.8,0.975,-16.12];
  function wearOn(one,tone) {
    const { character,person } = one, ear = person.name===EARED, { at,out } = ear ? EAR : pinned(character), g = worn(tone,Stock,paints()); a.crossVectors(UPWARDS,out).normalize(); g.quaternion.setFromRotationMatrix(turned.makeBasis(a,b.crossVectors(out,a),out)); g.position.copy(at).addScaledVector(out,0.006); if (ear) g.scale.setScalar(0.85); character.anchors[ear ? 'head' : 'chest'].add(g); return g;
  }
  function dress() {
    const all = wearers(has,to), now = new Set(); for (const one of everybody()) { const tone = all.get(one.person.name); if (!tone || giving?.one===one && giving.t<wornAt(one.person) || one.person.act==='sit car') continue; now.add(one.character); if (!on.has(one.character)) on.set(one.character,wearOn(one,tone)); }
    for (const [who,g] of on) if (!now.has(who)) { drop(g); on.delete(who); }
    // While he sits in the car he has it before him.
    const car = !game.place.root && [...game.folk.all.values()].find(o=>o.here && o.person.act==='sit car'), tone = car && all.get(car.person.name), lies = !!tone && !(giving?.one===car && giving.t<wornAt(car.person)); if (lies && !dress.car) { dress.car = bunchOf([tone],Stock,paints()); dress.car.position.set(...DASH); dress.car.rotation.set(-Math.PI/2,0,0.06); scene.add(dress.car); } if (dress.car) { if (!tone) { drop(dress.car); dress.car = null; } else dress.car.visible = lies && !game.home; }
  }
  // He goes from her stall with what he has: never with an even number.
  function leaves() {
    const at = kiosks.on && kiosks.stall?.goods===GOODS; if (at) { counted ??= mine().length; return; } if (counted===null) return; const more = evened(has,counted); counted = null; if (!more) return; if (!game.praise(GOODS,'pair')) game.cheer('Una pe deasupra!'); story.set(more.id);
  }
  function drawn(stems) {
    const key = stems.map(s=>s.id).join(); if (key===shown) return; shown = key; drop(bunch); bunch = stems.length ? bunchOf(stems.slice(-SHOWN).map(s=>s.of.tone),Stock,paints()) : null; if (bunch) { bunch.position.y = GRIP; hand.add(bunch); }
  }
  const sill = () => { const [x,z] = place(JAR_AT.a,JAR_AT.b), dx = x-walker.x, dz = z-walker.z, far = Math.hypot(dx,dz); return far<1.5 && -(dx*Math.sin(game.yaw)+dz*Math.cos(game.yaw))/far>0.75; };
  const PUT = { does:'pune florile în borcan' };
  return {
    THANKS,way,give,get near() { return near; },get given() { return given; },get many() { return mine().length; },get on() { return !!giving; },
    // What his hands do: nothing in a pocket, because in one of them are the flowers.
    get act() { return giving && giving.t<OFFER ? { does:'offer',at:giving.t } : bunch && (holds || giving) ? 'bouquet' : undefined; },
    offer:{ where:['flat'],find:()=>can && mine().length && sill() ? PUT : null,act() { const more = mine(), old = STEMS.filter(s=>has(jarred(s))).length; dry *= old/(old+more.length); sound.settle('tin',4); for (const s of more) story.set(jarred(s)); save(); } },
    step(delta,{ can:free,holds:carries }) {
      can = free; holds = carries; if (giving) hands(delta); leaves(); const stems = mine(); drawn(stems); if ((looked -= delta)<0) { looked = 0.25; dress(); } near = find();
      const { act } = hero.motion, does = act?.does ?? act?.to?.does ?? act?.to ?? act; hand.visible = does==='bouquet' || does==='offer';
      // They stand upright, however he turns his wrist.
      if (hand.visible) hand.quaternion.copy(hero.anchors.leftHand.getWorldQuaternion(turn)).invert().multiply(hero.root.getWorldQuaternion(turn)).multiply(LEAN);
      // At her buckets one holds them before oneself.
      const stall = kiosks.on && kiosks.stall?.goods===GOODS && bunch; if (stall && bunch.parent!==before) before.add(bunch); else if (!stall && bunch && bunch.parent!==hand) hand.add(bunch); before.visible = !!stall && kiosks.near>0.85; if (!stall) before.removeFromParent(); else { const { root } = game.place; if (before.parent!==root) root.add(before); before.position.set(-0.47,-0.2,-0.8).applyMatrix4(camera.matrixWorld); before.quaternion.copy(camera.quaternion); before.rotateZ(-0.12); before.rotateX(0.5); }
      const { flat } = game; if (!flat) return; const jar = STEMS.filter(s=>has(jarred(s))); if (jar.length) { dry = Math.min(DRIES,dry+delta); if ((kept += delta)>15) { kept = 0; save(); } } else dry = 0; flat.jar.show(jar.map(s=>s.of.tone),glide(dry/DRIES));
    }
  };
}
