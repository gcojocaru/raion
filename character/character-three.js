// The host owns the scene, rendering and clock. The stable outer group
// preserves the host transform and any siblings of our private model.
import { Group } from 'three';
import { readCharacter, updateCharacter } from './character.js';
import { buildHuman } from './human-model.js';
import { motionFrame, advanceMotion, glider } from './cadence.js';
import { bodyFit } from './human-body.js';
import { elderly } from './posture.js';

// How many times as many steps as others: whoever sneaks takes short ones, and the old shuffle (motion captures 139_31 and 137_33, see recorded-sneak.js).
const quickness = (age,sneak = 0) => 1+0.27*sneak+0.5*elderly(age)*(1-sneak);
// Every slider as one flat list in slider units, so a glide can ease them all together.
const flatten = value => {
  const flat = { height:value.height };
  const fit = Object.fromEntries(Object.entries(bodyFit(value.build,value.shape)).map(([k,v])=>[k,100*v]));
  for (const [group,list] of Object.entries({ face:value.face,complexion:value.complexion,fit })) {
    for (const [key,v] of Object.entries(list)) if (typeof v==='number') flat[group+'.'+key] = v;
  }
  return flat;
};

const finish = steps => { let step; do step = steps.next(); while (!step.done); return step.value; };
export const createCharacter = (...options) => finish(growCharacter(...options));
// The same, a step at a time.
export function* growCharacter(initial = {},{ shadows = false } = {}) {
  const root = new Group();
  root.name = 'character';
  let value = readCharacter(initial), frame = motionFrame();
  const shown = glider(flatten(value)), anchors = {};
  const part = (name,scale = 1) => Object.fromEntries(Object.entries(shown.now)
    .filter(([key])=>key.startsWith(name+'.')).map(([key,v])=>[key.slice(name.length+1),v*scale]));
  function applyFrame(target,options) {
    target.pose(frame.phase,frame.speed,frame.fatigue,frame.seconds,frame.moisture,frame.smile,frame.focus,frame.act,frame.heed,frame.jaw,frame.heading,frame.quick,frame.sneak,options?.ground,frame.round);
  }
  function* build(next) {
    const look = { ...next,face:{ ...next.face,...part('face') },complexion:part('complexion'),fit:part('fit',0.01),
      scale:shown.now.height/176,wear:0 }, shadow = { groundShadow:shadows,footShadows:shadows };
    const model = yield* buildHuman(look,shadow);
    applyFrame(model);
    // Reparent host props before releasing the old skeleton. The stable
    // groups carry local offsets through changes to build and proportions.
    for (const [key,joint] of Object.entries(model.joints)) {
      anchors[key] ??= new Group();
      joint.add(anchors[key]);
    }
    root.add(model.root);
    return model;
  }
  let model = yield* build(value);
  Object.freeze(anchors);
  function checkOpen() {
    if (!model) throw new Error('Character has been disposed');
  }
  // Show the current state of the sliders without building a new model.
  function reshape(changed) {
    const moved = name => changed.some(key=>key.startsWith(name));
    if (moved('fit')) model.setShape(part('fit',0.01));
    if (moved('face')) model.setFace({ ...value.face,...part('face') });
    if (moved('complexion')) model.setComplexion(part('complexion'));
    model.root.scale.setScalar(shown.now.height/176);
  }
  function pose(input) {
    checkOpen();
    if (shown.moving) reshape(shown.finish());
    frame = motionFrame(input);
    applyFrame(model);
  }
  function advance(delta,options) {
    checkOpen();
    if (shown.moving) reshape(shown.step(delta));
    frame = advanceMotion(frame,delta,{ ...options,quick:quickness(value.face.age,options?.sneak) });
    applyFrame(model,options);
  }
  // `glide` eases the sliders there over the next calls to advance.
  function setAppearance(input,{ glide = false } = {}) {
    checkOpen();
    const next = readCharacter(input);
    const changed = Object.keys(next).filter(key=>typeof next[key]==='object'
      ? Object.keys(next[key]).some(k=>next[key][k]!==value[key][k])
      : next[key]!==value[key]);
    if (!changed.length) return;
    value = next;
    shown.aim(flatten(next));
    const sliders = ['face','complexion','height',...(model.setShape ? ['shape','build'] : [])];
    const inPlace = changed.every(key=>sliders.includes(key));
    const moved = glide ? [] : shown.finish();
    if (inPlace) {
      reshape(moved);
      applyFrame(model);
    } else {
      const previous = model;
      model = finish(build(next));
      previous.root.removeFromParent();
      previous.dispose();
    }
  }
  function dispose() {
    if (!model) return;
    for (const anchor of Object.values(anchors)) anchor.removeFromParent();
    root.removeFromParent();
    model.root.removeFromParent();
    model.dispose();
    model = null;
  }
  return { root,anchors,pose,advance,setAppearance,update:(patch,options)=>setAppearance(updateCharacter(value,patch),options),
    get motion() { return { ...frame }; },
    get portrait() { return model.portrait; },get value() { return readCharacter(value); },dispose };
}
