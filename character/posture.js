// How the trunk and the face go with each stride, and letting go of a figure. From character-model.js of the SDK.
import { foldLegs, gaitPose, idlePose, runningBreath } from './runner-stride.js';
import { carried, perform } from './acts.js';
import { recorded } from './recorded-walk.js';
import { recordedRun } from './recorded-run.js';

const TAU = 2*Math.PI;
export function carriage({ phase,speed,worn = 0,seconds = 0,moisture,smile = 0,focus,act,heed,sex,skirt },scale,hips) {
  const gait = gaitPose(phase,speed,scale,hips,1);
  // Walking and running, 0 to 1: the trunk follows the recordings, and that of a walker is bent forward a little.
  const walk = Math.min(1,speed)*(1-gait.run), still = (1-Math.min(1,speed))**2; gait.slack = walk; const { run } = gait;
  const { blend } = gait, part = carried(act) ? 1 : still, play = act && part ? perform(skirt && /^squat/.test(act) ? 'stand' : act,seconds,sex) : { busy:0,lean:0,shift:0,yaw:0,pitch:0 }, low = !speed && play.low, up = low ? 1-(low.part ?? 1) : 1;
  // Whoever sets off lets go of what they did little by little.
  for (const key of ['busy','lean','shift','yaw','pitch']) play[key] *= still;
  for (const [name,side] of [['left',-1],['right',1]]) {
    const step = gait[name], to = play[name]; if (play.hunch) step.shoulderY += play.hunch*part;
    if (to) { const [arm,yaw,spread,elbow,x,y,z,grip] = to; for (const [key,v] of [['arm',arm],['armYaw',side*yaw],['armSpread',side*spread],['elbow',elbow]]) step[key] += (v-step[key])*part; Object.assign(step,{ hand:[x,side*y,side*z],grip,part }); }
  }
  // The feet stay where they are and the hips move over them.
  gait.sway -= 0.046*play.shift;
  if (low) foldLegs(gait,low.hip ?? low.seat/scale,low.foot,skirt ? -0.1 : low.open,low);
  const [toward,mind,raise = 0] = heed ?? [0,0], care = mind*(1-play.busy);
  const idle = idlePose(seconds,speed);
  const breath = runningBreath(phase,blend,gait.sprint,worn);
  return {
    gait,look:[play.yaw+(toward-play.yaw)*care,play.pitch+(raise-play.pitch)*care+walk*(recorded('nod',phase)-0.03)],blink:idle.blink,effort:breath.expression*gait.run,lift:idle.breath+breath.lift,
    sweat:moisture ?? 0.4*gait.run*blend,
    lean:play.lean+0.008*idle.breath-1.5*(1-run)*blend*(0.062+0.019*speed+0.12*worn)+walk*(recorded('lean',phase)-0.045)+run*(recordedRun('lean',phase)-0.12*worn),
    turn:(play.turn ?? 0)-0.072*up*still+walk*recorded('turn',phase)+run*recordedRun('turn',phase),
    roll:walk*recorded('roll',phase)+run*(recordedRun('roll',phase)+0.04*worn*Math.sin(TAU*phase))+up*(0.033*still-0.055*play.shift),
    // Brow tension follows sustained effort while the jaw follows each breath.
    tension:focus ?? gait.run*blend*Math.min(1,0.22+0.72*gait.sprint+0.38*worn)*(1-0.65*smile),
    gaze:speed===0 ? seconds : 0,tail:blend*(0.42+0.26*Math.sin(2*TAU*phase)),
    // Loose hair swings across once a stride, a little behind the shoulders, and lifts with every step.
    loose:[blend*(0.5+0.5*gait.run)*Math.sin(TAU*(phase-0.12))+0.12*Math.sin(0.9*seconds)*(1-blend),
      blend*(0.16+0.4*gait.run+(0.12+0.22*gait.run)*Math.sin(2*TAU*phase-0.9))]
  };
}

export function disposeModel(root) {
  const resources = new Set();
  root.traverse(o => {
    if (!o.isMesh) return;
    resources.add(o.geometry);
    if (o.isSkinnedMesh) resources.add(o.skeleton);
    for (const m of [o.material].flat()) {
      for (const r of [m,m.map,m.bumpMap,m.alphaMap,m.roughnessMap]) if (r) resources.add(r);
    }
  });
  for (const resource of resources) resource.dispose();
}
