// The House of Culture on a Friday night as a place one can be in: the square, the foyer and the hall (world/disco.js), the crowd, the music and the lamps. The trolleybus comes here (ride.js), and it has a page of its own (discoteca-page.js).
import * as THREE from 'three';
import { DANCES } from './character/recorded-dance.js';
import { createCrowd } from './disco-crowd.js';
import { createBirds } from './world/birds.js';
import { buildDisco } from './world/disco.js';
import { createShow, show } from './world/disco-lights.js';
import { createDeck } from './world/disco-music.js';
import { DESK, HALL, LAMPS, POSTS, depth, floorAt, steps, toLocal, toWorld } from './world/disco-plan.js';
import { rankFade } from './world/geom.js';
import { makeMaterials } from './world/materials.js';
import { STREET } from './world/power.js';
import { buildRoadside } from './world/roadside.js';

// The hero dances what they are told, each dance until F brings the next, and the first step on the way elsewhere ends it.
const KNOWN = ['twist','pot','kicks','arms','shuffle','jumps','ducks'];
export function buildClub(scene,hero,on) {
  const materials = makeMaterials(), disco = buildDisco(materials), place = buildRoadside(scene,materials,'disco'), { solids,step } = place, lamps = createShow(disco.inside,scene), deck = createDeck({ on }), crowd = createCrowd(scene,solids);
  scene.add(disco.root); solids.push(...disco.solids);
  const door = toWorld(0,0), post = toWorld(POSTS[0].x,POSTS[0].z), places = LAMPS.map(l=>{ const p = toWorld(l.at[0],l.at[2]); return { ...l,x:p.x,y:l.at[1],z:p.z,tone:new THREE.Color(l.colour) }; });
  let deep = 0, heard = null, playing = false; const gone = new AbortController();

  const moves = { on:0,nth:-1,past:null,t:1,wants:false };
  function dance() { const again = moves.wants && moves.on>0.2; moves.past = again ? KNOWN[moves.nth%KNOWN.length] : null; moves.t = again ? 0 : 1; moves.nth++; moves.wants = true; }
  // The act of the hero, or null when they do not dance. `leaves` is whether they are on their way elsewhere.
  function does(delta,leaves) {
    if (leaves) moves.wants = false; moves.on = Math.max(0,Math.min(1,moves.on+(moves.wants ? delta/0.7 : -delta/0.28))); moves.t += delta/0.7; if (!moves.on) return null;
    const { beat,song } = deck, at = name => ({ dance:name,at:beat/DANCES[name].beats,on:moves.on,much:1 }), now = at(song.together && moves.wants && moves.nth%2===0 ? song.together : KNOWN[moves.nth%KNOWN.length]); return moves.past && moves.t<1 ? { ...now,past:at(moves.past),t:moves.t } : now;
  }
  // What F does here. The first that fits wins.
  const SONG = { does:'altă melodie',act:()=>deck.another() }, FIRST = { does:'dansează',act:dance }, NEXT = { does:'alt dans',act:dance };
  function offer({ x,z }) { const p = toLocal(x,z); return depth(x,z)<=0.97 ? null : Math.hypot(p.x-DESK.x,p.z-HALL.far)<2.2 ? SONG : moves.wants ? NEXT : FIRST; }

  // Night outside, and inside only what burns there: the sky gives way to the light that comes back from the walls. What `light` has set is the light of the square: it is taken anew whenever it is not what was left here.
  const base = {}, tone = new THREE.Color(); let mine = null;
  function illuminate(light,air,bulbs,{ x,z }) {
    if (light.sun.intensity!==mine) Object.assign(base,{ sun:light.sun.intensity,env:air.environmentIntensity,sky:light.sky.color.clone(),earth:light.sky.groundColor.clone(),fill:light.sky.intensity,fog:air.fog.color.clone(),haze:air.fog.density });
    const deep = depth(x,z), dark = 1-deep; mine = light.sun.intensity = base.sun*dark*dark; air.environmentIntensity = base.env*(0.06+0.94*dark*dark); light.sky.color.copy(base.sky).multiplyScalar(dark).add(tone.copy(show.wash.value).multiplyScalar(9*deep*deep)); light.sky.groundColor.copy(base.earth).multiplyScalar(dark).add(tone.multiplyScalar(0.45)); light.sky.intensity = base.fill*(0.5*dark+0.5)+0.4*deep;
    air.fog.color.copy(base.fog).multiplyScalar(dark).add(tone.copy(show.wash.value).multiplyScalar(0.3*deep)); air.fog.density = base.haze+(0.017-base.haze)*deep;
    const open = places.map(p=>({ p,d:Math.hypot(p.x-x,p.z-z)/Math.sqrt(p.power)/(p.pull ?? 1),much:Math.min(1,Math.max(0,(deep-p.from)/0.12))*Math.min(1,Math.max(0,(p.to-deep)/0.12)) })).filter(o=>o.much>0).sort((a,b)=>a.d-b.d), weigh = rankFade(open.map(o=>o.d),bulbs.length);
    bulbs.forEach((bulb,i)=>{ const o = open[i]; bulb.intensity = 0; if (!o) return; const { p,much } = o; bulb.position.set(p.x,p.y,p.z); bulb.color.copy(p.tone); bulb.distance = p.reach; bulb.intensity = p.power*much*weigh[i]*(p.show && heard ? 0.15+1.1*heard[p.show] : 1); });
  }
  const own = { deck,crowd,disco,steps,lamps:[[post.x,6.7,post.z,STREET]],
    // The sound knows the yard: two doors that bang and a lamp that hums. Here these are the door of the house, twice, and the first post.
    doors:[[door.x,door.z],[door.x-4,door.z+0.6]],birds:createBirds(scene,[]),ground:disco.ground,does,offer,illuminate,
    // Those of the crowd who do not dance live like the residents of the yard, and all others by the beat.
    folk:{ ...crowd,near:()=>null,next:()=>null,settle() {},live:(one,delta)=>crowd.live(one,delta,deck.song,deck.beat,hero) },
    // Whoever is right at the camera would fill the picture, and between the square and the hall there are walls.
    hides:({ character:{ root:{ position } },at },eye) => Math.abs(depth(at.x,at.z)-deep)>=0.8 || Math.hypot(position.x-eye.x,position.z-eye.z)<=1,
    warm:({ x,z,height = 0 }) => height>=1 || depth(x,z)>=0.2,
    stairs:(x,z) => { const cover = depth(x,z); return { height:floorAt(x,z).height,cover,close:0,floor:cover>0.2 }; },
    // How strong the colours of the picture are.
    get vivid() { return 0.15+0.85*deep; },get happy() { return 0.55*moves.on; },
    gather:(pause,made) => crowd.gather([...crowd.first,...crowd.later],pause,made),fewer:crowd.fewer,scatter:crowd.scatter,
    // For good: the music takes more than the hall.
    close() { gone.abort(); deck.close(); },
    // The music plays only for those who are here. `sounds` is whether anything is to be heard, and in a game that stands still `delta` is 0.
    listen(sounds,runs) { if (deck.on!==sounds) deck.set(sounds); if (runs!==playing) { playing = runs; deck.pause(!runs); if (runs && sounds) deck.wake(); } },
    step(delta,camera,height,walker) {
      deep = depth(walker.x,walker.z); const away = Math.hypot(walker.x-door.x,walker.z-door.z); deck.step(delta,{ depth:deep,away });
      const { song,beat } = deck; heard = lamps.step(delta,song,beat,Math.min(1,Math.max(deep,0.35*(1-away/30)))); crowd.step(delta,song,beat);
      // The house has no windows one sees through, so whoever is outside does not draw the hall, and the other way round.
      disco.outside.visible = deep<0.985; disco.inside.visible = deep>0.01 || away<26; step.call(place,delta,camera);
    }
  };
  document.addEventListener('visibilitychange',()=>{ if (playing) deck.pause(document.hidden); },{ signal:gone.signal });
  // Not `Object.assign`, which would read `vivid` and `happy` once and for all.
  return Object.defineProperties(place,Object.getOwnPropertyDescriptors(own));
}
