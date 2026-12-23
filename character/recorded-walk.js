// How a real person walks at 1.36 m/s: motion capture 07_01 of the CMU Graphics Lab database (mocap.cs.cmu.edu, funded by NSF EIA-0196217),
// both sides averaged. One stride in twenty steps from the moment the heel lands; the arm is the one on the same side as the leg.
// Fitted to him: the arm counts from his own chest, turns in no further than 8 degrees, and a shoe tips less than a bare foot bends.
// Degrees: forwards, bent, toes up, outwards, and for the trunk while the left foot leads: right side forwards and up.
const DEGREES = {
  thigh:[33.5,34.3,32,24.9,16.2,9.6,4.8,-0.6,-7.6,-16,-24.4,-28.9,-24.9,-12.6,2,13.6,21.8,28,31.7,32.8],
  knee:[19.6,27.6,33.8,30.7,23.9,20.4,19.2,16.5,11.4,4.4,0,0,15.5,41.9,63,70,65.5,53.8,37.2,22.5],
  foot:[29.4,12.7,0,0,0,0,0,-4.1,-6.8,-10.9,-17.4,-30,-55.4,-67.8,-64.2,-47,-31.2,-14.7,9.6,30],
  arm:[-12.5,-11.5,-8.5,-5,-1.5,2.4,7.1,11.7,15.9,19.5,21.7,21.1,18.3,15.7,13.8,10.7,5.2,-1.3,-6.9,-10.8],
  armYaw:[-8,-8,-8,-8,-8,-8,0.2,12.8,19.9,22.5,21.8,19.2,17.1,16.5,16.3,15.4,13.7,9.6,1.8,-7.6],
  armSpread:[6.1,6.7,7.1,6.7,5.8,5.1,5.8,7.9,10.4,11.8,11.8,11.3,10.5,8.6,6.3,5.2,5.8,6.7,6.5,6],
  elbow:[15.4,11.6,9.7,10.2,12.5,15.8,20.9,27.9,35,40.2,43.7,46.6,47.9,44.6,37.6,31,27.8,26.4,24.1,20],
  pelvis:[-6.1,-4.9,-4.1,-4.8,-5.2,-3.7,-0.9,1.6,3.8,5.7,6.1,4.9,4.1,4.8,5.2,3.7,0.9,-1.6,-3.8,-5.7],
  tilt:[6.4,6.1,2.8,-1.3,-2.9,-2.3,-2.2,-3.5,-4.6,-5.4,-6.4,-6.1,-2.8,1.3,2.9,2.3,2.2,3.5,4.6,5.4],
  turn:[3.1,4.3,5.3,4.7,2.4,-0.2,-1.9,-2.5,-2.6,-2.6,-3.1,-4.3,-5.3,-4.7,-2.4,0.2,1.9,2.5,2.6,2.6],
  roll:[0.6,1.3,1.8,1.9,1.7,1.1,0.3,-0.1,-0.1,-0.1,-0.6,-1.3,-1.8,-1.9,-1.7,-1.1,-0.3,0.1,0.1,0.1],
  lean:[-1.1,-0.8,-0.2,0.3,0.6,0.7,0.8,0.6,-0.1,-0.8,-1.1,-0.8,-0.2,0.3,0.6,0.7,0.8,0.6,-0.1,-0.8],
  nod:[-0.2,1.1,2,1.9,0.8,-0.4,-1.2,-1.5,-1.5,-1.1,-0.2,1.1,2,1.9,0.8,-0.4,-1.2,-1.5,-1.5,-1.1]
};
// Centimetres, for a leg of 89: how far the hips sink, and how far they go to the right.
const CENTIMETRES = {
  drop:[3.2,4.5,4.6,3.1,1.1,0,0,0.5,1,1.8,3.2,4.5,4.6,3.1,1.1,0,0,0.5,1,1.8],
  sway:[2.9,2.2,0.7,-0.9,-1.8,-2.2,-2.6,-2.9,-3.1,-3,-2.9,-2.2,-0.7,0.9,1.8,2.2,2.6,2.9,3.1,3]
};
// Smooth curves through the rows of such tables, in radians or metres: (key,t), where `t` counts strides.
export function curves(degrees,centimetres) {
  const rows = {}; for (const [table,unit] of [[degrees,Math.PI/180],[centimetres,0.01]]) for (const key in table) rows[key] = table[key].map(v=>v*unit);
  return (key,t) => {
    const row = rows[key], n = row.length, u = (t-Math.floor(t))*n, i = Math.floor(u), s = u-i, [a,b,c,d] = [i+n-1,i,i+1,i+2].map(k=>row[k%n]);
    return b+s*((c-a)/2+s*(a-2.5*b+2*c-d/2+s*(1.5*(b-c)+(d-a)/2)));
  };
}
export const recorded = curves(DEGREES,CENTIMETRES);
