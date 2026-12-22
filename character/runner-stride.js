// Local metres, forward along -Z. A full cycle is two steps. The body and the
// replay share the speed and cadence used to advance the phase in run-session.
import { running, strideRate } from './cadence.js';
import { doing, exhaling } from './acts.js';

const TAU = 2*Math.PI;
const LEG = 0.89;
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
function blinkAt(seconds,period,first,second) {
  const t = seconds%period;
  const since = t-(t<(first+second)/2 ? first : second);
  const u = Math.min(1,Math.max(0,(Math.abs(since)-0.01)/(since<0 ? 0.065 : 0.115)));
  return 1-u*u*(3-2*u);
}

// Elapsed time keeps blinks independent of cadence. A zero clock
// gives the static pose for reduced motion and distant runners.
export function idlePose(seconds,speed) {
  if (!seconds) return { breath:0,blink:0 };
  const rest = Math.max(0,1-speed/1.9);
  const breath = rest*(1-Math.cos(TAU*seconds/4.2))/2;
  const blink = rest*blinkAt(seconds,8.8,2.15,6.94)+(1-rest)*blinkAt(seconds,11.8,3.46,9.8);
  return { breath,blink };
}

export function stridePose(phase,speed,scale,worn = 0,width = 1,stanceBias = 0) {
  const blend = Math.min(1,speed/1.9), sprint = Math.min(1,Math.max(0,(speed-2.5)/4));
  const rate = strideRate(speed);
  // Shorter runners and tired legs leave the ground earlier. During contact the
  // shoe travels one local stride per cycle, cancelling the runner's world speed.
  const stride = rate ? speed/(rate*scale)*Math.min(1,speed/1.25) : 0;
  const stance = Math.min(0.33,(0.61-0.09*worn)/Math.max(0.1,stride));
  const reach = stance*stride/2;
  const bounce = Math.cos(2*TAU*(phase-stance/2));
  // Settle over one leg at rest. Stagger the unloaded foot as the hip
  // drops, then blend into the symmetric gait on the first step.
  const rest = stanceBias*(1-blend)**2;
  const hip = 0.979-0.004*Math.abs(rest)-blend*(0.068+0.032*bounce+0.033*worn);
  // The pelvis leads with the advancing leg while the chest turns the
  // other way. The unloaded hip drops slightly in single-leg support.
  const support = Math.cos(TAU*(phase-stance/2));
  const pelvis = -blend*(0.10+0.055*sprint)*Math.cos(TAU*(phase+0.075));
  const tilt = -blend*(0.047+0.027*worn)*support+Math.asin(0.006*rest/(0.09*width));
  function step(offset,side) {
    const hipZ = -side*0.09*width*Math.sin(pelvis);
    const hipY = hip+side*0.09*width*Math.sin(tilt);
    const t = (phase+offset)%1;
    const swing = Math.max(0,(t-stance)/(1-stance));
    const lift = Math.sin(Math.PI*swing)**2;
    const back = Math.cos(Math.PI*swing);
    // Follow through behind the hip, then fold the leg and drive the knee forward.
    // Draw the foot back under the body before it lands. Match its
    // horizontal velocity to the stance foot at the instant of contact.
    const arc = blend*(0.13+0.06*sprint);
    const land = Math.max(0,1-(1-swing)/0.17);
    const pull = (stride*(1-stance)-arc*TAU*0.58)*(swing-1)*land**2;
    const start = Math.min(0,side*rest)*0.097;
    const z = start+(t < stance ? t*stride-reach
      : reach*back + arc*Math.sin(TAU*swing)*(1+0.42*back)+pull);
    // Roll over the toe late in stance and carry that angle into heel recovery.
    const toeOff = Math.max(0,1-(t < stance ? (stance-t)/Math.min(0.115,stance*0.48) : swing/0.36));
    const roll = blend*(0.31+0.18*sprint)*toeOff**2*(3-2*toeOff);
    // Let the toes rise as the shin swings through, then flatten the foot
    // for touchdown. The sole still rolls over its actual contact point.
    const toeUp = Math.sin(Math.PI*Math.max(0,(swing-0.63)/0.37))**2;
    const pitch = -roll-blend*lift*(0.85+0.35*sprint)*(1+0.6*back)+0.18*blend*toeUp;
    const rise = pivotHeight(roll)+blend*lift*(0.29+0.14*sprint+0.145*back)*(1-0.35*worn);
    // Limit extension before solving the two equal leg segments at the knee.
    const dz = z-hipZ;
    const limit = hipY-Math.sqrt((LEG-0.004)**2-dz*dz);
    // Ease into full extension in flight to avoid a snap at the knee.
    const ease = 0.04*blend*lift, overlap = Math.max(0,ease-Math.abs(rise-limit));
    const y = Math.max(rise,limit)+(ease ? overlap**2/(4*ease) : 0);
    const dy = y-hipY, length = Math.hypot(dy,dz);
    const bend = Math.sqrt(Math.max(0,LEG**2-length**2))/(2*length);
    const kneeZ = (hipZ+z)/2+dy*bend, kneeY = (hipY+y)/2-dz*bend;
    // The clavicle follows the upper arm. The elbow opens on the
    // backswing and folds as the hand rises towards the chest.
    const swingPhase = TAU*(t+0.108), armSwing = Math.cos(swingPhase);
    const drive = blend*armSwing*(1-0.25*worn);
    const shoulderZ = 0.022*drive-0.012*Math.abs(rest);
    const shoulderY = 0.009*drive**2-0.006*drive-0.012*worn*blend-0.007*Math.abs(rest);
    const arm = side*rest*0.048-0.18*(1-blend)-blend*(0.24-0.14*worn)-(0.53+0.22*sprint)*drive;
    const elbow = 0.25+0.105*(1-blend)+0.036*side*rest+blend*(1.49+0.09*sprint-0.27*Math.cos(swingPhase-0.34))*(1-0.27*worn);
    // Swing inward in front of the ribs and widen the path around the hip.
    const tBack = Math.min(1,Math.max(0,(armSwing+0.7)/1.16));
    const clearHip = tBack*tBack*(3-2*tBack)*blend;
    const armYaw = side*(0.32*blend-0.415*clearHip+0.16*(1-blend));
    const armSpread = side*(0.126+0.004*blend+0.057*clearHip+0.075*worn);
    return { z,y,pitch,t,lift:blend*lift, hipY,hipZ,kneeZ,kneeY,
      swing:armSwing,drive,shoulderZ,shoulderY,arm,armYaw,armSpread,elbow };
  }
  // The pelvis crosses towards the planted foot at mid-stance.
  const sway = rest*0.028*width-(0.022-0.007*sprint)*blend*support;
  return { hip, blend, sprint, sway, pelvis, tilt, rate, stance, left:step(0,-1), right:step(0.5,1) };
}

// How high the ankle stands when the pitched shoe rests on its heel or on its ball.
const BALL = -0.112, HEEL = 0.056;
const standing = pitch => ANKLE*Math.cos(pitch)+Math.max(HEEL*Math.sin(pitch),BALL*Math.sin(pitch));
const eased = (x,a,b) => { const t = Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };

// A walk: one foot always on the ground, landing on the heel, rolling over the ball, the arms hanging.
export function walkPose(phase,speed,scale,width = 1,stanceBias = 0) {
  const blend = Math.min(1,speed/0.7), rate = strideRate(speed), stride = rate ? speed/(rate*scale) : 0;
  const stance = 0.62, reach = stance*stride/2, long = Math.min(1,stride/1.35);
  const rest = stanceBias*(1-blend)**2, strike = 0.3*long*blend, off = -0.92*long*blend;
  // Highest over the standing leg and lowest with both feet down.
  const hip = 0.979-0.004*Math.abs(rest)-blend*long*(0.05+0.017*Math.cos(2*TAU*phase))-0.012*blend;
  const support = Math.cos(TAU*(phase-stance/2)), pelvis = -0.1*blend*long*Math.cos(TAU*(phase+0.02));
  const tilt = -0.055*blend*support+Math.asin(0.006*rest/(0.09*width));
  function step(offset,side) {
    const hipZ = -side*0.09*width*Math.sin(pelvis), hipY = hip+side*0.09*width*Math.sin(tilt), t = (phase+offset)%1;
    const pitchAt = t => strike*(1-eased(t,0,0.13))+off*eased(t,0.34,stance+0.05)**1.4;
    // The sole rolls without sliding: the ankle moves over whichever edge is down.
    const ankleZ = (t,pitch) => { const c = pitch>0 ? HEEL : BALL; return t*stride-reach+c*(1-Math.cos(pitch))+ANKLE*Math.sin(pitch); };
    const start = Math.min(0,side*rest)*0.097;
    let pitch, z, y, lift = 0;
    if (t<stance) { pitch = pitchAt(t); z = ankleZ(t,pitch); y = standing(pitch); }
    else {
      const s = (t-stance)/(1-stance), from = pitchAt(stance), m = stride*(1-stance), e = 1e-3;
      const slope = (pitchAt(stance)-pitchAt(stance-e))/e*(1-stance);
      const hermite = (a,b,ta,tb) => a*(1+2*s)*(1-s)**2+ta*s*(1-s)**2+b*s*s*(3-2*s)+tb*s*s*(s-1);
      pitch = hermite(from,strike,slope,0.12*blend); lift = Math.sin(Math.PI*s)**2*blend;
      const leave = (ankleZ(stance,from)-ankleZ(stance-e,pitchAt(stance-e)))/e*(1-stance);
      z = hermite(ankleZ(stance,from),ankleZ(0,strike),leave,m);
      y = standing(pitch)+0.022*lift*long;
    }
    z += start;
    const dz = z-hipZ, limit = hipY-Math.sqrt((LEG-0.003)**2-dz*dz);
    y = Math.max(y,limit);
    const dy = y-hipY, length = Math.hypot(dy,dz), bend = Math.sqrt(Math.max(0,LEG**2-length**2))/(2*length);
    const kneeZ = (hipZ+z)/2+dy*bend, kneeY = (hipY+y)/2-dz*bend;
    const swing = Math.cos(TAU*(t+0.03)), drive = 0.5*blend*long*swing;
    return { z,y,pitch,t,lift,hipY,hipZ,kneeZ,kneeY,swing,drive,shoulderZ:0.016*drive-0.012*Math.abs(rest),shoulderY:-0.007*Math.abs(rest),
      arm:side*rest*0.048-0.18+0.1*blend-0.72*drive,armYaw:side*0.16,armSpread:side*0.135,elbow:0.355+0.036*side*rest-0.03*blend-0.32*drive };
  }
  return { hip,blend:0.34*blend,sprint:0,sway:rest*0.028*width-0.02*blend*support,pelvis,tilt,rate,stance,left:step(0,-1),right:step(0.5,1) };
}

// Legs folded under hips at this height, the feet flat and this far ahead of them.
export function foldLegs(gait,hip,foot,open) {
  const dy = ANKLE-hip, length = Math.hypot(dy,foot), bend = Math.sqrt(Math.max(0,LEG**2-length**2))/(2*length);
  Object.assign(gait,{ hip,sway:0,tilt:0 });
  for (const step of [gait.left,gait.right]) Object.assign(step,{ y:ANKLE,z:-foot,pitch:0,hipY:hip,hipZ:0,kneeZ:-foot/2+dy*bend,kneeY:(hip+ANKLE)/2+foot*bend,open });
}

// Walk, run, or the few moments between the two.
export function gaitPose(phase,speed,scale,worn,width,stanceBias) {
  const run = running(speed);
  if (run<=0) return { ...walkPose(phase,speed,scale,width,stanceBias),run };
  const to = stridePose(phase,speed,scale,worn,width,stanceBias);
  if (run>=1) return { ...to,run };
  const mix = (a,b) => typeof a==='number' ? a+(b-a)*run : Object.fromEntries(Object.keys(a).map(k=>[k,mix(a[k],b[k])]));
  return { ...mix(walkPose(phase,speed,scale,width,stanceBias),to),run };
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
