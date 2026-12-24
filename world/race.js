// The race to the shop, moving. It takes over the neighbours of race-plan.js from folk.js, has the bag of tanti Valentina fly, and says who arrived in which order.
import * as THREE from 'three';
import { hold } from '../character/held.js';
import { headFor, BODY } from '../walk.js';
import { RUNNERS, RIVAL, FROM, DOOR, SILL, THROW, sill, far, onward, atDoorstep } from './race-plan.js';

// Everybody waits this long before the bolt is heard.
const BOLT = 2.5, NOTICE = 0.7, TOP = 6.5, UP = new THREE.Vector3(0,1,0);

// A shopping bag of oilcloth, with two handles.
export function bag() {
  const cloth = new THREE.MeshStandardMaterial({ color:'#6b2f2a',roughness:0.55 }), strap = new THREE.MeshStandardMaterial({ color:'#2a2320',roughness:0.7 }), g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.BoxGeometry(0.36,0.3,0.13).translate(0,-0.27,0),cloth));
  for (const z of [-0.05,0.05]) g.add(new THREE.Mesh(new THREE.TorusGeometry(0.1,0.009,6,18,Math.PI).translate(0,-0.12,z),strap));
  g.traverse(m=>{ m.castShadow = true; }); g.name = 'bag'; return g;
}

// `done` hears the order once the player is at the door: names, 'bag' and 'me'.
export function createRace({ scene,folk,solids,yard,sound,done }) {
  const sumca = bag(), from = new THREE.Vector3(), to = new THREE.Vector3(DOOR.x-0.1,SILL+0.42,DOOR.z-0.75);
  let t = null, order = [], thrown = null, team = [];
  // Two entries with one name are one person; the one who is there runs.
  const cast = () => RUNNERS.map(plan=>({ plan,one:[...folk.all.values()].find(o=>o.here && o.person.name===plan.name) }));
  const does = (one,act) => { one.person = { ...one.person,act }; one.held = hold(one.character,one.held,act); };
  function start(walker) {
    stop(); team = cast().filter(m=>m.one); t = -BOLT; order = []; thrown = null;
    for (const m of team) {
      const { plan,one } = m, [x,z,heading] = plan.at; m.was = one.person; m.leg = m.wait = 0;
      one.at = { x,z,heading,speed:0,height:sill(x,z),stop:0,wait:10,pace:0,leg:0,grip:plan.grip }; does(one,plan.act); one.runs = (delta,hero) => run(m,delta,hero); folk.stand(one);
      if (plan.bag) one.character.anchors.rightHand.add(sumca);
    }
    sumca.position.set(0,-0.1,0); sumca.rotation.set(0,0,0); Object.assign(walker,FROM,{ height:0,speed:0,slide:undefined });
  }
  // Gives everybody back to folk.js, which sends them home while nobody looks.
  function stop() { for (const { one,was } of team) { one.runs = undefined; does(one,was.act); one.person = was; } team = []; order = []; t = null; sumca.removeFromParent(); }

  function run(m,delta,hero) {
    const { plan,one } = m, { at } = one, leg = plan.legs[m.leg]; if (!hero || !leg || t<plan.after) return;
    const throws = plan.bag && thrown!==null && thrown<1.3, others = [...solids.filter(s=>s!==one.solid),{ x:hero.x,z:hero.z,r:BODY }];
    if (throws) one.person.act = { beat:Math.min(1,Math.max(0,(thrown-0.3)/(THROW.arm-0.3))),on:Math.min(1,thrown/0.3,(1.3-thrown)/0.4) };
    else if (typeof one.person.act==='object') does(one,plan.act);
    // Hands come out of the pockets for a run.
    else if (at.speed>3 && one.person.act!=='stand') does(one,'stand');
    // Whoever has arrived keeps standing there, also when somebody pushes past.
    const there = headFor(at,delta,leg.way,{ talking:throws || m.wait>0,pace:leg.pace ?? plan.pace,solids:others,yard }); at.height = sill(at.x,at.z);
    if (m.wait>NOTICE && leg.sees && onward(hero).left<onward(at).left) m.wait = NOTICE;
    if (m.wait>0) { if ((m.wait -= delta)<=0) { m.leg++; at.leg = 0; } return; }
    const end = leg.way.at(-1); if (far(end)<4 && Math.hypot(end.x-at.x,end.z-at.z)<0.6 && !order.includes(plan.name)) order.push(plan.name);
    if (there && one.person.act!==leg.act) { does(one,leg.act); m.wait = leg.wait ?? 0; }
  }
  function toss(delta,near) {
    if (thrown===null) { if (near<THROW.near) thrown = 0; return; }
    const before = thrown, { arm,fly } = THROW; thrown += delta;
    if (before<arm && thrown>=arm) { sumca.getWorldPosition(from); scene.attach(sumca); }
    if (thrown<arm || order.includes('bag')) return;
    const k = Math.min(1,(thrown-arm)/fly); sumca.position.lerpVectors(from,to,k); sumca.position.y += 4*TOP*k*(1-k); sumca.quaternion.setFromAxisAngle(UP,0.9+9*(1-k)); sumca.rotateX(2*Math.PI*(1-k));
    if (k===1) { order.push('bag'); sound.beat(); }
  }
  // Before the neighbours move. `walker` is the player.
  function step(delta,walker) {
    if (t===null) return;
    if (t<0 && t+delta>=0) sound.hinge();
    t += delta; toss(delta,Math.min(far(walker),...team.map(m=>far(m.one.at))));
    if (order.includes('bag') && !order.includes('me') && atDoorstep(walker)) { order.push('me'); done([...order]); }
  }
  return { start,stop,step,
    // Whether everybody who runs has a body yet: they are made one at a time while the page loads.
    get ready() { return RUNNERS.every(plan=>[...folk.all.values()].some(o=>o.person.name===plan.name)); },
    // The player stands still until the bolt is heard, and talks to nobody before the door.
    get waiting() { return t!==null && t<0; },get on() { return t!==null && !order.includes('me'); },get order() { return order; },
    // Where the one stands whom the player has to beat.
    get rival() { return team.find(m=>m.plan.name===RIVAL)?.one.at; } };
}
