// Small things to find in the yard and at home. No errand leads to them and nobody asks for them. What one finds is a line to read, and the
// journal counts it. `at` is where one stands about, `y` the height of the floor there, `does` what F offers. Every next F
// brings the next line of `says`, and tools/voice-finds.mjs gives it a voice. `sound` is one of the sounds in world/sound.js, or one for each line,
// `play` what moves then (world/play.js), `bath` what runs then (world/bathroom.js), and `wait` how many seconds that is louder than the hero.
import places from './world/places.js';
import { PLAYABLE } from './chapter.js';
import { ENTRY, BASE, RISE, FLOOR, BACK, HALF, FLIGHT } from './world/stair-plan.js';
import { STOP } from './world/timetable.js';
import { posterAt, bathAt, drowsyAt } from './world/flat-plan.js';

const prop = kind => { const { x,z } = places.props.find(p=>p.kind===kind) ?? { x:NaN,z:NaN }; return [x,z]; };
// The doors around the three landings. 79 is home, so it opens by itself (main.js).
const RING = { 73:'„Dacă-i iar poșta, nu-s eu!”',74:'Liniște. După ușă stă cineva, tăt în liniște.',75:'„Cine-i?” – „Eu.” – „Nu, eu îs aici. Tu cine ești?”',76:'Miroase a zeamă. Nu deschide nimeni, că atunci trebuie s-o împartă.',
  77:'„Nu cumpăr nică!” Nici n-ai apucat să vinzi.',78:'„Pensia?” – „Nu.” – „Atunci nu-s acasă.”',80:'Îs în Italia din primăvară. Sună frumos, a gol.',81:'Un cîine. După voce, mare. După cum fuge de la ușă, mic.',
  82:'Cineva se uită în glazok. Te uiți și tu. Remiză.',83:'„La voi îi lumină?” – „Îi.” – „Atunci numai la mine nu-i.”',84:'Soneria nu merge. Bați în ușă. Nici ușa nu merge.' };
// Whose voice answers behind a door (people of world/places.js), and how. Number 81 is a dog, and the bell of 84 is dead.
export const BEHIND = { 73:['Iurii','irritated, shouting through a closed door'],75:['Tanti Liuba','suspicious, through a closed door'],77:['Bădia Vasile','annoyed, shouting through a closed door'],78:['Moș Grigore','hopeful, then flat'],83:['Natașa','worried, through a closed door'],79:['Tanti Liuba','impatient, shouting through a closed door'] };
const doors = Object.entries(RING).map(([flat,says])=>{
  const n = flat-73, [dx,dz] = [[-HALF,-8.15],[-1.02,-BACK],[1.02,-BACK],[HALF,-8.15]][n%4];
  return { id:'doors',does:`sună la ${flat}`,at:[ENTRY.x+dx,ENTRY.z+dz],y:BASE+RISE+FLOOR*Math.floor(n/4),reach:0.85,sound:{ 81:'bark',84:'knock' }[flat] ?? 'bell',door:flat,says:[says] };
});

const SPOTS = [
  { id:'mailbox',does:'uită-te în cutia ta',at:[ENTRY.x+1.35,ENTRY.z+FLIGHT.start+0.3],y:BASE,reach:0.95,says:['79. Nici ușă, nici scrisori. Numai scrum.','Măcar facturile au ars primele.'] },
  ...doors,
  { id:'notices',does:'citește anunțurile',at:[38.6,18.25],reach:1.3,says:['„Schimb pianină «Octombrie Roșu» pe sobă. Urgent.” Pianina îi din lemn. Omu’ încă nu s-a gîndit la asta.','„Duc colete la Moscova. Plec luni.” Hîrtia-i galbenă de cîte luni au fost.','„Cumpăr păr, plătesc pe loc.” Îți pui mîna pe cap. Rămîne la tine.'] },
  { id:'birch',does:'citește ce-i pe scoarță',at:[13.5,8],reach:1.1,says:['„Sandu, 7 B, 1974.” Mai jos, mai proaspăt: „tăt aici”.','Strîmb. Da’ nici o creangă ruptă.'] },
  { id:'trolley',does:'urcă',at:[STOP-0.4,44.6],reach:2.2,when:now=>now.trolley?.[1]===0,says:['„Pîn’ la Centru!” Te uiți la troleibuz, troleibuzu’ la tine. Nu azi.','Șoferu’ deja îți face cu mîna. Ca lu’ Andrei.','„Luni?” întreabă șoferu’. Va să zică, îl știe pe Vitalik.'] },
  { id:'swings',does:'dă-te în scrînciob',at:prop('swings'),reach:1.4,play:'swings',says:['Scîrțîie ca poarta de-acasă, din sat. Numai că aici nu iese nimeni să vadă cine-i.','Tamara se uită urît. Mai avea opt minute de liniște.'] },
  { id:'carpet',does:'bate covoru’',at:prop('carpet'),reach:1.3,play:'carpet',says:['Praf de pe vremea lu’ Brejnev. Nu-l respira tăt, lasă și la alții.','Dai mai tare. Covoru’ tace. Vecinii nu.'] }
];
// The posters over the bed, by their ids in world/flat-plan.js.
export const PINUPS = {
  bruce:{ id:'bruce',does:'fă ca Bruce Lee',sound:[null,'kick','pipe'],says:['Întîi privirea. L-ai văzut de șaișpe ori la videosalon. Acolo vorbea răgușit și pe nas.','„Uaaa!” Peretele-i din beton. Piciorul nu.','„Uaaa!” De jos bate cineva în calorifer. Atîta respect.'] },
  nirvana:{ id:'nirvana',does:'cîntă cu Nirvana',sound:[null,'strum'],says:['A murit anu’ trecut, la douăzeci și șapte. La noi la vîrsta asta abia te lasă mama fără căciulă.','Avea bani, slavă și America, și tăt i-a fost urît. Tu măcar știi de ce ți-i urît.'] },
  boys:{ id:'boys',does:'uită-te la băieți',says:['L-ai pus ca să le placă la fete. Fete n-au venit. Băieții au rămas.','Pantaloni din folie. La noi cu așa ceva se învelește peretele după calorifer.'] }
};
export const pinupAt = (who,yaw,carpet) => PINUPS[posterAt(who,yaw,carpet)?.id] ?? null;

// What somebody who lived here before left on the frame of the kitchen door.
export const HEIGHTS = { id:'heights',does:'uită-te la semnele de pe toc',says:['Ori scădea omu’, ori creștea casa.','Și la noi acasă îs pe toc. Numai că la noi urcă.'] };

// What one does in the bathroom, by where it is done (world/flat-plan.js), and world/bathroom.js moves the water. `back` is for whoever does not aim: one pees where one looks.
export const BATHROOM = {
  toilet:{ id:'pee',does:'fă pipi',bath:'pee',says:['Of. Aici se gîndește cel mai bine. Nimeni nu te întreabă nică.','Ia uite, colacu’ l-ai ridicat. Cineva te-a crescut bine.','De la etaju’ patru se aude la fel. Ce să-i faci, blocu’ îi o familie.'],back:'Ei, pe lîngă! Cîrpa-i sub vană, și tu știi asta.' },
  flush:{ id:'flush',does:'trage apa',bath:'flush',sound:'flush',wait:2.4,says:['Măi, vuiește ca Nistru’ primăvara. Amu știe tăt blocu’.','Apă rece îi? Îi. Va să zică, astăzi ești om bogat.'] },
  basin:{ id:'tap',does:'deschide apa rece',bath:'tap',wait:1.6,says:['Tușește, scuipă ruginiu… Hai, măi, adu-ți aminte că ești apă.','Mda. Te uiți în oglindă, și oglinda se uită în altă parte.'] },
  tub:{ id:'tub',does:'deschide apa caldă',sound:'groan',wait:2.8,says:['Apă caldă? Din mai n-a mai fost. Robinetu’ roșu îi așa, pentru frumusețe.','Gem țevile. Lasă, te speli cu ceainicu’, ca tătă lumea.'] },
  news:{ id:'news',does:'citește ziaru’',sound:'paper',says:['Ia să vedem ce-a zis președintele… Da’ cui a zis, îi pe altă bucată.','Pe verso îi horoscopu’: „Săptămîna asta vă așteaptă o ușurare.” Măi, nu minte.'] }
};
// While something is in the toilet, that comes first.
export const washAt = (who,yaw,dirty) => { const id = bathAt(who,yaw)?.id; return BATHROOM[id==='toilet' && dirty ? 'flush' : id] ?? null; };

// The radio of Pavel Ivanovici, on its table at home (main.js). It is not one of the small finds, but what one thinks of it is voiced like them.
export const RADIO = { put:{ does:'pune radiou’ pe masă' },off:{ does:'stinge radiou’' },next:{ does:'alt post' },
  on:{ does:'dă drumu’ la radio',says:['„Pînă duminică, fără precipitații.” Genunchii lu’ tanti Liuba zic altfel.','„Leul este stabil.” Corpu’ care stă, tăt stă.'],lost:'Vals. Același ca la vecinii de la întîi. Amu-i stereo.' } };

// Before dawn, in a chapter that begins `asleep`: not small finds either, because the first chapter does not have them. The bed and the clock are only offered until somebody opens the door.
export const DROWSY = {
  bed:{ id:'bed',does:'culcă-te la loc',says:['Încă cinci minute. Numai că soneria nu le are.','Perna-i încă caldă. Ea măcar nu te cheamă nicăieri.'] },
  clock:{ id:'clock',does:'uită-te la ceas',says:['Cinci. Va să zică, există și cinci dimineața, nu numai seara.','Te uiți iar. Tăt cinci. Nici ceasu’ nu s-a trezit.'] },
  calendar:{ id:'calendar',does:'rupe foaia',sound:['paper'],says:['Calendaru’ a rămas la luni, treișpe. Rupi opt zile deodată. Așa trec ele, cînd nu te uiți.','Douăzeci și unu, marți. Marțea nu se începe nică. Decît rîndu’.'] }
};
// Each says what it has once and is then left alone. Once the page is torn off there is only the date to look at.
export function drowsy(who,yaw,pitch,found,ringing) {
  const id = drowsyAt(who,yaw,pitch), one = DROWSY[id], times = found[id] ?? 0; if (!one || times>=one.says.length || !ringing && id!=='calendar') return null;
  return id==='calendar' && times ? LOOK : one;
}
const LOOK = { ...DROWSY.calendar,does:'uită-te la dată' };
// Whoever rings gives up on the bell: what is heard through the hero's own door, and after how many seconds.
export const SHOUTS = [[14,'„Știu că ești acasă! N-ai unde fi!”'],[34,'„Dormi, da? Te aud eu că dormi!”']];

// These two come by themselves: the light goes out, and one has stood about for a minute.
export const BLACKOUT = { id:'blackout',says:['S-a stins. Tăt blocu’ a zis același cuvînt deodată.'],back:'S-a dat lumina! Undeva, la etaju’ patru, un copil strigă „ura”.' };
export const IDLE = { id:'idle',says:['Ai stat un minut întreg și n-ai făcut nică. Sandu ar fi mîndru.','Iar ai stat. Corpu’ care stă, tăt stă.'] };

export const SNOW = 'Ninge. Genunchii lu’ tanti Liuba iar n-au mințit.';

export const FINDS = [...SPOTS,...Object.values(PINUPS),HEIGHTS,...Object.values(BATHROOM),BLACKOUT,IDLE], EGGS = new Set(FINDS.map(e=>e.id)).size;
// How many of them somebody has found, in words, or nothing while there is none.
export const count = found => FINDS.filter((e,i)=>found[e.id] && FINDS.findIndex(o=>o.id===e.id)===i).length;
export const tally = found => { const n = count(found); return n ? `${n} din ${EGGS}` : ''; };
// The nearest one within reach. `now` is the yard at this moment, for those that come and go.
export function eggAt({ x,z,height = 0 },now) {
  let best = null, reach = Infinity;
  for (const e of SPOTS) { const d = Math.hypot(e.at[0]-x,e.at[1]-z); if (d<e.reach && d<reach && Math.abs(height-(e.y ?? 0))<0.3 && (!e.when || e.when(now))) { best = e; reach = d; } }
  return best;
}

// What is heard of a text: [who, what they say]. Behind a door the quotes go back and forth and the neighbour begins. All the rest is
// the hero ('me'), thinking.
export function heard(says,door) {
  if (!door) return [['me',says]];
  let turn = 0; return [...says.matchAll(/„([^”]*)”|[^„”]+/g)].map(([all,quote])=>[quote!==undefined && turn++%2===0 ? door : 'me',(quote ?? all).trim()]).filter(([,text])=>/\p{L}/u.test(text));
}
// Everything there is to voice.
export const ALOUD = [...FINDS.flatMap(e=>[...e.says,...(e.back ? [e.back] : [])].flatMap(says=>heard(says,e.door))),...[...RADIO.on.says,RADIO.on.lost].flatMap(says=>heard(says)),...heard(SNOW),...Object.values(DROWSY).flatMap(e=>e.says).flatMap(says=>heard(says)),...SHOUTS.flatMap(([,says])=>heard(says,79)),...PLAYABLE.flatMap(c=>[...c.letter.map(l=>l.says),...Object.values(c.thinks ?? {})]).flatMap(says=>heard(says))];
