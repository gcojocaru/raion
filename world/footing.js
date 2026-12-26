// The controller climbs a ramp. Feet sample the actual steps on either side of
// the body, in local metres. Round just the lip so a turning foot can roll over it.
import { ENTRY, END, FLIGHT, HALF, PORCH, stairAt } from './stair-plan.js';
import { treadAt } from './tracks.js';

export function stairGround({ x,z,height = 0,heading }) {
  const out = z-ENTRY.z, side = x-ENTRY.x;
  const porch = Math.abs(side)<1.12 && out>0 && out<PORCH.start+0.9;
  if (!porch && (Math.abs(side)>HALF || out<END-0.9 || out>FLIGHT.start+0.9)) return;
  // Stay on this flight even if a shoe extends past the centre rail.
  const back = side>FLIGHT.right, run = porch ? PORCH.run : FLIGHT.run;
  const c = Math.cos(heading), s = Math.sin(heading);
  function top(at) {
    const floor = stairAt(x,at,height).height;
    // A foot on the bottom or top landing may overhang another storey's flight.
    return Math.abs(floor-height)>0.7 ? height : treadAt(x,at,floor).y;
  }
  return (across,behind) => {
    const at = z+c*behind-s*across, start = porch ? PORCH.start : back ? END : FLIGHT.start;
    const edge = (at-ENTRY.z-start)/run, t = Math.max(0,Math.min(1,0.5+(edge-Math.round(edge))*run/0.10));
    const a = top(at-0.05), b = top(at+0.05);
    return a+(b-a)*t*t*(3-2*t)-height;
  };
}
