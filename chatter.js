// What the neighbours say to each other while one passes, each exchange once. `who` are the two, by their id in world/places.js, and `if` is a condition like in a talk (talk.js);
// `gone` is somebody who must have left first. A line is [which of the two, what they say, how the voice says it]. `npm run voices` records what has no sound yet, and until then only the words are seen.
import { holds } from './talk.js';

export const CHATTER = [
  { id:'flowers',apart:3,who:['5','6'],lines:[[0,'…și-a venit cu flori! De la piață! În noiembrie!','gossiping, excited'],[1,'Crizanteme?','exhales smoke, deadpan'],[0,'Da…','surprised, slowly'],[1,'Fată, acelea-s pentru cimitir.','deadpan']] },
  { id:'gum',apart:3,who:['6','7'],if:'ira_told',gone:'5',lines:[[0,'Ți-am zis să nu-i spui lu’ Ira.','annoyed, lowering her voice'],[1,'Eu n-am zis. Eu mestecam.','calm, chewing'],[0,'Cu gura plină se aude și mai tare.','dry']] },
  { id:'volga',who:['17','16'],lines:[[0,'Într-un an, la Moscova, îmi iau Volgă.','proud, cheerful'],[1,'Da’ benzină?','lazy, mumbling'],[0,'Acolo este.','confident, proud'],[1,'Atunci adă și mie. O butîlcă.','lazy, deadpan']] },
  // The car stands only until its key is back.
  { id:'car',who:['4','2'],if:'!key_back',lines:[[0,'Vasile, da’ mașina asta îmblă sau șede?','teasing, calling out'],[1,'Unșpe ani a îmblat. Amu șede.','grumbling, matter-of-fact'],[0,'Ferice de dînsa.','tired, wistful']] },
  { id:'soap',who:['11','10'],lines:[[0,'Da’ de ce miroși a săpun de rufe?','curious, teasing'],[1,'Așa miros eu.','defensive'],[0,'Da’ sîmbătă nu miroseai.','teasing'],[1,'Sîmbătă era apă caldă.','sheepish']] },
  { id:'oil',who:['34','26'],if:'!eight',lines:[[0,'Da’ oloi de care aduc?','curious'],[1,'De care este.','matter-of-fact'],[0,'Da’ dacă nu este?','worried'],[1,'Atunci de acela.','matter-of-fact']] },
  { id:'moscow',who:['28','27'],if:'!eight',lines:[[0,'Da’ tu luni nu plecai la Moscova?','sarcastic'],[1,'Plecam. Da’ rîndu’ cui îl las?','defensive, amused']] }
];
// How near one has to come before they begin, how far their words reach, and how far apart the two may stand, in metres. Then, in seconds, how long it is quiet after an exchange and how long an interrupted one can still go on.
const NEAR = 11, REACH = 16, APART = 10, REST = 6, LOST = 30;
// How long a line stays at least, enough to read it.
export const linger = text => 1.4+0.055*text.length;
const apart = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);

// `find` gives a neighbour by id, `heard` and `keep` know which exchanges are over, `files` has the recording of 'name: text', and `say` plays it where they stand and answers with a promise for its end.
export function createChatter({ find,story,heard,keep,files,say,prepare }) {
  let now = null, rest = 0, near = false;
  const pair = ({ who }) => who.map(find);
  const fits = chat => { const [a,b] = pair(chat); return !!(a?.here && b?.here && !(chat.gone && find(chat.gone)?.here) && holds(chat.if,story) && apart(a.at,b.at)<(chat.apart ?? APART)); };
  const far = (chat,to) => Math.min(...pair(chat).map(one=>apart(one.at,to)));
  const fileOf = (chat,[who,text]) => files[find(chat.who[who]).person.name+': '+text];
  // While they talk they look at each other (folk.js).
  const face = (chat,on) => { const [a,b] = pair(chat); if (a) a.heeds = on ? b : null; if (b) b.heeds = on ? a : null; };
  function speak() {
    const line = now.chat.lines[now.n], file = fileOf(now.chat,line), turn = now.turn = {}; Object.assign(now,{ left:linger(line[1]),sounds:!!file,cut:0 });
    if (file) { const over = () => { if (now?.turn===turn) now.sounds = false; }; say(file,find(now.chat.who[line[0]]).at).then(over,over); }
  }
  function stop() { if (now) face(now.chat,false); now = null; near = false; }
  // `free` is whether nothing else is going on, and `at` where the player is.
  function step(delta,free,at) {
    rest -= delta;
    if (now) {
      if (!fits(now.chat) || now.cut>LOST) { stop(); rest = REST; return; }
      near = far(now.chat,at)<REACH;
      if (!free) { now.cut += delta; return; }
      // Whoever was cut short says it again, unless it was as good as over.
      if (now.cut) { if (now.left>0.5) return speak(); now.cut = 0; now.sounds = false; }
      if ((now.left -= delta)>0 || now.sounds) return;
      if (++now.n<now.chat.lines.length) speak(); else { stop(); rest = REST; }
    } else if (free && rest<=0) {
      const chat = CHATTER.filter(c=>!heard(c.id) && fits(c) && far(c,at)<NEAR).sort((a,b)=>far(a,at)-far(b,at))[0]; if (!chat) return;
      keep(chat.id); prepare(chat.lines.map(line=>fileOf(chat,line)).filter(Boolean)); now = { chat,n:0,cut:0 }; near = true; face(chat,true); speak();
    }
  }
  const line = () => now && !now.cut ? now.chat.lines[now.n] : null;
  // Share a turn between speaker and listener, but give the voice only to
  // the speaker. An interrupted exchange stays quiet on both sides.
  function part(id,sound) {
    const l = line();
    if (!l) return null;
    const [whose,,tone] = l;
    if (now.chat.who[whose]===id) return { line:l,tone,lips:sound.mouth() };
    if (now.chat.who[1-whose]===id) return { listening:l,heard:tone };
    return null;
  }
  return { step,stop,part,
    // The words, for as long as one is near enough to hear them.
    get says() { const l = line(); return l && near ? `${find(now.chat.who[l[0]]).person.name.split(',')[0]}: „${l[1]}”` : ''; },
    // How somebody is saying something right now, or null when they are not.
    tone:id => { const l = line(); return l && now.chat.who[l[0]]===id ? l[2] : null; } };
}
