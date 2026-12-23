// The face that goes with how a line is said (`tone` in world/places.js). Each mood is [smile, brow], from -1 to 1: a smile below 0 pulls the
// corners of the mouth down, and the brow frowns above 0 and lifts below it.
const MOODS = {
  happy:[[0.75,-0.25],'cheerful laughing laughs chuckles delighted overjoyed excited happy blissful'],
  warm:[[0.4,-0.3],'warmly warm fondly friendly content hopeful relieved amused playful tender softly gently courteous moved encouraging'],
  sly:[[0.4,0.3],'sarcastic smug mischievously knowingly mocking conspiratorial gossiping dry wry teasing proud'],
  sad:[[-0.35,-0.75],'wistful weary tired dejected resigned ashamed bitter'],
  worried:[[-0.2,-0.55],'anxious nervous worried flustered sheepish defensive trembling apologetic'],
  cross:[[-0.3,0.8],'annoyed irritated indignant outraged exasperated menacing stern grumbling gruff stubborn suspicious skeptical upset impatient dismissive grave'],
  surprised:[[0,-0.9],'surprised startled shocked astonished'],
  plain:[[0,0],'deadpan calm matter-of-fact bored lazy thoughtful wise curious']
};
const FACES = new Map(Object.values(MOODS).flatMap(([face,words])=>words.split(' ').map(word=>[word,face])));

// The first word that names a mood counts, so `whispering, nervous` is nervous. Null when none does.
export const moodOf = tone => tone?.toLowerCase().match(/[a-z-]+/g)?.map(word=>FACES.get(word)).find(Boolean) ?? null;
