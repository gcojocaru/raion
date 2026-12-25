// Sitting on a bench in the yard, in any chapter: the hero goes to the nearest free place, turns his back to it, lets himself down as a real person did (character/recorded-sit.js), lays an ankle on his other knee, and stays until F or a step gets him up.
// He may talk from there. The camera comes round to his face and goes slowly to and fro before him, and the mouse turns it as always.
import { steer, headFor, stepWalker, turnTo, chase, BODY } from './walk.js';
import { attend, plainly } from './mood.js';
import { down, up, over, back } from './character/recorded-sit.js';
import { seatNear } from './world/props.js';
import { pushOut } from './world/solid.js';

export const SIT = { does:'așază-te pe bancă' }, RISE = { does:'ridică-te' };
// Metres between two who sit side by side, how far along the bench one can sit, and how near one has to be.
const APART = 0.7, ENDS = 0.62, REACH = 1.15;
// How far in front of the seat one stands before, and after how many seconds there the leg goes up.
const BEFORE = down.at('hips',0), SOON = 1.6;
const glide = t => { t = Math.min(1,Math.max(0,t)); return t*t*(3-2*t); };

// The free place nearest to { x,z } on the bench there, { x,z,turn,bench }, for whoever is in front of it. `taken` are those who sit already.
export function placeOn(solids,{ x,z },taken) {
  const near = seatNear(solids,x,z); if (!near) return null;
  const bench = solids.filter(s=>s.seat).sort((a,b)=>Math.hypot(a.x-near.x,a.z-near.z)-Math.hypot(b.x-near.x,b.z-near.z))[0], c = Math.cos(bench.turn), n = Math.sin(bench.turn);
  const along = p => c*(p.x-bench.x)-n*(p.z-bench.z), ahead = p => n*(p.x-bench.x)+c*(p.z-bench.z), me = along({ x,z });
  if (ahead({ x,z })<0.15) return null;
  const others = taken.filter(p=>Math.abs(ahead(p))<0.4 && Math.abs(along(p))<1).map(along), free = a => Math.abs(a)<=ENDS+1e-9 && others.every(o=>Math.abs(o-a)>APART-1e-9);
  const [best] = [Math.max(-ENDS,Math.min(ENDS,me)),...others.flatMap(o=>[o-APART,o+APART])].filter(free).sort((a,b)=>Math.abs(a-me)-Math.abs(b-me));
  if (best===undefined || Math.hypot(best-me,ahead({ x,z })-BEFORE)>REACH) return null;
  return { x:bench.x+c*best-0.07*n,z:bench.z-n*best-0.07*c,turn:near.turn,bench };
}
// Where somebody is who has left the seat by `far` metres.
export const before = ({ x,z,turn },far) => ({ x:x-Math.sin(turn)*far,z:z-Math.cos(turn)*far,turn });

// `game` is what main.js shares: `place` is the yard or the other quarter, and `edges` how far one can go there. `burdened` says whether he has his hands full.
export function createBench(game,burdened) {
  const { walker,folk,sound,calm } = game, mine = plainly(); let now = null, share = 0, heed, left = null;
  const sitters = () => (game.place===game.district ? [...folk.all.values()] : []).filter(o=>o.here && /^sit/.test(o.person.act)).map(o=>o.at), others = () => game.place.solids.filter(s=>s!==now?.seat.bench);
  function place() {
    const seat = burdened() ? null : placeOn(game.place.solids,walker,sitters()); if (!seat) return null;
    // Nobody and nothing stands where he would.
    const { x,z } = before(seat,BEFORE), [px,pz] = pushOut(game.place.solids.filter(s=>s!==seat.bench),x,z,0.2); return Math.hypot(px-x,pz-z)<0.01 ? seat : null;
  }
  const next = part => Object.assign(now,{ part,t:0,from:[walker.x,walker.z],yaw:game.yaw });
  function start() { const seat = place(); if (!seat) return; game.held.clear(); now = { seat,stand:before(seat,BEFORE),laid:0,off:0,looks:0 }; left = null; next('come'); }
  // Whoever has not come to the bench yet simply goes on, and whoever is on the way down gets up as soon as he sits.
  function leave() { if (now?.part==='come') end(); else if (now) now.leaving = true; }
  function end() { now = null; delete walker.leg; }
  // Puts him in front of the bench at once, for whatever else begins.
  function stop() { if (!now) return; if (now.part!=='come') Object.assign(walker,{ ...before(now.seat,CLEAR),speed:0 }); end(); }
  const CLEAR = 0.07+0.3+BODY+0.01, onSeat = () => now && ['down','rest','up'].includes(now.part);

  // Moves him by `delta` seconds, and says what he does.
  function step(delta) {
    // The story took him elsewhere.
    if (now && left && Math.hypot(walker.x-left[0],walker.z-left[1])>0.01) end();
    if (now && !game.talking && steer(game.held).some(Boolean)) leave();
    if (!now) return null; now.t += delta; const { seat,stand,part,t,from } = now;
    if (part==='come') {
      const there = headFor(walker,delta,[stand],{ pace:1.1,solids:others(),yard:game.edges }), k = 1-Math.exp(-6*delta);
      // He steps back to the bench while he turns round.
      if (Math.hypot(stand.x-walker.x,stand.z-walker.z)<0.2) { walker.x += (stand.x-walker.x)*k; walker.z += (stand.z-walker.z)*k; }
      if (there && Math.abs(turnTo(walker.heading,seat.turn,9)-walker.heading)<0.04) { walker.slide = undefined; now.since = game.hero.motion.seconds; next('down'); } else if (t>6) { end(); return null; }
    } else if (part==='down') {
      const p = Math.min(1,t/down.seconds), k = down.at('hips',p)/BEFORE; move(seat.x+(from[0]-seat.x)*k,seat.z+(from[1]-seat.z)*k);
      if (!now.sat && down.at('sink',p)>0.95) { now.sat = true; sound.sit(); } if (p===1) next(now.leaving ? 'up' : 'rest');
    } else if (part==='rest') { move(seat.x,seat.z); if (now.leaving && (!now.laid || now.off>0.55 || !now.off && now.laid<0.3)) { sound.rustle(); next('up'); } }
    else if (part==='up') { const p = Math.min(1,t/up.seconds), { x,z } = before(seat,up.at('hips',p)); move(x,z); if (p===1) next('off'); }
    else {
      // A step away from the bench, and then the keys lead him again.
      stepWalker(walker,delta,{ aim:[0,1],yaw:seat.turn,pace:0.9,solids:others(),yard:game.edges }); if (Math.hypot(walker.x-seat.x,walker.z-seat.z)>=CLEAR || t>1.5) { end(); return null; }
    }
    cross(delta); left = [walker.x,walker.z]; look(delta); direct(); return { act:acts(),heed,sits:onSeat(),seated:now.part==='rest' };
  }
  // One leg goes over the other when he has sat for a while, and comes down before he gets up. A leg that is not there yet goes back the way it came.
  function cross(delta) {
    if (now.part==='rest' && !now.leaving) { if (now.t>SOON) now.laid = Math.min(1,now.laid+delta/over.seconds); }
    else if (now.laid===1) now.off = Math.min(1,now.off+1.25*delta/back.seconds); else now.laid = Math.max(0,now.laid-1.4*delta/over.seconds);
    now.looks = Math.max(0,Math.min(1,now.looks+(now.part==='rest' && !now.leaving ? delta : -3*delta)));
  }
  function move(x,z) { Object.assign(walker,{ x,z,heading:now.seat.turn,speed:0 }); }
  function acts() {
    const { part,t,since,laid,off,looks } = now, legs = { over:laid,off,looks,since }; if (part==='come' || part==='off') return 'free';
    return part==='down' ? { sit:Math.min(1,t/down.seconds),since } : part==='up' ? { sit:1-Math.min(1,t/up.seconds),rises:true,...legs } : { sit:1,rest:t,...legs };
  }
  // At whoever he talks with, as far as a neck goes.
  function look(delta) {
    const at = onSeat() && game.talking && folk.where(game.partner); let to = null;
    if (at) { const yaw = turnTo(0,Math.atan2(walker.x-at.x,walker.z-at.z)-walker.heading,1.15); to = [yaw,0.05]; }
    heed = attend(mine,to,delta);
  }

  // The camera comes round before him while he sits down, goes slowly to and fro there, and is behind him again when he is up. Whoever turns it with the mouse has it to himself.
  const FRONT = 2.45, ROUND = 3;
  function direct() {
    if (game.dragging) now.own = true; if (game.talking || calm.matches && now.part!=='up') return; const { part,t,seat,yaw } = now;
    if (part==='down' && !now.side) now.side = Math.sin(yaw-seat.turn)<0 ? -1 : 1;
    const to = part==='up' ? seat.turn : seat.turn+(now.side ?? 1)*FRONT, seconds = part==='down' ? t : down.seconds+t;
    if (part==='up') game.face(turnTo(yaw,yaw+(turnTo(yaw,to,9)-yaw)*glide(t/up.seconds),9),0.1);
    else if (onSeat() && !now.own) { if (part==='down') now.first = yaw; const base = now.first+(turnTo(now.first,to,9)-now.first)*glide(seconds/ROUND); game.face(base+0.22*Math.sin(0.16*Math.max(0,seconds-ROUND)),0.07); }
  }
  // As close to him as to somebody who sits.
  function view(delta) {
    share = Math.max(0,Math.min(1,share+(onSeat() && now.part!=='up' ? delta/2.2 : -delta/1.4))); if (!share) return null;
    const { eye,target } = chase(walker,game.yaw,game.pitch,3.5,game.place.solids,game.hero.value.height/176), k = glide(share); eye[1] -= 0.4; target[1] -= 0.6;
    return { eye,aim:target,fov:42,lens:0.3*k,share:k };
  }
  return { step,stop,leave,view,get on() { return !!now; },
    offer:{ where:['yard','quarter'],find:()=>place() && SIT,act:start },rise:{ where:['seat'],find:()=>RISE,act:leave } };
}
