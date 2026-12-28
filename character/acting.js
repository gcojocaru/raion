// Keep each neighbour's usual pose, with a second habit now and then.
// A wave, scratch or look at a watch plays once from the beginning (changing in acts.js).
import { express, moodOf } from '../mood.js';

const HABITS = {
  Marcel:['pockets','behind'], Andrei:['watch','pockets'], Galina:['scratch','hips'],
  Ira:['cross','watch'], Lena:['hips','cross'], Iurii:['pockets','warm'],
  Pavel:['watch','behind'], Tamara:['cross','warm'], Vitalik:['scratch','pockets'],
  'Bădia Vasile':['scratch','behind'], 'Tanti Valentina':['hips','behind'], 'Tanti Liuba':['warm','cross']
};
const free = /^(idle|cross|hips|behind|pockets|talk|scold|wave|watch|scratch|warm|point|seeds)$/;
const rest = act => /^(talk|scold|wave|watch|scratch|point)$/.test(act) ? 'stand' : act;

// These three buyers have a seller opposite them. Both take their time from the
// buyer, even when the camera shows only one half of the exchange.
export function bargain(one,all,speaker) {
  const match = /^bazaar-(buys-)?(apples|jeans|cassettes)$/.exec(one.person.id);
  if (!match) return;
  const [,buys,goods] = match, buyer = all.get('bazaar-buys-'+goods), seller = all.get('bazaar-'+goods);
  if (!buyer?.here || !seller?.here || speaker===seller || speaker===buyer) return;
  const t = (buyer.time+({ apples:0,jeans:8,cassettes:14 })[goods])%23;
  if (t>=11) return;
  const other = buys ? seller : buyer;
  const act = buys ? t<3 ? 'point' : t>6 ? goods==='jeans' ? 'scratch' : 'cross' : 'stand'
    : t>3 && t<7 ? 'talk' : undefined;
  return { other,act,listening:buys ? t>3 && t<7 : t<3 };
}

// A silent line gets a single gesture. With a recording the hands stop when
// the voice stops, even if the player leaves the dialogue open.
export function activity(one,saying,exchange,near = false,reaction) {
  const { person,at } = one, base = !person.act || person.act==='stand' ? 'idle' : person.act;
  if (!saying) one.line = undefined;
  // Marcel greets an arrival once. Stay quiet when the player hovers at the edge.
  if (person.name==='Marcel' && base==='wave') {
    if (near && !one.near && !saying && !one.heeds && !one.runs && one.age>=(one.again ?? 0)) {
      one.greet = one.age+4; one.again = one.age+20;
    }
    one.near = near;
    if (saying || !near) one.greet = 0;
  }
  if (one.act || one.runs || !free.test(base)) return one.act ?? base;
  if (at.speed) return at.round ? 'stand' : base;
  if (saying) {
    const line = saying.line ?? saying.tone ?? true;
    if (one.line!==line) { one.line = line; one.began = one.age; }
    const [smile,brow] = moodOf(saying.tone) ?? [0,0];
    if (saying.listening || !(saying.lips || (!saying.voiced && one.age-one.began<3.4))) return rest(base);
    if (brow>0.6) return 'scold';
    if (smile<0 || base==='cross' && !smile) return 'cross';
    return 'talk';
  }
  if (one.heeds) return rest(base);
  if (exchange) return exchange.act ?? rest(base);
  if (reaction?.act && base!=='seeds') return reaction.act;
  if (person.id?.startsWith('bazaar-buys-')) return 'stand';
  if (one.greet>one.age) return 'wave';
  if (at.occupation) return at.occupation;
  const habits = HABITS[person.name] ?? HABITS[person.name?.split(/[, ]/)[0]];
  if (!habits) return base;
  const period = 15+person.name.length%7, cycle = Math.floor(one.age/period);
  const habit = habits[cycle%habits.length];
  if (one.age%period < 5) return habit;
  return /^(wave|watch|scratch)$/.test(base) ? 'stand' : base;
}

// The hero's spoken reply eases back into listening. Other tasks (sitting,
// holding a bag, keeping warm) can still take precedence over the hands.
export function reply(mine,delta,sound,tone,happy = 0,answering = false,hearing) {
  const says = answering || sound.speaking==='me';
  const face = express(mine,delta,says ? { tone,lips:sound.mouth(true) } : hearing && { listening:hearing,heard:hearing.tone });
  mine.hands = Math.min(1,Math.max(0,(mine.hands ?? 0)+(says ? delta : -delta)/0.55));
  const hands = mine.hands ? { from:'stand',to:'talk',t:mine.hands } : null;
  if (!says) {
    if (Math.abs(face.focus)<0.01) face.focus = undefined;
    face.smile += happy*(1-mine.hands);
  }
  return { face,hands,says };
}

// The coarsest figures only need a new pose about 15 times per second.
// Root motion, collisions and story time still run every frame. Stagger the
// work by age and flush any remainder immediately on coming into focus.
export function poseTime(one,delta,distant) {
  const dt = (one.pending ?? 0)+delta;
  // Don't miss a tick when the last frame ended a rounding error short of it.
  const tick = one.age*15+1e-6;
  if (distant && Math.floor(tick)===Math.floor(tick-delta*15)) {
    one.pending = dt; return 0;
  }
  one.pending = 0; return dt;
}
