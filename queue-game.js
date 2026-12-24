// „Pin spate” as it is played (world/queue.js, queue-show.js): at eight the whole queue draws up to the door, and one moves up while nobody looks back. The place decides what one may still buy, and how much (world/goods.js).
import * as THREE from 'three';
import { createQueueStage } from './world/queue.js';
import { createQueueShow } from './world/queue-show.js';
import QUEUED from './world/queue-voices.js';
import { PLACES, HABITS, FRIENDS, spotOf } from './world/queue-plan.js';
import { steer } from './walk.js';
import { el } from './tools/dom.js';

// The end of the queue, and the way one looks beside it: from the free side, or whoever he has passed would stand in the picture.
export const TAIL = spotOf(PLACES), ASIDE = Math.PI+0.36;
const EIGHT = { does:'așteaptă pînă la opt' };

// `game` is what main.js shares with the parts of a chapter.
export function createQueueGame(game) {
  const { scene,folk,sound,hero,walker,story,store,calm,camera } = game, a = new THREE.Vector3();
  const line = createQueueStage({ scene,folk }), show = createQueueShow(document.getElementById('line'),{ store,calm }); let crouch = 0, steady = 0, spoken = '';
  // At the end of the queue one waits for eight, once Ira has found hers.
  const waits = () => (story.has('ira_ahead') || story.has('ira_behind')) && !story.has('inside') && !story.has('tin') && !story.has('tin_lost') && !line.staged && !game.gathering && Math.hypot(walker.x-TAIL.x,walker.z-TAIL.z)<2.5;
  function stop() { if (!line.staged) return; line.stop(); show.stop(); }
  function start(quick = false) {
    if (!game.chapter.mud || game.mode!=='walk' || !game.ready || story.has('inside')) return false; if (game.gathering) { game.say('Vecinii încă se adună. Mai încearcă oleacă.'); return false; }
    game.quit(); game.through(quick ? '' : [el('b',{ textContent:'Opt fără un minut' }),el('span',{ textContent:'Marfă-i pentru zece. Cu cît ești mai în față, cu atîta este mai mult și iei mai mult. Strecoară-te cît nu se uită nimeni.' }),el('i',{ textContent:'Apasă orice tastă' })],()=>{
      if (game.mode!=='walk') return; game.clear(); story.set('eight'); game.opens(); for (const one of folk.all.values()) folk.settle(one);
      line.start(walker); show.start(); show.shoot(quick ? null : 'open'); show.draw(line.now); game.face(ASIDE,0.12); game.setHour('dawn',0); game.cues = quick ? [] : [()=>game.call('Iurii','D1'),()=>game.call('Marcel','M4'),()=>game.call('Iurii','D2'),()=>game.think('eight')]; },quick ? 350 : 12000,!quick); return true;
  }
  // What they say in the queue is heard from where they stand.
  function utter(name,text,one = line.watcher) { const file = QUEUED[name+': '+text]; if (file && one) sound.say([[file,[one.at.x,1.6,one.at.z]]]); }
  function step(delta) {
    const { held } = game, keys = steer(held), go = show.shot==='open' ? 0 : Math.sign(keys[1]), said = line.step(delta,walker,go,held.has('Shift'),Math.sign(keys[0])), q = line.now;
    const now = q.phase==='tell' ? q.who+': '+q.word : ''; if (now && now!==spoken) utter(q.who,q.word); spoken = now;
    if (said==='tell') sound.drum(1); else if (said==='look') sound.drum(0);
    else if (said==='caught') { sound.kick(); utter(q.who,HABITS[q.who].cries); } else if (said==='home') held.clear(); else if (said==='kept') { show.greet(); sound.pencil(); utter(q.friend,FRIENDS[q.friend],line.friend); } else if (said==='close') game.cheer('Cît pe ce!'); else if (said==='calm') sound.drum(-1);
    else if (q.over) { held.clear(); if (said==='first') sound.done(); else sound.hinge(); if (game.counting()) Object.assign(game.stats,{ place:q.place,seen:q.seen }); game.opens(q.place); game.cues = [()=>game.call('Iurii','J3'),()=>game.call('Marcel','J4')]; show.finish(q); show.shoot('end'); }
    show.draw(q);
  }
  // Once it is over the next step leads through the door.
  function after() { if (line.staged && !line.on && show.shot==='end' && game.ready && steer(game.held).some(Boolean)) game.visit(true); }
  const distract = () => { if (!show.shot && line.distract()) game.cheer('„S-a mișcat perdeaua!”'); };
  // Beside the queue he sneaks, and whenever he stops there he stays as he was, bent and one leg in the air. Says whether he does.
  function sneak(delta) {
    if (!line.on && crouch<=0.02) { crouch = steady = 0; return false; }
    const q = line.now, low = line.on && q.phase!=='back', ease = 1-Math.exp(-9*delta); crouch += ((low && q.u%1>0.08 ? 0.75 : 0)-crouch)*ease; steady += ((low && q.loose ? 1 : 0)-steady)*ease;
    const speed = Math.max(walker.speed,crouch); hero.advance(speed>0.02 ? delta*walker.speed/speed : delta,{ speed,sneak:low ? 1 : 0,act:steady>0.02 ? { balance:q?.tip ?? 0,on:steady } : undefined }); return true;
  }
  // Where the camera stands while it is played, or null.
  const view = delta => line.staged && (line.on || show.shot) ? show.view(delta,line.now,camera.aspect) : null;
  const over = (one,up) => { one.anchors.head.getWorldPosition(a); a.y += up; a.project(camera); return [(0.5+a.x/2)*innerWidth,(0.5-a.y/2)*innerHeight]; };
  // The keys over his head, and the words over whoever looks.
  function hang() { if (!line.on) return; const one = show.greets ? line.friend : line.watcher; show.hang(over(hero,0.42),one && over(one.character,0.32)); }
  return { line,start,stop,step,after,distract,sneak,view,hang,
    offer:{ where:['yard'],find:()=>waits() && EIGHT,act:()=>start() } };
}
