// The power cuts of those winters. Some while after dark a stairwell goes, then another, then the whole quarter, until it comes back.
// Who hangs on which line: the street lamps, twelve stairwells (four in each block), the shop, the city beyond, lamps that died long ago, and one that is about to.
export const STREET = 0, STAIRS = 1, SHOP = 13, CITY = 14, DEAD = 15, FAILING = 16, LINES = 17;
export const ROUND = 330;
const chance = (a,b) => { const v = Math.sin(a*127.1+b*311.7)*43758.5453; return v-Math.floor(v); };

// The power on every line so many seconds into the evening: 1 is on, 0 just gone, and down to -1 while people look for a candle.
// `calm` leaves out the flicker.
export function powerAt(seconds,calm = false) {
  const round = Math.floor(seconds/ROUND), s = seconds-round*ROUND, first = Math.floor(12*chance(round,1)), second = (first+1+Math.floor(11*chance(round,2)))%12;
  const flutter = line => calm ? 0.8 : 0.55+0.45*chance(Math.floor(seconds*5),line);
  const level = (line,off,on) => s<off-1.4 || s>on+1 ? 1 : s<off || s>on ? flutter(line) : -Math.min(1,(s-off)/16);
  const lines = new Float32Array(LINES);
  for (let i=0;i<12;i++) lines[STAIRS+i] = level(i,i===first ? 40 : i===second ? 47 : 62+1.6*chance(round,i+5),172+5*chance(round,i+20));
  lines[STREET] = level(20,64.5,170); lines[SHOP] = level(21,62.4,174); lines[CITY] = level(22,68,180);
  lines[FAILING] = Math.max(0,lines[STREET])*(calm ? 0.7 : chance(Math.floor(seconds/2.7),3)<0.45 ? 0.12+0.88*chance(Math.floor(seconds*5),4) : 1);
  return lines;
}
