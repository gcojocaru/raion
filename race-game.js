// The race of chapter 2 as it is played: the taps and the jumps, the little electronic game that shows them, what flies up over the picture, and the way to the shop. Who runs where is in world/race.js.
import * as THREE from 'three';
import { createRace } from './world/race.js';
import { createPuddles } from './world/puddles.js';
import { FROM, DOOR as SHOP, RIVAL, PUDDLES, inPuddle, puddleAhead, onward, tinOf } from './world/race-plan.js';
import { createTaps } from './tap.js';
import { createHandheld } from './handheld.js';

// What they shout on the way, each once in a race: a line of theirs, and when.
const SHOUTED = [['Vitalik','J5',one=>one.person.act==='talk'],['Bădia Vasile','J6',(_,taps)=>taps.clock>5],['Marcel','J7',one=>one.person.act==='point'],['Sandu','J8',(_,taps,walker)=>onward(walker).left<13],['Tanti Valentina','J9',one=>typeof one.person.act==='object']];
const WHOLE = onward(FROM).left, $ = id => document.getElementById(id);

// `game` is what main.js shares with the parts of a chapter.
export function createRaceGame(game) {
  const { scene,folk,sound,hero,walker,store,calm,camera } = game, a = new THREE.Vector3();
  // Only from the debug menu for now: it waits for the potatoes.
  const race = createRace({ scene,folk,solids:game.district.solids,yard:game.yard,sound,done(order) {
    if (game.counting()) game.stats.place = order.length;
    game.opens(order.length); const win = tinOf(order)==='tin', time = taps.clock, was = Number(store.get('raion-race')) || null, best = win ? Math.min(time,was ?? time) : was;
    if (win) { store.set('raion-race',best.toFixed(1)); sound.done(); } else sound.kick(); result = { win,time,best,left:15,x:walker.x,z:walker.z };
  } });
  // Each note is a key, one for each leg (tap.js, handheld.js), and the space bar jumps over a puddle.
  const taps = createTaps(), toy = createHandheld($('toy')), puddles = createPuddles(scene);
  let shouted = new Set(), result = null, cleared = null, ahead = false, windy = false, going = false, rush = 0, aloft = 0, beat = 0, row = 0;
  function tap(leg) {
    if (!race.on || race.waiting) return; const how = taps.tap(leg,hero.motion.phase); toy.press(leg,how);
    if (how && (how==='slip' || sound.song.at===null)) sound.pluck(how==='slip' ? null : taps.notes.find(n=>n.when===taps.clock).slot,how==='just');
  }
  function jump() {
    if (!race.on || race.waiting) return; const how = taps.jump(hero.motion.phase); toy.press(2,how); if (!how) return; if (how==='slip') return sound.pluck(null);
    cleared = puddleAhead(walker)?.puddle ?? null; if (sound.song.at===null) sound.pluck(0,true);
  }
  // The legs meet the taps: there are always two whole strides to go back by.
  function stride(delta) {
    if (!race.on || game.mode!=='walk' || race.waiting) return; hero.root.position.y += taps.high ?? 0; if (!taps.clock) sound.song.start(); else if (sound.song.at!==null) taps.follow(sound.song.at);
    const shift = taps.step(delta,walker.speed,puddleAhead(walker,cleared)?.left); if (Math.abs(shift)>1e-4) hero.pose({ ...hero.motion,phase:hero.motion.phase+2+shift });
  }
  // After the body has moved: the water, the tune, the second wind, and who is before whom.
  function step(delta) {
    stride(delta);
    const on = race.on && game.mode==='walk' && !game.cues.length, wind = on && taps.wind; rush += ((on ? wind ? 1 : 0.35 : 0)-rush)*(1-Math.exp(-3*delta));
    // The view looks lower, so that the little game at the bottom does not cover him.
    if (on || result && ((result.left -= delta)<0 || game.mode!=='walk' || game.talking || Math.hypot(walker.x-result.x,walker.z-result.z)>1.5)) result = null;
    aloft += ((on || result ? 1 : 0)-aloft)*(1-Math.exp(-3*delta)); if (!on && aloft<0.01) aloft = 0;
    $('race').hidden = $('way').hidden = !on; $('toy').hidden = !on && !result; puddles.group.visible = on; if (!on) { sound.song.stop(); if (result) toy.draw(delta,taps,{ result,calm:calm.matches }); return; }
    if (!race.waiting) {
      const water = PUDDLES.find(p=>inPuddle(walker,p));
      if (water && water!==cleared && taps.high===null) { cleared = water; taps.stumble(); walker.speed *= 0.5; puddles.splash(walker,innerHeight*game.ratio/2); sound.splash(); game.cheer('Pleosc!',true); }
      if (!going) { going = true; game.cheer('Fugi!'); }
      if (!game.remark) { const shout = SHOUTED.find(([name,id,when])=>!shouted.has(id) && [...folk.all.values()].some(o=>o.here && o.person.name===name && when(o,taps,walker))); if (shout) { shouted.add(shout[1]); game.call(shout[0],shout[1]); } }
      if (wind && !windy) game.cheer('Ai prins suflu’!'); windy = wind;
      if (taps.beat!==beat) { beat = taps.beat; if (sound.song.at===null) sound.drum(beat); }
      if (taps.streak<row) sound.song.miss(); row = taps.streak;
    }
    toy.draw(delta,taps,{ waiting:race.waiting,calm:calm.matches });
    const left = onward(walker).left, his = onward(race.rival).left, share = v => `${100*Math.max(0,Math.min(1,1-v/WHOLE))}%`;
    if (!race.waiting && his<WHOLE-8 && !race.order.includes(RIVAL) && (left<his-0.7)!==ahead && Math.abs(left-his)>0.7) { ahead = !ahead; game.cheer(ahead ? `L-ai întrecut pe ${RIVAL}!` : `Te-a întrecut ${RIVAL}!`,!ahead); }
    $('me').style.left = share(left); $('him').style.left = share(his); const far = $('way').querySelector('span'), text = `${Math.round(left)} m`; if (far.textContent!==text) far.textContent = text;
  }
  // The last tin hangs over the door of the shop. When the door is out of the picture it waits at the edge on that side.
  function showWay() {
    if ($('way').hidden) return; a.set(SHOP.x,5,SHOP.z).applyMatrix4(camera.matrixWorldInverse); const behind = a.z>0; a.applyMatrix4(camera.projectionMatrix);
    const x = behind ? (a.x>0 ? -9 : 9) : a.x, wide = innerWidth/2-70, px = Math.max(-wide,Math.min(wide,x*innerWidth/2)); $('way').dataset.side = px===x*innerWidth/2 ? 'here' : px<0 ? 'left' : 'right';
    $('way').style.translate = `${innerWidth/2+px}px ${Math.max(150,Math.min(innerHeight-260,behind ? innerHeight/2 : (1-a.y)*innerHeight/2))}px`;
  }
  function start() {
    if (!game.chapter.queue || game.mode!=='walk' || !game.ready || game.gathering) return false;
    sound.song.prepare(); game.quit(); game.opens();
    game.through('',()=>{ if (game.mode!=='walk') return; game.clear(); game.story.set('eight'); for (const one of folk.all.values()) folk.settle(one); race.start(walker); game.cues = []; taps.reset(); cleared = null; shouted = new Set(); ahead = windy = going = false; game.face(walker.heading,0.1); game.setHour('dawn',0); game.setHour('day',240); }); return true;
  }
  return { race,taps,tap,jump,step,showWay,start,
    // How much wider and how much lower the view is while he runs.
    get rush() { return rush; },get aloft() { return aloft; } };
}
