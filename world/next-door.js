// What is heard through the doors on the stairs: a telenovela at 77, where nobody can make out a word, and somebody washing up at 76. All of it is worked out here, no recording and no page.
import { BASE, ENTRY, FLOOR, HALF, RISE } from './stair-plan.js';
import { seeded } from './geom.js';

// Where the two doors are, and how much of the high notes comes through the padding of one and the wood of the other.
export const NEXT = { telly:{ flat:77,at:[ENTRY.x-HALF,BASE+RISE+FLOOR+1,ENTRY.z-8.15],bright:720,rate:8000 },plates:{ flat:76,at:[ENTRY.x+HALF,BASE+RISE+1,ENTRY.z-8.15],bright:3400,rate:22050 } };
// How loud each is, 0 to 1. `cover` is how far the listener is in the stairwell. Nobody watches while the block sleeps, but somebody always has the early shift. Without power there is only the washing up, and under a talk both step back.
export function nextDoor({ cover,home,asleep,power,talking }) { const near = home ? 0 : cover*(talking ? 0.35 : 1); return { telly:power>0.5 && asleep<0.5 ? near : 0,plates:asleep<0.9 ? near : 0 }; }

// A scene between her and him. One line answers the other, they get more upset as it goes on, and when something terrible has been said, the strings come in.
export function scene(seed,long = 60) {
  const pick = seeded(seed), lines = [], strings = []; let at = 0.6, who = 0, heat = 0;
  while (at<long-9) {
    const count = 3+Math.floor(pick()*(8+3*heat)), base = who ? 108 : 205, line = { who,at,syllables:[] }; let t = at;
    for (let i=0;i<count;i++) {
      const way = i/Math.max(1,count-1), last = i===count-1, d = (last ? 0.3 : 0.13+0.09*pick())*(1-0.12*heat);
      // The voice sinks towards the end of a line, unless it is a question.
      line.syllables.push({ at:t,long:d,hz:base*(1+0.16*heat)*(1.18-0.3*way+0.14*(pick()-0.5)+(last && line.syllables.length%3===0 ? 0.3 : 0)),open:300+430*pick(),front:850+1100*pick(),loud:(0.6+0.4*pick())*(0.7+0.15*heat) }); t += d+(pick()<0.16 ? 0.14 : 0.02);
    }
    lines.push(line); at = t+0.25+0.7*pick(); if (pick()<0.8) who = 1-who; heat = Math.min(2,heat+0.35);
    if (heat===2 && pick()<0.6) { strings.push({ at,long:4.6,chord:[[110,130.8,164.8,220],[98,116.5,146.8,233.1],[103.8,123.5,146.8,207.7]][strings.length%3] }); at += 3.6; heat = 0; }
  }
  return { lines,strings,long };
}

// The samples of such a scene, for its loudspeaker and the door. The ends are silent, so it can start again.
export function telly(seed = 7,rate = NEXT.telly.rate) {
  const { lines,strings,long } = scene(seed), out = new Float32Array(Math.round(long*rate)), pick = seeded(seed+1);
  for (const { syllables } of lines) {
    // Two resonances of a mouth, which move from vowel to vowel.
    let turn = 0, a1 = 0, a2 = 0, b1 = 0, b2 = 0; const end = syllables.at(-1).at+syllables.at(-1).long; let n = 0, { hz,open,front } = syllables[0], loud = 0;
    for (let i=Math.floor(syllables[0].at*rate);i<Math.floor((end+0.1)*rate);i++) {
      const t = i/rate; while (n<syllables.length-1 && t>=syllables[n+1].at) n++;
      const s = syllables[n], part = Math.max(0,(t-s.at)/s.long), want = part<1 ? s.loud*Math.sin(Math.PI*Math.min(1,part))**0.6 : 0, k = 60/rate; hz += (s.hz-hz)*k*0.6; open += (s.open-open)*k; front += (s.front-front)*k; loud += (want-loud)*2.5*k;
      turn += hz*(1+0.012*Math.sin(34*t))/rate; turn -= Math.floor(turn); const from = (turn<0.6 ? turn/0.6 : (1-turn)/0.4)-0.5+0.05*(pick()-0.5);
      const r = 1-Math.PI*90/rate, a = from+2*r*Math.cos(2*Math.PI*open/rate)*a1-r*r*a2; a2 = a1; a1 = a; const b = from+2*r*Math.cos(2*Math.PI*front/rate)*b1-r*r*b2; b2 = b1; b1 = b;
      out[i] += loud*(0.045*a+0.02*b);
    }
  }
  for (const { at,long:d,chord } of strings) for (const [j,hz] of chord.entries()) for (const off of [0.997,1.004]) { let turn = pick(); for (let i=0;i<d*rate;i++) { const t = i/rate; turn += hz*off*(1+0.005*Math.sin(33*t+j))/rate; turn -= Math.floor(turn); out[Math.floor(at*rate)+i] += 0.1*(2*turn-1)*Math.min(1,t/0.12)*Math.min(1,(d-t)/2.2)*(0.75+0.25*Math.sin(47*t+j)); } }
  return level(out);
}

// Plates put on plates, a fork among forks and now and then a pot, as [when, hertz, how long it rings, how loud].
export function washing(seed,long = 40) {
  const pick = seeded(seed), hits = []; let at = 1;
  while (at<long-5) {
    const kind = pick(); if (kind<0.6) { const hz = 1250+650*pick(), loud = 0.5+0.5*pick(); for (let n=pick()<0.45 ? 3 : 1,t=at;n>0;n--,t+=0.05+0.06*pick()) for (const [k,ring,v] of [[1,0.09,1],[2.32,0.06,0.6],[3.86,0.035,0.4]]) hits.push([t,hz*k,ring,loud*v*n/3]); }
    else if (kind<0.9) for (let n=2+Math.floor(4*pick()),t=at;n>0;n--,t+=0.06+0.1*pick()) { const hz = 2300+900*pick(); for (const [k,ring,v] of [[1,0.11,0.32],[2.1,0.06,0.2]]) hits.push([t,hz*k,ring,v*(0.6+0.4*pick())]); }
    else for (const [k,ring,v] of [[1,0.35,0.7],[2.71,0.22,0.4],[5.1,0.1,0.2]]) hits.push([at,390*k,ring,v]);
    // Between them the hands are in the water.
    at += pick()<0.15 ? 2.5+3*pick() : 0.3+1.2*pick();
  }
  return hits;
}
export function plates(seed = 3,rate = NEXT.plates.rate) {
  const long = 40, out = new Float32Array(long*rate), pick = seeded(seed+1);
  for (const [at,hz,ring,loud] of washing(seed,long)) { const from = Math.round(at*rate); for (let i=0;i<7*ring*rate;i++) out[from+i] += 0.3*loud*Math.min(1,i/8)*Math.exp(-i/(ring*rate))*Math.sin(2*Math.PI*hz*i/rate); }
  // The tap runs for a while, twice.
  for (const [from,to] of [[6,15],[24,31]]) { let low = 0; for (let i=from*rate;i<to*rate;i++) { const t = i/rate; low += (pick()*2-1-low)*0.35; out[i] += 0.05*low*Math.min(1,(t-from)/0.5,(to-t)/0.4); } }
  return level(out);
}
// The loudest moment at 0.9.
function level(samples) { let top = 0; for (const v of samples) top = Math.max(top,Math.abs(v)); return samples.map(v=>0.9*v/top); }
