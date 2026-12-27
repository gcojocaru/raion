// The bazaar as a place one can be in: the street of stalls (world/bazaar.js), the road before it, and those who sell and buy. The trolleybus comes here (ride.js), and it has a page of its own (bazaar-page.js).
import { CHAPTERS, peopleOf } from './chapter.js';
import { createFolk } from './folk.js';
import { holds } from './talk.js';
import { buildBazaar } from './world/bazaar.js';
import { BOUNDS, CUSTOMERS, LAMPS, SAG, SELLERS, STALLS, STREET, WIRES, at, hangs, raised } from './world/bazaar-plan.js';
import { createBirds } from './world/birds.js';
import { GOODS, posted } from './world/depot-plan.js';
import { makeMaterials } from './world/materials.js';
import places from './world/places.js';
import { STREET as LINE } from './world/power.js';
import { buildRoadside } from './world/roadside.js';
import { LEFT, taken } from './world/search-plan.js';
import { TALKS } from './world/bazaar-talk.js';
import { LEFTS, MET, STOPWATCH, bought } from './world/stall-goods.js';

// Pigeons live well where people eat out of paper. They sit on the wire that comes from the gate.
export const FLOCKS = [{ kind:'pigeon',count:7,ground:[-34.4,64.2,1.3],perches:Array.from({ length:10 },(_,i)=>hangs(WIRES[0],WIRES[1],SAG,0.25+0.07*i)) }];
// Whoever is there because of the story: after chapter 3 the two sell what was in the bag, once, and somebody has the galoshes that go with theirs.
export const RIGHTS = { x:-29.8,z:57.35,w:1,d:0.55,turn:0 };
export const guests = story => peopleOf(CHAPTERS[2],places.people).map(p=>posted(p,story)).filter(p=>p.place==='bazaar' && (p.if ? holds(p.if,story) : !story.has('sold_dear') && !story.has('sold_cheap')));
export const brought = (who,story) => [...(who.some(p=>p.name==='Vadic') ? [{ ...GOODS,kind:'loot',things:taken(story.has).filter(id=>id!==LEFT) }] : []),...(who.some(p=>p.name==='Un om cu galoși') ? [{ ...RIGHTS,kind:'rights' }] : [])];
// Once he has the left ones, too, he stands beside the man who had nothing else to sell.
const bed = STALLS.find(s=>s.goods==='galoshes');
export const partner = story => story.has(MET) ? peopleOf(CHAPTERS[2],places.people).filter(p=>p.name===TALKS.rights.name).map(p=>({ ...p,...TALKS.rights,id:'bazaar-rights',if:undefined,...at(bed,0.44,-0.85),turn:bed.turn+Math.PI })) : [];
// `record` is the best time of the run (lap.js), which is on the cardboard once he has the stopwatch.
export function buildMarket(scene,story,record = null) {
  const materials = makeMaterials(), here = guests(story), things = brought(here,story), bazaar = buildBazaar(materials,things,{ met:story.has(MET),lefts:story.has(bought(LEFTS)),record:story.has(STOPWATCH) && record }), place = buildRoadside(scene,materials,'bazaar'), { solids,step } = place, folk = createFolk(scene,solids,story,BOUNDS), people = [...SELLERS,...CUSTOMERS.filter(p=>!p.until || !story.has(p.until)),...here,...partner(story)].sort((a,b)=>a.x-b.x);
  scene.add(bazaar.root); solids.push(...bazaar.solids,...things);
  // The sound knows the yard: doors that bang, a waltz on a radio four metres beside the second of them, and a lamp that hums. Here these are the hall, the player among the cassettes, and the first post.
  let turn = 0; const player = at(STALLS.find(s=>s.goods==='cassettes'),0.9,0.1), birds = createBirds(scene,FLOCKS);
  return Object.assign(place,{ folk,birds,kiosks:bazaar.kiosks,fitting:bazaar.fitting,mirror:bazaar.mirror,carton:bazaar.carton,raised,doors:[[STREET.right,STREET.z],[player.x-4,player.z+0.6]],lamps:LAMPS.map(({ x,z })=>[x,5.9,z+1.1*Math.sign(STREET.z-z),LINE]),ground:bazaar.ground,
    // Whoever stands before a stall can talk over its counter.
    reach:2.6,
    // Everybody comes one by one, whoever is nearest to the gate first. `made` gets every body before it shows.
    async gather(pause,made = () => {}) { const mine = ++turn; for (let i=0;i<people.length;i++) { const body = await folk.grow(people[i],pause); if (body) await made(body); if (mine!==turn) return folk.drop(people[i].id); folk.show(people.filter(p=>p===people[i] || folk.all.has(p.id))); } },
    // Nobody comes any more, and one of them goes, or everybody.
    fewer() { turn++; folk.fewer(); },scatter() { turn++; folk.show([]); },
    step(delta,camera,height) { step.call(place,delta,camera); bazaar.step(delta,height); }
  });
}
