// The run of the woman with the tracksuits, in numbers and without a renderer (../lap.js): from the line of chalk beside her stall to the hall and back, breath, and how whoever once came second in the eight hundred metres shares hers out.
import { HALL, STALLS, STREET } from './bazaar-plan.js';

const stall = STALLS.find(s=>s.goods==='tracksuits');
// The line across the street: where it is in the world, how long, and where from her stall. Beyond `turns` one has been at the hall.
export const LINE = { x:stall.x+2.3,z:STREET.z,long:3,local:[-2.3,stall.z-STREET.z] }, TURNS = HALL.x-HALL.w/2-2.2, LAP = 2*(TURNS-LINE.x);
// Where the two stand before it, looking at the hall, and how she gets out from behind her counter and past him.
export const MINE = { x:LINE.x-0.4,z:STREET.z+0.65,turn:-Math.PI/2 }, HERS = { x:LINE.x-0.4,z:STREET.z-0.6,turn:-Math.PI/2 }, OUT = [{ x:LINE.x+0.3,z:stall.z+0.95 },{ x:LINE.x+0.5,z:STREET.z+0.7 }];
// Metres a second: a steady run, a sprint for as long as there is breath, and what is left without it. Puddles hold back whoever has no galoshes on, her too, and at the hall one has to turn round.
export const STEADY = 3.1, SPRINT = 4.7, SPENT = 2.1, WADES = 2.7, BENDS = 2.2;
// A full breath is good for `LASTS` seconds of sprint and comes back in `BACK` seconds of running, or in `RESTS` when it is quite gone; from `AGAIN` on he can run again.
const LASTS = 6.5, BACK = 24, RESTS = 14; export const AGAIN = 0.4;
export const fresh = () => ({ left:1,spent:false });
// One moment of breath, and how fast one gets on with it.
export function breathe({ left,spent },delta,{ sprints,moves }) {
  if (spent) { left += delta/(moves ? RESTS : RESTS/2); if (left>=AGAIN) spent = false; } else left += sprints && moves ? -delta/LASTS : delta/(moves ? BACK : BACK/3);
  if (left<=0) spent = true; return { left:Math.min(1,Math.max(0,left)),spent };
}
export const paceOf = ({ spent },sprints) => spent ? SPENT : sprints ? SPRINT : STEADY;
// She begins calmly, lies in wait, and has everything left for the last stretch. `done` is how much of the way is behind her, 0 to 1.
export const herPace = done => done<0.5 ? 3.3 : done<0.72 ? 3.55 : 4.3;
// How much of the way somebody at `x` has behind them, once or before they were at the hall.
export const doneAt = (x,turned) => Math.min(1,Math.max(0,turned ? 1-(x-LINE.x)/LAP : (x-LINE.x)/LAP));
// The best time, where it is kept.
export const KEPT = 'raion-lap-v1', bestOf = store => +store.get(KEPT) || null;
// A time as one writes it on cardboard.
export const seconds = t => t.toFixed(1).replace('.',',');
