// How the trunk and the face go with each stride, and letting go of a figure. From character-model.js of the SDK.
import { foldLegs, standOn, gaitPose, idlePose, runningBreath } from './runner-stride.js';
import { carried, perform } from './acts.js';
import { recorded } from './recorded-walk.js';
import { recordedRun } from './recorded-run.js';
import { recordedSneak } from './recorded-sneak.js';
import { waited, footing } from './recorded-wait.js';

const TAU = 2*Math.PI;
// How old somebody looks, 0 to 1, by the slider of their face.
export const elderly = age => Math.max(0,(age ?? 0)-40)/60;
// Where the feet of whoever waits would stand by themselves.
export const homes = seconds => ({ left:footing('left',seconds),right:footing('right',seconds) });
export function carriage({ phase,speed,worn = 0,seconds = 0,moisture,smile = 0,focus,act,heed,sex,skirt,age = 0,feet,quick,sneak = 0 },scale,hips) {
  const gait = gaitPose(phase,speed,scale,hips,1,quick,sneak);
  // Walking and running, 0 to 1: the trunk follows the recordings, and that of a walker is bent forward a little.
  const goes = Math.min(1,speed)*(1-gait.run), walk = goes*(1-sneak), creep = goes*sneak, still = (1-Math.min(1,speed))**2; gait.slack = walk; const { run } = gait;
  // The old walk with their feet apart, their knees and elbows a little bent, and swing neither arms nor hips much. Whoever sneaks has their feet further apart still: [metres, how much].
  gait.wide = sneak ? [0.12,creep] : [0.08*hips,0.8*age*walk];
  if (age && walk) for (const name of ['left','right']) { const step = gait[name], much = age*walk; step.arm += (0.12-step.arm)*0.65*much; step.elbow += 0.35*much; step.armSpread += (name==='left' ? -1 : 1)*0.08*much; }
  const { blend } = gait, part = carried(act?.to ?? act?.does ?? act) ? 1 : still, play = act && part ? perform(skirt && /^squat/.test(act) ? 'stand' : act,seconds,sex) : { busy:0,lean:0,yaw:0,pitch:0 }, low = !speed && play.low, up = low ? 1-(low.part ?? 1) : 1;
  // Whoever sets off lets go of what they did little by little.
  for (const key of ['busy','lean','yaw','pitch']) play[key] *= still;
  for (const [name,side] of [['left',-1],['right',1]]) {
    const step = gait[name], to = play[name]; if (play.hunch) step.shoulderY += play.hunch*part;
    if (to) { const [arm,yaw,spread,elbow,x,y,z,grip,holds = 1,flat = 0] = to, much = part*holds; for (const [key,v] of [['arm',arm],['armYaw',side*yaw],['armSpread',side*spread],['elbow',elbow]]) step[key] += (v-step[key])*much*(key==='arm' && side>0 ? 1-(play.loose ?? 0) : 1); Object.assign(step,{ hand:[x,side*y,side*z],grip,flat,part:much }); }
  }
  // The old stoop, and hold their head up again to see.
  const stoop = age*(1-gait.run)*(low ? 0.3 : 1); for (const name of ['left','right']) gait[name].shoulderY += 0.012*stoop;
  // Whoever waits shifts their weight as recorded, over feet that stay where they are (`feet`, see tread.js). What asks for a sure hand holds them still (`steady`, 0 to 1).
  const { steps } = play, dances = steps ? steps.on*still : 0, waits = act && !(low && low.part===undefined) && act.beat===undefined && act.swing===undefined ? (still*up-dances)*(1-(act.steady ?? 0)) : 0, wait = key => waits*waited(key,seconds);
  if (low?.still) {
    // On the way down to a bench and up again the feet stay on the ground where they are, and the hips go away from over them.
    const at = Object.fromEntries(Object.entries(feet ?? homes(seconds)).map(([side,[x,z,yaw,lift = 0]])=>{ const shut = skirt ? low.sink : 0; return [side,[x*(1-0.25*shut),z-low.moved/scale,yaw*(1-shut),lift]]; })), stands = wait('drop');
    standOn(gait,{ ...Object.fromEntries(['sway','ahead','pelvis','tilt'].map(key=>[key,wait(key)])),drop:stands+(0.984-low.seat/scale-stands)*low.sink },at,hips,still); gait.sat = low.sink; gait.right.over = low.over;
  } else if (waits) standOn(gait,Object.fromEntries(['sway','ahead','drop','pelvis','tilt'].map(key=>[key,waited(key,seconds)])),feet ?? homes(seconds),hips,waits);
  // And whoever dances puts them down as recorded.
  if (steps) standOn(gait,steps,steps,hips,dances);
  if (low && !low.still) foldLegs(gait,low.hip ?? low.seat/scale,low.foot,skirt ? -0.1 : low.open,low);
  const [toward,mind,raise = 0] = heed ?? [0,0], care = mind*(1-play.busy);
  const idle = idlePose(seconds,speed);
  const breath = runningBreath(phase,blend,gait.sprint,worn);
  return {
    gait,look:[play.yaw+(toward-play.yaw)*care,play.pitch+(raise-play.pitch)*care+0.1*stoop+walk*(recorded('nod',phase)-0.03)+0.12*creep],blink:idle.blink,effort:breath.expression*gait.run,lift:idle.breath+breath.lift,
    sweat:moisture ?? 0.4*gait.run*blend,
    lean:play.lean-0.13*stoop+0.008*idle.breath-1.5*(1-run)*blend*(0.062+0.019*speed+0.12*worn)+walk*(recorded('lean',phase)-0.045-0.1*age)+creep*recordedSneak('lean',phase)+run*(recordedRun('lean',phase)-0.12*worn)+wait('lean'),
    turn:(play.turn ?? 0)-0.072*up*(still-waits-dances)+wait('turn')+walk*recorded('turn',phase)+creep*recordedSneak('turn',phase)+run*recordedRun('turn',phase),
    roll:walk*recorded('roll',phase)+creep*recordedSneak('roll',phase)+run*(recordedRun('roll',phase)+0.04*worn*Math.sin(TAU*phase))+0.033*up*(still-waits-dances)+wait('roll')+(play.roll ?? 0),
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
