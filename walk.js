// Walking about: which way to go, how fast, and where the camera follows. No page or renderer here.
import { pushOut, freeWay } from './world/solid.js';

export const WALK = 1.35, JOG = 3, BODY = 0.28;
const KEYS = { KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0] };
export const isWalkKey = code => code in KEYS;
export const steer = held => { let x = 0, y = 0; for (const code of held) if (KEYS[code]) { x += KEYS[code][0]; y += KEYS[code][1]; } const l = Math.hypot(x,y); return l ? [x/l,y/l] : [0,0]; };
export const turnTo = (from,to,most) => { const d = ((to-from+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI; return from+Math.max(-most,Math.min(most,d)); };

// One step of the walker { x,z,heading,speed }. Heading 0 looks along -z, `yaw` is where the camera looks.
export function stepWalker(who,delta,{ aim,yaw,jog,solids,yard }) {
  const [ax,ay] = aim, going = ax || ay, goal = going ? (jog ? JOG : WALK) : 0;
  who.speed += (goal-who.speed)*(1-Math.exp(-delta*(goal>who.speed ? 5 : 9)));
  if (who.speed<0.03 && !going) who.speed = 0;
  if (going) who.heading = turnTo(who.heading,yaw-Math.atan2(ax,ay),delta*(4+4/(0.5+who.speed)));
  const step = who.speed*delta, x0 = who.x, z0 = who.z;
  let [x,z] = pushOut(solids,x0-Math.sin(who.heading)*step,z0-Math.cos(who.heading)*step,BODY);
  x = Math.max(yard.left,Math.min(yard.right,x)); z = Math.max(yard.far,Math.min(yard.near,z));
  who.x = x; who.z = z;
  // Against a wall the legs slow down with the body.
  if (delta>0 && step>0) who.speed = Math.min(who.speed,Math.max(0.0,Math.hypot(x-x0,z-z0)/delta*1.05+0.05));
  return who;
}

// Behind the shoulder, closer when a wall is in the way.
export function chase({ x,z },yaw,pitch,distance,solids,scale = 1) {
  const reach = distance*Math.cos(pitch), side = 0.42, cx = Math.cos(yaw), sx = Math.sin(yaw);
  const tx = x+side*cx, tz = z-side*sx, high = 1.5*scale, free = Math.max(0.16,freeWay(solids,x,z,tx+sx*reach,tz+cx*reach));
  return { target:[tx,high,tz],eye:[x+(tx+sx*reach-x)*free,Math.max(0.25,high+distance*Math.sin(pitch)*free),z+(tz+cx*reach-z)*free] };
}
