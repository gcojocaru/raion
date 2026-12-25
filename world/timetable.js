// When the trolleybus comes, and the few cars. It keeps right, so it comes from +x, waits at the stop and leaves towards -x.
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
// Petrol is dear, so there are few cars, and they pass in the pause between two trolleybuses, where none has to overtake: at most one each way.
// Where each comes from, its lane, metres a second, how often, from which second of a round on and within how many.
const WAYS = [{ from:-1,z:51.5,fast:15,often:0.55,after:ROUND-PAUSE+1,within:5 },{ from:1,z:46.7,fast:13.5,often:0.7,after:ROUND-PAUSE+3,within:17 }];
const chance = (a,b) => { const v = Math.sin(a*127.1+b*311.7)*43758.5453; return v-Math.floor(v); };
// The cars after so many seconds, one place for each way: null, or where it is along x, its lane, its speed towards +x, and `kind`, 0 to 1, by which one can tell it from others.
export const carsAt = seconds => WAYS.map(({ from,z,fast,often,after,within },way)=>{
  // One that set out late in the last round may still be on its way.
  for (const round of [0,-1].map(k=>Math.floor(seconds/ROUND)+k)) {
    const gone = seconds-round*ROUND-after-within*chance(round,way+3), x = from*(REACH-fast*gone);
    if (round>=0 && gone>=0 && Math.abs(x)<=REACH && chance(round,way+1)<often) return { x,z,speed:-from*fast,kind:chance(round,way+5) };
  }
  return null;
});
