// What people do while they stand about, squat or sit.
import { gesture } from './recorded-hands.js';
import { down, up, over, back } from './recorded-sit.js';
import { DANCES } from './recorded-dance.js';
import { waited } from './recorded-wait.js';

export const ACTS = { stand:'Standing',note:'Writing in a notebook',smoke:'Smoking',warm:'Keeping warm',cross:'Arms crossed',hips:'Hands on hips',behind:'Hands behind the back',
  pockets:'Hands in pockets',talk:'Talking with the hands',scold:'Scolding',wave:'Waving',watch:'Checking a watch',scratch:'Scratching the head',point:'Pointing the way',
  seeds:'Eating sunflower seeds',drink:'Drinking',read:'Reading a newspaper',squat:'Squatting','squat smoke':'Squatting, smoking',
  sit:'Sitting on a bench','sit read':'On a bench with a newspaper','sit seeds':'On a bench with sunflower seeds','sit car':'At the wheel of a car',
  'lean smoke':'Leaning on a wall, smoking','lean pockets':'Leaning on a wall, hands in pockets' };
// Two words are a way to be down and what the hands do meanwhile.
export const doing = act => act?.split?.(' ').at(-1), low = act => /^(sit|squat)/.test(act);
// Where the hands of somebody bent over the wing of a car were solved, in metres from between his feet, and how far his back is bent.
export const MEND = { xs:[0.02,0.26],zs:[0.48,0.76],high:0.88,lean:-1.3 };
// The hands can go on with these while the legs walk.
// A `torch` is held in the right hand (../torch.js), and a `glance` at the watch is one look and no more (../watch.js).
// On the way home: a `bag` in the right hand, with an arm for a lady besides (`escort`), an arm through his (`hooked`), and `telling` something with the other. `free` lets go of all that.
export const carried = act => /^(cross|behind|pockets|bag|escort|hooked|telling|free|torch|load|glance|bouquet|offer|cornet|munch|strew|reach|plate|bite|share|catch)$/.test(act);
// Flowers in the left hand (`bouquet`), and one of them held out with the right one (`offer`) to somebody who takes it (`take`), each once (../flowers.js).
// How long a look at the watch takes.
export const LOOK = 3.4, OFFER = 2.1, TAKE = 3;
// Out of a `cornet` in the left hand he eats seeds (`munch`), one every CHEW seconds, or throws a handful (`strew`). Whoever sells them fills one with a glass (`scoop`): when she has the glass and the paper, when it is full, when she pours, when it is his, and when the glass is back (../seeds.js).
// A `plate` is held like a cornet, and what lies on it goes to the mouth and back in one `bite`. Whoever sells it holds out a piece on his knife (`spear`) or the whole of it on paper (`serve`), and the old man takes what one gives him (`share`), lays it on his bread, breaks that and gives half of it away (../sausages.js).
export const BITE = { takes:0.6,at:1.15,puts:1.6,ends:2.1 }, SPEAR = { grips:0.55,taken:1.75,back:2.3,ends:2.9 }, SHARE = { has:1,lays:1.95,breaks:3.05,out:3.95,gone:4.6,ends:5.5 };
export const CRUNCH = 2, CHEW = 2.4, STREW = 1.9, SCOOP = { grips:0.6,takes:0.5,dips:1.2,pours:2.2,back:3.3,gives:3.9,ends:4.6 };
// Another act begins where the last one left the hands, unless somebody sits down for it or gets up. `one` remembers them.
// In a scene (`fresh`) what one does once, like a wave, begins when they begin with it. For everybody else it comes by the clock.
const ONCE = /^(wave|scratch|watch)$|(^| )(take|scoop|spear|serve|share)$/, AHEAD = 0.8;
export function changing(one,act,delta,fresh = false) {
  if (one.does!==act) {
    // A second gesture can interrupt the first before the hands get there.
    // Take a single sample so rapid interruptions never nest transitions.
    one.did = low(act) || low(one.does) ? undefined : one.does;
    one.left = one.done;
    if (one.did && one.blend) {
      const seconds = one.character?.motion.seconds ?? one.age ?? 0;
      one.did = { held:between(one.blend,seconds,one.person?.look?.sex ?? 'male') };
      one.left = undefined;
    }
    one.does = act; one.since = 0; one.done = fresh && ONCE.test(act) ? /take|scoop|spear|serve|share/.test(act) ? 0 : AHEAD : undefined;
  }
  one.since += delta/0.7; if (one.done!==undefined) one.done += delta; if (one.left!==undefined) one.left += delta;
  const now = one.done===undefined ? act : { does:act,at:one.done };
  one.blend = one.did && one.since<1 ? { from:one.left===undefined ? one.did : { does:one.did,at:one.left },to:now,t:one.since } : null;
  return one.blend ?? now;
}

// How high the hips are on a bench, and how much of that is over the bench itself (TOP in world/seats.js).
const SEAT = 0.565, HIPS = SEAT-0.4725;
const eased = (x,a,b) => { const t = Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
const chance = k => { const v = Math.sin(k*127.1+311.7)*43758.5453; return v-Math.floor(v); };
// Holds a value for a while, then eases over to the next one.
const drift = (seconds,period,ease,pick) => { const k = Math.floor(seconds/period), from = pick(k-1); return from+(pick(k)-from)*eased(seconds-k*period,0,ease); };
// Where somebody looks who looks at nothing in particular.
const wander = seconds => drift(seconds,4.7,0.7,k=>chance(k+50)<0.35 ? 0 : 1.1*(chance(k+90)-0.5)), nodding = seconds => drift(seconds,4.7,0.7,k=>0.16*(chance(k+130)-0.6));
// Up between `from` and `to`, taking `ease` seconds each way.
const during = (t,from,to,ease) => eased(t,from,from+ease)-eased(t,to-ease,to);

// One cigarette pull takes three breaths (4.2 s each, see idlePose): up, in with the second breath, out with the third.
const PULL = 12.6;
export const exhaling = seconds => { const t = seconds%PULL; return t>6.3 && t<8.4; };

// Each pose of an arm: swing, yaw and spread at the shoulder, the elbow, three turns of the hand and the grip, as for the right
// arm. Solved on the skeletons of both sexes and several builds, so that hands meet what they touch. A ninth number says how much the pose holds, and a tenth lays the hand flat, with its thumb beside it (`FLAT` in human-model.js).
export const ARMS = {
  rest:{ male:[-0.1,0.16,0.07,0.24,0,0.19,-0.055,0] },
  hold:{ male:[-0.02,0.28,0.1,0.75,0,0.1,0,0.12] },
  lips:{ male:[0.853,0.595,-0.3,2.124,-0.053,-0.75,-0.123,0.1],female:[1.015,0.492,-0.3,2.155,-0.252,-0.75,-0.16,0.1] },
  near:{ male:[0.218,0.864,0.072,1.052,0.859,0.283,0.834,0,1,1] },
  far:{ male:[0.4,0.777,-0.006,1,0.811,0.202,0.757,0,1,1] },
  over:{ male:[1.25,1.51,-0.17,1.54,-0.05,-0.84,-0.36,0.3],female:[0.79,1.7,0.49,1.43,0.05,-1.13,-0.43,0.3] },
  under:{ male:[1.14,1.47,-0.35,1.85,-0.2,-0.61,0.52,0.3],female:[1.06,1.3,-0.26,2.02,-0.7,-0.81,0.49,0.3] },
  hip:{ male:[-1.19,0.35,0.65,1.94,0.04,-0.22,0.27,0.15],female:[-1.11,0.44,0.72,1.68,0.11,-0.32,0.43,0.15] },
  behind:{ male:[0.01,1.94,-0.35,0.87,0.7,0.35,0.6,0.3],female:[-0.09,1.81,-0.35,0.8,-0.01,0.16,0.55,0.3] },
  clasp:{ male:[-1.19,0.7,0.19,1.32,0.57,0.73,-0.54,0.3],female:[-0.96,0.96,0.12,0.9,0.01,0.79,0.19,0.3] },
  pocket:{ male:[-0.95,0.7,0.62,1.3,0.01,-0.57,-0.07,0.45],female:[-0.54,0.75,0.44,0.77,-0.15,-0.49,-0.56,0.45] },
  tell:{ male:[0.14,0.43,0.13,1.78,0.23,-0.66,-0.24,0.12],female:[0.39,0.31,0.05,1.45,0.18,-0.7,-0.46,0.12] },
  waveIn:{ male:[1.31,-0.1,0.83,1.92,0.12,0.56,-0.05,0],female:[1.46,0.04,0.81,1.71,0.14,0.57,-0.09,0] },
  waveOut:{ male:[1.51,-0.42,0.7,1.72,-0.16,0.66,0.02,0],female:[1.6,-0.21,0.83,1.44,-0.13,0.58,0.09,0] },
  watch:{ male:[0.52,1.19,0.59,1.56,0.55,0.93,-0.32,0.3],female:[0.71,1.26,0.47,1.24,0.69,0.91,-0.23,0.3] },
  scratch:{ male:[1.79,0.52,0.93,1.88,0.17,-0.92,-0.03,0.25],female:[1.84,0.61,1.07,1.7,0.27,-1.04,-0.1,0.25] },
  point:{ male:[1.5,0.05,0.1,0.12,0,0,0,0.2] },
  // Out to somebody a step away, and to the left of one's own chest.
  hand:{ male:[0.72,0.12,0.06,0.62,0.1,-0.5,0,0.4] },
  counter:{ male:[0.444,-0.502,0.149,1.03,0.1,-0.55,0,0.5] },serves:{ male:[0.407,0.318,0.126,0.967,0.1,-0.55,0,0.5] },
  pin:{ male:[0.42,0.95,0.12,2.02,0.2,0.1,0.1,0.45],female:[0.5,0.95,0.12,1.9,0.2,0.1,0.1,0.45] },
  // Into a sack beside one's knees, over a cornet before the chest, and a handful from low behind to far ahead.
  dip:{ male:[0.75,-0.1,0.1,0.75,0,-0.2,0,0.6],female:[0.908,-0.189,0.209,0.001,0,-0.2,0,0.6] },
  pour:{ male:[0.45,0.75,0.35,1.75,-0.3,0.2,-0.3,0.6],female:[0.224,0.757,0.523,1.901,-0.3,0.2,-0.3,0.6] },
  nip:{ male:[0.036,0.676,0.497,1.817,-0.076,0.379,-0.342,0.45] },
  over:{ male:[2.72,0.12,0.1,0.3,0,0,0,0.6] },
  gather:{ male:[-0.45,0.1,0.2,0.55,0,0,0,0.7] },
  fling:{ male:[1.02,0.02,0.12,0.3,0,-0.5,0,0] },
  cup:{ male:[-0.08,0.82,0.27,1.61,-0.34,-1.2,-0.5,0.3],female:[0.09,0.82,0.21,1.37,-0.26,-1.2,-0.52,0.3] },
  pick:{ male:[-0.1,0.8,0.45,2.01,-0.43,0.14,-0.31,0.45],female:[0.14,0.79,0.25,1.9,-0.7,0.24,-0.35,0.45] },
  bottle:{ male:[-0.2,0.3,0.22,1.66,-0.02,-0.26,-0.2,0.8],female:[0.05,0.39,0.2,1.3,0.07,-0.32,0.23,0.8] },
  swig:{ male:[1.14,0.31,0.2,1.78,0.22,0.1,0.04,0.8],female:[1.26,0.27,0.09,1.74,0.19,0.12,0.19,0.8] },
  read:{ male:[0.17,0.2,0.39,1.59,0.38,-0.57,-0.05,0.5],female:[0.51,0.15,0.3,1.09,0.41,-0.56,-0.28,0.5] },
  knee:{ male:[0.42,0.98,0.84,1.3,-0.25,-0.18,-0.14,0.1],female:[0.51,0.95,0.69,1.08,0,-0.39,-0.11,0.1] },
  chainBack:{ male:[0.64,-0.36,0.8,2.52,-0.6,-0.6,0.62,0.8],female:[0.41,-0.36,0.81,2.45,-0.61,-0.69,0.61,0.8] },
  chainFront:{ male:[0.04,-0.32,0.81,2.43,-0.61,-0.8,0.42,0.8],female:[0.06,-0.3,0.81,2.19,-0.6,-0.75,0.09,0.8] },
  raise:{ male:[0.18,-0.61,0.67,1.51,-0.73,-1.11,-0.61,0.8],female:[1.51,-0.55,1,0.8,-0.75,-0.24,-0.62,0.8] },
  hit:{ male:[0.41,0.38,0.39,0.3,0.45,-0.03,-0.62,0.8],female:[0.24,0.59,0.71,0.57,0.16,-0.41,-0.61,0.8] },
  carry:{ male:[-0.04,0.05,0.13,0.1,0,0.1,0,0.95] },
  // Up around a rolled carpet on the shoulder: when it points straight ahead, and when its front has swung to the right or to the left.
  // Bent over the wing of a car with both hands in it (`MEND`): the right one goes where the bolts are, between four places, and the left one holds on.
  // A pot held up by its ear against a lamp, and the knuckles beside it and on it: a big one and a small one. The ladle over one pot of a row and the next, and on them.
  ear:{ male:[1.966,1.3,0.059,0.845,0,-0.021,0.003,0.75] },besideBig:{ male:[0.606,-0.43,-0.052,2.037,0,0,0,0.85] },besideSmall:{ male:[0.717,-0.216,0.262,2.048,0,0,0,0.85] },onBig:{ male:[1.09,-0.023,0.066,1.62,0,0,0,0.85] },onSmall:{ male:[1.234,-0.099,-0.048,1.562,0,0,0,0.85] },
  // Both arms around a head of cabbage (`catch`): open for it, shut around it, held out, and at his right side, for either hand.
  catch_open:{ male:[0.434,-0.191,-0.139,1.072,0,-0.003,0,0.5] },catch_shut:{ male:[0.162,0.589,-0.015,1.346,0,0.008,0.003,0.5] },catch_out:{ male:[1.231,0.125,-0.3,0.52,-0.001,0.004,0,0.5] },catch_right:{ male:[0.757,0.595,0.057,0.05,0.002,0,0,0.5] },catch_left:{ male:[0.846,0.799,-0.3,0.391,-0.004,0.004,0.003,0.5] },
  // An apple in his left hand and the knife in the right one, at the stalk and at the bottom of it, his left hand at the first and at the last nail for the peels, and his right hand over the four corners of a crate: far left, far right, near left, near right.
  peel_left:{ male:[0.108,0.462,0.062,1.854,-0.002,0.003,0.003,0.8] },peel_high:{ male:[0.02,0.319,0.502,2.254,0.001,-0.002,-0.007,0.8] },peel_low:{ male:[-0.031,0.362,0.494,2.063,-0.003,0.003,-0.002,0.8] },hang_a:{ male:[0.242,0.011,0.295,0.879,0.003,0,-0.003,0.8] },hang_b:{ male:[0.857,0.329,0.346,0.05,0.004,-0.001,-0.004,0.8] },crate_a:{ male:[1.11,0.366,0.068,0.534,-0.001,0.002,-0.002,0.8] },crate_b:{ male:[1.303,0.082,0.495,0.05,0.002,-0.002,-0.006,0.8] },crate_c:{ male:[0.34,-0.198,-0.289,1.469,-0.002,-0.004,0,0.8] },crate_d:{ male:[0.796,-0.582,0.409,1.028,0,-0.005,-0.007,0.8] },
  // A jar on a counter: his right hand over each of the bowls beside it, before them, over the jar, and around its lid with the key, a quarter at a time. The left one holds it. Then a big jar that he tilts towards himself, and the hand over it, in its neck and near the bottom.
  jar_garlic:{ male:[0.075,-0.127,-0.205,1.704,-0.002,-0.003,-0.001,0.8] },jar_horseradish:{ male:[0.147,-0.754,-0.297,1.611,-0.003,-0.005,-0.005,0.8] },jar_cherry:{ male:[0.616,-0.748,0.372,1.226,0,-0.006,-0.007,0.8] },jar_dill:{ male:[0.563,-0.359,-0.298,1.3,-0.003,-0.005,0,0.8] },jar_pepper:{ male:[0.43,0.216,0.584,1.196,0,0.002,-0.005,0.8] },jar_tomatoes:{ male:[1.022,-0.368,0.508,0.706,-0.001,-0.003,-0.006,0.8] },jar_waits:{ male:[-0.291,-0.279,0.019,1.5,0.003,0,-0.004,0.8] },jar_lids:{ male:[1.078,-0.298,0.802,0.05,0,0,-0.006,0.8] },jar_over:{ male:[0.517,0.839,-0.076,1.957,-0.023,-0.001,-0.009,0.8] },jar_key0:{ male:[0.698,0.657,-0.122,1.575,0.003,-0.005,-0.002,0.8] },jar_key1:{ male:[0.127,0.571,0.214,2.005,0.002,-0.004,-0.001,0.8] },jar_key2:{ male:[0.123,0.761,-0.227,1.899,0.002,0.008,0.004,0.8] },jar_key3:{ male:[0.908,1.051,-0.3,1.493,0.013,0.013,0.003,0.8] },jar_left:{ male:[0.312,0.587,0.106,1.251,-0.003,0.003,0.004,0.8] },pickle_over:{ male:[-0.488,0.458,-0.042,2.084,0,0.001,0.005,0.8] },pickle_in:{ male:[0.073,0.575,0.159,1.369,-0.003,0.002,0.004,0.8] },pickle_deep:{ male:[0.502,-0.186,-0.29,0.615,0.002,0,0.001,0.8] },pickle_left:{ male:[0.427,0.6,-0.142,1.077,-0.002,0.002,0.005,0.8] },
  tapOver:{ male:[1.237,0.855,0.092,1.161,0,0,0,0.8] },tapOn:{ male:[1.095,0.952,0.102,0.909,0,0,0,0.8] },tapOverFar:{ male:[1.13,-0.126,0.05,1.518,0,0,0,0.8] },tapOnFar:{ male:[0.97,-0.313,-0.015,1.33,0,-0.027,0.011,0.8] },
  mend00:{ male:[0.921,0.708,0.203,1.574,-0.462,-0.083,0.026,0.6] },mend10:{ male:[0.877,-0.248,0.269,1.799,-0.53,0.005,-0.002,0.6] },mend01:{ male:[1.884,-0.104,-0.3,0.682,-0.182,-0.187,0.127,0.6] },mend11:{ male:[1.705,0.267,0.437,1.033,0,0,0,0.6] },mendLeft:{ male:[0.388,-0.121,0.178,1.898,-0.551,-0.109,0.14,0.3] },mendOut:{ male:[1.667,0.164,-0.011,1.486,-0.446,-0.068,0.022,0.2] },
  load:{ male:[1.405,0.531,1.246,1.473,-0.119,-0.427,-0.328,0.35] },loadRight:{ male:[1.711,-0.125,1.313,1.316,-0.134,-0.093,-0.6,0.35] },loadLeft:{ male:[2.101,-0.183,0.351,1.715,-0.742,0.007,-0.6,0.35] },
  lamp:{ male:[-0.16,0.12,0.17,0.62,0,0.1,0,0.95] },
  crook:{ male:[-0.05,0.35,0.12,1,0,-0.1,0,0.4] },
  hook:{ male:[0.03,-0.85,0.23,2.4,-0.24,0.99,-0.36,0.4] },
  lap:{ male:[-0.11,0.25,0.09,1.25,0.4,1.26,-0.05,0.05],female:[0.33,0.65,-0.04,0.42,0.17,1.04,0.54,0.05] },
  // On the raised knee and on the shin of a leg that is laid over.
  raised:{ male:[-0.513,0.034,0.577,2.241,0.372,1.502,-0.071,0.05] },
  shin:{ male:[0.233,0.816,0.338,0.986,0.201,0.421,-0.002,0.05] },
  // On the top of a steering wheel, and with the elbow on the door where the window is wound down.
  wheel:{ male:[1.203,0.831,-0.072,1.017,-0.575,0.954,0.261,0.62] },
  sill:{ male:[-0.143,0.391,1.6,1.424,-0.19,-0.054,-0.164,0.18] }
};
// Those that only hold still, the right arm and the left.
const STILL = { cross:['over','under'],hips:['hip','hip'],behind:['behind','clasp'],pockets:['pocket','pocket'],read:['read','read'],squat:['knee','knee'],sit:['lap','lap'],car:['wheel','sill'] };
// What the hands do by themselves while somebody waits in the cold.
const HABITS = ['pockets','cross','behind','hips','pockets'];
// Numbers that a pose does not have are 0.
const mix = (a,b,t) => Array.from({ length:Math.max(a.length,b.length) },(_,i)=>(a[i] ?? 0)+((b[i] ?? 0)-(a[i] ?? 0))*t);
// From one pose of an arm to another. Where there is only one of them the arm comes from its own swing, or goes back to it: the ninth number is how much the pose holds.
const passing = (a,b,t) => a && b ? mix([...a.slice(0,8),a[8] ?? 1,a[9] ?? 0],[...b.slice(0,8),b[8] ?? 1,b[9] ?? 0],t) : [...(a ?? b).slice(0,8),((a ?? b)[8] ?? 1)*(a ? 1-t : t),(a ?? b)[9] ?? 0];

// The arms as in a recording, with the hands of a pose.
const armOf = (clip,side,t,hand) => [...['arm','armYaw','armSpread','elbow'].map(key=>clip.at(`${side} ${key}`,t)),...hand.slice(4)];
function seated({ sit,rises,bag,snack,snacks = 0,over:laid = 0,off = 0,looks = 0,high = SEAT-HIPS },pose,seconds,play) {
  const clip = rises ? up : down, t = rises ? 1-sit : sit, rest = pose('rest'), lap = pose('lap');
  // From where the hands hang into the recording, and out of it onto the knees, or the other way round.
  const [into,out] = rises ? [eased(t,0,0.3),eased(t,0.65,1)] : [eased(t,0,0.25),eased(t,0.5,0.85)], [first,last] = rises ? [lap,rest] : [rest,lap];
  for (const side of ['right','left']) play[side] = mix(mix(first,armOf(clip,side,t,mix(first,last,t)),into),last,out);
  if (bag) play.right = mix(pose('carry'),lap,eased(sit,0.45,1));
  // The trunk too, and between the two recordings it stays as it was.
  for (const [key,row] of [['lean','lean'],['turn','turn'],['roll','roll'],['pitch','nod']]) play[key] = rises ? (up.at(row,t)+(down.at(row,1)-up.at(row,0))*(1-eased(t,0,0.4)))*(1-eased(t,0.6,1)) : down.at(row,t)*eased(t,0,0.25);
  play.low = { seat:high+HIPS,part:eased(sit,0,0.3),sink:clip.at('sink',t),moved:down.at('hips',0)-clip.at('hips',t),still:true };
  if (laid) {
    // The thigh here is thinner than that of the one who was recorded: the ankle lies a little lower.
    const rests = eased(laid,0.55,0.9)*(1-eased(off,0,0.3)), of = (...keys) => keys.map(key=>{ const lies = over.at(key,laid); return lies+(back.at(key,off)-lies)*eased(off,0,0.3); });
    // One hand stays on the knee until that is down, the other lets go of the shin.
    for (const [side,there,from,to] of [['right','raised',0.5,0.95],['left','shin',0,0.7]]) play[side] = mix(play[side],mix(armOf(over,side,laid,lap),pose(there),eased(laid,0.4,1)),eased(laid,0,0.6)*(1-eased(off,from,to)));
    play.lean += (over.at('lean',laid)-over.at('lean',0))*(1-eased(off,0,1));
    play.low.over = { part:eased(laid,0,0.3)*(1-eased(off,0.4,1)),knee:of('knee across','knee up','knee ahead'),ankle:of('ankle across','ankle up','ankle ahead').map((v,i)=>i===1 ? v-0.045*rests : v),turn:of('toes','yaw','tip') };
  }
  play.yaw = looks*wander(seconds); play.pitch += looks*nodding(seconds);
  // He eats or throws something there too: `snacks` is how far the hands are at that.
  if (snack && snacks) { const { right,left,pitch } = perform(snack); for (const [side,to] of [['right',right],['left',left]]) if (to) play[side] = passing(play[side],to,snacks); play.pitch += (pitch-play.pitch)*0.6*snacks; }
  return play;
}

// On a dance floor: `dance` names one of the recordings, `at` counts how many times it has been through, `much` is how far the arms go along with it, `on` how far somebody is into it at all.
// `mirror` swaps left and right. Whoever is led (`follow`) does the mirrored steps, and goes back where the other comes forward. Their left hand lies on the shoulder and not on the back.
function dancing({ dance,at,on = 1,much = 1,mirror = false,follow = false }) {
  const row = DANCES[dance].at, side = mirror || follow ? -1 : 1, back = follow ? -1 : 1, now = key => row(key,at), play = { busy:0.8*on,lean:on*now('lean'),yaw:side*on*now('look'),pitch:on*now('nod'),turn:side*on*now('turn'),roll:side*on*now('roll') };
  play.steps = { on,sway:side*now('sway'),ahead:back*now('ahead'),drop:now('drop'),pelvis:side*now('pelvis'),tilt:side*now('tilt') };
  for (const name of ['left','right']) {
    const from = side>0 ? name : name==='left' ? 'right' : 'left', of = key => now(`${from} ${key}`);
    const high = follow && name==='left' ? 1 : 0; play[name] = [of('arm')+0.38*high,of('armYaw'),of('armSpread')+0.1*high,of('elbow')-0.42*high,0,0.1,-0.05,0.3,on*much];
    play.steps[name] = [side*of('x'),back*of('z'),side*of('yaw'),Math.max(0,of('lift')),of('toes')];
  }
  return play;
}
// The way from one dance (`past`) into the next, number by number: `t` from 0 to 1.
const blend = (a,b,t) => typeof b==='number' ? a+(b-a)*t : Array.isArray(b) ? b.map((v,i)=>blend(a[i],v,t)) : Object.fromEntries(Object.keys(b).map(key=>[key,blend(a[key],b[key],t)]));

// What follows something outside instead of a clock. All parts go from 0 to 1, `on` is how far they are into it.
// On a swing: `swing` is 1 at full speed ahead and 0 at full speed back, `high` how wide it goes. The legs reach out and fold again.
// With a carpet: `beat` is 0 with the arm back and 1 on the carpet.
// On a bench: `sit` is 1 there, 0 before, and 0 again after one `rises`. A `bag` is set down first. Whoever sits lays one leg `over` the other and takes it `off` again, and `looks` about.
function along(act,pose,seconds) {
  // Whoever boxes brings the whole play along (../boxer.js).
  if (act.fight) return act.fight;
  if (act.dance) return act.past && act.t<1 ? blend(dancing(act.past),dancing(act),eased(act.t,0,1)) : dancing(act);
  const { swing,high,beat,on = 0,sit } = act;
  const play = { busy:on,lean:0,yaw:0,pitch:0 }, rest = pose('rest');
  if (beat!==undefined) { play.right = mix(rest,mix(pose('raise'),pose('hit'),beat),on); play.turn = on*(-0.3+0.5*beat); play.lean = -0.1*on*beat; return play; }
  if (sit!==undefined) return seated(act,pose,seconds,play);
  const at = (low,back,front) => low+high*(back+(front-back)*swing-low);
  play.right = play.left = mix(rest,mix(pose('chainBack'),pose('chainFront'),at(0.3,0,1)),on);
  play.lean = on*at(0.13,0.06,0.36); play.pitch = -0.1*on*high*swing;
  play.low = { seat:0.592,foot:at(0.42,-0.1,0.7),open:0.1,lift:at(0,0.1,0.28),toes:at(0,-0.75,0.25),part:on };
  return play;
}

// On the way from one act to another: `t` from 0 to 1.
function between({ from,to,t },seconds,sex) {
  const a = from.held ?? perform(from,seconds,sex), b = perform(to,seconds,sex), play = {}, k = eased(t,0,1);
  for (const key of ['busy','lean','yaw','pitch','hunch','loose']) play[key] = (a[key] ?? 0)+((b[key] ?? 0)-(a[key] ?? 0))*k;
  for (const arm of ['right','left']) if (a[arm] || b[arm]) play[arm] = passing(a[arm],b[arm],k);
  // Off the wall or back to it the legs go with the rest, and from one way to lean to another they stand up in between.
  const wall = [a.low?.wall && [a.low,b.low?.wall ? 1-2*k : 1-k],b.low?.wall && [b.low,a.low?.wall ? 2*k-1 : k]].find(w=>w && w[1]>=0); if (wall) play.low = { ...wall[0],part:wall[0].part*wall[1] };
  return play;
}

// The arms that are busy, and where the head turns (yaw, pitch).
// `busy` holds the head still, whoever comes by. `low` bends the legs: the height of the hips in metres (`seat`) or as a part
// of the figure (`hip`), how far ahead the feet are, and how far the knees part.
export function perform(act,seconds,sex) {
  const pose = name => ARMS[name][sex] ?? ARMS[name].male;
  // With a `lamp` in the right hand it stays there, whatever the left one does.
  if (act.does) { const play = perform(act.does,act.at,sex); if (act.lamp) play.right = pose('lamp'); return play; }
  if (typeof act==='object') return act.to ? between(act,seconds,sex) : along(act,pose,seconds);
  const whole = act; act = doing(act);
  const play = { busy:0,lean:0,
    yaw:wander(seconds),pitch:nodding(seconds) };
  if (act==='smoke') {
    const t = seconds%PULL, up = eased(t,2.9,4.2)-eased(t,6.1,7.4);
    play.right = mix(pose('hold'),pose('lips'),up); play.busy = up; play.yaw *= 1-up; play.pitch += (0.05-play.pitch)*up;
  } else if (act==='warm') {
    // Rub for a while, rest, and rub again. The palms lie against each other in the middle of the body, and one slides forward while the other comes back, 6 cm, so neither ever gets into the other.
    const t = seconds%6.6, rub = 0.5*Math.sin(2*Math.PI*2.2*t)*(eased(t,0.2,0.7)-eased(t,3.9,4.6));
    play.right = mix(pose('near'),pose('far'),0.5+rub); play.left = mix(pose('near'),pose('far'),0.5-rub);
    play.hunch = 0.014; play.yaw *= 0.6;
  } else if (act==='talk' || act==='scold') {
    // The arms as recorded, the hands half open.
    for (const side of ['right','left']) play[side] = [...gesture(act,side,seconds),...pose('tell').slice(4)];
    play.pitch += 0.05*Math.sin(5*seconds); play.yaw *= act==='scold' ? 0 : 0.5; if (act==='scold') play.lean = -0.07;
  } else if (act==='wave') {
    const t = seconds%9, up = during(t,1,4.6,0.8);
    play.right = mix(pose('rest'),mix(pose('waveIn'),pose('waveOut'),0.5-0.5*Math.cos(2*Math.PI*1.5*t)),up); play.yaw *= 1-up;
  } else if (act==='watch') {
    const up = during(seconds%13,2,5.4,0.8);
    play.left = mix(pose('rest'),pose('watch'),up); play.busy = up; play.yaw += (0.12-play.yaw)*up; play.pitch += (-0.42-play.pitch)*up;
  } else if (act==='glance') {
    const up = during(seconds,0,LOOK,0.55);
    play.left = mix(pose('rest'),pose('watch'),up); play.busy = up; play.yaw += (0.12-play.yaw)*up; play.pitch += (-0.42-play.pitch)*up;
  } else if (act==='torch') {
    play.right = pose('lamp'); play.loose = 0.3; play.yaw *= 0.4;
  } else if (act==='knock') {
    // `seconds` says how small the pot is, how far his knuckles are out for it, 0 to 1, and whether he holds one at all.
    const { small = 0,hits = 0,holds = 1 } = seconds, rest = pose('rest'), out = mix(pose('besideBig'),pose('besideSmall'),small), on = mix(pose('onBig'),pose('onSmall'),small); play.left = mix(rest,pose('ear'),holds); play.right = mix(rest,mix(out,on,hits),holds); play.pitch = 0.14*holds; play.yaw = -0.1*holds; play.busy = 1; play.lean = 0;
  } else if (act==='tap') {
    // With the ladle on one of the pots or another (`far`, 0 to 1), and up again (`up`). `holds` is how far she has begun with it.
    const { far = 0,up = 1,holds = 1 } = seconds; play.right = mix(pose('rest'),mix(mix(pose('tapOn'),pose('tapOnFar'),far),mix(pose('tapOver'),pose('tapOverFar'),far),up),holds); play.pitch = -0.28*holds; play.yaw = 0; play.busy = 0.6*holds; play.lean = -0.05*holds;
  } else if (act==='close') {
    // `seconds` says between which places his right hand is on its way and how far, how far it goes around with the key, in turns, and how much of it is that.
    const { from = 'over',to = from,k = 0,turns = 0,keys = 0,holds = 1 } = seconds, q = 4*(turns-Math.floor(turns)), i = Math.floor(q)%4, rest = pose('rest'), hand = mix(mix(pose('jar_'+from),pose('jar_'+to),k),pose('jar_over'),to==='waits' || from==='waits' ? 0 : 0.3*Math.sin(Math.PI*k)), round = mix(pose('jar_key'+i),pose('jar_key'+(i+1)%4),q-Math.floor(q));
    play.right = mix(rest,mix(hand,round,keys),holds); play.left = mix(rest,pose('jar_left'),holds); play.lean = -0.55*holds; play.turn = 0.2*holds; play.pitch = -0.42*holds; play.yaw = 0; play.busy = 1;
  } else if (act==='peel') {
    // `seconds` says between which places his right hand is on its way: waiting, over a spot of the crate (`pick`, 0 to 1 each way), over his left hand, or at the apple with the knife, as far down as `low`. `eats` is how much of the way it is to his mouth, and `hangs` how far his left hand is on its way to the nail (`nail`, 0 to 1).
    const { from = 'waits',to = from,k = 0,pick = [0,0],low = 0,eats = 0,left = 1,holds = 1,hangs = 0,nail = 0 } = seconds, rest = pose('rest'), place = name => name==='crate' ? mix(mix(pose('crate_a'),pose('crate_b'),pick[0]),mix(pose('crate_c'),pose('crate_d'),pick[0]),pick[1]) : name==='knife' ? mix(pose('peel_high'),pose('peel_low'),low) : pose(name==='over' ? 'jar_over' : 'jar_waits');
    play.right = mix(rest,mix(mix(place(from),place(to),k),pose('lips'),eats),holds); play.left = mix(rest,mix(pose('peel_left'),mix(pose('hang_a'),pose('hang_b'),nail),hangs),holds*left); play.lean = -0.55*holds*(1-0.5*eats); play.turn = (0.2+0.35*hangs*nail)*holds; play.pitch = (-0.42+0.34*eats)*holds; play.yaw = 0; play.busy = 1;
  } else if (act==='catch') {
    // Something as large as a head, in both hands. `seconds` says how far his arms are shut around it, how far he has it at his right side, over a crate or a pile, how far he holds it out, and how `heavy` it is, each 0 to 1.
    const { shut = 0,side = 0,out = 0,heavy = 0,holds = 1 } = seconds, rest = pose('rest'), both = name => mix(rest,mix(mix(mix(pose('catch_open'),pose('catch_shut'),shut),pose(name),side),pose('catch_out'),out),holds);
    play.right = both('catch_right'); play.left = both('catch_left'); play.lean = -(0.12+0.16*side+0.2*heavy*shut)*holds; play.turn = -0.5*side*holds; play.pitch = (-0.02-0.25*side-0.1*heavy)*holds; play.yaw = 0; play.busy = 1;
  } else if (act==='crunch') {
    // An apple out of his hand: up to his mouth, a bite, and down again.
    const up = eased(seconds,0.1,0.75)-eased(seconds,1.35,CRUNCH); play.right = mix(pose('rest'),pose('lips'),up); play.busy = 0.3*up; play.yaw *= 1-0.7*up;
  } else if (act==='fish') {
    // How deep his hand is in the jar: over it at 0, in the neck at 1, at the bottom at 2. Then what he has got goes to his mouth (`eats`).
    const { deep = 0,holds = 1,eats = 0 } = seconds, rest = pose('rest'); play.right = mix(mix(rest,deep<1 ? mix(pose('pickle_over'),pose('pickle_in'),deep) : mix(pose('pickle_in'),pose('pickle_deep'),deep-1),holds),pose('lips'),eats); play.left = mix(rest,pose('pickle_left'),holds); play.lean = -0.55*holds; play.turn = 0.2*holds; play.pitch = -0.5*holds; play.yaw = 0; play.busy = 1;
  } else if (act==='mend') {
    // `seconds` is where his right hand works, [across, ahead] from between his feet, how far he holds it out for a spanner, how much he looks up, and how he turns the bolt.
    const { at:[x,z],out = 0,looks = 0,turns = 0,down = 1 } = seconds, { xs,zs,lean } = MEND, part = (v,[a,b]) => Math.max(0,Math.min(1,(v-a)/(b-a))), row = j => mix(pose('mend0'+j),pose('mend1'+j),part(x,xs)), rest = pose('rest');
    const works = mix(row(0),row(1),part(z,zs)); works[5] += 0.35*turns; play.right = mix(rest,mix(works,pose('mendOut'),out),down); play.left = mix(rest,pose('mendLeft'),down); play.lean = lean*(1-0.12*looks)*down; play.pitch = (-0.45+0.75*looks)*down; play.yaw = 0.12*x*(1-looks); play.busy = 1;
  } else if (act==='load') {
    // `seconds` is how far the roll has swung to the left. The head goes to the free side.
    const off = Math.max(-1,Math.min(1,seconds/0.55)); play.right = mix(pose('load'),pose(off<0 ? 'loadRight' : 'loadLeft'),Math.abs(off)); play.yaw = 0.06; play.pitch = 0; play.lean = -0.03; play.busy = 0.4;
  } else if (act==='bouquet' || act==='offer') {
    play.left = pose('bottle'); play.loose = 0.25; if (act==='offer') { const from = eased(seconds,0,0.35)-eased(seconds,0.35,0.85), out = eased(seconds,0.4,0.95)-eased(seconds,1.45,2.05); play.right = mix(mix(pose('rest'),pose('pick'),from),pose('hand'),out); play.busy = 0.3; play.yaw *= 0.2; play.pitch *= 0.3; }
  } else if (act==='cornet' || act==='plate') {
    play.left = pose('bottle'); play.loose = 0.25;
  } else if (act==='bite') {
    const up = eased(seconds,BITE.takes,BITE.at)-eased(seconds,BITE.at+0.15,BITE.puts), there = eased(seconds,0.1,0.55)-eased(seconds,1.65,BITE.ends); play.left = pose('bottle'); play.loose = 0.25; play.right = mix(mix(pose('rest'),pose('nip'),there),pose('lips'),up); play.busy = 0.3; play.yaw *= 1-there; play.pitch += (-0.14*(1-up)+0.06*up-play.pitch)*there;
  } else if (act==='spear' || act==='serve') {
    const { grips,taken,back,ends } = SPEAR, at = eased(seconds,0,grips-0.05)-eased(seconds,back,ends), out = eased(seconds,grips,grips+0.55)-eased(seconds,taken+0.05,back); play.right = mix(mix(pose('rest'),pose('pour'),at),pose(act==='spear' ? 'counter' : 'serves'),out); play.busy = 0.5; play.yaw *= 1-at; play.pitch += (-0.25*(at-out)-play.pitch)*at; play.lean = -0.16*out;
  } else if (act==='share') {
    const { has,lays,breaks,out,gone,ends } = SHARE, take = eased(seconds,0.3,0.9)-eased(seconds,has+0.2,lays-0.1), at = eased(seconds,has+0.2,lays-0.1)-eased(seconds,ends-0.6,ends), give = eased(seconds,breaks+0.15,out)-eased(seconds,gone,ends-0.4), pull = during(seconds,lays+0.4,breaks+0.05,0.3); play.left = pose('bottle'); play.loose = 0.25;
    play.right = mix(mix(mix(pose('rest'),pose('nip'),at),pose('hand'),Math.max(take,give)),pose('pick'),0.5*pull); play.busy = 0.5; play.yaw *= 1-at; play.pitch += (-0.3*(at-give)-play.pitch)*Math.max(at,take); play.lean = -0.03*pull;
  } else if (act==='munch') {
    // From the paper to the mouth, and every fourth time the shells go into the pocket.
    const t = seconds%CHEW, up = during(t,0.35,1.75,0.55); play.left = pose('bottle'); play.loose = 0.25; play.right = mix(pose('nip'),Math.floor(seconds/CHEW)%4===3 ? pose('pocket') : pose('lips'),up); play.busy = 0.3*up; play.yaw *= 1-0.7*up; play.pitch += (-0.12-play.pitch)*(1-up)*0.7;
  } else if (act==='reach') {
    // Something over his head, held there for a while.
    const up = eased(seconds,0,0.7)-eased(seconds,2.1,2.8); play.right = mix(pose('rest'),pose('over'),up); play.busy = 0.5; play.yaw *= 1-up; play.pitch = 0.42*up; play.lean = 0.04*up;
  } else if (act==='strew') {
    const from = eased(seconds,0,0.3), back = eased(seconds,0.4,0.72), out = eased(seconds,0.76,1.02), down = eased(seconds,1.3,STREW); play.left = pose('bottle'); play.loose = 0.25; play.right = mix(mix(mix(mix(pose('rest'),pose('nip'),from),pose('gather'),back),pose('fling'),out),pose('rest'),down); play.busy = 0.6; play.yaw *= 0.1; play.pitch = -0.2*(from-down); play.lean = -0.05*(out-down);
  } else if (act==='scoop') {
    const { grips,dips,pours,back,gives,ends } = SCOOP, lap = pose('lap'), at = eased(seconds,0,grips), over = eased(seconds,dips,pours-0.2)-eased(seconds,pours+0.45,back-0.1), done = eased(seconds,back+0.05,gives); play.right = mix(mix(mix(lap,pose('dip'),at),pose('pour'),over),lap,done); play.left = mix(mix(mix(lap,pose('cup'),eased(seconds,0.1,0.8)),pose('hand'),eased(seconds,back-0.2,gives-0.2)),lap,eased(seconds,gives+0.05,ends)); play.busy = 0.7; play.yaw *= 0.15; play.lean = -0.24*(at-over-done); play.pitch = -0.25*(at-eased(seconds,back,gives));
  } else if (act==='take') {
    // The hand goes out for it, and puts it on the chest.
    const out = eased(seconds,0.35,0.95)-eased(seconds,1.35,1.95), to = eased(seconds,1.35,1.95)-eased(seconds,2.4,TAKE); play.right = mix(mix(pose(/^sit/.test(whole) ? 'lap' : 'rest'),pose('hand'),out),pose('pin'),to); if (/^sit/.test(whole)) play.left = pose('lap'); play.yaw *= 1-out; play.pitch += (-0.3-play.pitch)*to;
  } else if (act==='scratch') {
    const t = seconds%11, up = during(t,2,5.2,0.8);
    play.right = mix(pose('rest'),pose('scratch'),up); play.right[4] += 0.16*up*Math.sin(2*Math.PI*3*t); play.pitch += (-0.12-play.pitch)*up; play.yaw *= 1-0.7*up;
  } else if (act==='point') {
    // Straight ahead, with a push now and then, for those who do not believe it.
    const push = during(seconds%2.4,0,1.2,0.5); play.right = mix(pose('point'),pose('tell'),0.35*push); play.busy = 0;
  } else if (act==='seeds') {
    // From the palm to the mouth, one after another.
    const up = during(seconds%2.8,0.7,2.4,0.7);
    play.right = mix(pose('pick'),pose('lips'),up); play.left = pose('cup'); play.busy = 0.6*up; play.yaw *= 1-0.8*up;
  } else if (act==='drink') {
    const up = during(seconds%14,3,7,1.1);
    play.right = mix(pose('bottle'),pose('swig'),up); play.busy = up; play.yaw *= 1-up; play.pitch += (0.3-play.pitch)*up;
  } else if (act==='idle') {
    // Every now and then another habit, by way of hanging hands.
    const k = Math.floor(seconds/17), up = chance(k+70)<0.2 ? 0 : during(seconds%17,0.6,15.8,1.2);
    [play.right,play.left] = STILL[HABITS[Math.floor(HABITS.length*chance(k+110))]].map(name=>mix(pose('rest'),pose(name),up)); play.hunch = 0.008*up;
  } else if (act==='note') {
    // A line, and a look at the queue.
    const up = during(seconds%7.4,2.6,6.8,0.6), t = seconds*9;
    play.right = [...pose('pick')]; play.right[4] += 0.05*(1-up)*Math.sin(t); play.right[5] += 0.04*(1-up)*Math.sin(0.37*t); play.left = pose('cup'); play.busy = 0.7*(1-up);
    play.yaw *= up; play.pitch += (-0.4-play.pitch)*(1-up);
  } else if (act==='bag' || act==='escort') {
    // The weight keeps the arm straight, and most of its swing goes into the bag.
    play.right = pose('carry'); play.loose = 0.35; if (act==='escort') play.left = pose('crook');
  } else if (act==='hooked' || act==='telling') {
    play.right = pose('hook'); if (act==='telling') play.left = mix(pose('rest'),[...gesture('talk','left',seconds),...pose('tell').slice(4)],0.6);
  } else if (STILL[act]) {
    [play.right,play.left] = STILL[act].map(pose);
    if (act==='pockets') play.hunch = 0.012;
    // Down the lines and back up, with a look over the top at whoever comes.
    if (act==='read') { play.busy = 0.5; play.yaw = 0.09*Math.sin(1.3*seconds); play.pitch = -0.3-0.07*Math.sin(0.23*seconds); }
  }
  // Between two pulls the arm rests on the knee.
  if (whole==='squat smoke') { play.right = mix(pose('knee'),pose('lips'),play.busy); play.left = pose('knee'); }
  if (/^squat/.test(whole)) { play.low = { hip:0.33,foot:0.15,open:0.35 }; play.lean = -0.5; }
  // With the back to a wall behind them, the feet away from it. Whoever smokes has a sole against the wall (`back`: how high, how far behind the hips, and the toes). They are never quite still: a little of the recorded sway of whoever waits stays in it.
  if (/^lean/.test(whole)) { play.low = { wall:true,part:0.95,...(act==='smoke' ? { hip:0.945,foot:0.2,open:0.03,back:[0.27,0.05,-1] } : { hip:0.93,foot:0.27,open:0.06 }) }; play.lean = 0.13; play.yaw *= 0.7; }
  if (/^sit/.test(whole)) play.low = { seat:SEAT,foot:0.42,open:0.12 };
  // The seat of a car is low, the feet are out in front on its floor, and the back leans against it, turned a little to the window (DRIVER in world/car-plan.js). A little of the recorded sway of whoever waits stays in it.
  if (act==='car') Object.assign(play,{ low:{ seat:0.515,foot:0.72,open:0.15,lift:0.285 },lean:0.2+0.15*waited('lean',seconds),turn:0.12,roll:0.15*waited('roll',seconds) });
  return play;
}
