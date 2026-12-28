import { down } from './character/recorded-sit.js';

// The face that goes with how a line is said (`tone` in world/places.js). Each mood is [smile, brow], from -1 to 1: a smile below 0 pulls the
// corners of the mouth down, and the brow frowns above 0 and lifts below it.
const MOODS = {
  happy:[[0.75,-0.25],'cheerful laughing laughs chuckles delighted overjoyed excited happy blissful joy'],
  warm:[[0.4,-0.3],'warmly warm fondly friendly content hopeful relieved amused playful tender softly gently courteous moved encouraging pleased modest shy soft'],
  sly:[[0.4,0.3],'sarcastic smug mischievously knowingly mocking conspiratorial gossiping dry wry teasing proud important businessman professional boss chest plan general greedy merchant'],
  sad:[[-0.35,-0.75],'wistful weary tired dejected resigned ashamed bitter sorry'],
  worried:[[-0.2,-0.55],'anxious nervous worried flustered sheepish defensive trembling embarrassed apologetic small alarmed tense urgent shaken'],
  cross:[[-0.3,0.8],'annoyed irritated indignant outraged exasperated menacing stern grumbling gruff stubborn suspicious skeptical upset impatient dismissive grave threatening hissing hard blocking exploding aggressive contemptuous scornful strict law wounded teeth'],
  surprised:[[0,-0.9],'surprised startled shocked astonished stunned'],
  plain:[[0,0],'deadpan calm matter-of-fact bored lazy thoughtful wise curious honest simply exact waving patient serious quiet']
};
const FACES = new Map(Object.values(MOODS).flatMap(([face,words])=>words.split(' ').map(word=>[word,face])));

// The first word that names a mood counts, so `whispering, nervous` is nervous. Null when none does.
export const moodOf = tone => tone?.toLowerCase().match(/[a-z-]+/g)?.map(word=>FACES.get(word)).find(Boolean) ?? null;

// The listener takes a moment to react, then settles even if the player
// leaves the choices open. A rebuke earns concern, a joke a small smile.
const attentive = [0.06,-0.25], amused = [0.36,-0.15], uneasy = [-0.14,-0.46], puzzled = [0,-0.54];
function response(one,delta,{ listening,heard }) {
  if (listening!==one.hearing) {
    one.hearing = listening; one.listeningFor = 0;
    const [smile,brow] = moodOf(heard) ?? [0,0];
    one.response = smile<0 ? uneasy : smile>0 ? amused : brow<-0.6 ? puzzled : attentive;
  }
  one.listeningFor += delta;
  return one.listeningFor>0.35 && one.listeningFor<2.6 ? one.response : attentive;
}

// The face of `one` a moment later, as the options of `advance`. `saying` is for whoever is in a talk: the `tone` of their line, and what their `lips` do right now, if they can be heard.
export function express(one,delta,saying) {
  if (!saying?.listening) one.hearing = null;
  const [smile,brow] = saying?.listening ? response(one,delta,saying) : moodOf(saying?.tone) ?? [0,0], [open,wide] = saying?.lips ?? [0,0.5], slow = 1-Math.exp(-5*delta), quick = 1-Math.exp(-24*delta);
  one.smile += (smile-one.smile)*slow; one.brow += (brow-one.brow)*slow; one.open += (open-one.open)*quick; one.wide += (wide-one.wide)*quick;
  // An open mouth smiles less, or the two together would tear it wide.
  const vowel = (one.wide-0.5)*Math.min(1,3*one.open);
  return { smile:one.smile*(1-0.4*one.open)+0.7*Math.max(0,vowel),focus:one.brow,jaw:one.open,round:Math.max(0,-2*vowel) };
}
// Turns the head of `one` towards `look`, [yaw, pitch], or back to where they were looking by themselves.
export function attend(one,look,delta,listening) {
  if (look) { const k = one.care<0.05 ? 1 : 1-Math.exp(-6*delta); one.toward += (look[0]-one.toward)*k; one.raise += (look[1]-one.raise)*k; }
  one.care += ((look ? 1 : 0)-one.care)*(1-Math.exp(-3*delta));
  // Eyes acquire a new target before the head catches up. Displacements in mm.
  const lead = (angle,max) => max*Math.tanh(3*angle);
  const eye = lead((look?.[0] ?? 0)-one.toward*one.care,2.4), up = lead((look?.[1] ?? 0)-one.raise*one.care,1);
  // One small acknowledgement per turn, using the head dip from the sitting capture.
  if (listening && listening!==one.listener) one.nod = -0.45;
  one.listener = listening;
  one.nod = Math.min(1,one.nod+delta);
  const t = one.nod/0.85, dip = t>0 && t<1 ? 0.12*(down.at('nod',t)-(1-t)*down.at('nod',0)-t*down.at('nod',1)) : 0;
  return [one.toward,one.care,one.raise+dip,eye,up];
}
// The same for whoever is not among the neighbours.
export const plainly = () => ({ nod:1,toward:0,raise:0,care:0,smile:0,brow:0,open:0,wide:0.5 });

// A look from one head to another, limited by how far the neck turns.
export function lookAt(eyes,theirs,heading,limit = 1.3) {
  const dx = eyes.x-theirs.x, dz = eyes.z-theirs.z, yaw = Math.atan2(dx,dz)-heading;
  const turn = Math.atan2(Math.sin(yaw),Math.cos(yaw));
  if (Math.abs(turn)<limit) return [Math.max(-1.3,Math.min(1.3,turn)),Math.max(-0.45,Math.min(0.45,Math.atan2(theirs.y-eyes.y,Math.hypot(dx,dz))))];
  return null;
}

export function speaking(line,sound,answering = false,heard) {
  const listening = answering || sound.speaking==='me';
  return { line,tone:line.tone,lips:listening ? null : sound.mouth(),voiced:sound.on && !!line.sound,listening:listening && line,heard };
}
