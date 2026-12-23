// Waking up in the dark, in seconds since the card with the day went: the eyes open a little, squeeze shut in a yawn, blink, and the hero sits up, looks what time it is and gets out of bed.
export const YAWN = 1.3, LONG = 3.3, UP = 7.8;
const LIDS = [[0,0],[0.5,0],[1.1,0.34],[1.6,0],[2.9,0],[3.5,0.72],[3.72,0.66],[3.86,0],[3.94,0],[4.5,1]];
const part = (t,from,to) => { const k = Math.max(0,Math.min(1,(t-from)/(to-from))); return k*k*(3-2*k); };
// How far the eyes are open, how far the hero sits, has turned to the clock and stands, each 0 to 1.
export function waking(t) {
  const i = LIDS.findIndex(([at])=>at>t), [[a,from],[b,to]] = i<1 ? [LIDS.at(-1),LIDS.at(-1)] : [LIDS[i-1],LIDS[i]];
  return { open:i<1 ? from : from+(to-from)*part(t,a,b),sit:part(t,3,4.4),turn:part(t,3.7,4.7),stand:part(t,6,UP) };
}
