// Conversation coverage shared by the yard and the market. Camera offsets are in
// metres from the subject's head. Keep both cameras on one side of the eye line.
import { closeUp, twoShot, turnTo } from './walk.js';
import { freeWay } from './world/solid.js';
import { low } from './character/acts.js';
import { moodOf } from './mood.js';

const ease = t => t*t*(3-2*t);
const width = (fov,aspect) => 2*Math.tan(fov*Math.PI/360)*aspect;
const limit = (v,lo,hi) => Math.max(lo,Math.min(hi,v));

// A counter can come between two people. A wall, a post or a third head cannot.
function clear(solids,from,to,x,z) {
  if (freeWay(solids,from.x,from.z,x,z,0.16)<1) return false;
  const dx = x-from.x, dz = z-from.z;
  for (const s of solids) if (s.r!==undefined) {
    const u = s.x-from.x, v = s.z-from.z;
    if (Math.hypot(u,v)<0.01 || Math.hypot(s.x-to.x,s.z-to.z)<0.01) continue;
    const t = limit((u*dx+v*dz)/(dx*dx+dz*dz),0,1);
    if (Math.hypot(u-t*dx,v-t*dz)<s.r+0.14) return false;
  }
  return true;
}

// Leave a soft shoulder at the edge of the picture. If a wall is right behind
// the listener, try a shorter lens position between the two instead.
export function shoulder(from,to,solids,aspect,reverse = false) {
  const dx = to.x-from.x, dz = to.z-from.z, d = Math.hypot(dx,dz);
  if (d<0.67 || d>3.6 || aspect<1.1) return null;
  const side = reverse ? -1 : 1, nx = dx/d, nz = dz/d;
  for (const back of [0.68,0.51,0.83,-0.43]) {
    const along = d+back, single = back<0;
    if (single && along<0.82) continue;
    const height = single ? 0.8 : 1.04;
    const shift = side*(single ? 0.28*along : limit(0.62*height*aspect*back/d,0.4,0.96));
    const x = nx*along+nz*shift, z = nz*along-nx*shift, distance = Math.hypot(x,z);
    const fov = limit(360/Math.PI*Math.atan(height/(2*distance)),15,38);
    const across = width(fov,aspect)*distance;
    // Keep the foreground head clear of the speaking face, including at narrow aspect ratios.
    const gap = d*Math.abs(shift)/distance;
    if (!single && (gap<0.31 || gap/(along*back+shift*shift)*distance**2/across<0.39)) continue;
    if (!clear(solids,from,to,from.x+x,from.z+z)) continue;
    const offset = (reverse ? 0.14 : -0.17)*across/distance;
    return { eye:[x,0.075,z],target:[z*offset,reverse ? -0.16 : -0.12,-x*offset],fov,shoulder:!single };
  }
  return null;
}

// Time cuts to the actual reply. A muted or unrecorded choice gets a short
// reading interval. Never hold the controls, wait for audio or replay a cut.
export function createTurn() {
  let choice, elapsed, started, ended, answering;
  function begin(line,reply) {
    choice = line && reply?.says ? reply : null;
    elapsed = 0; started = ended = null; answering = false;
  }
  begin();
  function step(delta,sound) {
    if (!choice) return false;
    elapsed += delta;
    if (ended===null) {
      const silent = !sound.on || !choice.sound;
      answering = silent ? elapsed<limit(0.6+choice.says.length*0.04,1.05,2.5) : sound.speaking==='me';
      if (answering && started===null) started = elapsed;
      if (!answering && (started!==null || silent || sound.speaking==='them' || elapsed>2.5)) ended = elapsed;
    }
    // Let the listener register the question, then hold the reverse angle for
    // the first beat of the answer. A short reply still gets a readable shot.
    return started!==null && elapsed-started>=0.14 && (ended===null || elapsed<Math.max(started+0.72,ended+0.22));
  }
  return { begin,step,get answering() { return answering; },get pending() { return !!choice && ended===null; } };
}

// A closer view for a confession, a surprise or a rebuke. Keep the end frame
// steady for as long as the player wants to read the choices.
export function emphasis(tone) {
  const [smile,brow] = moodOf(tone) ?? [0,0];
  return Math.abs(brow)>=0.7 || smile<0 || smile>0.65;
}

export function createConversation(camera,hero) {
  const point = () => camera.position.clone(), face = point(), mine = point(), head = point(), other = point();
  const shotEye = point(), shotAim = point(), focal = point(), turn = createTurn();
  let shot, was, pan = 1, cut = 0, reverse = false, prior, strong, age = 0, lit;
  function reset() {
    cut = 0; shot = was = prior = null; pan = 1; reverse = false;
    if (lit) lit.value = 0;
    lit = null;
  }

  function frame(delta,{ one,both,walker,line,solids,calm,ordinary,answer,eye,aim,focus }) {
    const key = both ? 'both' : one?.person.id;
    if (one) {
      const { person,at,character } = one, drives = person.act==='sit car';
      character.anchors.head.getWorldPosition(head);
      if (both) {
        head.set(0,0,0);
        for (const o of both) head.addScaledVector(o.character.anchors.head.getWorldPosition(other),0.5);
      }
      hero.anchors.head.getWorldPosition(other);
      const fresh = !cut || shot?.key!==key;
      if (fresh || shot.aspect!==camera.aspect) {
        if (fresh && cut && !calm) {
          was = { eye:camera.position.clone(),aim:focal.clone(),far:camera.position.distanceTo(face),fov:shot.fov }; pan = 0;
        } else pan = 1;
        const obstacles = solids(), toward = Math.atan2(at.x-walker.x,at.z-walker.z);
        const facing = drives ? person.turn+0.8 : low(person.act) ? turnTo(person.turn,toward,0.8) : toward;
        const portrait = both ? { fov:38,...twoShot(both[0].at,both[1].at,walker,obstacles,width(38,camera.aspect)) }
          : { fov:28,...closeUp(at,facing,drives ? obstacles.filter(s=>s.w===undefined || Math.hypot(s.x-at.x,s.z-at.z)>1) : obstacles,width(28,camera.aspect)) };
        if (drives) portrait.eye[1] = -0.04;
        const pair = ordinary && !calm && !both && !drives && hero.root.visible && Math.abs(head.y-other.y)<0.45;
        const forward = pair && shoulder(at,walker,obstacles,camera.aspect);
        const reply = pair && shoulder(walker,at,obstacles,camera.aspect,true);
        const x = Math.sin(toward), z = Math.cos(toward);
        const right = (at.z+portrait.eye[2]-walker.z)*x-(at.x+portrait.eye[0]-walker.x)*z>0;
        shot = { key,aspect:camera.aspect,portrait,forward,reply,way:[x,z],past:right ? [-z,x] : [z,-x],fov:portrait.fov };
        face.copy(head); mine.copy(other);
      }
      face.lerp(head,1-Math.exp(-3*delta)); mine.lerp(other,1-Math.exp(-3*delta));
      reverse = !!(answer && ordinary && !calm && shot.reply && cut===1 && pan===1);
      // Hold the previous framing through the listener's initial reaction.
      if (fresh || (line!==prior && !turn.pending)) {
        prior = line; strong = ordinary && !drives && !both && emphasis(line?.tone); age = 0;
      } else if (reverse) age = 0;
      else age += delta;
    } else reverse = false;
    pan = Math.min(1,pan+delta/0.9);
    cut = calm ? +!!one : limit(cut+(one ? delta/1.1 : -delta/0.8),0,1);
    if (lit) lit.value = 0;
    if (!cut) { reset(); return focus; }
    const t = ease(cut);
    const view = reverse ? shot.reply : (!calm && !strong && shot.forward) || shot.portrait;
    const subject = reverse ? mine : face;
    shotEye.set(...view.eye).add(subject); shotAim.set(...view.target).add(subject);
    // A gentle push after the line lands. Cut between reverse angles directly,
    // so the camera never travels through a face.
    const push = strong && !reverse && !calm ? ease(Math.min(1,age/2.4)) : 0;
    let far = shotEye.distanceTo(subject), fov = shot.fov = view.fov-2.6*push;
    if (pan<1) {
      const way = ease(pan);
      fov = was.fov+(fov-was.fov)*way; far = was.far+(far-was.far)*way;
      shotEye.lerpVectors(was.eye,shotEye,way); shotAim.lerpVectors(was.aim,shotAim,way);
    }
    eye.lerp(shotEye,t); aim.lerp(shotAim,t); camera.fov += (fov-camera.fov)*t; focal.copy(aim);
    if (view===shot.portrait) {
      const [px,pz] = shot.past, out = 0.6*Math.sin(Math.PI*t);
      eye.x += px*out; eye.z += pz*out;
      if ((eye.x-walker.x)*shot.way[0]+(eye.z-walker.z)*shot.way[1]>-0.15 || cut>0.75) hero.root.visible = false;
    }
    if (one) lit = (reverse ? hero : one.character).portrait;
    if (lit) lit.value = t;
    return focus+(far-focus)*t;
  }
  return { frame,reset,turn,get cut() { return cut; } };
}
