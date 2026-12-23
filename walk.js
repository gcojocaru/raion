// Walking about: which way to go, how fast, and where the camera follows. No page or renderer here.
import { pushOut, freeWay } from './world/solid.js';

export const WALK = 1.35, JOG = 3.6, BODY = 0.28;
const KEYS = { KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0] };
export const isWalkKey = code => code in KEYS;
export const steer = held => { let x = 0, y = 0; for (const code of held) if (KEYS[code]) { x += KEYS[code][0]; y += KEYS[code][1]; } const l = Math.hypot(x,y); return l ? [x/l,y/l] : [0,0]; };
const between = (from,to) => ((to-from+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
export const turnTo = (from,to,most) => from+Math.max(-most,Math.min(most,between(from,to)));

// One step of the walker { x,z,heading,speed }. Heading 0 looks along -z, `yaw` is where the camera looks.
export function stepWalker(who,delta,{ aim,yaw,jog,solids,yard }) {
  const [ax,ay] = aim, going = ax || ay, off = going ? between(who.heading,yaw-Math.atan2(ax,ay)) : 0;
  // Turn on the spot rather than walk an arc.
  const goal = going ? (jog ? JOG : WALK)*Math.max(0.15,Math.cos(off)) : 0;
  who.speed += (goal-who.speed)*(1-Math.exp(-delta*(goal>who.speed ? 6 : 9)));
  if (who.speed<0.03 && !going) who.speed = 0;
  if (going) who.heading += off*(1-Math.exp(-delta*12));
  const step = who.speed*delta, x0 = who.x, z0 = who.z;
  let [x,z] = pushOut(solids,x0-Math.sin(who.heading)*step,z0-Math.cos(who.heading)*step,BODY,who.height);
  x = Math.max(yard.left,Math.min(yard.right,x)); z = Math.max(yard.farAt?.(x) ?? yard.far,Math.min(yard.near,z));
  who.x = x; who.z = z;
  if (yard.floorAt) who.height = yard.floorAt(x,z,who.height).height;
  // Against a wall the legs slow down with the body.
  if (delta>0 && step>0) who.speed = Math.min(who.speed,Math.max(0.0,Math.hypot(x-x0,z-z0)/delta*1.05+0.05));
  return who;
}

// The camera comes round behind whoever walks, so the keys alone lead around corners. Whoever walks towards it is left to come.
// `close` is eye level, 0 to 1, while a key is held: there the view turns even when a wall stops the walker.
export const trail = (yaw,{ heading,speed },delta,close = 0) => yaw+Math.sin(between(yaw,heading))*Math.max(close,Math.min(1,speed/WALK))*(0.8+0.9*close)*delta;

// The shot of whoever one talks with, relative to their head: from the front and a little to the side, so that they stand on the right, looking into
// the picture, and the left is free for their words. It comes from elsewhere, or from closer, when a wall or somebody else is in the way.
// `facing` is their heading and `width` how much one sees across at a distance of one metre.
export function closeUp({ x,z },facing,solids,width) {
  const near = 0.4, far = 1.35, at = (a,d) => [-Math.sin(a)*d,-Math.cos(a)*d], posts = solids.filter(s=>s.r!==undefined && Math.hypot(s.x-x,s.z-z)>0.01);
  function room(a) {
    const [x0,z0] = at(a,near), [x1,z1] = at(a,far); let free = freeWay(solids,x+x0,z+z0,x+x1,z+z1,0.12);
    for (const s of posts) {
      const dx = s.x-x, dz = s.z-z, along = -dx*Math.sin(a)-dz*Math.cos(a), aside = Math.abs(dx*Math.cos(a)-dz*Math.sin(a)), r = s.r+0.15;
      if (along>0 && aside<r) free = Math.min(free,Math.max(0,(along-Math.sqrt(r*r-aside*aside)-near)/(far-near)));
    }
    return free;
  }
  const [best] = [0.3,-0.3,0.55,-0.55,0].map(side=>({ a:facing+side,free:room(facing+side) })).sort((p,q)=>q.free-p.free);
  const d = Math.max(0.8,near+(far-near)*best.free), [ex,ez] = at(best.a,d), aside = 0.18*width*d;
  return { eye:[ex,0.1,ez],target:[Math.cos(best.a)*aside,-0.08,-Math.sin(best.a)*aside] };
}

// Behind the shoulder, closer when a wall is in the way.
export function chase({ x,z },yaw,pitch,distance,solids,scale = 1,{ height = 0,close = 0 } = {}) {
  const reach = distance*Math.cos(pitch), side = 0.42, cx = Math.cos(yaw), sx = Math.sin(yaw);
  const tx = x+side*cx, tz = z-side*sx, high = 1.5*scale, free = Math.max(0.16,freeWay(solids,x,z,tx+sx*reach,tz+cx*reach));
  // Pivot at eye level indoors. Keep looking along yaw even when the eye reaches the walker.
  const up = height+high+0.12*scale*close, back = free*(1-close)**1.8, forward = 2*close;
  const lift = 0.53*Math.sin(Math.PI*close**1.7);
  return { target:[x+(tx-x)*(1-close)-sx*forward*Math.cos(pitch),up+lift-forward*Math.sin(pitch),z+(tz-z)*(1-close)-cx*forward*Math.cos(pitch)],
    eye:[x+(tx+sx*reach-x)*back,Math.max(height+0.25,up+lift+distance*Math.sin(pitch)*back),z+(tz+cx*reach-z)*back] };
}
