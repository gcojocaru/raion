// The people at the disco. Those who stand, sit and smoke live like the residents of the yard (folk.js), and those on the floor dance by the beat of the song (world/disco-steps.js).
import { Vector3 } from 'three';
import { createFolk } from './folk.js';
import { express, attend } from './mood.js';
import { PEOPLE, DANCERS, PAIRS, BOUNDS, PLACE, stands, toWorld, depth } from './world/disco-plan.js';
import { stepAt, pairAt, turnPair } from './world/disco-steps.js';

// Nobody here knows anything of the story.
const SILENT = { has:()=>false,heard:()=>false,over:()=>false,affords:()=>false }, TWO_PI = 2*Math.PI, turned = a => a-TWO_PI*Math.round(a/TWO_PI);
export function createCrowd(scene,solids) {
  const folk = createFolk(scene,solids,SILENT,BOUNDS), dancers = new Set(DANCERS.map(p=>p.id)), middle = new Map(PAIRS.map(p=>[p.id,p])), hold = new Map(PAIRS.map(p=>[p.id,{ hold:0,travel:0 }])), eyes = new Vector3(), theirs = new Vector3();
  const people = PEOPLE.map(p=>{ const at = stands(p); return { ...p,x:at.x,z:at.z,turn:at.heading,height:at.height }; });
  // First whoever one sees from the square. Then the hall fills one by one while the hero is on the way there.
  const first = people.filter(p=>depth(p.x,p.z)<0.9), later = people.filter(p=>!first.includes(p)); let turn = 0;
  async function gather(some,pause,made = () => {}) { const mine = turn; for (const p of some) { const body = await folk.grow(p,pause); if (body) await made(body); if (mine!==turn) return folk.drop(p.id); folk.show(people.filter(o=>o===p || folk.all.has(o.id))); const one = folk.all.get(p.id); one.at.height = p.height; folk.stand(one); } }
  // Nobody comes any more, and one of them goes, or everybody.
  function fewer() { turn++; folk.fewer(); }
  function scatter() { turn++; folk.show([]); }
  // Where a neck gets to from here, or null when it does not.
  function toward(one,other) {
    one.character.anchors.head.getWorldPosition(eyes); other.anchors.head.getWorldPosition(theirs); const dx = eyes.x-theirs.x, dz = eyes.z-theirs.z, yaw = turned(Math.atan2(dx,dz)-one.character.root.rotation.y); return Math.abs(yaw)<1.1 ? [yaw,Math.max(-0.4,Math.min(0.4,Math.atan2(theirs.y-eyes.y,Math.hypot(dx,dz))))] : null;
  }
  // Two who dance with each other move, and so does what one bumps into.
  function place(one) { const { person,at } = one, { travel,hold:close } = hold.get(person.pair), spot = pairAt(middle.get(person.pair),person.led,travel,close), p = toWorld(spot.x,spot.z); Object.assign(at,{ x:p.x,z:p.z,heading:spot.turn+PLACE.turn }); folk.stand(one); }
  // Before anybody is drawn. `song` and `beat` are those of the deck.
  function step(delta,song,beat) {
    for (const [id,now] of hold) { const close = stepAt({ seed:1,pair:id },song,beat).close; turnPair(now,close,delta,song.bpm); }
    for (const one of folk.all.values()) if (one.person.pair) place(one);
  }
  // Lives on for a moment. Somebody who dances looks at whom they dance with, and at the `hero` when that is close by.
  function live(one,delta,song,beat,hero) {
    const { person,character,at } = one; if (person.plays) return dj(one,delta,song,beat,hero); if (!dancers.has(person.id)) return folk.live(one,delta,hero,undefined,undefined); one.age += delta;
    const near = Math.hypot(hero.root.position.x-at.x,hero.root.position.z-at.z)<2.1, mind = Math.sin(0.7*one.age)+Math.sin(0.31*one.age), other = person.pair && [...folk.all.values()].find(o=>o!==one && o.person.pair===person.pair), act = stepAt(person,song,beat);
    const look = near && !act.close && mind>-0.4 && toward(one,hero) || other && mind>-1.2 && toward(one,other.character) || null; character.advance(delta,{ speed:0,heading:at.heading,act,heed:attend(one,look,delta),...express(one,delta,{ tone:act.on>0.5 && mind>-0.9 ? 'happy' : 'warm' }) });
  }
  // He nods behind his deck, and at the top of a song he lifts both hands.
  function dj(one,delta,song,beat,hero) { one.age += delta; const act = { ...stepAt({ seed:one.person.seed },{ ...song,together:undefined,pairs:undefined },beat) }; for (const a of [act,act.past]) if (a) { if (a.dance!=='arms') a.dance = 'shuffle'; a.much *= a.dance==='arms' ? 0.9 : 0.55; a.on *= 0.75; } one.character.advance(delta,{ speed:0,heading:one.at.heading,act,heed:attend(one,null,delta),...express(one,delta,{ tone:'warm' }) }); }
  return { all:folk.all,first,later,gather,fewer,scatter,step,live,go:(one,delta,walker) => { if (!dancers.has(one.person.id)) { folk.go(one,delta,walker,false); } } };
}
