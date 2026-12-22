// How the trunk and the face go with each stride, and letting go of a figure. From character-model.js of the SDK.
import { gaitPose, idlePose, runningBreath } from './runner-stride.js';

const TAU = 2*Math.PI;
export function carriage({ phase,speed,worn = 0,seconds = 0,moisture,smile = 0,focus },scale,hips) {
  const gait = gaitPose(phase,speed,scale,worn,hips,1);
  const { blend } = gait;
  const idle = idlePose(seconds,speed);
  const breath = runningBreath(phase,blend,gait.sprint,worn);
  return {
    gait,blink:idle.blink,effort:breath.expression*gait.run,lift:idle.breath+breath.lift,
    sweat:moisture ?? 0.4*gait.run*blend,
    lean:0.008*idle.breath-blend*(0.062+0.019*speed+0.12*worn)*(0.35+0.65*gait.run),
    turn:-0.072*(1-blend)**2+(0.12+0.033*gait.sprint)*blend*Math.cos(TAU*(phase+0.108)),
    roll:(0.026+0.04*worn)*blend*Math.sin(TAU*phase)+0.033*(1-blend)**2,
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
