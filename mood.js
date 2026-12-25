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

// The face of `one` a moment later, as the options of `advance`. `saying` is for whoever is in a talk: the `tone` of their line, and what their `lips` do right now, if they can be heard.
export function express(one,delta,saying) {
  const [smile,brow] = moodOf(saying?.tone) ?? [0,0], [open,wide] = saying?.lips ?? [0,0.5], slow = 1-Math.exp(-5*delta), quick = 1-Math.exp(-24*delta);
  one.smile += (smile-one.smile)*slow; one.brow += (brow-one.brow)*slow; one.open += (open-one.open)*quick; one.wide += (wide-one.wide)*quick;
  // An open mouth smiles less, or the two together would tear it wide.
  return { smile:one.smile*(1-0.4*one.open)+0.7*(one.wide-0.5)*Math.min(1,3*one.open),focus:one.brow,jaw:one.open };
}
// Turns the head of `one` towards `look`, [yaw, pitch], or back to where they were looking by themselves.
export function attend(one,look,delta) {
  if (look) { const k = one.care<0.05 ? 1 : 1-Math.exp(-6*delta); one.toward += (look[0]-one.toward)*k; one.raise += (look[1]-one.raise)*k; }
  one.care += ((look ? 1 : 0)-one.care)*(1-Math.exp(-3*delta)); return [one.toward,one.care,one.raise];
}
// The same for whoever is not among the neighbours.
export const plainly = () => ({ toward:0,raise:0,care:0,smile:0,brow:0,open:0,wide:0.5 });
