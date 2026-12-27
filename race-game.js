// The two runs of the story as they are played: the race to the shop (world/race.js), and in chapter 3 the way from the garage with the guard behind (world/chase.js). Here are the taps and the jumps, the little electronic game that shows them, what flies up over the picture, and the way to go.
import * as THREE from 'three';
import { createRace } from './world/race.js';
import { createChase } from './world/chase.js';
import * as flight from './world/chase-plan.js';
import { createPuddles } from './world/puddles.js';
import { FROM, DOOR as SHOP, RIVAL, PUDDLES, inPuddle, puddleAhead, onward, tinOf } from './world/race-plan.js';
import { createTaps } from './tap.js';
import { createHandheld } from './handheld.js';

// What they shout on the way, each once in a race: a line of theirs, and when.
const SHOUTED = [['Vitalik','J5',one=>one.person.act==='talk'],['Bădia Vasile','J6',(_,taps)=>taps.clock>5],['Marcel','J7',one=>one.person.act==='point'],['Sandu','J8',(_,taps,walker)=>onward(walker).left<13],['Tanti Valentina','J9',one=>typeof one.person.act==='object']];
// The same in the run from the garage: the first of all once he has counted, and the other when he comes near or half of the way is done.
const CALLED = [['Vadic','P1',()=>true],['Vadic','P2',(_,taps,walker,gap)=>taps.clock>4 && (gap<3.5 || flight.onward(walker).left<flight.WHOLE/2)]], NEAR = 2.6;
const $ = id => document.getElementById(id);

// `game` is what main.js shares with the parts of a chapter.
export function createRaceGame(game) {
  const { scene,folk,sound,hero,walker,store,calm,camera } = game, a = new THREE.Vector3();
  // Only from the debug menu for now: it waits for the potatoes.
  const shop = { race:createRace({ scene,folk,solids:game.district.solids,yard:game.yard,sound,done(order) {
    if (game.counting()) game.stats.place = order.length;
    game.opens(order.length); const win = tinOf(order)==='tin', time = taps.clock, was = Number(store.get('raion-race')) || null, best = win ? Math.min(time,was ?? time) : was;
    if (win) { store.set('raion-race',best.toFixed(1)); sound.done(); } else sound.kick(); result = { win,time,best,left:15,x:walker.x,z:walker.z };
  } }),onward,whole:onward(FROM).left,puddles:PUDDLES,shouts:SHOUTED,him:RIVAL,waits:'CÎND SE AUDE ZĂVORU’, FUGI!' };
  let away = null;
  const garage = { race:createChase(game,ok=>{ if (ok) sound.done(); else sound.kick(); away?.(ok); }),onward:flight.onward,whole:flight.WHOLE,puddles:flight.PUDDLES,shouts:CALLED,him:'Paznicu’',waits:'CÎND ZICE „TREI”, FUGI!',flees:true };
  // The run that is on, or was the last.
  let run = shop; const race = { step:(delta,walker)=>run.race.step(delta,walker),stop() { shop.race.stop(); garage.race.stop(); },get on() { return run.race.on; },get waiting() { return run.race.waiting; },get order() { return shop.race.order; } };
  // Each note is a key, one for each leg (tap.js, handheld.js), and the space bar jumps over a puddle.
  const taps = createTaps(), toy = createHandheld($('toy')); shop.water = createPuddles(scene);
  let shouted = new Set(), result = null, cleared = null, ahead = false, windy = false, going = false, rush = 0, aloft = 0, beat = 0, row = 0;
  function tap(leg) {
    if (!race.on || race.waiting) return; const how = taps.tap(leg,hero.motion.phase); toy.press(leg,how);
    if (how && (how==='slip' || sound.song.at===null)) sound.pluck(how==='slip' ? null : taps.notes.find(n=>n.when===taps.clock).slot,how==='just');
  }
  function jump() {
    if (!race.on || race.waiting) return; const how = taps.jump(hero.motion.phase); toy.press(2,how); if (!how) return; if (how==='slip') return sound.pluck(null);
    cleared = puddleAhead(walker,null,run.puddles)?.puddle ?? null; if (sound.song.at===null) sound.pluck(0,true);
  }
  // The legs meet the taps: there are always two whole strides to go back by.
  function stride(delta) {
    if (!race.on || game.mode!=='walk' || race.waiting) return; hero.root.position.y += taps.high ?? 0; if (!taps.clock) sound.song.start(); else if (sound.song.at!==null) taps.follow(sound.song.at);
    const shift = taps.step(delta,walker.speed,puddleAhead(walker,cleared,run.puddles)?.left); if (Math.abs(shift)>1e-4) hero.pose({ ...hero.motion,phase:hero.motion.phase+2+shift });
  }
  // After the body has moved: the water, the tune, the second wind, and who is before whom.
  function step(delta) {
    stride(delta);
    const on = race.on && game.mode==='walk' && !game.cues.length, wind = on && taps.wind; rush += ((on ? wind ? 1 : 0.35 : 0)-rush)*(1-Math.exp(-3*delta));
    // The view looks lower, so that the little game at the bottom does not cover him.
    if (on || result && ((result.left -= delta)<0 || game.mode!=='walk' || game.talking || Math.hypot(walker.x-result.x,walker.z-result.z)>1.5)) result = null;
    aloft += ((on || result ? 1 : 0)-aloft)*(1-Math.exp(-3*delta)); if (!on && aloft<0.01) aloft = 0;
    $('race').hidden = $('way').hidden = !on; $('toy').hidden = !on && !result; for (const { water } of [shop,garage]) if (water) water.group.visible = on && water===run.water; if (!on) { sound.song.stop(); if (result) toy.draw(delta,taps,{ result,calm:calm.matches }); return; }
    if (!race.waiting) {
      const water = run.puddles.find(p=>inPuddle(walker,p));
      if (water && water!==cleared && taps.high===null) { cleared = water; taps.stumble(); walker.speed *= 0.5; run.water.splash(walker,innerHeight*game.ratio/2); sound.splash(); game.cheer('Pleosc!',true); }
      if (!going) { going = true; game.cheer(run.flees ? 'Trei!' : 'Fugi!'); }
      if (!game.remark) { const shout = run.shouts.find(([name,id,when])=>!shouted.has(id) && [...folk.all.values()].some(o=>o.here && o.person.name===name && when(o,taps,walker,run.race.gap))); if (shout) { shouted.add(shout[1]); game.call(shout[0],shout[1]); } }
      if (wind && !windy) game.cheer('Ai prins suflu’!'); windy = wind;
      if (taps.beat!==beat) { beat = taps.beat; if (sound.song.at===null) sound.drum(beat); }
      if (taps.streak<row) sound.song.miss(); row = taps.streak;
    }
    toy.draw(delta,taps,{ waiting:race.waiting && run.waits,calm:calm.matches });
    const left = run.onward(walker).left, his = run.flees ? left+run.race.gap : onward(run.race.rival).left, share = v => `${100*Math.max(0,Math.min(1,1-v/run.whole))}%`;
    if (run.flees) { if ((run.race.gap<NEAR)!==ahead && Math.abs(run.race.gap-NEAR)>0.4) { ahead = !ahead; if (ahead) game.cheer('Îi în spate!',true); } }
    else if (!race.waiting && his<run.whole-8 && !race.order.includes(RIVAL) && (left<his-0.7)!==ahead && Math.abs(left-his)>0.7) { ahead = !ahead; game.cheer(ahead ? `L-ai întrecut pe ${RIVAL}!` : `Te-a întrecut ${RIVAL}!`,!ahead); }
    $('me').style.left = share(left); $('him').style.left = share(his); const far = $('way').querySelector('span'), text = `${Math.round(left)} m`; if (far.textContent!==text) far.textContent = text;
  }
  // The last tin hangs over the door of the shop. From the garage only the metres hang over the way, some steps ahead, because the straight one leads to the guard. When that is out of the picture it waits at the edge on that side.
  function showWay() {
    if ($('way').hidden) return; const [ex,ez] = run.flees ? run.onward(walker,12).aim : [SHOP.x,SHOP.z]; a.set(ex,run.flees ? 2.6 : 5,ez).applyMatrix4(camera.matrixWorldInverse); const behind = a.z>0; a.applyMatrix4(camera.projectionMatrix);
    const x = behind ? (a.x>0 ? -9 : 9) : a.x, wide = innerWidth/2-70, px = Math.max(-wide,Math.min(wide,x*innerWidth/2)); $('way').dataset.side = px===x*innerWidth/2 ? 'here' : px<0 ? 'left' : 'right';
    $('way').style.translate = `${innerWidth/2+px}px ${Math.max(150,Math.min(innerHeight-260,behind ? innerHeight/2 : (1-a.y)*innerHeight/2))}px`;
  }
  function take(next) { run = next; for (const id of ['race','way']) $(id).classList.toggle('flees',!!run.flees); $('him').firstChild.textContent = run.him; taps.reset(); cleared = result = null; ahead = windy = going = false; }
  function start() {
    if (!game.chapter.queue || game.mode!=='walk' || !game.ready || game.gathering) return false;
    sound.song.prepare(); game.quit(); game.opens();
    game.through('',()=>{ if (game.mode!=='walk') return; game.clear(); game.story.set('eight'); for (const one of folk.all.values()) folk.settle(one); take(shop); shop.race.start(walker); game.cues = []; shouted = new Set(); game.face(walker.heading,0.1); game.setHour('dawn',0); game.setHour('day',240); }); return true;
  }
  // From the garage, when it is dark anyway: with a bag so `heavy`, and `done` hears whether he got away. Whoever tries `again` has heard what the guard shouts.
  function flee(heavy,done,again) {
    if (!again) shouted = new Set(); take(garage); garage.water ??= createPuddles(scene,flight.PUDDLES); away = done; sound.song.prepare(); game.quit(); race.stop(); garage.race.start(walker,heavy); game.cues = []; game.face(walker.heading,0.1);
  }
  return { race,taps,tap,jump,step,showWay,start,flee,
    // The way to be led along, and where the guard is, or stopped.
    onward:walker=>run.onward(walker),get guard() { return run.flees ? garage.race.guard : null; },
    // How much wider and how much lower the view is while he runs.
    get rush() { return rush; },get aloft() { return aloft; } };
}
