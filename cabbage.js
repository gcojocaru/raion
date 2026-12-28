// What the man with the cabbages sells, once it is the player’s. The bag of sour cabbage drips all the way home, until it is in the sink. The head stands on the sill of the living room and one eats it leaf by leaf, down to the stump. The sarmale stand on the stove, and one of them has a bay leaf. Whoever finds it gets a letter, everybody knows that: some while later there is one in the burnt mailbox downstairs, and it is the electricity bill.
// What was bought and eaten are flags. How long the letter is still on its way is saved here.
import * as THREE from 'three';
import { BAY, BILL, FORKFULS, HEAD, LEAVES, ROLLS, SARMALE, SOUR, atHome, bought, forkGone, leafGone, rollGone } from './world/stall-goods.js';
import { HEAD_AT, SARMALE_AT, SOUR_AT, place } from './world/flat-plan.js';
import { BOX, LEANS, billInBox } from './world/cabbage-home.js';
import { indoors } from './world/stairwell.js';
import { createCloseup, inWorld } from './closeup.js';

const SAVED = 'raion-letter-v1', part = (v,a,b) => Math.max(0,Math.min(1,(v-a)/(b-a))), glide = t => t*t*(3-2*t);
// Seconds of play until the letter is there; how long eating a leaf, a fork full and one of the sarmale takes; and every how many metres the bag loses a drop, of which `POOL` stay on the ground.
export const POST = 600, EATS = { leaf:2.6,fork:2.4,roll:2.8 }, DRIPS = 0.55, POOL = 40;
const LEAF = ['Crocănește ca în copilărie.','Mama zicea că de la asta cresc urechile.','Asta-i mai dulce.','Iepurii știu ei ce știu.','Încă una și gata.','Gata n-o fost.'], STUMP = 'Cocenu’. Pentru cocean ne băteam acasă.', FORK = ['Acră. Exact cît trebuie.','Trosnește și în chiuvetă.','Amu parcă-i duminică.','Și moarea de pe fund. Capu’ zice mersi.'], ROLL = ['Cît un deget. Așa-s cele adevărate.','Orez, morcov, și răbdarea nevestei.','Încă una, să nu se supere.','Foaia de dafin! Om primi scrisoare.','Asta-i fără noroc, da’ îi bună.','Gata. Sosu’ se șterge cu pîne.'];
export const READ = 'Scrisoare de dragoste. De la lumină.';

export function createCabbage(game,torch) {
  const { scene,walker,story,sound,store } = game, has = id => story.has(id), here = w => has(atHome(w)), mine = w => has(bought(w)) && !here(w), close = createCloseup(0.6), count = (many,gone) => { let n = 0; while (n<many && has(gone(n+1))) n++; return n; };
  const eaten = () => count(LEAVES,leafGone), forks = () => count(FORKFULS,forkGone), rolled = () => count(ROLLS,rollGone); let doing = null, waits = POST, kept = 0, letter = null, lent = null, drips = null, was = null, far = 0, fell = 0;
  try { const s = JSON.parse(store.get(SAVED)); if (Number.isFinite(s?.waits)) waits = s.waits; } catch { /* unreadable: it has just been posted */ }
  const save = () => store.set(SAVED,JSON.stringify({ waits:Math.round(waits) })), arrived = () => has(BAY) && !has(BILL) && waits<=0;

  // --- On the way home ---
  const wet = new THREE.MeshStandardMaterial({ color:'#b9b479',roughness:0.25,transparent:true,opacity:0.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2 }), spot = new THREE.CircleGeometry(1,9).rotateX(-Math.PI/2);
  function drip(delta,open) {
    const root = game.place.root ?? scene, carries = mine(SOUR) && open; if (!carries && !drips) return; if (!drips || drips.root!==root) { drips?.mesh.removeFromParent(); drips?.mesh.dispose(); const mesh = new THREE.InstancedMesh(spot,wet,POOL); mesh.name = 'brine'; mesh.count = 0; mesh.frustumCulled = false; mesh.receiveShadow = true; root.add(mesh); drips = { root,mesh,n:0 }; was = null; }
    if (!carries) { was = null; return; } const step = was ? Math.hypot(walker.x-was.x,walker.z-was.z) : 0; was = { x:walker.x,z:walker.z }; if (step>1) return; if ((far += step)<DRIPS*(1+0.7*Math.sin(5*fell))) return; far = 0; fell++;
    // The bag hangs from his left hand.
    const s = Math.sin(walker.heading), c = Math.cos(walker.heading), r = 0.022+0.024*Math.abs(Math.sin(3*fell)), x = walker.x-0.3*c+0.05*Math.sin(7*fell), z = walker.z+0.3*s+0.05*Math.cos(5*fell), i = drips.n++%POOL; drips.mesh.setMatrixAt(i,new THREE.Matrix4().compose(new THREE.Vector3(x,(walker.height ?? 0)+0.006,z),new THREE.Quaternion(),new THREE.Vector3(r,1,r*(1+0.4*Math.abs(Math.cos(fell)))))); drips.mesh.instanceMatrix.needsUpdate = true; drips.mesh.count = Math.min(POOL,drips.n); sound.drops([x,walker.height ?? 0,z],0.25); if (fell===4) game.cheer('Punga picură.',true);
  }

  // --- At home ---
  const sees = ({ a,b },reach,much = 0.85) => { const [x,z] = place(a,b), dx = x-walker.x, dz = z-walker.z, far = Math.hypot(dx,dz); return far<reach && (far<0.3 || -(dx*Math.sin(game.yaw)+dz*Math.cos(game.yaw))/far>much); };
  const begin = (what,long,more) => { doing = { what,long,t:0,bites:0,...more }; }, put = (w,kind,nth) => () => { story.set(atHome(w)); sound.settle(kind,nth); };
  const STAND = { does:'pune varza pe pervaz',act:put(HEAD,'cloth',3) }, LEAVE = { does:'rupi o foaie',act() { begin('leaf',EATS.leaf,{ n:eaten() }); } }, LAST = { does:'mănînci cocenu’',act:LEAVE.act };
  const SINK = { does:'pune punga în chiuvetă',act:put(SOUR,'cloth',2) }, SOURS = { does:'mănînci varză murată',act() { begin('fork',EATS.fork,{ n:forks() }); } }, BRINE = { does:'bei moarea',act:SOURS.act }, POT = { does:'pune oala pe aragaz',act:put(SARMALE,'glass',2) }, ROLL1 = { does:'mănînci o sarma',act() { begin('roll',EATS.roll,{ n:rolled() }); } };
  function find() {
    if (doing || !game.flat?.cabbage) return null; if (mine(HEAD) && sees(HEAD_AT,1.4,0.75)) return STAND; if (mine(SARMALE) && sees(SARMALE_AT,1.35,0.75)) return POT; if (mine(SOUR) && sees(SOUR_AT,1.35,0.75)) return SINK;
    if (here(HEAD) && eaten()<LEAVES && sees(HEAD_AT,1.15,0.965)) return eaten()===LEAVES-1 ? LAST : LEAVE; if (here(SARMALE) && rolled()<ROLLS && sees(SARMALE_AT,1.05,0.93)) return ROLL1; if (here(SOUR) && forks()<FORKFULS && sees(SOUR_AT,1.1,0.9)) return forks()===FORKFULS-1 ? BRINE : SOURS; return null;
  }
  const from = ({ a,b,y },[x,up,z],[ax,ay,az],fov) => ({ eye:inWorld([a+x,y+up,b+z]),aim:inWorld([a+ax,y+ay,b+az]),fov }), SHOTS = { leaf:from(HEAD_AT,[0.1,0.3,-0.6],[0,0.09,0],38),fork:from(SOUR_AT,[0.42,0.56,-0.04],[0,0.06,0],36),roll:from(SARMALE_AT,[0.27,0.4,0.02],[0,0.055,0],36),letter:{ eye:[BOX[0]-0.02,BOX[1]+0.1,BOX[2]+0.6],aim:[BOX[0],BOX[1]+0.02,BOX[2]+0.1],fov:42 } };
  // What is eaten goes up, past the camera.
  const mouth = (o,rest,shot,k) => { const e = glide(k), low = shot===SHOTS.leaf ? 0.3 : 0.16; o.position.set(rest[0]+(shot.eye[0]-rest[0])*e*0.8,rest[1]+(shot.eye[1]-low-rest[1])*e*0.86+0.09*Math.sin(Math.PI*e),rest[2]+(shot.eye[2]-rest[2])*e*0.8); };
  function eats(delta) {
    const { what,n,long } = doing, c = game.flat?.cabbage; if (!c) { doing = null; return; } doing.t += delta; const { t } = doing, at = (i,fn) => { if (!doing[i] && t>=fn.at) { doing[i] = true; fn(); } }, when = (s,fn) => Object.assign(fn,{ at:s });
    if (what==='leaf') { const last = n===LEAVES-1, k = part(t,0.45,1.3); at('rips',when(0.4,()=>{ if (!last) sound.rips(c.at.head.toArray()); })); at('chews',when(1.25,()=>{ sound.crack(); sound.chew(); })); at('gone',when(1.3,()=>{ story.set(leafGone(n+1)); game.cheer(last ? STUMP : LEAF[n]); })); c.leaf.visible = !last && t>0.4 && t<1.3; if (c.leaf.visible) { const p = c.at.head; mouth(c.leaf,[p.x+0.03,p.y+0.12,p.z+0.1],SHOTS.leaf,k); c.leaf.rotation.set(-0.5+0.5*k,0.3,0.5-0.3*k); } else if (last) mouth(c.heads[n],[c.at.head.x,c.at.head.y+0.088,c.at.head.z],SHOTS.leaf,k); if (t<0.45 && !last) c.heads[n].rotation.z = 0.05*Math.sin(40*t)*part(t,0.05,0.2); }
    else if (what==='fork') { const last = n===FORKFULS-1; at('dips',when(0.3,()=>last ? sound.trickle(0.9) : sound.squelch())); at('chews',when(1.1,()=>{ if (!last) sound.chew(); })); at('gone',when(1.15,()=>{ story.set(forkGone(n+1)); game.cheer(FORK[n]); })); const k = part(t,0.2,1.15); c.bag.userData.left(1-(n+glide(k))/FORKFULS); c.bag.rotation.z = 0.1+0.09*Math.sin(16*t)*(1-k); }
    else if (what==='roll') { const k = part(t,0.35,1.35), one = c.rolls[n], r = c.rests[n].at, w = c.pot.localToWorld(r.clone()), to = { position:new THREE.Vector3() }; at('dips',when(0.3,()=>sound.dip())); at('chews',when(1.3,()=>sound.chew())); at('gone',when(1.35,()=>{ story.set(rollGone(n+1)); game.cheer(ROLL[n]); })); if (t<1.35) { mouth(to,[w.x,w.y,w.z],SHOTS.roll,k); one.position.copy(c.pot.worldToLocal(to.position)); one.rotation.z = 0.7*k; }
      // The fourth has something in it.
      if (n===3 && t>1.35) { const b = c.bay, e = glide(part(t,1.35,1.9)), p = c.at.pot, q = SHOTS.roll.eye; b.position.lerpVectors(c.rests.at(-1).at,c.pot.worldToLocal(new THREE.Vector3(p.x+0.42*(q[0]-p.x),p.y+0.03+0.42*(q[1]-p.y),p.z+0.42*(q[2]-p.z))),e); b.rotation.set(0.25*e,c.rests.at(-1).turn.y*(1-e)-c.pot.rotation.y*e+0.5*e,-0.75*e); if (!has(BAY)) { story.set(BAY); waits = POST; save(); } } }
    if (t>long+(what==='roll' && n===3 ? 1.2 : 0)) doing = null;
  }

  // --- The letter ---
  const atBox = () => Math.hypot(walker.x-BOX[0],walker.z-BOX[2])<1 && Math.abs((walker.height ?? 0)-(BOX[1]-1.44))<0.4, TAKE = { does:'scoți scrisoarea',act() { doing = { what:'letter',t:0 }; sound.paper(true); } }, closes = () => { doing = null; story.set(BILL); sound.paper(false); game.cheer(READ); };
  function post(delta) {
    if (has(BAY) && !has(BILL)) { if (waits>0) { waits -= delta; if ((kept += delta)>15 || waits<=0) { kept = 0; save(); } if (waits<=0 && atBox()) waits = 1; } } if (!arrived()) { if (letter) letter.visible = false; return; }
    if (!letter) { letter = billInBox(o=>indoors({ hung:true,...o,age:o.age ?? '' })); scene.add(letter); } const k = doing?.what==='letter' ? glide(part(doing.t,0.3,1.1)) : 0, [x,y,z] = LEANS.at, { eye } = SHOTS.letter; letter.visible = !game.place.root; letter.position.set(x+(eye[0]-x)*k,y+(eye[1]-0.145-y)*k,z+(eye[2]-0.33-z)*k); letter.rotation.set(LEANS.turn[0]*(1-k)-0.12*k,LEANS.turn[1]*(1-k),LEANS.turn[2]*(1-k)+0.01*k);
  }
  const LAMP = { from:[BOX[0]+0.25,BOX[1]+0.75,BOX[2]+1.1],to:[BOX[0],BOX[1],BOX[2]+0.2],far:3,angle:0.45 };

  return {
    offer:{ where:['flat'],find,act(what) { game.held.clear(); what.act(); } },letter:{ where:['stairs','yard'],find:()=>!doing && arrived() && !game.place.root && atBox() ? TAKE : null,act:what=>{ game.held.clear(); walker.speed = 0; what.act(); } },view:close.view,
    get on() { return !!doing; },get near() { return close.near; },get state() { return doing; },get waits() { return waits; },
    key(e) { if (!doing || e.code==='KeyM') return false; if (doing.what==='letter' && !e.repeat && doing.t>1 && (e.key==='Escape' || /^(KeyF|Enter|Space)$/.test(e.code))) closes(); return true; },
    // `open` is whether he walks outside with what he has bought.
    step(delta,{ open }) {
      const c = game.flat?.cabbage; if (doing?.what==='letter') doing.t += delta; else if (doing && !c) doing = null; close.step(delta,doing ? SHOTS[doing.what] : null); drip(delta,open); post(delta); const lit = doing?.what==='letter';
      if (lit) torch.lend = lent = { ...LAMP,much:0.75*close.k }; else if (lent) { if (torch.lend===lent) torch.lend = null; lent = null; } if (!c) return; c.leaf.visible = false; const e = eaten(); c.show({ eaten:here(HEAD) && e<LEAVES ? e : null,forks:here(SOUR) && (forks()<FORKFULS || doing?.what==='fork') ? forks() : null,gone:here(SARMALE) ? rolled() : null }); c.bay.visible = here(SARMALE) && !(has(BAY) && doing?.what!=='roll'); if (doing && !lit) eats(delta);
    }
  };
}
