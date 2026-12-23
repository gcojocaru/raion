// The race of chapter 2 is played to a song: every note is a key, A for the left leg and D for the right one, and the space bar jumps over a puddle (handheld.js shows them on a little electronic game). No page or renderer here.
import { strideRate } from './character/cadence.js';

// Notes are seen `LEAD` seconds ahead and may be hit `HIT` seconds off, and within `JUST` it is just right. A puddle leaves less time after the edge than before it.
export const LEGS = { KeyA:0,KeyD:1 }, TOP = 4.5, LEAD = 1.6, HIT = 0.21;
const JUST = 0.08, EARLY = 0.35;
// Half a beat lasts one `SLOT`, eight to a bar, and the first bar comes in with the drums, `FIRST` seconds into the tune: as measured in the song of the race (README.md). From `AGAIN` on it goes round.
export const SLOT = 60/128.96/2, FIRST = 1.94;
const AGAIN = 2, BARS = ['A...D...','A...D...','A...D.A.','D...A...','D.A.D...','A...D.A.','D...A...','D...A.D.','A...D...','A.D.A...','D...A.D.','A...D...','A.D.A...','D...A...'];
export const ROUND = [FIRST+8*SLOT*AGAIN,FIRST+8*SLOT*BARS.length];
// Every note brings the pace nearer to the top and every miss nearer to a walk, so that it says how many one hits. A key too many costs `STRAY`, just enough that hammering does not pay. After `WIND` in a row one gets a second wind and is that much `FASTER`, until the next miss.
const START = 2.6, LEAST = 1.7, GAIN = 0.36, LOSS = 0.3, STRAY = 0.14, WIND = 8, FASTER = 0.9, FLOW = 5;
// A jump takes `AIR` seconds and goes so `HIGH`. The legs go to where they are furthest apart, stay so, and come down with one foot.
export const AIR = 0.82; const HIGH = 0.45, APART = 0.38, PULL = 0.3, mix = (a,b,k) => a+(b-a)*k*k*(3-2*k);
// How many steps ago that foot landed, or below 0 how many are left, from -1 to 1.
export const offBeat = (leg,phase) => 2*(((phase-leg/2+0.5)%1+1)%1-0.5);

export function createTaps() {
  let pace, streak, hits, misses, clock, bar, notes, pull, leap, water, due;
  const wind = () => streak>=WIND, miss = (cost = LOSS) => { streak >>= 1; pace -= cost*(pace-LEAST); };
  const hit = just => { streak++; hits++; pace += GAIN*(just ? 1.4 : 1)*Math.max(0,TOP+(wind() ? FASTER : 0)-pace); };
  const taps = {
    get pace() { return pace; },get streak() { return streak; },get wind() { return wind(); },get clock() { return clock; },
    // The part of all notes so far that was hit, 0 to 1.
    get share() { return hits/Math.max(1,hits+misses); },
    // `at` is when to hit it, `slot` where it is in the tune, and `off` that it fell away before a puddle.
    get notes() { return notes; },
    // Seconds until one has to jump, or null.
    get water() { return water; },
    // The beat of the tune, one for each step.
    get beat() { return Math.floor((clock-FIRST)/SLOT/2); },
    // How high above the ground, or null with a foot on it.
    get high() { return leap && 4*HIGH*leap.u*(1-leap.u); },
    // In time one also stands better in the mud (`grip`, see walk.js).
    get grip() { return 0.9+1.6*Math.min(1,streak/FLOW); },
    reset() { pace = START; streak = hits = misses = clock = bar = pull = 0; notes = []; leap = water = due = null; },
    // Into the water.
    stumble() { streak = 0; misses++; pace = LEAST; },
    // Over the puddle. Much too early is nothing yet, and without a puddle it is a slip.
    jump(phase) {
      if (leap || water>EARLY && water<EARLY+0.3) return null; if (water===null || water>EARLY) { miss(STRAY); return 'slip'; }
      const apart = Math.ceil(2*(phase-APART)-0.15)/2+APART; leap = { u:0,from:phase,at:phase,apart,land:Math.floor(2*apart)/2+0.5 }; water = null; pace = Math.max(pace,3.5); hit(true); return 'jump';
    },
    // Says how it went: 'just' right, 'good' or a slip, and nothing in the air.
    tap(leg,phase) {
      if (leap) return null;
      const near = notes.find(n=>n.leg===leg && !n.done && !n.off && Math.abs(n.at-clock)<=HIT); if (!near) { miss(STRAY); return 'slip'; }
      const just = Math.abs(near.at-clock)<=JUST, off = offBeat(leg,phase); near.done = 'hit'; near.when = clock; hit(just);
      // The legs come to meet the finger.
      if (Math.abs(off)<0.5) pull = -off/4; return just ? 'just' : 'good';
    },
    // The clock of the song, if one is playing: the notes keep to it and not to the frames.
    follow(at) { const off = at-clock; clock += Math.abs(off)>0.25 ? off : 0.15*off; },
    // A moment further, for a body that moves with `speed` and has to jump in `puddle` seconds, or null. Returns how far the phase of the legs has to shift now.
    step(delta,speed,puddle = null) {
      clock += delta;
      // One jumps on the half beat nearest to the edge, and it stays there unless the runner gets much slower or faster.
      if (leap || puddle===null) water = due = null; else { if (due===null || Math.abs(clock+puddle-due)>0.14) due = FIRST+SLOT*Math.round((clock+puddle-FIRST)/SLOT); water = water===null ? due-clock : water-delta+(due-clock-water+delta)*(1-Math.exp(-12*delta)); }
      for (;FIRST+8*SLOT*bar<clock+LEAD+1;bar++) [...BARS[bar<BARS.length ? bar : AGAIN+(bar-AGAIN)%(BARS.length-AGAIN)]].forEach((c,i)=>{ if (c!=='.') notes.push({ at:FIRST+SLOT*(8*bar+i),leg:c==='A' ? 0 : 1,slot:8*bar+i }); });
      const rest = leap ? [-1,(1-leap.u)*AIR+0.1] : water!==null ? [water-0.45,water+AIR+0.1] : null;
      for (const n of notes) { if (n.done || n.off) continue; const left = n.at-clock; if (rest && left>rest[0] && left<rest[1]) n.off = true; else if (left<-HIT) { n.done = 'miss'; misses++; miss(); } }
      notes = notes.filter(n=>n.at>clock-0.6);
      if (leap) {
        const u = leap.u = Math.min(1,leap.u+delta/AIR), { from,apart,land,at } = leap, near = apart+0.03;
        leap.at = Math.max(at,u<0.28 ? mix(from,apart,u/0.28) : u<0.78 ? apart+0.03*(u-0.28)/0.5 : mix(near,land,(u-0.78)/0.22));
        const shift = leap.at-at-delta*strideRate(speed); if (u===1) { pull = 0; leap = null; } return shift;
      }
      // Against a tree or a neighbour one starts anew.
      pace = Math.max(LEAST,Math.min(pace,speed+2.6));
      // Gently: legs that jump to the finger look like a machine.
      const most = PULL*delta*strideRate(Math.max(speed,1)), now = Math.max(-most,Math.min(most,pull*(1-Math.exp(-14*delta)))); pull -= now; return now;
    }
  };
  taps.reset(); return taps;
}
