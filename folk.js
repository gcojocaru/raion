// The residents of the yard, kept the same as the list in world/places.js while the editor changes it. Someone with a
// condition (`if`, see talk.js) is `here` only while it holds.
import { Vector3 } from 'three';
import { createCharacter, growCharacter } from './character/character-three.js';
import { hold } from './character/held.js';
import { low } from './character/acts.js';
import { stairAt } from './world/stair-plan.js';
import { holds } from './talk.js';
import { moodOf } from './mood.js';
import { stroll } from './walk.js';

export function createFolk(scene,solids,story,yard) {
  const all = new Map(), grown = new Map();
  // Two entries with one name are one person in two places: they turn up in the second once they have left the first.
  const leaving = (one,name) => one.here && one.person.name===name && !holds(one.person.if,story);
  const due = ({ person }) => holds(person.if,story) && !(person.if && [...all.values()].some(o=>leaving(o,person.name)));
  // Whoever is away neither shows nor stands in the way.
  function settle(one,here = due(one)) {
    if (one.here===here) return;
    one.here = one.character.root.visible = here;
    if (here) solids.push(one.solid); else solids.splice(solids.indexOf(one.solid),1);
  }
  // Makes somebody for `show` in small steps, and waits for `pause` whenever they have taken a while. A hidden page has nothing to draw in between, and its timers are slow.
  async function grow({ id,look },pause) {
    const steps = growCharacter(look,{ shadows:true }); let step, from = performance.now();
    while (!all.has(id) && !(step = steps.next()).done) if (performance.now()-from>10 && !document.hidden) { await pause(); from = performance.now(); }
    await pause();
    if (step?.done && !all.has(id)) grown.set(id,step.value);
  }
  // `everyone` also shows those who are away, for the editor.
  function show(people,everyone = false) {
    for (const [id,one] of all) if (!people.some(p=>p.id===id)) { settle(one,false); one.character.dispose(); all.delete(id); }
    for (const person of people) {
      let one = all.get(person.id);
      if (!one) {
        one = { character:grown.get(person.id) ?? createCharacter(person.look,{ shadows:true }),solid:{ r:0.26 },here:false,toward:0,raise:0,care:0,age:all.size*41.3,smile:0,brow:0,open:0,wide:0.5 };
        one.character.advance(all.size*41.3,{ speed:0 }); scene.add(one.character.root); all.set(person.id,one); grown.delete(person.id);
      }
      const { x,z,turn } = one.person = person;
      // `at` is where they are by now. The editor keeps what is in `person`, and there everybody stands where their round begins.
      if (everyone || !one.at) one.at = { x,z,heading:turn,speed:0,height:stairAt(x,z).height,stop:0,wait:10,pace:0 };
      one.character.setAppearance(person.look); one.held = hold(one.character,one.held,person.act); stand(one); settle(one,everyone || undefined);
    }
  }
  function stand({ character:{ root },at:{ x,z,height,heading },solid }) { root.position.set(x,height,z); root.rotation.y = heading; Object.assign(solid,{ x,z }); }
  // Goes on with their round, in sight or not.
  function go(one,delta,walker,talking) {
    const { person,at,solid } = one, stops = person.walk ? [person,...person.walk] : [person]; if (!one.here) return;
    stroll(at,delta,stops,{ walker,talking:talking && !low(person.act),solids:person.walk && solids.filter(s=>s!==solid),yard }); stand(one);
  }
  // Where they look, [yaw, pitch], as far as a neck goes: at the hero, the more often the closer, at whoever is in a talk (`speaker`) or talks with their hands beside
  // them, or at the nearest neighbour in sight. Now and then at nobody, by a clock of their own.
  const eyes = new Vector3(), theirs = new Vector3();
  function regard(one,hero,speaker) {
    const { root,anchors } = one.character, mind = Math.sin(0.9*one.age)+Math.sin(0.37*one.age), far = c => Math.hypot(c.root.position.x-root.position.x,c.root.position.z-root.position.z);
    const beside = [...all.values()].filter(o=>o!==one && o.here && far(o.character)<3).sort((a,b)=>far(a.character)-far(b.character)), company = mind>-0.6 ? [...beside.filter(o=>o.person.act==='talk'),...beside] : [];
    const wanted = [speaker===one && hero,mind>-1 && beside.includes(speaker) && speaker.character,hero && mind>0.45*far(hero)-2.9 && hero,...company.map(o=>o.character)];
    anchors.head.getWorldPosition(eyes);
    for (const c of wanted) if (c) {
      c.anchors.head.getWorldPosition(theirs); const dx = eyes.x-theirs.x, dz = eyes.z-theirs.z, yaw = Math.atan2(dx,dz)-root.rotation.y, turn = Math.atan2(Math.sin(yaw),Math.cos(yaw));
      if (Math.abs(turn)<1.3) return [turn,Math.max(-0.45,Math.min(0.45,Math.atan2(theirs.y-eyes.y,Math.hypot(dx,dz))))];
    }
    return null;
  }
  // Lives on for a moment. `hero` is there while one walks about. `saying` is for whoever is in a talk: the
  // tone of their line, and what their `lips` do right now, if they can be heard.
  function live(one,delta,hero,saying,speaker) {
    const { character:{ advance },person,at } = one; one.age += delta; const look = regard(one,hero,speaker);
    if (look) { const k = one.care<0.05 ? 1 : 1-Math.exp(-6*delta); one.toward += (look[0]-one.toward)*k; one.raise += (look[1]-one.raise)*k; }
    one.care += ((look ? 1 : 0)-one.care)*(1-Math.exp(-3*delta));
    const [smile,brow] = moodOf(saying?.tone) ?? [0,0], [open,wide] = saying?.lips ?? [0,0.5], slow = 1-Math.exp(-5*delta), quick = 1-Math.exp(-24*delta);
    one.smile += (smile-one.smile)*slow; one.brow += (brow-one.brow)*slow; one.open += (open-one.open)*quick; one.wide += (wide-one.wide)*quick;
    // An open mouth smiles less, or the two together would tear it wide.
    advance(delta,{ speed:at.speed,act:person.act ?? 'stand',heed:[one.toward,one.care,one.raise],smile:one.smile*(1-0.4*one.open)+0.7*(one.wide-0.5)*Math.min(1,3*one.open),focus:one.brow,jaw:one.open });
  }
  // Whoever has something to say and stands within reach.
  function near(x,z,reach = 2) {
    let best = null;
    for (const { person,here,at } of all.values()) { const d = Math.hypot(at.x-x,at.z-z); if (here && d<reach && person.talk?.length) { best = person; reach = d; } }
    return best;
  }
  return { all,grow,show,settle,go,live,near,where:person=>all.get(person.id).at };
}
