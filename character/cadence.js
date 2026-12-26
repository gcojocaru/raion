// Steps per minute. Matches self-selected stride frequency (about 158–164 at 2.4–2.9 m/s).
export const cadence = v => v>0.3 ? 120*(1.09+0.097*v) : 0;

// Stride cycles a second for the animation, shared by the runner and its ghost (two steps a cycle).
// Below 1.9 m/s the figure walks, at about 107 steps a minute for 1.3 m/s.
const ease = (v,a,b) => { const t = Math.min(1,Math.max(0,(v-a)/(b-a))); return t*t*(3-2*t); };
export const running = v => ease(v,1.8,2.5);
// `quick` is how many times as many steps a walker takes for that: the old shuffle.
export const strideRate = (v,quick = 1) => v<=0 ? 0 : quick*(0.5+0.3*v)*(1-running(v))+running(v)*cadence(Math.max(v,0.31))/120;

// Absolute samples support replays. Incremental samples integrate the
// current speed over this frame only, so changing speed cannot rewind time.
const limited = (n,max)=>Number.isFinite(n) ? Math.max(0,Math.min(max,n)) : 0;
const signed = n => Number.isFinite(n) ? Math.max(-1,Math.min(1,n)) : 0;
export function motionFrame({ seconds = 0,speed = 0,phase,fatigue = 0,moisture,smile = 0,focus,act,heed,jaw = 0,round = 0,heading,quick,sneak = 0 } = {}) {
  seconds = limited(seconds,Number.MAX_SAFE_INTEGER);
  speed = limited(speed,10);
  const cycles = Number.isFinite(phase) ? phase : seconds*strideRate(speed,quick);
  // `act` is what they do while standing (acts.js), `heed` where to look and how much: [yaw,0 to 1,pitch] and optional eye offsets in mm.
  // A `smile` below 0 is a sad mouth and a `focus` below 0 lifts the brows. `jaw` opens the mouth, `round` purses the lips and `heading` says which way
  // the figure faces in the world, so that the feet can stay behind when it turns. `sneak` is how much of a walk is creeping, 0 to 1.
  return { seconds,speed,act,heed,heading,quick,sneak,phase:cycles%2,fatigue:limited(fatigue,1),jaw:limited(jaw,1),round:limited(round,1),
    smile:signed(smile),focus:focus===undefined ? undefined : signed(focus),
    moisture:moisture===undefined ? undefined : limited(moisture,1) };
}

export function advanceMotion(frame,delta,options = {}) {
  const { speed = frame.speed,fatigue = frame.fatigue,moisture = frame.moisture,smile = frame.smile,act = frame.act,heed = frame.heed,jaw = frame.jaw,round = frame.round,heading = frame.heading,quick = frame.quick,sneak = frame.sneak } = options;
  const focus = Object.hasOwn(options,'focus') ? options.focus : frame.focus;
  const dt = limited(delta,Number.MAX_SAFE_INTEGER);
  // Stopping mid-step freezes the feet only. The rest of the body keeps its own clock.
  const stride = limited(options.strideDelta ?? dt,dt);
  const pace = limited(speed,10);
  // Whoever sets off begins with a foot leaving the ground.
  return motionFrame({ seconds:frame.seconds+dt,speed:pace,phase:(frame.speed ? frame.phase : 0.6)+stride*strideRate(pace,quick),fatigue,moisture,smile,focus,act,heed,jaw,round,heading,quick,sneak });
}

// Eases a flat list of numbers towards a target: quick to follow a dragged slider, gentle at
// both ends. A critically damped spring, solved exactly so any frame time is stable.
const SPEED = 17;

export function glider(values) {
  const now = { ...values }, pace = {}, to = { ...values };
  let moving = false;
  return {
    now,
    get moving() { return moving; },
    aim(target) { Object.assign(to,target); moving = Object.keys(to).some(key=>now[key]!==to[key]); },
    // Returns the keys that changed.
    step(seconds) {
      if (!moving || !(seconds>0)) return [];
      const decay = Math.exp(-SPEED*seconds), changed = Object.keys(to).filter(key=>now[key]!==to[key]);
      for (const key of changed) {
        const gap = now[key]-to[key], v = pace[key] ?? 0, push = (v+SPEED*gap)*seconds;
        now[key] = to[key]+(gap+push)*decay;
        pace[key] = (v-SPEED*push)*decay;
        if (Math.abs(now[key]-to[key])<0.02 && Math.abs(pace[key])<0.5) { now[key] = to[key]; pace[key] = 0; }
      }
      moving = Object.keys(to).some(key=>now[key]!==to[key]);
      return changed;
    },
    finish() {
      const changed = Object.keys(to).filter(key=>now[key]!==to[key]);
      for (const key of changed) { now[key] = to[key]; pace[key] = 0; }
      moving = false;
      return changed;
    }
  };
}
