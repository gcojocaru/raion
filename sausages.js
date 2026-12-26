// What the man with the sausages sells (world/sausages.js), once it is in the player’s hand: a piece from the tip of his knife, a hot sausage on its paper with Q for each bite, the old man in the smoke who breaks his bread for whoever feeds him, the smoked ring on its nail in the kitchen, and the slice of it that the cat of the shop has never seen.
// What was bought, cut, eaten and given are flags. How much is left of the hot one and of the bread, and how warm it still is, is saved here.
import * as THREE from 'three';
import { Stock } from './world/stock.js';
import { TALKS } from './world/bazaar-talk.js';
import { ATE_BREAD, FED, HOT, REPAID, RING, SLICED, TASTES, atHome, ateHot, ateSlice, bought, catSlice, hotOnes, sliced, slices, tasted } from './world/stall-goods.js';
import { BITES, KNIFE, LIES, allSausage, halfOf, knifeOf, loafOf, paperOf, servedOf, sliceOf, wurstOf } from './world/sausages.js';
import { ringNear } from './world/flat-plan.js';
import { SCALES, SLICE_AT } from './world/shop-plan.js';
import { fromKiosk } from './world/kiosk-goods.js';
import { createPuffs } from './world/breath.js';
import { BITE, CHEW, OFFER, SHARE, SPEAR, TAKE } from './character/acts.js';
import { WALK, headFor, turnTo } from './walk.js';

const SAVED = 'raion-sausages-v1', GOODS = 'sausages';
// Seconds for which one keeps the hands warm, and in how many pieces the bread is eaten.
export const WARM = 200, CRUMBS = 4;
// How near one steps up to the old man, when he hands his half over, and how long he eats.
const REACH = 2.2, STAND = 1.02, COMES = 0.45, HANDS = 1.3, BACK = 3.05, MEAL = 54, ALONG = Math.PI/2;
// How things lie in a hand: the paper, and the knife that points at whoever tastes.
const flatWay = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.2,0.35,0.08)), ahead = new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ALONG+0.75,0.12));
const glide = t => { const k = Math.min(1,Math.max(0,t)); return k*k*(3-2*k); };

export function createSausages(game,kiosks) {
  const { scene,camera,hero,walker,story,sound,store } = game, has = id => story.has(id), a = new THREE.Vector3(), b = new THREE.Vector3(), q = new THREE.Quaternion(), hand = new THREE.Group(), lifted = new THREE.Group(), before = new THREE.Group(), steam = createPuffs(scene,'steam',{ count:26,life:1.5,size:[0.02,0.16],rise:0.1 });
  let left = BITES, heat = 0, bread = CRUMBS, of = 0, can = false, holds = false, does = null, shown = '', drawn = null, used = false, stall = null, tastes = null, had = null, serves = null, gives = null, loaf = null, meal = 0, cuts = null, lies = null, puffs = 0, paints = null, near = null;
  hand.name = 'sausage'; hero.anchors.leftHand.add(hand); hero.anchors.rightHand.add(lifted); hand.visible = lifted.visible = false;
  try { ({ left = BITES,heat = 0,bread = CRUMBS,of = 0 } = JSON.parse(store.get(SAVED)) ?? {}); } catch { /* unreadable: it is whole again, and cold */ }
  const save = () => store.set(SAVED,JSON.stringify({ left,heat:Math.round(heat),bread,of })), m = () => paints ??= allSausage(), root = () => game.place.root ?? scene, drop = g => { g?.traverse(o=>{ if (o.isInstancedMesh) { o.geometry.dispose(); o.dispose(); } }); g?.removeFromParent(); };
  const hot = () => hotOnes(has)[0], crust = () => has(FED) && !has(ATE_BREAD), kind = () => hot() ? 'sausage' : crust() ? 'bread' : slices(has).length ? 'slice' : null, one = goods => { const o = game.people.all.get('bazaar-'+goods); return o?.here ? o : null; };
  // Level in a hand, however the wrist is turned: `way` is how it lies before whoever holds it.
  const level = (g,joint,body,way,at) => { g.quaternion.copy(joint.getWorldQuaternion(q)).invert().multiply(body.getWorldQuaternion(q)).multiply(way); g.position.set(-0.01,-0.095,-0.012).add(a.set(...at).applyQuaternion(g.quaternion)); };

  function eat() { const what = kind(); if (does || !can || gives) return !!does; if (!what) return false; used = true; does = { what,does:what==='sausage' ? 'bite' : 'munch',at:0,done:false }; return true; }
  function bitten() {
    does.done = true; sound.chew(); if (does.what==='sausage') { left--; if (left<=0) { const n = hot(); left = BITES; heat = 0; story.set(ateHot(n)); } } else if (does.what==='bread') { if (--bread<=0) { bread = CRUMBS; story.set(ATE_BREAD); } } else story.set(ateSlice(slices(has)[0])); save();
  }
  // What is in his left hand: the paper with what is left, or what he is eating.
  function carry() {
    const what = does?.what ?? (hot() && holds ? 'sausage' : null), key = what ? `${what} ${what==='sausage' ? left : bread}` : ''; if (key!==shown) { shown = key; drop(drawn?.base); drop(drawn?.top); drawn = null; if (what==='sausage') { drawn = { base:paperOf(Stock,m(),left),top:wurstOf(Stock,m(),left) }; drawn.top.position.set(...LIES); } else if (what) drawn = { base:what==='bread' ? halfOf(Stock,m(),0.62+0.38*bread/CRUMBS) : sliceOf(Stock,m()) }; if (drawn) hand.add(drawn.base); if (drawn?.top) hand.add(drawn.top); }
    const { act } = hero.motion, now = act?.does ?? act?.to?.does ?? act?.to ?? act?.snack?.does ?? act; hand.visible = !!drawn && (['plate','bite'].includes(now) || !!does || gives && gives.t<HANDS-0.2); lifted.visible = false; if (!hand.visible) return;
    const flatly = what==='sausage'; level(hand,hero.anchors.leftHand,hero.root,flatWay,flatly ? [0.02,0.012,-0.03] : [0,0.02,-0.01]); if (!drawn.top) return; const up = !!does && does.at>BITE.takes-0.05 && does.at<BITE.puts; if ((drawn.top.parent===lifted)!==up) (up ? lifted : hand).add(drawn.top); lifted.visible = up; if (up) toMouth();
  }
  // Between his fingers by its whole end, and the bitten one towards his mouth.
  const LONGWAYS = new THREE.Vector3(1,0,0), MOUTH = [0,-0.105,-0.1], HOLDS = [-0.022,-0.108,-0.022];
  function toMouth() {
    const joint = hero.anchors.rightHand; joint.localToWorld(a.set(...HOLDS)); hero.anchors.head.localToWorld(b.set(...MOUTH)).sub(a).normalize(); q.setFromUnitVectors(LONGWAYS,b); lifted.quaternion.copy(joint.getWorldQuaternion(new THREE.Quaternion())).invert().multiply(q); lifted.position.copy(joint.worldToLocal(a.addScaledVector(b,0.065)));
  }

  // His knife lies on the board. With a piece on it he holds it out over the counter, and the hot one on its paper the same way.
  function sells(delta) {
    const k = game.place.kiosks?.find(k=>k.goods===GOODS); if (!k) { drop(stall?.knife); drop(stall?.piece); drop(serves?.thing); stall = serves = null; tastes = had = null; return; }
    if (!stall) { stall = { knife:knifeOf(Stock,m(),false),piece:knifeOf(Stock,m(),true) }; root().add(stall.knife,stall.piece); }
    const n = TASTES.filter(n=>has(tasted(n))).length, sold = HOT.filter(n=>has('stall_sausage_hot_'+n)).length, him = one(GOODS); if (tastes!==null && n>tastes) { if (n>=TASTES.length) game.praise(GOODS,'taste'); else if (him) begin('taste'); } tastes = n; if (had!==null && sold>had) { left = BITES; heat = WARM; of = hot(); save(); if (him) begin('hot'); } had = sold;
    function begin(what) { drop(serves?.thing); serves = { what,t:0,him,thing:what==='hot' ? servedOf(Stock,m()) : null }; if (serves.thing) him.character.anchors.rightHand.add(serves.thing); him.act = undefined; }
    const [x,y,z,turn] = KNIFE; let parent = root(), full = false; if (serves) {
      serves.t += delta; const { t,what,thing } = serves, joint = serves.him.character.anchors.rightHand, body = serves.him.character.root, held = t>SPEAR.grips && t<(what==='hot' ? SPEAR.taken : SPEAR.back+0.2); serves.him.act = t<SPEAR.ends ? what==='hot' ? 'serve' : 'spear' : undefined;
      if (thing) { thing.visible = held; level(thing,joint,body,flatWay,[0,0.01,-0.03]); } else if (held) { parent = joint; full = t<SPEAR.taken; const g = full ? stall.piece : stall.knife; if (g.parent!==joint) joint.add(g); level(g,joint,body,ahead,[0.1,0,0]); if (!full && !serves.done) { serves.done = true; sound.chew(); } }
      if (t>SPEAR.ends || !serves.him.here) { serves.him.act = undefined; drop(thing); serves = null; }
    }
    for (const g of [stall.knife,stall.piece]) if (parent===root()) { if (g.parent!==parent) parent.add(g); g.position.set(...fromKiosk(k,[x,k.top+y,z])); g.rotation.set(0,k.turn+turn,0); } stall.knife.visible = !full; stall.piece.visible = full;
  }

  // The old man and his bread.
  const old = () => one('smoke');
  function find() { if (!can || gives || does || !holds || game.talking || has(FED) || !hot()) return null; const o = old(); if (!o) return null; const dx = o.at.x-walker.x, dz = o.at.z-walker.z, far = Math.hypot(dx,dz); return far<REACH && -(dx*Math.sin(game.yaw)+dz*Math.cos(game.yaw))/Math.max(far,0.01)>0.1 ? GIVE : null; }
  const GIVE = { does:'dă-i cîrnațu’' };
  function give() { const him = old(), n = hot(); if (!him || !n) return; game.held.clear(); near = null; const thing = servedOf(Stock,m(),left); thing.visible = false; root().add(thing); gives = { him,thing,left,t:0,half:halfOf(Stock,m()),who:{ x:walker.x,z:walker.z,heading:walker.heading,speed:walker.speed,height:walker.height } }; gives.half.visible = false; root().add(gives.half); story.set(ateHot(n)); left = BITES; heat = 0; save(); sound.paper(true); }
  function way(delta) {
    if (!gives || gives.t>SHARE.ends) return false; const { him,who } = gives, dx = walker.x-him.at.x, dz = walker.z-him.at.z, far = Math.hypot(dx,dz);
    if (gives.t<0.7 && far>STAND+0.2) { const k = STAND/far; headFor(who,delta,[{ x:him.at.x+dx*k,z:him.at.z+dz*k,turn:Math.atan2(dx,dz) }],{ pace:WALK,solids:game.solids,yard:game.edges }); Object.assign(walker,{ x:who.x,z:who.z,heading:who.heading,speed:who.speed,slide:undefined }); }
    else { walker.speed *= Math.exp(-9*delta); if (walker.speed<0.05) walker.speed = 0; walker.heading = turnTo(walker.heading,Math.atan2(dx,dz),6*delta); } return true;
  }
  function shares(delta) {
    gives.t += delta; const { him,thing,half,t } = gives, { character:c,at } = him, T = t-COMES; if (!him.here) return done(); him.act = T>0 && T<SHARE.ends ? 'share' : undefined; at.heading = turnTo(at.heading,Math.atan2(at.x-walker.x,at.z-walker.z),6*delta);
    const theirs = v => c.anchors.rightHand.localToWorld(v.set(-0.02,-0.1,-0.02)), mine = v => hero.anchors.rightHand.localToWorld(v.set(-0.02,-0.1,-0.02)), turns = () => hero.root.getWorldQuaternion(q).multiply(flatWay);
    thing.visible = t>0.35 && T<SHARE.lays; if (thing.visible) { const k = glide((t-HANDS)/0.35); thing.position.lerpVectors(mine(a),theirs(b),k); thing.position.y += 0.03+0.05*Math.sin(Math.PI*k); thing.quaternion.copy(turns()); }
    const back = T>SHARE.breaks && t<COMES+SHARE.gone+1.1; half.visible = back; if (back) { const k = glide((T-SHARE.gone+0.35)/0.35); half.position.lerpVectors(theirs(a),mine(b),k); half.position.y += 0.05*Math.sin(Math.PI*k); half.quaternion.copy(turns()); }
    if (!gives.said && T>SHARE.lays-0.2 && !game.remark) { gives.said = true; game.once({ person:{ id:'smoke',name:TALKS.smoke.name },at },TALKS.smoke.bread); } if (!gives.broke && T>SHARE.breaks) { gives.broke = true; meal = MEAL; sound.crack(); } if (!gives.got && T>SHARE.gone+1) { gives.got = true; bread = CRUMBS; story.set(FED); save(); }
    if (t>COMES+SHARE.ends && gives.got && (!game.remark || t>16)) { pays(); done(); }
  }
  function pays() { if (has(REPAID)) return; game.praise(GOODS,'fed'); story.set(REPAID); }
  const done = () => { if (!gives) return; gives.him.act = undefined; drop(gives.thing); drop(gives.half); if (!has(FED)) story.set(FED); if (!has(REPAID)) story.set(REPAID); gives = null; };
  // In his left hand: the loaf, or half of it with what he was given on top, for as long as it lasts.
  function his(delta) {
    const him = old(); if (!him) { drop(loaf?.g); loaf = null; return; } if (meal>0 && !gives) meal -= delta; const broke = has(FED) || !!gives?.broke, laid = meal>0 ? Math.ceil(BITES*meal/MEAL) : gives && gives.t-COMES>SHARE.lays ? gives.left : 0, key = `${broke} ${laid}`;
    if (loaf?.of!==him.character || loaf.key!==key) { drop(loaf?.g); const g = new THREE.Group(), base = broke ? halfOf(Stock,m()) : loafOf(Stock,m()); g.name = 'loaf'; g.add(base); if (laid) { const top = wurstOf(Stock,m(),laid); top.position.set(broke ? 0.01 : 0,0.082,0); top.rotation.y = 1.4; g.add(top); } him.character.anchors.leftHand.add(g); loaf = { of:him.character,key,g }; }
    level(loaf.g,him.character.anchors.leftHand,him.character.root,LOAF,[0,-0.005,-0.02]); if (!gives) him.act = meal>0 ? 'munch' : undefined;
  }
  const LOAF = new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0.2,0));

  // At home: onto its nail, and a slice from the end of it. In the shop: beside the cat.
  const HANG = { does:'agață cîrnațu’ în cui' }, CUT = { does:'taie o felie' }, LEAVE = { does:'lasă-i pisicii o felie' }, ringLeft = () => SLICED.filter(n=>!has(sliced(n))).length;
  const home = { where:['flat'],find:()=>can && !does && !cuts && ringNear(walker,game.yaw) ? has(atHome(RING)) ? ringLeft() ? CUT : null : has(bought(RING)) ? HANG : null : null,act(what) { game.held.clear(); cuts = { t:0,what }; } };
  const cat = { where:['shop'],find:()=>{ if (!can || does || cuts || !game.shop || !slices(has).length || lies) return null; const dx = SCALES.x-walker.x, dz = SCALES.z-walker.z, far = Math.hypot(dx,dz); return far<1.7 && -(dx*Math.sin(game.yaw)+dz*Math.cos(game.yaw))/far>0.86 ? LEAVE : null; },act(what) { game.held.clear(); cuts = { t:0,what }; } };
  function reaches(delta) {
    if (!cuts) return; cuts.t += delta; if (cuts.t>1.15 && !cuts.done) { cuts.done = true; const { what } = cuts;
      if (what===HANG) { sound.settle('cloth',2); story.set(atHome(RING)); } else if (what===CUT) { sound.settle('cloth',1); story.set(sliced(SLICED.find(n=>!has(sliced(n))))); } else { story.set(catSlice(slices(has)[0])); const { shop } = game; if (shop) { lies = { g:sliceOf(Stock,m()),seen:0,away:0,asleep:false }; lies.g.position.set(...SLICE_AT); (shop.root ?? shop).add(lies.g); sound.settle('cloth',1); } }
    } if (cuts.t>OFFER) cuts = null;
  }
  // She never moves while one looks. One turns round, and it is gone.
  function naps(delta) {
    if (!lies) return; const there = game.stairs.room==='shop'; a.set(...SLICE_AT).project(camera); const seen = there && a.z<1 && Math.abs(a.x)<1 && Math.abs(a.y)<1; if (lies.gone) { if (seen || !there) { if (seen) game.cheer('Doarme.'); lies = null; } return; }
    if (seen) { lies.seen += delta; lies.away = 0; } else if ((lies.away += delta)>0.8) { drop(lies.g); lies.gone = true; }
  }

  return {
    eat,way,home,cat,gift:{ where:['quarter'],find,act:give },get on() { return !!gives; },get busy() { return !!does; },get used() { return used; },get hot() { return !!hot() && heat>0; },get heat() { return heat; },get left() { return left; },get has() { return !!hot(); },get lies() { return !!lies && !lies.gone; },get meal() { return meal; },
    // What his hands do, and that he carries the paper when they do nothing.
    get act() { return gives ? gives.t<OFFER ? { does:'offer',at:gives.t } : gives.t>BACK ? { does:'take',at:gives.t-BACK } : undefined : cuts ? { does:'offer',at:cuts.t } : does ? { does:does.does,at:does.at } : undefined; },get held() { return hot() && holds ? 'plate' : undefined; },
    step(delta,{ can:free,holds:carries,height }) {
      can = free; holds = carries; if (hot()!==of) { of = hot() ?? 0; if (!of) heat = 0; } sells(delta); if (gives) shares(delta); his(delta); reaches(delta); naps(delta);
      if (does && (!free || walker.speed>2.4)) does = null; if (does) { does.at += delta; if (!does.done && does.at>BITE.at) bitten(); if (does.at>(does.does==='bite' ? BITE.ends : 0.8*CHEW)) does = null; }
      carry(); if (heat>0 && hot()) { const was = heat; heat = Math.max(0,heat-delta); if (Math.floor(was/15)!==Math.floor(heat/15)) save(); }
      // It is on the counter side of the picture while one is still at the stall.
      const atStall = kiosks.on && kiosks.stall?.goods===GOODS && hot() && !serves; if (atStall && before.userData.left!==left) { before.clear(); before.add(servedOf(Stock,m(),left)); before.userData.left = left; } if (atStall) { if (before.parent!==root()) root().add(before); before.position.set(-0.3,-0.235,-0.62).applyMatrix4(camera.matrixWorld); before.quaternion.copy(camera.quaternion); before.rotateX(0.5); before.rotateY(0.3); } else before.removeFromParent();
      const { uniforms,puff } = steam; uniforms.pixels.value = height/2; uniforms.tone.value.copy(scene.fog.color).multiplyScalar(1.7); uniforms.thick.value = 0.16*glide(heat/60); if (heat>0 && hot() && (hand.visible || atStall) && (puffs -= delta)<0) { puffs = 0.13; (atStall ? before : hand).getWorldPosition(a); a.y += 0.04; puff(a,{ x:0.04*(Math.random()-0.5),y:0.16,z:0.04*(Math.random()-0.5) }); }
      const { flat } = game; if (flat) flat.ring.show(has(atHome(RING)) ? ringLeft() : null);
    }
  };
}
