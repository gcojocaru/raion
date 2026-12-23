// The residents of the yard, kept the same as the list in world/places.js while the editor changes it. Someone with a
// condition (`if`, see talk.js) is `here` only while it holds.
import { createCharacter, growCharacter } from './character/character-three.js';
import { hold } from './character/held.js';
import { stairAt } from './world/stair-plan.js';
import { holds } from './talk.js';
import { moodOf } from './mood.js';

export function createFolk(scene,solids,story) {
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
        one = { character:grown.get(person.id) ?? createCharacter(person.look,{ shadows:true }),solid:{ r:0.26 },here:false,toward:0,care:0,smile:0,brow:0,open:0,wide:0.5 };
        one.character.advance(all.size*41.3,{ speed:0 }); scene.add(one.character.root); all.set(person.id,one); grown.delete(person.id);
      }
      const { x,z,turn } = one.person = person;
      one.character.setAppearance(person.look); one.held = hold(one.character,one.held,person.act); one.character.root.position.set(x,stairAt(x,z).height,z); one.character.root.rotation.y = turn; Object.assign(one.solid,{ x,z }); settle(one,everyone || undefined);
    }
  }
  // Lives on for a moment. The head turns to a walker who comes close, as far as a neck goes. `saying` is for whoever is in a talk: the
  // tone of their line, and what their `lips` do right now, if they can be heard.
  function live(one,delta,walker,saying) {
    const { character:{ root,advance },person } = one; let near = false;
    if (walker) {
      const dx = root.position.x-walker.x, dz = root.position.z-walker.z, yaw = Math.atan2(dx,dz)-root.rotation.y, turn = Math.atan2(Math.sin(yaw),Math.cos(yaw));
      near = Math.hypot(dx,dz)<3.5 && Math.abs(turn)<1.3; if (near) one.toward += (turn-one.toward)*(one.care<0.05 ? 1 : 1-Math.exp(-6*delta));
    }
    one.care += ((near ? 1 : 0)-one.care)*(1-Math.exp(-3*delta));
    const [smile,brow] = moodOf(saying?.tone) ?? [0,0], [open,wide] = saying?.lips ?? [0,0.5], slow = 1-Math.exp(-5*delta), quick = 1-Math.exp(-24*delta);
    one.smile += (smile-one.smile)*slow; one.brow += (brow-one.brow)*slow; one.open += (open-one.open)*quick; one.wide += (wide-one.wide)*quick;
    // An open mouth smiles less, or the two together would tear it wide.
    advance(delta,{ speed:0,act:person.act ?? 'stand',heed:[one.toward,one.care],smile:one.smile*(1-0.4*one.open)+0.7*(one.wide-0.5)*Math.min(1,3*one.open),focus:one.brow,jaw:one.open });
  }
  // Whoever has something to say and stands within reach.
  function near(x,z,reach = 2) {
    let best = null;
    for (const { person,here } of all.values()) { const d = Math.hypot(person.x-x,person.z-z); if (here && d<reach && person.talk?.length) { best = person; reach = d; } }
    return best;
  }
  return { all,grow,show,settle,live,near };
}
