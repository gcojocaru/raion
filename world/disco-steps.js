// Who dances what on which beat. Only numbers here, so that the same beat always gives the same hall.
import { DANCES } from '../character/recorded-dance.js';
import { sectionAt, beats } from './disco-music.js';

// What somebody does by themselves, the usual ones more than once, and what everybody knows to do when the drum stops, when it is about to come back, and when it does.
const OWN = { her:['twist','shuffle','twist','arms','kicks','shuffle'],his:['pot','shuffle','kicks','pot','twist','shuffle'] }, REST = ['arms','arms','shuffle'], BUILD = ['arms','shuffle','jumps'], TOP = ['jumps','twist','pot','kicks','shuffle','twist'];
// After so many beats somebody thinks of something else, and so many it takes to get into it.
const TURN = 16, INTO = 1.6;
const chance = (a,b) => { const v = Math.sin(a*127.1+b*311.7)*43758.5453; return v-Math.floor(v); }, smooth = v => { const t = Math.min(1,Math.max(0,v)); return t*t*(3-2*t); };

// What somebody { seed, her, ring, pair, led } has chosen by a beat of a song, and since which.
function chosen({ seed,her,ring,pair },song,beat) {
  const section = sectionAt(song,beat); if (pair && song.pairs && section.name!=='in' && section.name!=='out') return { dance:'lambada',since:4*song.sections[0][1] };
  if (song.together) return { dance:song.together,since:0 };
  // Those of one ring change at about the same time, because they look at each other.
  const early = 4*Math.floor(4*chance((ring ?? pair ?? '').length*7+(ring ? 1 : 2),3)), turn = Math.floor((beat-section.from+early)/TURN), k = turn+section.from/4+song.bpm;
  const list = section.name==='rest' ? REST : section.name==='build' ? BUILD : section.lift>=0.95 && turn%2===0 ? TOP : OWN[her ? 'her' : 'his'];
  return { dance:list[Math.floor(chance(seed,k)*list.length)],since:Math.max(section.from,section.from+turn*TURN-early),half:chance(seed,k+40)<0.5,mirror:chance(seed,k+70)<0.5 };
}
// As an act of character/acts.js. `close` is for two who hold each other.
export function stepAt(who,song,beat) {
  const { seed,led } = who, end = beats(song), lift = sectionAt(song,beat).lift, on = Math.min(smooth(beat/3),smooth((end-beat)/2.5)), lag = 0.05*(chance(seed,1)-0.5);
  const act = ({ dance,half,mirror }) => { const close = dance==='lambada', together = song.together===dance; return { dance,at:beat/DANCES[dance].beats+(half ? 0.5 : 0)+(close ? 0 : together ? lag/2 : lag),much:close ? 1 : (0.72+0.4*chance(seed,2))*(together ? 1 : 0.75+0.3*lift),mirror:!!mirror,follow:close && !!led,on }; };
  const now = chosen(who,song,beat), t = (beat-now.since)/INTO, step = act(now); step.close = now.dance==='lambada'; if (now.since>0 && t<1) Object.assign(step,{ past:act(chosen(who,song,now.since-0.01)),t }); return step;
}

// Accumulate only the beats spent turning. Letting go or switching songs
// must never wind back the angle the couple has already travelled.
export function turnPair(pair,close,delta,bpm) {
  pair.hold += Math.max(-delta/1.4,Math.min(delta/1.4,Number(close)-pair.hold));
  pair.travel += delta*bpm/60*pair.hold;
}

// Where the two of a pair are around the middle { x, z } of theirs: apart and face to face, or `hold` 1 in each other's arms and going round. Says { x, z, turn } as in disco-plan.js.
const ROUND = 0.62, APART = 0.46, CLOSE = 0.265;
export function pairAt({ x,z },led,beat,hold) {
  const way = DANCES.lambada.goes*beat/DANCES.lambada.beats/ROUND, s = led ? 1 : -1, gap = APART+(CLOSE-APART)*hold, out = ROUND*hold;
  // He comes forward along the circle, she goes back before him.
  return { x:x+out*Math.cos(way)-s*gap*Math.sin(way),z:z-out*Math.sin(way)-s*gap*Math.cos(way),turn:way+(led ? Math.PI : 0) };
}
