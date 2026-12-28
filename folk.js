// The residents of the yard, kept the same as the list in world/places.js while the editor changes it. Someone with a
// condition (`if`, see talk.js) is `here` only while it holds.
import { Vector3 } from 'three';
import { createCharacter, growCharacter } from './character/character-three.js';
import { hold } from './character/held.js';
import { thin } from './character/detail.js';
import { activity, bargain, poseTime } from './character/acting.js';
import { notice } from './character/reactions.js';
import { yardStops, pauseAtStop, greeting } from './world/rounds.js';
import { low, changing } from './character/acts.js';
import { elderly } from './character/posture.js';
import { stairGround } from './world/footing.js';
import { stairAt } from './world/stair-plan.js';
import { sill, DOOR } from './world/race-plan.js';
import { inShop, shopSolids } from './world/shop-plan.js';
import { holds, opening } from './talk.js';
import { express, attend, plainly, lookAt } from './mood.js';
import { stroll, headFor, STROLL, JOG, BODY, ahead } from './walk.js';

export function createFolk(scene,solids,story,yard) {
  const all = new Map(), grown = new Map();
  // Two entries with one name are one person in two places: they turn up in the second once they have left the first.
  const leaving = (one,name) => one.here && one.person.name===name && !holds(one.person.if,story);
  const due = ({ person }) => holds(person.if,story) && !(person.if && [...all.values()].some(o=>leaving(o,person.name)));
  // Somebody on the stairs has a `height`, because the flights lie over each other.
  const home = ({ x,z,turn,height }) => ({ x,z,heading:turn,speed:0,height:stairAt(x,z,height).height,stop:0,wait:10,pace:0 });
  // Whoever has to leave the first place for the second goes there on foot. This is the entry they go to.
  const next = one => one.here && one.person.if && !holds(one.person.if,story) && [...all.values()].find(o=>o!==one && o.person.name===one.person.name && holds(o.person.if,story)) || null;
  // There it takes over their body, so nothing jumps. Everybody who changes places waits for the last one: Andrei does not know that Ira comes before she is there.
  function arrive() {
    const movers = [...all.values()].filter(next); if (!movers.every(o=>o.ready)) return;
    for (const one of movers) {
      const to = next(one); for (const k of ['character','held','toward','raise','care','age','smile','brow','open','wide']) [one[k],to[k]] = [to[k],one[k]];
      to.at = { ...home(to.person),x:one.at.x,z:one.at.z,heading:one.at.heading }; one.at = home(one.person); one.ready = false;
      to.held = hold(to.character,to.held,to.person.act); one.held = hold(one.character,one.held,one.person.act); stand(one); stand(to); settle(one,false); settle(to,true);
    }
  }
  // Whoever is away neither shows nor stands in the way.
  function settle(one,here = due(one)) {
    // The story began anew while they were on their way.
    if (one.at.leg!==undefined && !one.runs && !next(one)) { one.at = home(one.person); one.ready = false; stand(one); }
    if (one.here===here) return;
    one.here = one.character.root.visible = here;
    one.visit = null;
    if (here) solids.push(one.solid); else solids.splice(solids.indexOf(one.solid),1);
  }
  // Makes somebody for `show` and returns their body, in small steps, and waits for `pause` whenever they have taken a while. A hidden page has nothing to draw in between, and its timers are slow.
  async function grow({ id,look },pause) {
    const steps = (function* () { const made = yield* growCharacter(look,{ shadows:true }); yield* thin(made.root); return made; })(); let step, from = performance.now();
    while (!all.has(id) && !(step = steps.next()).done) if (performance.now()-from>10 && !document.hidden) { await pause(); from = performance.now(); }
    await pause();
    if (step?.done && !all.has(id)) { grown.set(id,step.value); return step.value.root; }
  }
  // A body that was made for somebody who is not wanted any more.
  function drop(id) { grown.get(id)?.dispose(); grown.delete(id); }
  // `everyone` also shows those who are away, for the editor. Whoever is no longer among the `people` hands their body to an entry of the same name: in the next chapter they are the same person.
  // Whoever has another place than before is there at once, unless they `walk` to it. A long way they run, and whoever has to come out of the shop for that begins at its door.
  function show(people,everyone = false,walk = false) {
    const gone = [...all].filter(([id])=>!people.some(p=>p.id===id)); for (const [id,one] of gone) { settle(one,false); all.delete(id); }
    for (const person of people) {
      let one = all.get(person.id);
      if (!one) {
        const i = gone.findIndex(([,o])=>o.person.name===person.name), before = i<0 ? null : gone.splice(i,1)[0][1];
        one = { character:before?.character ?? grown.get(person.id) ?? createCharacter(person.look,{ shadows:true }),held:before?.held,solid:{ r:0.26 },here:false,time:0,age:all.size*41.3,...plainly() };
        one.character.advance(all.size*41.3,{ speed:0 }); scene.add(one.character.root); all.set(person.id,one); grown.delete(person.id);
      }
      const moved = one.at && (one.person.x!==person.x || one.person.z!==person.z); one.person = person;
      if (moved && !everyone && walk && one.here) send(one); else if (moved) { one.runs = undefined; one.at = null; }
      // `at` is where they are by now. The editor keeps what is in `person`, and there everybody stands where their round begins.
      if (everyone || !one.at) one.at = home(person);
      one.character.setAppearance(person.look); one.held = hold(one.character,one.held,person.act); stand(one); settle(one,everyone || undefined);
    }
    // What they hold is not part of their body.
    for (const [,one] of gone) { hold(one.character,one.held); one.character.dispose(); }
  }
  // One of them goes, whoever is not seen just now.
  function fewer() { const [id,one] = [...all].find(([,o])=>!o.character.root.visible) ?? []; if (one) show(Array.from(all.values(),o=>o.person).filter(p=>p.id!==id)); }
  const paceOf = one => STROLL*(1-0.4*elderly(one.person.look?.face?.age));
  function send(one) {
    const { person,at } = one, { way = [] } = person, leaves = inShop(at) && !inShop(person); if (leaves) Object.assign(at,{ x:DOOR.x,z:DOOR.z }); at.leg = 0;
    one.runs = delta => {
      const there = headFor(at,delta,[...way,person],{ pace:way.length && !person.slowly ? JOG : paceOf(one),solids:inShop(at) ? shopSolids : solids.filter(s=>s!==one.solid),yard }); at.height = stairAt(at.x,at.z,at.height).height;
      if (there) { delete at.leg; one.runs = undefined; }
    };
  }
  function stand({ character:{ root },at:{ x,z,height,heading },solid }) { root.position.set(x,Math.max(height,sill(x,z)),z); root.rotation.y = heading; Object.assign(solid,{ x,z }); }
  // Goes on with their round, in sight or not. In the race (world/race.js) they run instead.
  function go(one,delta,walker,talking,afternoon) {
    const { person,at,solid } = one, to = next(one); if (!one.here) return;
    one.time += delta;
    // They may leave and return while the camera is looking the other way.
    if (one.visit && (!walker || (at.x-walker.x)**2+(at.z-walker.z)**2>16)) one.visit = null;
    if (one.runs) { one.runs(delta,walker); return stand(one); }
    if (to) {
      const { way = [] } = to.person, others = solids.filter(s=>s!==solid); if (walker) others.push({ x:walker.x,z:walker.z,r:BODY });
      one.ready = headFor(at,delta,[...way,to.person],{ talking,walker,pace:way.length ? JOG : paceOf(one),solids:others,yard }); stand(one); return arrive();
    }
    // Whoever says something to somebody beside them (`meets`) turns more to them than to the hero, so far that the head can do the rest wherever the hero stands. Whoever looks into the camera (`lens`) turns to it.
    const { meets,lens } = one, faces = lens && walker ? lens.anchors.head.position : meets && walker ? ahead(at,meets.at,walker) : walker;
    const round = afternoon && yardStops(one,afternoon,story);
    const stops = round || (person.walk ? [person,...person.walk] : [person]);
    const chat = !talking && round && one.heeds;
    stroll(at,delta,stops,{ pace:paceOf(one),walker:chat ? chat.at : faces,talking:!!chat || talking && !low(person.act),solids,self:solid,yard });
    if (round) pauseAtStop(one);
    stand(one);
  }
  // Where they look, [yaw, pitch], as far as a neck goes: at the hero, the more often the closer, at whoever is in a talk (`speaker`) or talks with their hands beside
  // them, into the camera (`lens`, ambush.js), at whom they chat with (`heeds`, chatter.js), or at the nearest neighbour in sight. Now and then at nobody, by a clock of their own.
  const eyes = new Vector3(), theirs = new Vector3();
  function regard(one,hero,speaker,other,reaction) {
    const { person } = one;
    const { root,anchors } = one.character, mind = Math.sin(0.9*one.age)+Math.sin(0.37*one.age);
    const distance2 = c => (c.root.position.x-root.position.x)**2+(c.root.position.z-root.position.z)**2;
    const nearby = speaker && speaker!==one && speaker.here && mind>-1 && distance2(speaker.character)<9;
    const wanted = [one.meets?.character,one.lens,(speaker===one || one.stares) && hero,!speaker && one.heeds?.character,
      other?.character,nearby && speaker.character,hero && (reaction || !one.visit && distance2(hero)<((mind+2.9)/0.45)**2) && hero];
    anchors.head.getWorldPosition(eyes);
    const toward = c => lookAt(eyes,c.anchors.head.getWorldPosition(theirs),root.rotation.y,person.act==='sit car' ? 2.4 : 1.3);
    for (const c of wanted) if (c) { const look = toward(c); if (look) return look; }
    // Only search the crowd when nobody already has their attention.
    let best = null, least = 9;
    if (mind>-0.6) for (const o of all.values()) if (o!==one && o.here) {
      const d = distance2(o.character);
      if (d>=9) continue;
      const rank = o.person.act==='talk' ? d-9 : d;
      if (rank>=least) continue;
      const look = toward(o.character); if (look) { best = look; least = rank; }
    }
    return best;
  }
  // Lives on for a moment. `hero` is there while one walks about, and `saying` is for whoever is in a talk (mood.js). Whoever is in a scene has an `act`, a `gaze` and a `mood` of their own there (way-home.js).
  function live(one,delta,hero,saying,speaker) {
    const { character:{ advance,root },at } = one; one.age += delta;
    const distant = root.userData.far===2 && !one.act && !one.runs && !saying && !one.heeds && one!==speaker;
    delta = poseTime(one,delta,distant); if (!delta) return;
    const exchange = bargain(one,all,speaker) ?? greeting(one,all,speaker), reaction = notice(one,hero,solids,story,speaker || saying || exchange);
    const does = activity(one,saying,exchange,reaction?.nod,reaction);
    const look = one.gaze!==undefined ? one.gaze : regard(one,one.blind ? null : hero,speaker,exchange?.other,reaction);
    const listening = saying?.listening || (!saying && (exchange?.listening || reaction?.nod));
    const heed = attend(one,look,delta,listening), act = changing(one,does,delta,!one.runs || !!one.act);
    // A nod to a passing friend has no spoken line to listen to.
    const tone = one.mood || reaction?.tone || exchange?.tone;
    advance(delta,{ speed:at.speed,heading:at.heading,ground:stairGround(at),act,heed,...express(one,delta,saying || tone && { tone }) });
    one.held?.thing?.userData.write?.();
  }
  // Whoever still has something to say and stands within reach. Nobody is held up who runs.
  function near(x,z,height = 0,reach = 2) {
    let best = null;
    for (const { person,here,at,runs } of all.values()) { const d = Math.hypot(at.x-x,at.z-z); if (here && !runs && d<reach && Math.abs(at.height-height)<0.5 && person.talk?.length && opening(person,story)) { best = person; reach = d; } }
    return best;
  }
  return { all,grow,drop,show,fewer,settle,stand,go,next,live,near,where:person=>all.get(person.id).at };
}
