// When the trolleybus comes. It keeps right, so it comes from +x, waits at the stop and leaves towards -x.
export const STOP = 14, REACH = 200, LANE = 49.4;
const FAST = 9, SLOW = 24, WAIT = 9, PAUSE = 26, RUN = REACH-STOP-SLOW, OUT = REACH+STOP-SLOW, EASE = 2*SLOW/FAST;
export const ROUND = RUN/FAST+EASE+WAIT+EASE+OUT/FAST+PAUSE;
// How much later a timetable must be for a trolleybus that came two seconds ago to stand at the stop after so many seconds.
export const lateness = seconds => (((RUN/FAST+EASE+2-seconds)%ROUND)+ROUND)%ROUND;
// Where it is after so many seconds and its speed, or null between two of them.
export function trolleyAt(seconds) {
  let t = seconds%ROUND; const legs = [[RUN/FAST,t=>[REACH-FAST*t,FAST]],[EASE,t=>[STOP+SLOW-FAST*t+FAST*t*t/(2*EASE),FAST*(1-t/EASE)]],[WAIT,()=>[STOP,0]],[EASE,t=>[STOP-FAST*t*t/(2*EASE),FAST*t/EASE]],[OUT/FAST,t=>[STOP-SLOW-FAST*t,FAST]]];
  for (const [long,go] of legs) { if (t<long) return go(t); t -= long; }
  return null;
}
// Whether somebody at this spot can get on it, given where it is and its speed.
export const boards = ({ x,z },trolley) => trolley?.[1]===0 && Math.hypot(x-STOP+0.4,z-44.6)<2.2;
