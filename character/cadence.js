// Steps per minute. Matches self-selected stride frequency (about 158–164 at 2.4–2.9 m/s).
export const cadence = v => v>0.3 ? 120*(1.09+0.097*v) : 0;

// Stride cycles a second for the animation, shared by the runner and its ghost (two steps a cycle).
// Below 1.9 m/s the figure walks, at about 115 steps a minute for 1.3 m/s.
const ease = (v,a,b) => { const t = Math.min(1,Math.max(0,(v-a)/(b-a))); return t*t*(3-2*t); };
export const running = v => ease(v,1.8,2.5);
export const strideRate = v => v<=0 ? 0 : (0.55+0.31*v)*(1-running(v))+running(v)*cadence(Math.max(v,0.31))/120;

// Absolute samples support replays. Incremental samples integrate the
// current speed over this frame only, so changing speed cannot rewind time.
const limited = (n,max)=>Number.isFinite(n) ? Math.max(0,Math.min(max,n)) : 0;
export function motionFrame({ seconds = 0,speed = 0,phase,fatigue = 0,moisture,smile = 0,focus,act,heed } = {}) {
  seconds = limited(seconds,Number.MAX_SAFE_INTEGER);
  speed = limited(speed,10);
  const cycles = Number.isFinite(phase) ? phase : seconds*strideRate(speed);
  // `act` is what they do while standing (acts.js), `heed` a yaw to look along and how much: [yaw,0 to 1].
  return { seconds,speed,act,heed,phase:cycles%2,fatigue:limited(fatigue,1),
    smile:limited(smile,1),focus:focus===undefined ? undefined : limited(focus,1),
    moisture:moisture===undefined ? undefined : limited(moisture,1) };
}

export function advanceMotion(frame,delta,options = {}) {
  const { speed = frame.speed,fatigue = frame.fatigue,moisture = frame.moisture,smile = frame.smile,act = frame.act,heed = frame.heed } = options;
  const focus = Object.hasOwn(options,'focus') ? options.focus : frame.focus;
  const dt = limited(delta,Number.MAX_SAFE_INTEGER);
  const pace = limited(speed,10);
  // Whoever sets off begins with a foot leaving the ground.
  return motionFrame({ seconds:frame.seconds+dt,speed:pace,phase:(frame.speed ? frame.phase : 0.6)+dt*strideRate(pace),fatigue,moisture,smile,focus,act,heed });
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
