// The two of chapter 3 who mean to frighten people on the stairs. They lean on the wall and mind their own business until somebody comes down: then first one looks up and after him the other, they push themselves off the wall, and their talk begins by itself. Once there is a plan they run to the stop of the trolleybus, and once the hero has the key they are gone from there, ahead of him.
// On the porch Marcel is the next who does not wait to be asked.
// Where they stand and the way they run are in world/depot-plan.js, and what they say is in world/places.js. What they do with their hands meanwhile is here.
import { CHAPTERS } from './chapter.js';
import { low } from './character/acts.js';
import { opening } from './talk.js';
import { ENTRY } from './world/stair-plan.js';

// How far away one is spoken to, on the last steps of the flight that comes down from flat 79, and how far away and how high up one is noticed before that. The second takes `SLOWER` seconds longer.
export const PAIR = ['Vadic','Jora'], REACH = 3.9, NOTICE = 5.6, ABOVE = 1.1, SLOWER = 0.45;
// How far they step away from the wall, in metres.
const OFF = 0.28, leans = person => person.act?.startsWith('lean');
// What a line looks like: what its speaker does, and `TO` when it is meant for the other of the two and not for the hero, or only from one part of it to another, 0 to 1. Whatever is not in here is told with the hands.
const TO = [0,1], PACE = 0.065;
export const ACTING = { S1:['hips'],S2:['wave'],S3:['scold',TO],S5:['cross'],S6:['hips'],S7:['scratch'],S11:['pockets'],S12:['scold'],S13:['scold'],S16:['talk',[0.6,1]],S17:['talk',TO],S15:['cross'],S19:['cross'],S20:['behind'],S21:['scold',[0.75,1]],S22:['talk',[0,0.12]],S23:['talk',[0.5,1]],S24:['watch'],S27:['cross'],S28:['behind',TO],
  S31:['cross'],S32:['point'],S33:['warm'],S33a:['scold'],S33b:['behind',TO],S35:['scold'],S36:['hips'],S38:['behind'],S39:['hips'],S41:['cross',TO],S42:['point'],S43:['scratch',TO],S44:['pockets'],S45:['pockets'],S46:['behind',TO],S47:['hips'] };
// These end with the voice, and the others are kept until the next line.
const ENDS = /^(talk|scold|point)$/, REST = { Vadic:'cross',Jora:'behind' };

// `game` is what main.js shares with the parts of a chapter.
export function createAmbush(game) {
  const { story,walker,folk } = game, lens = { anchors:{ head:game.camera } }; let line = null, heard = false, since = 0, told = 0, both = null, within = false, seen = 0;
  function play(two,delta) {
    const now = game.talk.line; if (now!==line) { line = now; heard = false; since = told = 0; } since += delta;
    // The player answers first. A line without a recording takes as long as one reads it.
    const voiced = now.sound && game.sound.on, says = voiced ? game.sound.speaking==='them' : since<0.9+0.045*now.says.length; heard ||= says; if (heard) told += delta;
    // How far the line is, by how fast one speaks. Once it is over they still look where they looked last.
    const part = Math.min(1,told/(PACE*now.says.length)), meant = to => to && heard && part>=to[0] && (part<to[1] || to[1]===1), speaks = two.find(o=>o.person.name===(now.by ?? PAIR[0])), pair = !!speaks && meant(ACTING[now.id]?.[1]), first = now.id==='S1' && !pair; both = pair || first ? two : null;
    for (const one of two) {
      const { name } = one.person; if (low(one.person.act)) continue;
      const [act] = (now.by ?? PAIR[0])===name ? ACTING[now.id] ?? ['talk'] : [];
      one.act = act && heard && (says || !ENDS.test(act)) ? act : REST[name]; one.meets = pair ? two.find(o=>o!==one) : null;
      // With both in the picture the camera is far beside the hero, and whoever speaks to him looks into it.
      one.lens = first ? lens : null;
    }
  }
  // Before that they do not know that anybody is there. In a talk they stand on their own feet, without the cigarette.
  function wall(two,delta) {
    const { x,z,height } = two[0].at, comes = game.talking || Math.hypot(walker.x-x,walker.z-z)<NOTICE && Math.abs(walker.height-height)<ABOVE; seen = comes ? seen+delta : 0;
    two.forEach((one,i)=>{
      const { person,at,held } = one; if (!leans(person)) { one.blind = one.stares = undefined; return; }
      one.stares = seen>i*SLOWER; one.blind = !one.stares; one.off = Math.max(0,Math.min(1,(one.off ?? 0)+(game.talking ? delta : -delta)/0.8));
      if (at.leg===undefined) at.x = person.x-OFF*Math.sin(person.turn)*one.off*one.off*(3-2*one.off); if (held?.thing) held.thing.visible = !one.act;
    });
  }
  // Whoever comes out of the door walks right into him.
  function porch() {
    const was = within, side = Math.abs(walker.x-ENTRY.x)<1.2, out = walker.z-ENTRY.z; within = side && out<=0 && out>-3 && walker.height<1; if (!was || !side || out<=0) return;
    // Not `folk.near`: the two may be running past, nearer than he is.
    const { person:who } = [...folk.all.values()].find(o=>o.here && o.person.name==='Marcel') ?? {}; if (who && opening(who,story)===who.talk[0] && !story.heard(who.id,who.talk[0].id)) game.speak(who);
  }
  return {
    // The two when both belong in the picture: at first, and whenever one of them speaks to the other.
    get staged() { return game.talk.person?.name===PAIR[0] && game.chapter===CHAPTERS[2] && game.stop==='yard'; },
    get both() { return game.talking ? both : null; },
    step(delta = 0) {
      if (game.chapter!==CHAPTERS[2] || game.mode!=='walk' || !game.ready || game.stop!=='yard') return; if (!game.talking) porch();
      // Neither comes without the other, because each speaks in the talk of the other.
      const two = PAIR.map(name=>[...folk.all.values()].find(o=>o.here && o.person.name===name)); if (!two.every(Boolean)) return;
      wall(two,delta);
      if (game.talking) { if (game.talk.person?.name===PAIR[0]) play(two,delta); return; }
      if (line) { line = both = null; for (const one of two) one.act = one.meets = one.lens = undefined; }
      const { person } = two[0];
      if (story.has('depot_plan')) { if (story.has('key_again')) game.restage(); else if (person.height!==undefined) game.restage(true); }
      // Whoever has run from them once may go past, or talk to them of their own accord.
      else if (!story.heard(person.id,person.talk[0].id) && folk.near(walker.x,walker.z,walker.height,REACH)===person) game.speak(person);
    }
  };
}
