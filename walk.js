// Walking about: which way to go, how fast, and where the camera follows. No page or renderer here.
import { pushOut, freeWay } from './world/solid.js';

export const WALK = 1.35, JOG = 3.6, BODY = 0.28;
// Mud slows whoever runs in it (`HEAVY`), and their body follows the legs only so quickly, per second. Whoever walks there has their usual hold.
const RUN = 1.6, HEAVY = 0.85, MUD = 0.9, HOLD = 8;
const KEYS = { KeyW:[0,1],ArrowUp:[0,1],KeyS:[0,-1],ArrowDown:[0,-1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0] };
export const isWalkKey = code => code in KEYS;
export const steer = held => { let x = 0, y = 0; for (const code of held) if (KEYS[code]) { x += KEYS[code][0]; y += KEYS[code][1]; } const l = Math.hypot(x,y); return l ? [x/l,y/l] : [0,0]; };
const between = (from,to) => ((to-from+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;
export const turnTo = (from,to,most) => from+Math.max(-most,Math.min(most,between(from,to)));

// One step of the walker { x,z,heading,speed }. Heading 0 looks along -z, `yaw` is where the camera looks. Where the yard is `muddy` whoever runs slides: `slide` is how the
// body moves, while `speed` and `heading` stay those of the legs. `grip` is for those who do that better than the hero.
export function stepWalker(who,delta,{ aim,yaw,jog,pace = jog ? JOG : WALK,solids,yard }) {
  const [ax,ay] = aim, going = ax || ay, off = going ? between(who.heading,yaw-Math.atan2(ax,ay)) : 0;
  // Turn on the spot rather than walk an arc.
  const x0 = who.x, z0 = who.z, mud = !!yard.muddy?.(x0,z0), goal = going ? pace*(mud && pace>RUN ? HEAVY : 1)*Math.max(0.15,Math.cos(off)) : 0;
  who.speed += (goal-who.speed)*(1-Math.exp(-delta*(goal>who.speed ? 6 : 9)));
  if (who.speed<0.03 && !going) who.speed = 0;
  if (going) who.heading += off*(1-Math.exp(-delta*12));
  const legs = [-Math.sin(who.heading)*who.speed,-Math.cos(who.heading)*who.speed];
  const [vx,vz] = mud || who.slide ? slip(who,legs,mud,delta) : legs, step = Math.hypot(vx,vz)*delta;
  let [x,z] = pushOut(solids,x0+vx*delta,z0+vz*delta,BODY,who.height);
  x = Math.max(yard.left,Math.min(yard.right,x)); z = Math.max(yard.farAt?.(x) ?? yard.far,Math.min(yard.near,z));
  who.x = x; who.z = z;
  if (yard.floorAt) who.height = yard.floorAt(x,z,who.height).height;
  // Against a wall the legs slow down with the body.
  const moved = Math.hypot(x-x0,z-z0), hit = who.slide && Math.hypot(x-x0-vx*delta,z-z0-vz*delta)>1e-6;
  if (delta>0 && step>0 && (!who.slide || hit)) who.speed = Math.min(who.speed,Math.max(0.0,moved/delta*1.05+0.05));
  if (delta>0 && hit) who.slide = [(x-x0)/delta,(z-z0)/delta];
  return who;
}
function slip(who,legs,mud,delta) {
  const body = who.slide ?? legs, runs = Math.max(who.speed,Math.hypot(...body))>RUN, k = 1-Math.exp(-delta*(mud && runs ? who.grip ?? MUD : HOLD));
  const next = body.map((v,i)=>v+(legs[i]-v)*k); who.slide = mud || Math.hypot(next[0]-legs[0],next[1]-legs[1])>0.05 ? next : undefined; return next;
}

// A neighbour for a moment: `who` is { x,z,heading,speed,height,stop,wait,pace }. Whoever has more than one of the `stops` { x,z,turn,wait } goes round them and
// stays `wait` seconds at each. They let a `walker` come up to them, and turn to one they are `talking` with.
export const STROLL = 0.95;
export function stroll(who,delta,stops,{ walker,talking,pace = STROLL,solids,self,yard }) {
  const stop = stops[who.stop%stops.length], far = Math.hypot(stop.x-who.x,stop.z-who.z), there = stops.length<2 || far<0.2;
  const toward = walker && Math.atan2(who.x-walker.x,who.z-walker.z), met = talking || walker && Math.hypot(walker.x-who.x,walker.z-who.z)<(who.speed ? 2.6 : 3.2);
  who.pace += ((met || there ? 0 : Math.min(pace,far))-who.pace)*(1-Math.exp(-3*delta)); const going = who.pace>0.05;
  if (stops.length>1) {
    // While waiting, only the clock and heading change. Leave the collision
    // list alone until the first step and still account for coasting to a stop.
    if (going || who.speed || who.slide) {
      const way = there ? who.heading : Math.atan2(who.x-stop.x,who.z-stop.z);
      stepWalker(who,delta,{ aim:[0,+going],yaw:turnTo(who.heading,way,0.25),pace:who.pace*Math.max(0.15,Math.cos(way-who.heading)),solids:self ? solids.filter(s=>s!==self) : solids,yard });
    }
    if (there && !met && (who.wait -= delta)<0) who.wait = stops[++who.stop%stops.length].wait ?? 10;
  }
  if (!going) who.heading = turnTo(who.heading,talking || met && !there ? toward : there ? stop.turn : who.heading,delta*(talking ? 4 : 2));
  return who;
}

// A neighbour on the way to another place, a moment further: along the points `way`, the last of which is that place and has a `turn`. `leg` counts them.
// They stop to be `talking`. Says whether they are there and stand.
export function headFor(who,delta,way,{ talking,walker,pace,solids,yard }) {
  const goal = way[who.leg ??= 0], last = who.leg===way.length-1, far = Math.hypot(goal.x-who.x,goal.z-who.z), there = last && far<0.2;
  if (!last && far<0.8) who.leg++;
  const go = !there && !talking, to = go ? Math.atan2(who.x-goal.x,who.z-goal.z) : talking && walker ? Math.atan2(who.x-walker.x,who.z-walker.z) : there ? goal.turn : who.heading;
  stepWalker(who,delta,{ aim:[0,+go],yaw:turnTo(who.heading,to,0.35),pace:(last ? Math.min(pace,Math.max(0.3,far)) : pace)*Math.max(0.15,Math.cos(to-who.heading)),solids,yard });
  if (!go) who.heading = turnTo(who.heading,to,4*delta);
  return there && !talking && !who.speed;
}

// How far to turn aside, in radians, from the straight way to `goal`, so that whoever is `wide` metres to each side gets past what stands in the next metres. 0 when nothing does, or when there is no way round.
export function aside(solids,from,goal,wide) {
  const far = Math.hypot(goal.x-from.x,goal.z-from.z), to = Math.atan2(from.x-goal.x,from.z-goal.z), ahead = Math.min(3.5,far-1.2);
  const near = solids.filter(s=>Math.hypot(s.x-from.x,s.z-from.z)<ahead+wide+(s.r ?? Math.hypot(s.w,s.d)/2));
  const free = off => { for (let d=0.4;d<=ahead;d+=0.2) { const x = from.x-Math.sin(to+off)*d, z = from.z-Math.cos(to+off)*d, [px,pz] = pushOut(near,x,z,wide); if (Math.hypot(px-x,pz-z)>1e-6) return false; } return true; };
  for (let off=0;off<1.4;off+=0.1) for (const turn of [off,-off]) if (free(turn)) return turn;
  return 0;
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

// A point ahead of whoever stands between two others and turns more to the first.
export function ahead(at,to,from) { const way = o => { const dx = o.x-at.x, dz = o.z-at.z, d = Math.hypot(dx,dz) || 1; return [dx/d,dz/d]; }, [x,z] = way(to), [u,v] = way(from); return { x:at.x+1.6*x+u,z:at.z+1.6*z+v }; }

// The shot of two who talk to each other, relative to the middle between their heads: from the side on which the hero is, so far that both are in it, right of the middle like above.
export function twoShot(p,q,hero,solids,width) {
  const x = (p.x+q.x)/2, z = (p.z+q.z)/2, apart = Math.hypot(p.x-q.x,p.z-q.z), along = Math.atan2(q.x-p.x,q.z-p.z), side = Math.sin(along+Math.PI/2)*(hero.x-x)+Math.cos(along+Math.PI/2)*(hero.z-z)<0 ? -1 : 1, want = (apart+0.9)/(0.62*width);
  const room = a => freeWay(solids.filter(s=>[p,q].every(o=>Math.hypot(s.x-o.x,s.z-o.z)>0.01)),x+0.5*Math.sin(a),z+0.5*Math.cos(a),x+want*Math.sin(a),z+want*Math.cos(a),0.12);
  const [best] = [0.25,-0.25,0.5,-0.5,0].map(turn=>({ a:along+side*Math.PI/2+turn,free:room(along+side*Math.PI/2+turn) })).sort((a,b)=>b.free-a.free), d = Math.max(1,0.5+(want-0.5)*best.free), aside = 0.16*width*d;
  // From the left of the camera to its right is (cos, -sin) of the way to it.
  return { eye:[Math.sin(best.a)*d,0.08,Math.cos(best.a)*d],target:[-Math.cos(best.a)*aside,-0.12,Math.sin(best.a)*aside] };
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
