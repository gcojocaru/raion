// „Pin spate” as it is played (world/queue.js, queue-show.js, queue-signs.js): once Ira has found hers the queue begins to move, and until eight one moves up while nobody looks back. The place decides what one may still buy, and how much (world/goods.js).
import * as THREE from 'three';
import { createQueueStage } from './world/queue.js';
import { createQueueShow } from './world/queue-show.js';
import { createQueueSigns } from './world/queue-signs.js';
import QUEUED from './world/queue-voices.js';
import { PLACES, HABITS, FRIENDS, AFTER, spotOf } from './world/queue-plan.js';
import { steer, headFor, WALK } from './walk.js';
import { el } from './tools/dom.js';

// The end of the queue, and the way one looks beside it: from the free side, or whoever he has passed would stand in the picture.
export const TAIL = spotOf(PLACES), ASIDE = Math.PI+0.36;
const EIGHT = { does:'stai la rînd' }, DAWN = 30;
// How he stands there, at the back of Andrei, and from where Ira runs to them: behind the corner of the shop, on the fourth part of her way.
const VIEW = { eye:[24,1.5,20],aim:[38,2.5,9],fov:42 }, PLACE = { x:TAIL.x,z:TAIL.z,turn:Math.PI-TAIL.turn }, CORNER = { x:31.5,z:14,leg:3 };

// `game` is what main.js shares with the parts of a chapter.
export function createQueueGame(game) {
  const { scene,folk,sound,hero,walker,story,store,calm,camera } = game, a = new THREE.Vector3();
  const line = createQueueStage({ scene,folk }), show = createQueueShow(document.getElementById('line'),{ store,calm }), signs = createQueueSigns({ scene,hero,calm }); let crouch = 0, spoken = '';
  // It begins by itself after the talk with Ira. Whoever came back to a saved game stands in the queue with F.
  const waits = () => (story.has('ira_ahead') || story.has('ira_behind')) && !story.has('inside') && !story.has('tin') && !story.has('tin_lost') && !line.staged && !game.gathering && Math.hypot(walker.x-TAIL.x,walker.z-TAIL.z)<2.5;
  function stop() { joins = toured = null; if (!line.staged) return; line.stop(); show.stop(); signs.stop(); }
  function start(quick = false) {
    if (!game.chapter.queue || game.mode!=='walk' || !game.ready || story.has('inside')) return false; if (game.gathering) { game.say('Vecinii încă se adună. Mai încearcă oleacă.'); return false; }
    game.quit(); game.through(quick ? '' : [el('b',{ textContent:'Cinci și jumate' }),el('span',{ textContent:'Strecoară-te în față cît nu se uită nimeni, și intră în rînd cînd se întoarce cineva. În urmă tăt vin oameni: dacă te prind, te duci după dînșii.' }),el('i',{ textContent:'Apasă orice tastă' })],()=>{
      if (game.mode!=='walk') return; game.clear(); story.set('eight'); game.opens(); game.restage(); for (const one of folk.all.values()) folk.settle(one);
      line.start(walker,story.has('ira_behind')); show.start(); show.shoot(quick ? null : 'open'); show.draw(line.now); game.face(ASIDE,0.12); game.setHour('night',0); game.setHour('dawn',DAWN); game.cues = quick ? [] : [()=>game.call('Iurii','D1'),()=>game.call('Marcel','M4'),()=>game.call('Iurii','D2'),()=>game.think('eight')]; },quick ? 350 : 12000,quick ? null : VIEW); return true;
  }
  // What they say in the queue is heard from where they stand.
  function utter(name,text,one = line.watcher) { const file = QUEUED[name+': '+text]; if (file && one) sound.say([[file,[one.at.x,1.6,one.at.z]]]); }
  function step(delta) {
    const { held } = game, keys = steer(held), go = show.shot==='open' ? 0 : Math.sign(keys[1]), said = line.step(delta,walker,go,held.has('Shift')), q = line.now; signs.step(delta,q);
    const now = q.phase==='tell' ? q.who+': '+q.word : ''; if (now && now!==spoken) utter(q.who,q.word); spoken = now;
    if (said==='tell') sound.drum(1); else if (said==='look') sound.drum(0);
    else if (said==='caught') { sound.kick(); utter(q.who,HABITS[q.who].cries); } else if (said==='home') held.clear(); else if (said==='kept') { show.greet(); sound.pencil(); utter(q.friend,FRIENDS[q.friend],line.friend); } else if (said==='close') game.cheer('Cît pe ce!'); else if (said==='hid') sound.click(true); else if (said==='calm') sound.drum(-1);
    else if (q.over) { held.clear(); if (said==='first') sound.done(); else sound.hinge(); if (game.counting()) Object.assign(game.stats,{ place:q.place,seen:q.seen }); game.opens(q.place); game.cues = [()=>game.call('Iurii','J3'),()=>game.call('Marcel','J4')]; show.finish(q); show.shoot('end'); signs.stop(); }
    show.draw(q);
  }
  // Once it is over the next step leads through the door.
  function after() { if (line.staged && !line.on && show.shot==='end' && game.ready && steer(game.held).some(Boolean)) game.visit(true); }
  const distract = () => { if (!show.shot && line.distract()) game.cheer('„S-a mișcat perdeaua!”'); };
  // Once Andrei has let him in he goes to his place by himself, and again when Ira comes, who then speaks first. `joins` is that way, and `asked` who has been waited for already.
  let joins = null, asked = new Set(); const free = () => game.mode==='walk' && game.ready && !game.talking && !line.staged && !toured;
  function join(delta) {
    if (!story.has('in_line')) asked.clear(); const met = story.has('ira_ahead') || story.has('ira_behind') || story.has('eight'); if (!story.has('in_line') || met || !free()) return !!(joins = null);
    const ira = [...folk.all.values()].find(o=>o.here && o.person.name===AFTER && o.person.if==='in_line'), far = Math.hypot(walker.x-PLACE.x,walker.z-PLACE.z), due = !asked.has('place') ? 'place' : ira && !asked.has(AFTER) ? AFTER : null;
    if (!joins && due && far<6) joins = { due,t:0,who:{ x:walker.x,z:walker.z,heading:walker.heading,speed:walker.speed,height:walker.height } }; if (!joins) return false;
    if (!joins.t && due==='place') for (const one of folk.all.values()) if (one.person.name===AFTER && folk.next(one)) Object.assign(one.at,CORNER);
    const { who } = joins; joins.t += delta; const there = headFor(who,delta,[PLACE],{ pace:WALK,solids:game.district.solids,yard:game.yard }); if (joins.t>6) Object.assign(who,PLACE);
    Object.assign(walker,{ x:who.x,z:who.z,heading:who.heading,speed:who.speed,slide:undefined });
    if (there || joins.t>6) { asked.add(joins.due); if (joins.due===AFTER) game.speak(ira.person); else game.turn(1.8,0.12); joins = null; } return true;
  }
  // The first time one comes near, the view goes along the whole queue and back. No key or click ends it: whoever comes walking has keys and the mouse in hand.
  let toured = null; const tour = () => { if (!calm.matches && free()) { game.held.clear(); toured = { t:0 }; } };
  // Beside the queue he sneaks. Says whether he does.
  function sneak(delta,mien) {
    if (!line.on && crouch<=0.02) { crouch = 0; return false; }
    const q = line.now, low = line.on && q.phase!=='back', ease = 1-Math.exp(-9*delta); crouch += ((low && !q.hidden ? 0.75 : 0)-crouch)*ease;
    const speed = Math.max(walker.speed,crouch); hero.advance(delta,{ ...mien,heed:[0,0,0],speed,strideDelta:speed>0.02 ? delta*walker.speed/speed : delta,heading:walker.heading,sneak:low ? 1 : 0 }); return true;
  }
  // Where the camera stands while it is played, or null.
  const view = delta => toured ? (toured.t += delta)<show.TOUR ? show.tour(toured.t) : toured = null : line.staged && (line.on || show.shot) ? show.view(delta,line.now,camera.aspect) : null;
  const over = (one,up) => { one.anchors.head.getWorldPosition(a); a.y += up; a.project(camera); return [(0.5+a.x/2)*innerWidth,(0.5-a.y/2)*innerHeight]; };
  // The keys over his head, and the words over whoever looks.
  function hang() { if (!line.on) return; const one = show.greets ? line.friend : line.watcher; show.hang(over(hero,0.42),one && over(one.character,0.32)); }
  return { line,start,stop,step,after,join,tour,distract,sneak,view,hang,get touring() { return !!toured; },
    offer:{ where:['yard'],find:()=>waits() && EIGHT,act:()=>start() } };
}
