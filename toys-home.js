// The toys from the bazaar in flat 79 (world/toys.js): F at the window of the living room puts down what one has in the pockets, one after the other, and F at a toy plays with it.
// The chicken, the roly-poly and the doll stand on the sill. The car runs across the floor, and the ball rolls away from whoever walks into it. How they move is in numbers here; the flat only draws it.
import { TOYS, atHome, bought, given } from './world/stall-goods.js';
import { DEEP, ROOMS, THINGS, WINDOWS, place } from './world/flat-plan.js';
import { BALL } from './world/toys.js';

// On the sill: how far along the window each stands. On the floor: where the car runs, from b to b, and where the ball lies first.
export const SILL = { toy_chicken:WINDOWS[1]-0.42,toy_roly:WINDOWS[1]-0.08,toy_doll:WINDOWS[1]+0.4 }, LANE = { a:5.5,from:4.85,to:0.45 }, REST = { a:5.05,b:4.55 };
const R = BALL/2, [A0,A1,B0,B1] = ROOMS.living, HANDS = 0.34, PULL = 0.55, WOUND = 9, ROCKS = 5;
// What the ball bounces off: the walls, and what stands there. Whoever walks cannot get under the table either.
const BLOCKS = ['sofa','table'].map(n=>{ const [a,b,w,d,turn] = THINGS[n], side = Math.abs(Math.sin(turn))>0.5; return { a,b,w:(side ? d : w)/2+R,d:(side ? w : d)/2+R }; });

// The ball on the floor for `delta` seconds. `from` are those who push it: where they are, how far they reach and how fast they go.
export function roll(ball,delta,from = []) {
  for (const { a,b,reach,speed } of from) { const da = ball.a-a, db = ball.b-b, far = Math.hypot(da,db); if (far<reach && far>0.001 && speed>0.05) { const v = Math.max(1.5*speed,Math.hypot(ball.va,ball.vb)); ball.va = v*da/far; ball.vb = v*db/far; } }
  for (let left=delta;left>1e-6;left-=0.01) {
    const t = Math.min(left,0.01); ball.a += ball.va*t; ball.b += ball.vb*t;
    if (ball.a<A0+R || ball.a>A1-R) { ball.a = Math.max(A0+R,Math.min(A1-R,ball.a)); ball.va *= -0.6; } if (ball.b<B0+R || ball.b>B1-R) { ball.b = Math.max(B0+R,Math.min(B1-R,ball.b)); ball.vb *= -0.6; }
    for (const o of BLOCKS) { const da = ball.a-o.a, db = ball.b-o.b, ia = o.w-Math.abs(da), ib = o.d-Math.abs(db); if (ia<=0 || ib<=0) continue; if (ia<ib) { ball.a = o.a+Math.sign(da)*o.w; ball.va *= -0.6; } else { ball.b = o.b+Math.sign(db)*o.d; ball.vb *= -0.6; } }
  }
  const slower = Math.exp(-0.75*delta); ball.va *= slower; ball.vb *= slower; if (Math.hypot(ball.va,ball.vb)<0.03) ball.va = ball.vb = 0; return ball;
}
// The car `t` seconds after F, from 0 at one end of its lane to 1 at the other: a little back, then off, and a bump at the end. The spring gives most of it at once.
const RUN = 2.3, LONG = LANE.from-LANE.to;
export const drives = PULL+RUN;
export function drive(t) { if (t<PULL) return -0.16/LONG*Math.sin(Math.PI/2*Math.min(1,t/(0.8*PULL))); const u = Math.min(1,(t-PULL)/RUN), start = -0.16/LONG; return start+(1-start)*(1-(1-u)**2); }
// How far the roly-poly leans after so many seconds, in radians.
export const rock = t => t>ROCKS ? 0 : t<0.18 ? 1.25*Math.sin(Math.PI/2*t/0.18) : 1.25*Math.cos(6.2*(t-0.18))*Math.exp(-0.75*(t-0.18))*(1-t/ROCKS);

export function createToys(game) {
  const { story,sound,walker } = game, name = Object.fromEntries(TOYS.map(t=>[t.id,t]));
  const here = t => story.has(atHome(t)), carried = () => TOYS.filter(t=>story.has(bought(t)) && !here(t) && !story.has(given(t)));
  // Where they are stays while the flat goes and comes back (rooms.js). Of the car `end` is the end of the lane at which it stands.
  const ball = { ...REST,va:0,vb:0 }, car = { end:0,t:null }; let wound = null, rocked = null, turned = 0, hit = 0;
  const carAt = () => { const k = car.t===null ? 0 : drive(car.t), way = car.end ? -1 : 1; return { a:LANE.a,b:(car.end ? LANE.to : LANE.from)-way*k*LONG,way }; };
  const spot = id => id==='toy_ball' ? ball : id==='toy_car' ? carAt() : { a:SILL[id],b:DEEP };
  const inRoom = () => { const [x0,z1] = place(A0,B0), [x1,z0] = place(A1,B1); return walker.x>x0 && walker.x<x1 && walker.z<z1 && walker.z>z0; };
  // What one looks at within reach: how far aside of the view it may be depends on how near it is.
  function looked({ a,b },reach) { const [x,z] = place(a,b), dx = x-walker.x, dz = z-walker.z, far = Math.hypot(dx,dz), yaw = game.yaw; return far<reach && (far<0.35 || -(dx*Math.sin(yaw)+dz*Math.cos(yaw))/far>0.75) ? -(dx*Math.sin(yaw)+dz*Math.cos(yaw))/Math.max(far,0.01) : 0; }
  function find() {
    if (!inRoom()) return null; const [next] = carried(); if (next && looked({ a:WINDOWS[1],b:DEEP },1.5)) return { put:next,does:`pune ${next.the} ${next.on==='sill' ? 'la geam' : 'pe jos'}` };
    let best = null, most = 0; for (const t of TOYS) if (t.does && here(t) && !(t.id==='toy_car' && car.t!==null) && !(t.id==='toy_chicken' && wound!==null) && !(t.id==='toy_roly' && rocked!==null && rocked<1.5)) { const much = looked(spot(t.id),t.on==='sill' ? 1.25 : 1.1); if (much>most) { most = much; best = t; } } return best;
  }
  // What is on the floor is below the picture, so he looks down there, but only after the last one: the others still go on the sill.
  const watch = ({ a,b },pitch) => { const [x,z] = place(a,b); game.turn(Math.atan2(walker.x-x,walker.z-z),pitch); };
  function act(what) {
    game.held.clear(); if (what.put) { sound.settle(what.put.id==='toy_ball' ? 'cloth' : 'tin',TOYS.indexOf(what.put)); if (what.put.id==='toy_ball') Object.assign(ball,REST,{ va:0,vb:0 }); story.set(atHome(what.put)); if (what.put.on==='floor' && !carried().length) watch(spot(what.put.id),0.75); return; }
    if (what===name.toy_car) { car.t = 0; watch({ a:LANE.a,b:car.end ? LANE.from : LANE.to },0.35); sound.ratchet(PULL); sound.whirr(RUN,PULL); } else if (what===name.toy_chicken) { wound = 0; sound.ratchet(1); } else { rocked = 0; sound.jingle(); }
  }
  return {
    offer:{ where:['flat'],find,act },get at() { return { ball,car:carAt(),wound,rocked }; },
    // For every frame, whether the flat is there or not.
    step(delta) {
      const { flat } = game; if (!flat) return; const { toys } = flat, who = { a:0,b:0,reach:HANDS,speed:walker.speed ?? 0 }, [x0,z0] = place(0,0); who.a = walker.x-x0; who.b = z0-walker.z;
      if (car.t!==null && (car.t += delta)>drives) { car.end = 1-car.end; car.t = null; sound.clack(0.5); } const at = carAt();
      if (here(name.toy_ball)) { const was = [ball.a,ball.b], speed = Math.hypot(ball.va,ball.vb); hit -= delta; roll(ball,delta,[...(inRoom() ? [who] : []),...(car.t>PULL && here(name.toy_car) ? [{ ...at,reach:0.17,speed:1.1 }] : [])]); if (Math.hypot(ball.va,ball.vb)>speed+0.2 && hit<0) { hit = 0.4; sound.clack(0.8); } toys.turn(ball.a-was[0],ball.b-was[1]); }
      if (wound!==null) { if (Math.floor((wound+0.2)/0.4)!==Math.floor((wound+0.2+delta)/0.4) && (wound+0.2)%2.1<1.2) sound.clack(0.18); turned += delta; if ((wound += delta)>WOUND) wound = null; } if (rocked!==null && (rocked += delta)>ROCKS) rocked = null;
      toys.show(TOYS.filter(here).map(t=>t.id),{ ball,car:at,time:turned,wound:wound===null ? 0 : Math.min(1,2*(WOUND-wound)),lean:rocked===null ? 0 : rock(rocked) });
    }
  };
}
