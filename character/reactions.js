// A glance on meeting, a nod for someone they know, or a start if a runner
// passes close. Use the clock that keeps going while the neighbour is offscreen.
import { freeWay } from '../world/solid.js';

const glance = { tone:'curious',nod:false }, greeting = { tone:'friendly',nod:true };
const start = { tone:'startled',nod:false,act:'cross' };

// Dialogue stays keyed by location, but recognition follows the person.
// This also works when a save is loaded after the move.
function familiarFace(person,story) {
  const met = p => p.talk?.some(line=>story.heard(p.id,line.id));
  return met(person) || story.people?.some(p=>p.id!==person.id && p.name===person.name && met(p));
}

export function notice(one,hero,solids,story,busy) {
  const { at,person,time } = one, p = hero && hero.root.position;
  const dx = p && at.x-p.x, dz = p && at.z-p.z, d = dx*dx+dz*dz;
  if (!p || d>16 || Math.abs(at.height-p.y)>0.6) {
    one.visit = null;
    return null;
  }
  if (busy || one.act || one.runs || one.heeds || one.mood || one.meets || one.lens || one.blind || one.stares || one.gaze!==undefined || at.leg!==undefined) {
    one.visit = 'busy';
    return null;
  }
  const marcel = person.name==='Marcel' && person.act==='wave';
  // Only react to a runner coming towards us. They can interrupt a glance.
  if (one.visit==='busy' || one.visit===start || d>(marcel ? 16 : 7.84)) return time<one.until && one.visit===start ? start : null;
  if (dx*Math.sin(at.heading)+dz*Math.cos(at.heading)<0.32*Math.sqrt(d)) return null;
  const { speed,heading } = hero.motion, running = speed>2.2;
  if (running && (d>3.24 || dx*Math.sin(heading)+dz*Math.cos(heading)>0)) return null;
  if (one.visit && !running) return time<one.until ? one.visit : null;
  // Check the line of sight only on arrival, never on every frame of a crowd.
  if ((!one.visit && time<one.nextNotice) || freeWay(solids,at.x,at.z,p.x,p.z,0.03)<1) {
    one.visit = 'busy';
    return null;
  }
  const familiar = marcel || familiarFace(person,story);
  one.visit = running ? start : familiar ? greeting : glance;
  one.until = time+(running ? 1.35 : marcel ? 4 : familiar ? 2.25 : 0.95);
  one.nextNotice = time+12;
  return one.visit;
}
