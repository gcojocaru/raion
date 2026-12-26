// The Zhiguli of the yard, a VAZ-2101, in metres: 4.04 long, 1.61 wide and 1.44 high, with 2.42 between the axles, a short nose and a long tail. Here is its shape, and where the driver, the steering wheel and the lamp are. The nose points along -x, and the left side is +z. No page or renderer here.
const between = points => x => { const i = points.findIndex(p=>p[0]>=x); if (i<1) return (i ? points.at(-1) : points[0])[1]; const [a,b] = [points[i-1],points[i]]; return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]); };
const eased = t => { const v = Math.min(1,Math.max(0,t)); return v*v*(3-2*v); };

export const WHEEL = { r:0.295 }, AXLES = [-1.39,1.034], TRACK = [0.675,0.66];
// How high the doors and the wings are under the windows, and how wide the car is at a height.
export const belt = between([[-1.97,0.812],[-1.9,0.828],[-1.5,0.875],[-0.9,0.92],[0,0.935],[1.2,0.935],[1.8,0.915],[1.97,0.895]]);
const wide = between([[0.2,0.735],[0.29,0.775],[0.4,0.794],[0.6,0.803],[0.772,0.805],[0.786,0.795],[0.95,0.783]]);
// A point of the skin: `s` goes from -1 on the right to 1 on the left. Towards the ends it gets narrower, and the ends themselves are round and lean.
export function bodyAt(x,y,s) {
  const e = Math.max(0,Math.abs(x)-1.4)/0.57, end = eased((Math.abs(x)-1.66)/0.31), z = (wide(y)-0.026*eased((y-belt(x)+0.028)/0.028)**2)*(1-0.075*e*e), lean = x<0 ? 0.9*(y-0.62)**2 : 0.7*(y-0.66)**2;
  return [x-Math.sign(x)*end*(0.04*s**10+lean),y,s*z];
}
// The bonnet and the lid of the boot: a little higher in the middle, with a raised panel.
export function topAt(x,s) { const flat = Math.min(1,0.45+1.4*Math.max(0,1.97-Math.abs(x))), y = belt(x)+flat*(0.03*(1-s**4)+0.009*eased((0.74-Math.abs(s))/0.04)), p = bodyAt(x,belt(x),s); return [bodyAt(x,y,s)[0],y,p[2]]; }
// How far out the side windows and their frames are at a height, and the roof over them.
export const pillarZ = y => { const t = (y-0.935)/0.43; return 0.74-0.135*t+0.012*Math.sin(Math.PI*Math.min(1,Math.max(0,t))); };
const edge = between([[-0.46,1.336],[-0.36,1.362],[0.2,1.374],[0.72,1.36],[0.82,1.328]]);
export function roofAt(x,s) { const g = 1-((x-0.18)/0.64)**2; return [x,edge(x)+(0.024+0.034*Math.max(0,g))*(1-Math.abs(s)**2.6),s*(pillarZ(edge(x))-0.001)]; }

// Where the driver's hips are, how high, and where their feet stand (`sit car` in character/acts.js).
export const DRIVER = { x:-0.12,z:0.36,hips:0.515,floor:0.285,feet:0.72 };
// The steering wheel: its middle, how wide it is, and how far its top leans away from the driver. `rimAt` is a point of it: the angle as the driver sees it, from the right hand up, how far out, and how far towards the driver.
export const RIM = { x:-0.5,y:0.88,r:0.185,tilt:0.5 };
export const rimAt = (a,out = 1,near = 0) => { const up = RIM.r*out*Math.sin(a), c = Math.cos(RIM.tilt), s = Math.sin(RIM.tilt); return [RIM.x-up*s+near*c,RIM.y+up*c+near*s,DRIVER.z-RIM.r*out*Math.cos(a)]; };
// The small lamp under the roof, over the mirror.
export const DOME = [-0.24,1.378,0];
