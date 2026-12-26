// How the ride on the trolleybus is filmed (ride.js). No page or renderer here.
// Metres from the middle of the trolleybus: ahead of it, up, and to the side of its doors. The camera moves `from` one place `to` another while a shot lasts, and looks `at` a third. One that `stands` stays beside the stop while the trolleybus comes or goes: then `from` and `to` are measured from where it stops, and `at` still from where it is.
// `inside` is for those from the cabin, and in one that is his `eyes` the hero himself is not seen.
export const SHOTS = {
  // On the way.
  front:{ from:[13,1.5,5.4],to:[10,1.25,4.4],at:[1.5,1.7,0],fov:40 },
  window:{ inside:true,eyes:true,from:[-0.98,2.06,-0.72],to:[-0.98,2.06,-0.72],at:[1.7,1.86,-3.4],fov:58 },
  poles:{ from:[2.6,3.75,1.5],to:[1.4,4.05,1.2],at:[-6.7,5.1,0],fov:46 },
  seat:{ inside:true,from:[1.5,2.16,0.5],to:[1,2.1,0.36],at:[-1.15,1.74,-0.85],fov:40 },
  wheel:{ from:[-6.6,0.42,3.1],to:[-5.6,0.36,2.7],at:[3,1.15,0.9],fov:52 },
  driver:{ inside:true,from:[3.5,2.22,0.34],to:[3.75,2.16,0.26],at:[9,1.75,-0.35],fov:62 },
  high:{ from:[21,8.8,3.6],to:[15.5,7,2.8],at:[0,1.4,0],fov:36 },
  // At the stop.
  doors:{ stands:true,from:[3.9,1.5,6.2],to:[3.4,1.45,5.6],at:[0.35,1.45,1],fov:42 },
  leaves:{ stands:true,from:[15,1.2,5],to:[15.5,1.4,4.8],at:[-1,1.8,0],fov:44 },
  comes:{ stands:true,from:[9.5,1.15,5.6],to:[8.6,1.3,5.8],at:[1.5,1.7,0.4],fov:40 },
  steps:{ stands:true,from:[4.4,1.35,5.4],to:[4,1.4,6],at:[0.2,1.3,2],fov:44 }
};
// One after the other while one rides, for so many seconds each. The next ride goes on where the last one ended.
export const TOUR = ['front','window','poles','seat','wheel','driver','high'], LASTS = 4.2;
// Milliseconds: how long the card in the middle of the ride stays when no key ends it.
export const RIDES = 3*LASTS*1000;
const glide = t => { t = Math.min(1,Math.max(0,t)); return t*t*(3-2*t); };
// Where the camera is `t` seconds into a shot, and what it looks at, in metres as above.
export function filmed(name,t,lasts = LASTS) { const { from,to,at } = SHOTS[name], k = glide(t/lasts); return { eye:from.map((v,i)=>v+(to[i]-v)*k),aim:at }; }
