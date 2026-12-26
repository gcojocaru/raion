// What is on the cassettes of the bazaar (stall-goods.js), which is never what it says on them. The songs are our own, written down as notes and played into memory by the instruments of the disco (disco-music.js), and then a cheap tape does to them what it does.
// Everything but `recorded` works without a page: `aged` and `dying` only move numbers about.
import { SONGS, perform, seconds } from './disco-music.js';

const [NEON] = SONGS;
export const TUNES = {
  // The techno of the disco, cut to what fits before the tape ends.
  techno:{ ...NEON,sections:[['in',2,0.5,'kick hat arp'],['hook',16,1,'kick clap hat open bass hook pad'],['rest',4,0.2,'pad arp'],['build',2,0.5,'pad arp roll']] },
  // Someone is in love, by the sea, and has a mandolin.
  italia:{ id:'italia',bpm:84,chords:['g3 b3 d4','e3 g3 b3','a3 c4 e4','d4 f#4 a4','g3 b3 d4','b3 eb4 f#4','c4 e4 g4','d4 f#4 c5'],roots:['g1','e1','a1','d2','g1','b1','c2','d2'],lead:'mandolin',mix:{ hook:2.4,pad:0.55 },
    hook:'b4:6 d5:2 g5:6 f#5:2  e5:8 b4:4 -:4  c5:6 e5:2 a5:6 g5:2  f#5:8 d5:4 -:4  b5:6 a5:2 g5:6 d5:2  eb5:6 f#5:2 b5:8  a5:4 g5:4 e5:4 c5:4  d5:6 f#5:2 g5:6 -:2',
    piano:'x..x..x.x..x..x.',bass:'x.....x.x.......',shake:'x.o.x.o.x.o.x.o.',drum:'x.......x.......',
    sections:[['in',2,0.2,'pad piano'],['hook',8,0.6,'pad piano bass hook'],['hook',8,0.8,'pad piano bass drum shake rim hook']] },
  // Pop from Moscow as it was on every balcony that year, only that nobody ever sang this one: sad, and one dances to it all the same.
  popsa:{ id:'popsa',bpm:126,chords:['a3 c4 e4','d4 f4 a4','g3 b3 d4','c4 e4 g4','f3 a3 c4','d4 f4 a4','e3 ab3 b3','e3 ab3 d4'],roots:['a1','d2','g1','c2','f1','d2','e1','e1'],lead:'organ',mix:{ hook:1.5,pad:0.8 },
    hook:'a4:3 b4:1 c5:4 e5:4 c5:4  d5:3 c5:1 d5:4 f5:8  g5:3 f5:1 e5:4 d5:4 b4:4  e5:12 -:4  a5:3 g5:1 f5:4 e5:4 c5:4  f5:3 e5:1 d5:4 a4:4 d5:4  e5:4 ab5:4 b5:6 -:2  ab5:4 e5:4 b4:4 -:4',
    piano:'..x...x...x...x.',bass:'x.x.x.x.x.x.x.x.',sections:[['in',4,0.4,'kick hat pad bass'],['hook',8,0.9,'kick clap hat pad bass hook'],['rest',2,0.4,'pad piano roll'],['hook',8,1,'kick clap hat open pad piano bass hook']] },
  // A beat for whoever had something to say, if there had been light.
  rap:{ id:'rap',bpm:88,chords:['a3 c4 e4 g4','a3 c4 e4 g4','f3 a3 c4 e4','e3 ab3 b3 d4'],roots:['a1','a1','f1','e1'],lead:'organ',
    hook:'e5:1 -:3 e5:1 -:2 g5:1 -:2 e5:2 -:4  d5:1 -:3 c5:2 -:2 a4:2 -:6  a5:1 -:3 g5:1 -:2 e5:1 -:2 c5:2 -:4  b4:2 -:2 d5:2 -:2 ab4:4 -:4',
    piano:'x.....x.........',bass:'x..x..x...x.....',drum:'x..x......x..x..',sections:[['in',2,0.4,'drum hat piano'],['beat',4,0.7,'drum clap hat bass piano'],['hook',8,0.9,'drum clap hat bass piano hook']] }
};
// When something happens on it, in seconds: when the telephone rings beside the television from which the pop was taped, for how long until somebody gets up, and when the light goes while he records the rap. All that is part of the tape, so it is there each time.
export const RINGS = 0.68*seconds(TUNES.popsa), RINGING = 6.2, DARK = seconds(TUNES.rap)-2.2, STOPS = 1.5, AFTER = { rap:4.5 };
// How long each one is.
export const lasts = kind => (TUNES[kind] ? kind==='rap' ? DARK+STOPS : seconds(TUNES[kind])+1 : kind==='blank' ? 20 : 40)+(AFTER[kind] ?? 0);

const seeded = n => () => (n = (n*16807)%2147483647)/2147483647-0.5;
// The motor loses its power at `at` seconds and stands still `long` seconds later. What is left of the song sinks with it.
export function dying(tape,rate,at,long) {
  const from = Math.round(at*rate), n = Math.round(long*rate), out = new Float32Array(from+n); out.set(tape.subarray(0,from)); let read = from;
  for (let i=0;i<n;i++) { const slow = (1-i/n)**1.4, k = Math.floor(read), t = read-k; out[from+i] = ((tape[k] ?? 0)*(1-t)+(tape[k+1] ?? 0)*t)*Math.min(1,2.2*slow); read += slow; }
  return out;
}
// A cheap tape: the pitch swims, the sound falls away for a moment here and there, and it always hisses.
export function aged(tape,rate,{ hiss = 0.012,swim = 1,seed = 95 } = {}) {
  const out = new Float32Array(tape.length), random = seeded(seed), dips = Array.from({ length:Math.ceil(tape.length/rate/7) },(_,i)=>(7*i+3+6*random())*rate); let next = 0;
  // At most 2 thousandths of a second to and fro, which one hears as a tone that is not quite sure. It is worked out now and then, and in between it goes straight.
  const late = i => { const t = i/rate; return swim*rate*(0.0011*(1+Math.sin(3.4*t))+0.00009*(1+Math.sin(41*t))); }, SPAN = 64;
  for (let from=0;from<out.length;from+=SPAN) {
    while (next<dips.length-1 && from>dips[next]+0.3*rate) next++; const near = Math.abs(from-dips[next])/(0.12*rate), much = near<1 ? 1-0.45*(1-near*near) : 1, a = late(from), slope = (late(from+SPAN)-a)/SPAN;
    for (let n=0,i=from;n<SPAN && i<out.length;n++,i++) { const read = Math.max(0,i-a-slope*n), k = read|0, f = read-k; out[i] = (tape[k]*(1-f)+(tape[k+1] ?? 0)*f)*much+2*hiss*random(); }
  }
  return out;
}
// An old telephone in the next room: a clapper between two bells, 25 times a second, 1.4 seconds long and as much of silence. Then somebody gets to it, and puts it down again: a wrong number.
export function telephone(rate,long = RINGING) {
  const out = new Float32Array(Math.round(long*rate)), random = seeded(41), strike = (at,f,loud) => { const from = Math.round(at*rate), n = Math.min(out.length-from,Math.round(0.4*rate)); for (let i=0;i<n;i++) { const t = i/rate; out[from+i] += loud*Math.exp(-13*t)*(Math.sin(6.283*f*t)+0.5*Math.sin(6.283*2.76*f*t)*Math.exp(-9*t)+0.2*Math.sin(6.283*5.4*f*t)*Math.exp(-20*t)); } };
  for (let ring=0;2.6*ring+1.4<long-0.6;ring++) for (let k=0;k<35;k++) strike(0.05+2.6*ring+k/25,k%2 ? 1330 : 1090,0.045*(1+0.3*random()));
  for (const at of [long-0.5,long-0.18]) { let low = 0; const from = Math.round(at*rate); for (let i=0;i<0.12*rate && from+i<out.length;i++) { low += (2*random()-low)*0.2; out[from+i] += 0.8*low*Math.exp(-38*i/rate); } } return out;
}

// The whole tape as numbers at `rate`, from the song that was played for it.
export function spooled(kind,song,rate) {
  const joined = (a,b) => { const out = new Float32Array(a.length+b.length); out.set(a); out.set(b,a.length); return out; };
  if (kind==='popsa') { const bell = telephone(rate), from = Math.round(RINGS*rate); song = Float32Array.from(song); for (let i=0;i<bell.length && from+i<song.length;i++) song[from+i] = Math.tanh(0.85*song[from+i]+bell[i]); } else if (kind==='rap') song = joined(dying(song,rate,DARK,STOPS),new Float32Array(Math.round(AFTER.rap*rate)));
  return aged(song,rate,{ hiss:kind==='rap' ? 0.016 : 0.01,swim:kind==='techno' ? 0.6 : 1 });
}
// `context` makes the tape ready to be played, in one channel, because a player like that has only one that works. The waltz is a recording the game has anyway, and on the blank one there is nothing.
export async function recorded(kind,context,waltz) {
  let rate = context.sampleRate, song;
  if (kind==='waltz') { const all = waltz.getChannelData(0); song = all.slice(Math.round(0.25*rate),Math.round(40.25*rate)); } else if (kind==='blank') { rate = 22050; song = new Float32Array(20*rate); }
  else { const { record,gain } = await perform(TUNES[kind]), [a,b] = [0,1].map(i=>record.getChannelData(i)); rate = record.sampleRate; song = new Float32Array(record.length); for (let i=0;i<song.length;i++) song[i] = 0.5*gain*(a[i]+b[i]); }
  const spool = kind==='blank' ? aged(song,rate,{ hiss:0.03 }) : spooled(kind,song,rate), tape = context.createBuffer(1,spool.length,rate); tape.copyToChannel(spool,0); return tape;
}
