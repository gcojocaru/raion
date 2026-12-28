// Local metres, forward along -Z. A full cycle is two steps. The body and the
// replay share the speed and cadence used to advance the phase in run-session.
import { running, strideRate } from './cadence.js';
import { doing, exhaling } from './acts.js';
import { recorded } from './recorded-walk.js';
import { recordedRun } from './recorded-run.js';
import { recordedSneak } from './recorded-sneak.js';

const TAU = 2*Math.PI;
const LEG = 0.89, SIDES = [['left',-1],['right',1]];
export const ANKLE = 0.096;
// Toe to heel in mm. Each station gives Z, sole lift, half width and upper
// height. The stride and rendered shoe share the same ground-facing edge.
export const OUTSOLE = [
  [-197,22,0,2],[-192,20,23,10],[-179,13,42,18],[-160,6,54,24],[-136,1,60,29],
  [-114,0,60,34],[-95,0,56,43],[-76,1,52,55],[-56,3,48,67],[-36,4,46,81],
  [-15,3,46,78],[6,1,47,71],[28,0,49,70],[46,0,49,78],[62,1,46,87],
  [75,4,38,71],[84,9,24,32],[89,13,0,6]
];
export function pivotHeight(roll) {
  if (!roll) return ANKLE;
  const c = Math.cos(roll), s = Math.sin(roll);
  let height = 0;
  for (const [z,lift] of OUTSOLE) height = Math.max(height,(ANKLE-lift/1000)*c-z/1000*s);
  return height;
}

// One breath every four footfalls. Inhale into the rib cage and part
// the lips a little further on the exhale. Both fade smoothly at rest.
export function runningBreath(phase,blend,sprint,worn) {
  const inhale = 0.5-0.5*Math.cos(Math.PI*phase);
  const effort = blend*Math.min(1,0.28+0.72*sprint+0.5*worn);
  return { lift:0.6*effort*inhale, expression:effort*(1-0.24*inhale) };
}

// How hard the air leaves the mouth, 0 to 1, while the chest sinks: with the steps when walking, with the clock at rest.
// A smoker lets out twice as much after a pull.
export const outflow = ({ seconds,phase,speed,act }) => (doing(act)==='smoke' && !speed && exhaling(seconds) ? 2 : 1)*Math.max(0,-Math.sin(speed>0.5 ? Math.PI*phase : TAU*seconds/4.2));

// Ease into a short closure and reopen more slowly. A brief hold
// lets both lids meet even when a frame misses the exact peak.
function blinkAt(seconds) {
  const t = seconds%11.8, cycle = Math.floor(seconds/11.8);
  // Vary the intervals without random state, so replaying a frame or skipping
  // a distant pose gives the same lids. Occasionally follow with a quick blink.
  const when = t<2.8 ? 2.15-0.9*Math.abs(Math.sin(2.41*cycle))
    : t<6 ? 3.46+1.9*Math.abs(Math.sin(4.13*cycle)) : 8.9+1.2*Math.sin(1.76*cycle);
  let since = t-when;
  if (t>=6 && cycle%5===2 && since>0.16) since -= 0.32;
  const u = Math.min(1,Math.max(0,(Math.abs(since)-0.01)/(since<0 ? 0.065 : 0.115)));
  return 1-u*u*(3-2*u);
}

// Elapsed time keeps blinks independent of cadence. A zero clock
// gives the static pose for reduced motion and distant runners.
export function idlePose(seconds,speed) {
  if (!seconds) return { breath:0,blink:0 };
  const rest = Math.max(0,1-speed/1.9);
  const breath = rest*(1-Math.cos(TAU*seconds/4.2))/2;
  // A change of speed partway through a blink must not open the eyes.
  return { breath,blink:blinkAt(seconds) };
}

// Where the ankle is over a shoe pitched on the ground, [height, distance behind the sole's own origin]: it rolls over the heel or the toe without sliding.
function rolling(pitch) {
  const c = Math.cos(pitch), s = Math.sin(pitch);
  let y = 0, back = 0;
  for (const [z,lift] of OUTSOLE) { const d = ANKLE-lift/1000, h = d*c+z/1000*s; if (h>y) { y = h; back = z/1000*(1-c)+d*s; } }
  return [y,back];
}
const softMin = (a,b,k) => Math.min(a,b)-Math.max(0,k-Math.abs(a-b))**2/(4*k);
const hermite = (s,a,b,ta,tb) => a*(1+2*s)*(1-s)**2+ta*s*(1-s)**2+b*s*s*(3-2*s)+tb*s*s*(s-1);

// A walk or a run, after a recording of a real one. The leg that stands follows its foot, which stays where it is on the ground. The free leg swings as
// recorded, eased at both ends into the leg that stands. Shorter steps move everything less.
// `full` is the stride of the recording for this leg, `down` for how much of the stride a foot is on the ground, `ahead` how much of that way it lands before the hips,
// `high` how far above those of somebody standing the hips come, and `ease` for how much of the swing the leg comes from and goes to the ground.
// However long the steps, nothing moves more than `most` times as far as recorded.
const WALKING = { recorded,full:1.64,down:()=>0.62,ahead:0.39,high:-0.006,ease:0.4,most:1.2 };
const RUNNING = { recorded:recordedRun,full:2.76,down:stride=>Math.min(0.4,0.7/stride),ahead:0.24,high:0.01,ease:0.2,most:1.05 };
const SNEAKING = { recorded:recordedSneak,full:0.97,down:()=>0.64,ahead:0.45,high:-0.05,ease:0.35,most:1.3 };
function pose({ recorded,full,down,ahead,high:above,ease,most },phase,speed,scale,width = 1,stanceBias = 0,quick = 1) {
  const blend = Math.min(1,speed), rate = strideRate(speed,quick), stride = rate ? speed/(rate*scale) : 0;
  const stance = down(stride), long = Math.min(most,stride/full), rest = stanceBias*(1-blend)**2, much = long*blend;
  // The foot lands a little closer to the body than it leaves.
  const reach = ahead*stance*stride, pitchAt = t => much*recorded('foot',t), pelvisAt = p => much*recorded('pelvis',p);
  const tiltAt = p => much*recorded('tilt',p)+Math.asin(0.006*rest/(0.09*width)), still = 1-blend, high = 0.979+0.005*still-0.004*Math.abs(rest)+above*much;
  // Where the ankle and the hip joint are over a foot on the ground: [ankle height, distance behind the hip, how far the hip joint is above the hips].
  function over(t,offset,side) {
    const p = t-offset, [y,back] = rolling(pitchAt(t));
    return [y,t*stride-reach+back+Math.min(0,side*rest)*0.097+side*0.09*width*Math.sin(pelvisAt(p)),side*0.09*width*Math.sin(tiltAt(p))];
  }
  // The hips sink as recorded, and never stand higher than a planted leg can reach.
  function hipAt(p) {
    let hip = high-much*recorded('drop',p);
    for (const [offset,side] of [[0,-1],[0.5,1]]) {
      // The leg that has just left, or is about to land, lets go of the hips little by little.
      let t = (p+offset+1)%1; if (t>0.8) t--; const free = Math.max(0,-t,t-stance); if (free>0.09) continue;
      const [y,dz,up] = over(t,offset,side); hip = softMin(hip,y+Math.sqrt(Math.max(0,(0.8875+0.0019*still)**2-dz*dz))-up+1.5*free+40*free**2,0.012*blend+1e-6);
    }
    return hip;
  }
  function step(offset,side) {
    const t = (phase+offset)%1, hip = hipAt(phase), [,,up] = over(t,offset,side), hipY = hip+up, hipZ = -side*0.09*width*Math.sin(pelvisAt(phase));
    // Thigh forward of vertical, and knee, for a foot on the ground.
    function planted(t) {
      const [y,dz,up] = over(t,offset,side), down = hipAt(t-offset)+up-y, knee = 2*Math.acos(Math.min(1,Math.hypot(down,dz)/LEG));
      return [Math.atan2(-dz,down)+knee/2,knee];
    }
    const pitch = pitchAt(t), e = 1e-3;
    let thigh, knee, lift = 0;
    if (t<stance) [thigh,knee] = planted(t);
    else {
      const s = (t-stance)/(1-stance), per = ease*(1-stance)/e, off = t => { const [thigh,knee] = planted(t); return [thigh-much*recorded('thigh',t),knee-much*recorded('knee',t)]; };
      const before = off(stance-e), leave = off(stance), land = off(0), after = off(e), out = Math.min(1,s/ease), back = Math.max(0,1-(1-s)/ease);
      [thigh,knee] = ['thigh','knee'].map((key,i)=>much*recorded(key,t)+hermite(out,leave[i],0,(leave[i]-before[i])*per,0)+hermite(back,0,land[i],0,(after[i]-land[i])*per));
      lift = Math.sin(Math.PI*s)**2*blend;
    }
    let kneeY = hipY-LEG/2*Math.cos(thigh), kneeZ = hipZ-LEG/2*Math.sin(thigh);
    let y = kneeY-LEG/2*Math.cos(thigh-knee); const z = kneeZ-LEG/2*Math.sin(thigh-knee);
    // The shoe is stiffer than a foot: bend the knee a little more where its toe would scrape.
    if (t>stance) {
      const free = Math.sin(Math.PI*(t-stance)/(1-stance)); y = -softMin(-y,-rolling(pitch)[0]-0.012*free*blend,0.02*free+1e-6);
      const dy = y-hipY, dz = z-hipZ, length = Math.min(LEG,Math.hypot(dy,dz)), bend = Math.sqrt(LEG**2-length**2)/(2*length);
      kneeY = (hipY+y)/2-dz*bend; kneeZ = (hipZ+z)/2+dy*bend;
    }
    // Hardly anyone swings both arms alike. The person recorded bent the elbows more than most.
    const swing = Math.cos(TAU*(t-0.02)), drive = 0.45*much*swing, arm = key => blend*recorded(key,t);
    return { z,y,pitch,t,lift,hipY,hipZ,kneeZ,kneeY,swing,drive,shoulderZ:0.03*drive-0.012*Math.abs(rest),shoulderY:-0.007*Math.abs(rest)-0.01*blend,
      arm:side*rest*0.048-0.1*still+(1-0.08*side)*arm('arm'),armYaw:side*(0.16*still+arm('armYaw')),armSpread:side*(0.035*still+arm('armSpread')),elbow:0.036*side*rest+0.24*still+0.8*arm('elbow') };
  }
  return { hip:hipAt(phase),blend:0.34*blend,sprint:0,sway:rest*0.028*width+blend*recorded('sway',phase),pelvis:pelvisAt(phase),tilt:tiltAt(phase),rate,stance,left:step(0,-1),right:step(0.5,1) };
}

// Legs folded under hips at this height, the feet flat and this far ahead of them. They may also hang: `lift` off the ground, the
// toes up by `toes`, and only partly there while somebody sits down (`part`). The right one may be up against a wall `back` there: how high, how far behind the hips, and its toes.
export function foldLegs(gait,hip,foot,open,{ lift = 0,toes = 0,part = 1,back } = {}) {
  const y = ANKLE+lift, dy = y-hip, length = Math.hypot(dy,foot), bend = Math.sqrt(Math.max(0,LEG**2-length**2))/(2*length), to = (from,v) => from+(v-from)*part;
  Object.assign(gait,{ hip:to(gait.hip,hip),sway:to(gait.sway,0),tilt:to(gait.tilt,0) });
  const legs = { y,z:-foot,pitch:toes,hipY:hip,hipZ:0,kneeZ:-foot/2+dy*bend,kneeY:(hip+y)/2+foot*bend,open };
  const bent = back && (([up,z,pitch]) => { const y = ANKLE+up, dy = y-hip, length = Math.hypot(dy,z), bend = Math.sqrt(LEG**2-length**2)/(2*length); return { ...legs,y,z,pitch,kneeZ:z/2+dy*bend,kneeY:(hip+y)/2-z*bend }; })(back);
  for (const step of [gait.left,gait.right]) { const leg = bent && step===gait.right ? bent : legs; for (const key in leg) step[key] = to(step[key] ?? 0,leg[key]); }
}

// Standing with the feet anywhere, each [x,z,yaw,lift] and perhaps how far the toes are up, and the hips over them as far as both legs reach. The hips may be `ahead`, in metres, and `drop` below somebody upright.
export function standOn(gait,{ sway,ahead,drop,pelvis,tilt },feet,width,part) {
  const to = (from,v) => from+(v-from)*part, hipX = 0.09*width, high = ([,,,lift = 0,toes]) => toes===undefined ? ANKLE+lift : Math.max(ANKLE+lift,pivotHeight(toes)), joint = side => [sway+side*hipX*Math.cos(pelvis),side*hipX*Math.sin(tilt),-ahead-side*hipX*Math.sin(pelvis)];
  let hip = 0.984-drop; for (const [name,side] of SIDES) { const [x,z] = feet[name], [hx,up,hz] = joint(side); hip = softMin(hip,high(feet[name])+Math.sqrt(0.889**2-(x-hx)**2-(z-hz)**2)-up,0.012); }
  for (const [name,side] of SIDES) {
    const [footX,z,yaw,lift = 0,toes = -3*lift] = feet[name], [hx,up,hipZ] = joint(side), hipY = hip+up, y = high(feet[name]), dy = y-hipY, dz = z-hipZ, flat = Math.hypot(dy,dz), bow = Math.sqrt(Math.max(0,LEG**2-flat**2-(footX-hx)**2))/2;
    // The knee points between the foot and the hips.
    const step = gait[name], out = (yaw+pelvis)/2, legs = { y,z,pitch:toes,hipY,hipZ,kneeZ:(hipZ+z)/2+dy/flat*bow*Math.cos(out),kneeY:(hipY+y)/2-dz/flat*bow };
    for (const key in legs) step[key] = to(step[key],legs[key]); step.foot = { x:footX,knee:(hx+footX)/2-bow*Math.sin(out),yaw,part };
  }
  Object.assign(gait,{ hip:to(gait.hip,hip),sway:to(gait.sway,sway),pelvis:to(gait.pelvis,pelvis),tilt:to(gait.tilt,tilt),ahead:part*ahead });
}

const walkPose = (...how) => pose(WALKING,...how);
// Runners hold their elbows bent and swing the whole arm, and the faster they are the further.
function runPose(phase,speed,...how) {
  const gait = pose(RUNNING,phase,speed,...how), much = 0.6+0.4*Math.min(1.25,speed/3.6), sprint = Math.min(1,Math.max(0,(speed-2.5)/4));
  for (const [step,side] of [[gait.left,-1],[gait.right,1]]) {
    const at = key => recordedRun(key,step.t), drive = (-0.25-at('arm'))/0.38;
    Object.assign(step,{ swing:drive,drive,shoulderZ:0.022*drive,shoulderY:0.009*drive**2-0.006*drive,arm:-0.25-0.38*much*drive,armYaw:side*at('armYaw'),armSpread:side*at('armSpread'),elbow:at('elbow') });
  }
  return { ...gait,blend:1,sprint };
}
const mixed = (a,b,k) => typeof a==='number' ? a+(b-a)*k : Object.fromEntries(Object.keys(a).map(key=>[key,mixed(a[key],b[key],k)]));
// Walk, run, or the few moments between the two. A walk may also be a `sneak`, 0 to 1.
export function gaitPose(phase,speed,scale,width,stanceBias,quick,sneak = 0) {
  const run = running(speed), how = [phase,speed,scale,width,stanceBias,quick]; let walk = run<1 && walkPose(...how); if (walk && sneak) walk = mixed(walk,pose(SNEAKING,...how),sneak);
  if (run<=0) return { ...walk,run };
  const to = runPose(...how);
  if (run>=1) return { ...to,run };
  return { ...mixed(walk,to,run),run };
}

// Quadriceps absorb landing. Calf tension peaks later, as the heel
// leaves the ground. The hamstrings decelerate the shin before contact.
// Periodic distance also covers the last few frames before touchdown.
export function legTension(t,stance,blend) {
  const pulse = (centre,width)=>{
    const d = t-centre;
    return Math.exp(-(((d-Math.round(d))/width)**2));
  };
  return {
    quad:blend*pulse(0.32*stance,0.54*stance+0.034),
    calf:blend*pulse(0.84*stance,0.46*stance+0.028),
    hamstring:blend*pulse(0.968,0.105)
  };
}

// Fit the recorded stride to two different ground heights. Keep swing clearance,
// lower the pelvis only as far as necessary and solve each knee with equal bones.
export function fitSteps(gait,scale,ground) {
  let shift = Infinity, load = 0, rise = 0;
  for (const [name,side] of SIDES) {
    const foot = gait[name], x = foot.foot?.x ?? side*0.075;
    const floor = ground(x*scale,(foot.z-0.055)*scale)/scale;
    const weight = 1-0.95*foot.lift;
    rise += floor*weight; load += weight;
    foot.ground = floor;
    foot.y += floor;
    const reach = Math.sqrt(Math.max(0,LEG**2-(foot.z-foot.hipZ)**2));
    shift = Math.min(shift,foot.y+reach-foot.hipY);
  }
  if (!gait.left.ground && !gait.right.ground) return;
  // A heel leaving a lower step can lift, instead of pulling the whole body down.
  shift = Math.max(-0.12,Math.min(shift,rise/load));
  gait.hip += shift;
  for (const [name] of SIDES) {
    const foot = gait[name], dz = foot.z-foot.hipZ;
    foot.hipY += shift;
    foot.y = Math.max(foot.y,foot.hipY-Math.sqrt(Math.max(0,LEG**2-dz*dz)));
    const dy = foot.y-foot.hipY, distance = Math.hypot(dy,dz);
    const bend = Math.sqrt(Math.max(0,LEG**2-distance**2))/(2*distance);
    foot.kneeY = (foot.hipY+foot.y)/2-dz*bend;
    foot.kneeZ = (foot.hipZ+foot.z)/2+dy*bend;
  }
}
