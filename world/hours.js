// The times of day: what each does to the sky and the light under an unbroken deck of cloud, `blue…` for the sky behind the clouds and the distance on a
// clear day, and how one passes into another. Colours are what the eye would see. Strengths are in the renderer's linear units.
import { Color, Vector3 } from 'three';

const c = hex => new Color(hex), way = (...to) => new Vector3(...to).normalize(), SUN = way(-0.62,0.52,0.72), HIGH = way(-0.3,0.72,-0.5);
// `at` is where the light comes from and `sunAt` where the sun stands, which at dawn is still under the horizon. `dusk` is how much the lamps are needed,
// 0 to 1, and `asleep` how many windows are dark although it is.
export const HOURS = {
  dawn:{ sun:c('#d9b3a2'),power:0.55,at:SUN,sunAt:way(-0.62,-0.05,0.72),top:c('#46536a'),low:c('#85868f'),glow:c('#d98f6c'),ground:c('#38342f'),fill:1,fog:c('#6c717b'),haze:0.0046,env:0.72,
    blueTop:c('#2c4674'),blueLow:c('#c39a8a'),blueFog:c('#7b7d8e'),dusk:0.6,asleep:0.45 },
  day:{ sun:c('#f3e9dc'),power:2.2,at:SUN,sunAt:SUN,top:c('#89939b'),low:c('#bfc1c0'),glow:c('#d9d8d2'),ground:c('#58544a'),fill:1.35,fog:c('#aeb1b0'),haze:0.0046,env:0.75,
    blueTop:c('#5f82a6'),blueLow:c('#b6c4cd'),blueFog:c('#b0babf'),dusk:0,asleep:0 },
  evening:{ sun:c('#8fa3b8'),power:0.5,at:HIGH,sunAt:SUN,top:c('#1f3143'),low:c('#4d6374'),glow:c('#66717a'),ground:c('#24262a'),fill:0.92,fog:c('#33454f'),haze:0.0043,env:0.7,
    blueTop:c('#14284a'),blueLow:c('#6b7892'),blueFog:c('#36465c'),dusk:1,asleep:0 },
  night:{ sun:c('#8ea2c4'),power:0.3,at:HIGH,sunAt:SUN,top:c('#0b121d'),low:c('#1d2734'),glow:c('#232c38'),ground:c('#121316'),fill:0.62,fog:c('#141c26'),haze:0.0043,env:0.55,
    blueTop:c('#060c1a'),blueLow:c('#18233a'),blueFog:c('#151e2e'),dusk:1,asleep:0.78 }
};
// Saves from before there were four said only whether it was evening.
export const hourOf = saved => Object.hasOwn(HOURS,saved) ? saved : saved==='1' ? 'evening' : 'day';

const copy = hour => Object.fromEntries(Object.entries(hour).map(([key,v])=>[key,v.clone?.() ?? v]));
// `now` is the light at this moment, `passed` grows by one with every change of the hour.
export function createClock(kind) {
  const now = copy(HOURS[kind]); let from = now, to = HOURS[kind], t = 1, long = 1, stage = 0, held = '';
  function mix() {
    for (const key in to) { const a = from[key], b = to[key]; if (typeof b==='number') now[key] = a+(b-a)*t; else now[key].copy(a).lerp(b,t); }
    now.sunAt.normalize();
    // Light from another side fades first, turns and comes back, so that the shadows never sweep across the yard.
    if (from.at.distanceTo(to.at)>0.01) { now.at.copy(t<0.5 ? from.at : to.at); now.power *= 1-0.54*Math.sin(Math.PI*t)**2; }
  }
  return {
    now,get passed() { return stage+t; },get still() { return t===1; },
    // Without `seconds` it is that hour at once.
    set(kind,seconds) { if (to===HOURS[kind] && seconds && !held) return; held = ''; from = copy(now); to = HOURS[kind]; long = seconds; t = seconds ? 0 : 1; stage++; mix(); },
    // Holds the light somewhere between two hours, 0 to 1: whoever calls it moves it on, until the next `set`. Steps nobody could see are left out.
    between(one,other,share) {
      const pair = one+' '+other; if (held===pair && Math.abs(share-t)<5e-4 && (share<1 || t===1)) return false;
      if (held!==pair) { held = pair; from = copy(HOURS[one]); to = HOURS[other]; stage++; } t = Math.min(1,Math.max(0,share)); mix(); return true;
    },
    // Says whether anything has changed.
    step(delta) { if (held || t===1) return false; t = Math.min(1,t+delta/long); mix(); return true; }
  };
}
