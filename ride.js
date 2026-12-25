// The ride on trolleybus 7 to the other quarter, La Macara (world/quarter.js), and back. While a chapter goes on the driver takes nobody (`trolley` in eggs.js).
// Both places have the same coordinates, so only one of them is in the scene. The yard with everybody in it is taken out and put back as it was.
import * as THREE from 'three';
import { el } from './tools/dom.js';
import { flow } from './world/light.js';
import { photosReady } from './world/stock.js';
import { START } from './world/district.js';
import { stairAt } from './world/stair-plan.js';
import { FAILING } from './world/power.js';
import { boards, lateness } from './world/timetable.js';

const RIDE = { does:'urcă în troleibuz' };
// The street as it is where one gets on, behind the text of the card: the way there, and the way back.
const STREET = { eye:[2,1.7,45.6],aim:[20,3,49],fov:50 }, CARDS = [['La Macara','Cu troleibuzul 7, cîteva stații mai încolo'],['Troleibuzul 7','Înapoi, spre casă']];
// Where one stands after getting off in the yard, beside the shelter and not before its wall. In the quarter that is its START.
const OFF = { x:9.2,z:43.4,heading:-0.1 };

// `stays` are the things of the scene that go along: the sky, the rain, the hero and his breath. All lights stay as well, because every shader depends on how many there are.
export function createRide(game,stays) {
  const { scene,walker,district,sound,look } = game; let there = false, quarter = null, left = [], making = null;
  async function make() {
    const { buildQuarter,YARD,START:off } = await import('./world/quarter.js'), root = new THREE.Group(), next = buildQuarter(root); root.name = 'quarter';
    await Promise.all([photosReady(),look.prepare(root)]); quarter = Object.assign(next,{ root,off,yard:YARD });
  }
  const built = () => making ??= make().catch(error=>{ making = null; throw error; });
  function change(to) {
    if (there===to) return; there = to;
    if (to) { left = scene.children.filter(o=>!o.isLight && !stays.has(o)); scene.remove(...left); scene.add(quarter.root); } else { scene.remove(quarter.root); scene.add(...left); left = []; }
    // The trolleybus one came with still stands there.
    const { place } = ride; place.late = lateness(flow.now.value+22); sound.settle(place.doors,place.lamps.find(p=>p[3]===FAILING));
    const off = to ? quarter.off : OFF; Object.assign(walker,off,{ height:0,speed:0,slide:undefined }); game.face(off.heading,0.04);
  }
  function go() {
    if (!game.ready) return; const to = !there, [name,says] = CARDS[+there]; sound.hinge();
    // Whoever rides has found the trolleybus, also without the driver's joke.
    if (to) game.stats.found.trolley ??= 1;
    return game.through([el('b',{ textContent:name }),el('span',{ textContent:says })],async()=>{ await built(); if (game.mode==='walk') change(to); },4000,STREET,built());
  }
  const ride = {
    get there() { return there; },get place() { return there ? quarter : district; },get yard() { return there ? quarter.yard : game.yard; },go,
    // At once and without a card, for whatever begins in the yard.
    home() { change(false); },
    // In the other quarter there are no stairs, no shop and no flat.
    stairs:(x,z,height) => there ? stairAt(...START) : stairAt(x,z,height),
    offer:{ where:['yard','quarter'],find:()=>(there || !game.ruled()) && boards(walker,ride.place.trolley) && RIDE,act:go }
  };
  return ride;
}
