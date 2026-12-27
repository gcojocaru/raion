// The ride on trolleybus 7 to any of its stops (world/stops.js): the yard, the bazaar, the House of Culture and the other quarter, La Macara. While a chapter goes on the driver takes nobody (`trolley` in eggs.js), or only where its story leads (`rides` in chapter.js).
// One chooses on the board at the stop, gets on, rides, and gets off elsewhere. All of it is played in the world as it is and filmed (ride-shots.js), and whoever wants no motion gets a card instead.
// All places lie around the same road, so only one of them is in the scene. What one leaves is let go of, because a crowd takes hundreds of megabytes: the bazaar and the others are built anew on the next ride. The yard is only taken out, and its people come anew.
import { bestOf } from './world/lap-plan.js';
import * as THREE from 'three';
import { el } from './tools/dom.js';
import { byNow } from './chapter.js';
import { headFor, isWalkKey } from './walk.js';
import { flow } from './world/light.js';
import { letGo } from './let-go.js';
import { photosReady } from './world/stock.js';
import { START } from './world/district.js';
import { stairAt } from './world/stair-plan.js';
import { FAILING } from './world/power.js';
import { LAMPS, SEAT } from './world/trolleybus.js';
import { OFF, STOPS } from './world/stops.js';
import { CLOSING, LANE, OPENED, SETS, SLOWS, STOP, boards, lateness } from './world/timetable.js';
import { LASTS, RIDES, SHOTS, TOUR, filmed } from './ride-shots.js';

const RIDE = { does:'urcă în troleibuz' };
// The street as it is where one gets on, behind the text of the card.
const STREET = { eye:[2,1.7,45.6],aim:[20,3,49],fov:50 };
// Where one stands in the middle door, metres from the middle of the trolleybus as in ride-shots.js, how high its floor is, and where one is beside it. `FAST` is how fast the hero gets on and off.
const DOOR = { x:0.35,z:0.45 }, FLOOR = SEAT.y, BESIDE = { x:0.35,z:2.2 }, FAST = 1.5, ANYWHERE = { left:-1e3,right:1e3,far:-1e3,near:1e3 };
// Seconds: how long one sees it leave, for how long it still drives when one sees it come, and how long the camera takes back to the hero.
const LEAVES = 6, COMES = 0.7, BACK = 1.6;
const nobody = { all:new Map(),near:()=>null };
// Where the people of the story can be (world/places.js, `place` in world/depot-plan.js). At the bazaar and the disco are others.
const LIVED = ['yard','quarter'];

// `stays` are the things of the scene that go along: the sky, the rain, the hero and his breath. All lights stay as well, because every shader depends on how many there are.
export function createRide(game,stays) {
  const { scene,walker,district,sound,look,calm } = game, dialog = document.getElementById('route'), list = document.getElementById('stops');
  const places = new Map([['yard',Object.assign(district,{ off:OFF })]]), making = new Map();
  // `bound` is where the ride goes that is on, and `peopled` whether the people of the yard are there or on their way.
  let here = 'yard', left = [], on = null, tour = 0, back = null, bound = null, peopled = true;
  const v = new THREE.Vector3(), still = new THREE.Matrix4(), now = () => flow.now.value+22;

  const BUILD = {
    async quarter(root) { const { buildQuarter,YARD,OFF:off } = await import('./world/quarter.js'); return Object.assign(buildQuarter(root),{ yard:YARD,off }); },
    async bazaar(root) { return (await import('./bazaar-place.js')).buildMarket(root,game.story,bestOf(game.store)); },
    async disco(root) { return (await import('./disco-place.js')).buildClub(root,game.hero,sound.on); }
  };
  async function make(id) {
    const root = new THREE.Group(); root.name = id; const place = Object.assign(await BUILD[id](root),{ root,hour:STOPS.find(s=>s.id===id).hour }); await Promise.all([photosReady(),look.prepare(root)]);
    // The ride may be over already, and then nobody comes there.
    if (bound!==id) return close(place); places.set(id,place); gather(place);
  }
  // Whoever is there comes one by one during the ride, so that most of them are there when one gets off. For each of them somebody goes who is not seen from the trolleybus, so there is never more than one crowd.
  const gather = place => place.gather?.(game.pause,body=>{ fewer(); return look.prepare(body); }).catch(error=>console.error(error));
  const lived = () => LIVED.includes(here), rides = () => { const to = game.ruled() ? byNow(game.chapter,game.story).rides : null; return !game.ruled() ? STOPS.map(s=>s.id) : to && game.story.has(to.once) ? to.to : []; };
  function fewer() { if (bound && bound!==here) (lived() ? game.folk : places.get(here)).fewer?.(); }
  function people() { if (!peopled) { peopled = true; game.gather(); } }
  // Built for every ride there. What failed is tried again.
  const built = id => { if (!places.has(id) && !making.has(id)) making.set(id,make(id).finally(()=>making.delete(id))); return making.get(id); };
  function close(place) { place.scatter?.(); place.close?.(); place.root.removeFromParent(); letGo(game.renderer,[place.root],scene); }
  function change(to) {
    if (here===to) return; const from = places.get(here), place = places.get(to); from.listen?.(sound.on,false); from.line.inside(false);
    if (lived()) { peopled = false; game.folk.show([]); }
    if (here==='yard') { left = scene.children.filter(o=>!o.isLight && !stays.has(o)); scene.remove(...left); } else scene.remove(from.root);
    if (to==='yard') { scene.add(...left); left = []; } else scene.add(place.root);
    // What both have is spared, so this comes last. Everything in the game knows the yard, so only the graphics card lets go of it, and it keeps the materials, or one could not be back at once.
    if (here==='yard') letGo(game.renderer,left,scene,true); else { places.delete(here); close(from); }
    here = to; bound = null; if (lived()) people(); sound.moved(place.doors,place.lamps.find(p=>p[3]===FAILING) ?? place.lamps[0]); game.shine();
  }
  // Nobody gets there after all, so nobody needs what was built for them.
  function stay() { bound = null; for (const [id,place] of [...places]) if (id!=='yard' && id!==here) { places.delete(id); close(place); } if (lived()) people(); }
  // At once, on foot beside the stop.
  function put() { const { off } = places.get(here); Object.assign(walker,off,{ height:0,speed:0,slide:undefined }); delete walker.leg; game.face(off.heading,0.04); }

  // The board at the stop. The trolleybus waits while one reads it.
  function choose() {
    if (!game.ready || on || dialog.open) return; const place = places.get(here); game.held.clear(); place.late = lateness(now(),OPENED+1); dialog.returnValue = '';
    const open = rides(); list.replaceChildren(...STOPS.map(({ id,name,says })=>el('button',{ value:id,disabled:id===here || !!open.length && !open.includes(id) },el('b',{ textContent:name }),el('span',{ textContent:id===here ? 'aici ești' : open.length && !open.includes(id) ? 'nu amu' : says })))); dialog.showModal(); list.querySelector('button:enabled').focus();
  }
  dialog.addEventListener('close',()=>{ const to = dialog.returnValue; game.focus(); if (to) go(to); });
  dialog.addEventListener('keydown',e=>{
    if (e.metaKey || e.ctrlKey || e.altKey) return; const all = [...list.querySelectorAll('button:enabled')], up = ['ArrowUp','KeyW'].includes(e.code), down = ['ArrowDown','KeyS'].includes(e.code), i = all.indexOf(document.activeElement);
    if (up || down) { e.preventDefault(); all.at((i+(down ? 1 : i<0 ? 0 : -1))%all.length).focus(); } else if (e.code==='KeyF' && !e.repeat && i>=0) { e.preventDefault(); all[i].click(); }
  });
  function go(to) {
    if (!game.ready || on || to===here) return; const { off } = places.get(here);
    // Whoever rides has found the trolleybus, also without the driver's joke.
    game.stats.found.trolley ??= 1; sound.hinge(); back = null;
    if (calm.matches) return card(to,STREET,4000,()=>{ change(to); places.get(to).late = lateness(now()); put(); });
    // It stands there with open doors, also for whoever has not come by the board.
    places.get(here).late = lateness(now(),OPENED+1); on = { to,part:'board',t:0,shot:'doors',since:0 }; delete walker.leg; drive(0);
    // From far away nobody walks there (the debug menu).
    if (Math.hypot(...local(walker))>14) leave();
  }
  const card = (to,view,long,move) => { const { name,says } = STOPS.find(s=>s.id===to); return game.through([el('b',{ textContent:name }),el('span',{ textContent:says }),...(view.keeps ? [el('i',{ textContent:'C – altă cameră · orice altă tastă – ai ajuns' })] : [])],async()=>{ if (bound!==to) return; await built(to); if (game.mode==='walk') await move(); else stay(); },long,view,() => { bound = to; if (to==='yard') return people(); if (here==='yard') peopled = false; return built(to); }).catch(error=>{ stay(); gather(places.get(here)); throw error; }); };

  const part = (name,more) => Object.assign(on,{ part:name,t:0,...more }), cut = shot => Object.assign(on,{ shot,since:0 });
  function leave() { places.get(here).late = lateness(now(),CLOSING); part('leave'); }
  // The middle of the ride, with the name of the stop. Whatever is still to be built is built meanwhile.
  function travel() {
    part('ride'); cut(TOUR[tour%TOUR.length]); const mine = on;
    card(on.to,{ get eye() { return on?.eye ?? STREET.eye; },get aim() { return on?.aim ?? STREET.aim; },get fov() { return on ? SHOTS[on.shot].fov : STREET.fov; },still:true,keeps:e=>on?.part==='ride' && e.code==='KeyC' && (on.asked = next()) },RIDES,async()=>{
      if (on!==mine) return; change(on.to); places.get(here).late = lateness(now(),-SLOWS-COMES); part('come'); cut('comes'); drive(0); await look.prepare(scene);
    }).catch(error=>{ stop(); put(); throw error; });
  }
  // Whoever chooses a camera keeps it until they choose another.
  function next() { cut(TOUR[++tour%TOUR.length]); return true; }
  function stop() { if (!on) return; places.get(here).line.inside(false); on = null; walker.speed = 0; walker.height = 0; delete walker.leg; }
  // Gets off at once.
  function arrive() { const place = places.get(here); place.late = lateness(now(),OPENED+1); stop(); put(); }

  // Where the trolleybus will be when this frame is drawn: everything that rides along goes by that.
  function drive(delta) { const { line,late } = places.get(here); line(now()+delta+late); line.bus.updateWorldMatrix(true,false); return line.bus; }
  const world = (x,y,z) => places.get(here).line.bus.localToWorld(v.set(x,y,z)), local = ({ x,z }) => { places.get(here).line.bus.worldToLocal(v.set(x,0,z)); return [v.x-DOOR.x,v.z]; };
  const ground = ({ x,z }) => { world(x,0,z); return { x:v.x,z:v.z }; };
  function aboard({ x,z },forward) { const { x:X,z:Z } = ground({ x,z }), { elements:e } = places.get(here).line.bus.matrixWorld, [dx,dz] = forward ? [e[0],e[2]] : [e[8],e[10]]; Object.assign(walker,{ x:X,z:Z,height:FLOOR,heading:Math.atan2(-dx,-dz),speed:0 }); }
  // Up or down the steps in the door.
  const climb = () => { const [,z] = local(walker); walker.height = FLOOR*Math.min(1,Math.max(0,(1.7-z)/1.1)); return z; };
  // One moment of the ride. Says whether the hero is on it, and so nobody else moves them.
  function step(delta) {
    if (dialog.open) places.get(here).late -= delta;
    // Whoever waits at the stop while the story wants them to ride does not wait for the whole timetable: the next one sets out at once, as long as the street is empty.
    const from = places.get(here); if (!on && game.ruled() && rides().length && !from.trolley && !from.cars?.some(Boolean) && Math.hypot(walker.x-from.off.x,walker.z-from.off.z)<12) from.late = lateness(now(),SETS);
    if (back && (back.t += delta)>BACK) back = null;
    if (!on) return false; if (on.part!=='ride' && game.mode!=='walk') { stop(); return false; }
    // It waits until one is in.
    const seen = places.get(here); if (on.part==='board') seen.late -= delta; on.t += delta; on.since += delta; drive(delta);
    if (on.part==='board') { headFor(walker,delta,[ground(BESIDE),{ ...ground(DOOR),turn:walker.heading }],{ pace:FAST,solids:[],yard:ANYWHERE }); if (climb()<0.75 || on.t>7) leave(); }
    else if (on.part==='leave') { aboard(DOOR); if (on.t>2.1 && on.shot==='doors') cut('leaves'); if (on.t>LEAVES && game.ready) travel(); }
    else if (on.part==='ride') {
      aboard(SEAT,true); if (on.since>LASTS && !on.asked) next();
      // The street has an end. Between two shots nobody sees that one is further back again.
      if (Math.abs(seen.line.bus.position.x-STOP)>(on.since ? 150 : 110)) { seen.late -= 12; drive(delta); }
    } else if (on.part==='come') { aboard(DOOR); if (on.t>COMES+SLOWS-0.5 && on.shot==='comes') cut('steps'); if (on.t>COMES+SLOWS+OPENED) part('off'); }
    else {
      const { off } = seen, there = headFor(walker,delta,[ground(BESIDE),{ ...off,turn:off.heading }],{ pace:FAST,solids:seen.solids,yard:ANYWHERE }), z = climb();
      if (there && Math.cos(walker.heading-off.heading)>0.99 || on.t>9) release(); else on.out = z>3.4;
    }
    if (on) film(); return true;
  }
  // The camera goes back to where it is while one walks.
  function release() { back = { t:0,eye:on.eye,aim:on.aim,fov:SHOTS[on.shot].fov }; game.face(walker.heading,0.04); stop(); }
  function film() {
    const { line } = places.get(here), shot = SHOTS[on.shot], { eye,aim } = filmed(on.shot,on.since,shot.stands ? 6 : LASTS); line.inside(!!shot.inside);
    on.aim = world(...aim).toArray(); if (shot.stands) still.makeRotationY(Math.PI).setPosition(STOP,0,LANE).premultiply(line.bus.parent.matrixWorld); else still.copy(line.bus.matrixWorld); on.eye = v.set(...eye).applyMatrix4(still).toArray();
  }

  const ride = {
    get here() { return here; },get there() { return here!=='yard'; },get peopled() { return peopled; },fewer,get place() { return places.get(here); },get yard() { return here==='yard' ? game.yard : places.get(here).yard; },
    // Who lives here: `folk` of the story, whoever is at the bazaar and at the disco, or nobody.
    get folk() { return lived() ? game.folk : places.get(here).folk ?? nobody; },get lived() { return lived(); },
    // The hero sits as long as one rides, and is seen in all shots but those that are their own eyes. The camera is `covered` in the cabin, where no rain falls on it.
    get on() { return !!on; },get seen() { return !SHOTS[on.shot].eyes; },get covered() { return !!on && !!SHOTS[on.shot].inside; },get sits() { return on?.part==='ride' ? { sit:1,since:0,high:0.455,looks:1 } : null; },
    // As long as the stop one rides to is being built, nothing ends the card.
    get building() { return making.size>0; },
    go,choose,step,
    // To another place without the ride, `at` some spot there (the debug menu).
    visit:(to,at = {}) => game.through('',async()=>{ stop(); bound = to; await built(to); change(to); put(); Object.assign(walker,at); }),
    // At once and without a card, for whatever begins in the yard.
    home() { const rode = !!on; stop(); back = null; if (dialog.open) dialog.close(''); if (here!=='yard' || rode) { change('yard'); places.get(here).late = lateness(now()); put(); } stay(); },
    view() { if (on) return on.eye && { eye:on.eye,aim:on.aim,fov:SHOTS[on.shot].fov }; if (!back) return null; const k = 1-back.t/BACK; return { ...back,share:k*k*(3-2*k) }; },
    // The lamps in the ceiling. They are those of the street, which are far away meanwhile, because every shader depends on how many there are.
    shine(bulbs) { if (on) bulbs.forEach((bulb,i)=>{ bulb.position.copy(world(LAMPS[i],2.35,0)); bulb.color.set('#ffd09a'); bulb.distance = 5; bulb.intensity = 3.2*flow.dusk.value; }); },
    // What a key does on the ride. Says whether it did anything: Escape opens the menu as always, and whoever is out of the door walks on.
    key(e) {
      if (!on || e.key==='Escape' || e.code==='KeyM') return false; if (on.part==='off' && on.out && isWalkKey(e.code)) { release(); return false; }
      if (!e.repeat && ['KeyF','Space','Enter'].includes(e.code)) if (['come','off'].includes(on.part)) arrive(); else if (on.part!=='ride' && game.ready) { leave(); travel(); }
      return true;
    },
    // Only the yard has stairs, a shop and a flat.
    stairs:(x,z,height) => here==='yard' ? stairAt(x,z,height) : places.get(here).stairs?.(x,z) ?? stairAt(...START),
    offer:{ where:['yard','quarter'],find:()=>{ const at = places.get(here); return (here!=='yard' || rides().length>0) && (at.boards ?? boards)(walker,at.trolley) && RIDE; },act:choose }
  };
  return ride;
}
