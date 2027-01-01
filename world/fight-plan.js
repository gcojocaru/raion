// The rules of a fight in the basement (../subsol-page.js), without a picture: who may do what when, what lands, and what it does. Positions in metres on the floor, `yaw` as in three.js, so that somebody looks along (-sin yaw, -cos yaw).
export const RING = 2.35, NEAR = 0.86, COUNT = 0.85;
// `low` ones go to the body: they get under a raised guard, take the breath away (`drains`), and whoever throws one has his own head open meanwhile.
// `upper` comes from below, and only as an answer: whoever slipped or stopped a punch throws it instead of the hook, and it sets off sooner. Later opponents end a combination with it.
// `wind` until the fist sets off, `hit` on its way, `back` until the guard is up again, in seconds.
export const MOVES = {
  jab:{ hand:'left',wind:0.1,hit:0.09,back:0.16,reach:1.22,hurts:5,costs:0.08,push:0.1 },
  cross:{ hand:'right',wind:0.14,hit:0.1,back:0.24,reach:1.26,hurts:8,costs:0.13,push:0.18 },
  hook:{ hand:'right',wind:0.4,hit:0.13,back:0.42,reach:1.2,hurts:18,costs:0.28,push:0.42,heavy:true },
  upper:{ hand:'left',wind:0.28,hit:0.12,back:0.46,reach:1.2,hurts:13,costs:0.3,push:0.3,heavy:true,rises:true },
  dig:{ hand:'left',wind:0.12,hit:0.1,back:0.18,reach:1.16,hurts:3.5,costs:0.09,push:0.05,low:true,drains:0.15 },
  rib:{ hand:'right',wind:0.4,hit:0.12,back:0.42,reach:1.14,hurts:12,costs:0.26,push:0.25,heavy:true,low:true,drains:0.4 },
  fake:{ hand:'right',wind:0.34,hit:0.01,back:0.12,reach:0,hurts:0,costs:0.02,push:0 }
};
const soft = t => t*t*(3-2*t);
// The warning, damage and recorded fist all reach their target together.
export const contactAt = ({ wind,move }) => wind+move.hit*0.6;
// Which step of a recorded punch (../character/recorded-box.js) belongs to a moment of a punch here. Whoever winds up longer than the boxer in the recording does it more slowly.
export function stepOf({ go,hit,steps },{ t,wind,move }) {
  const contact = contactAt({ wind,move }), start = contact-move.hit;
  if (t<start) return 1+(go-1)*soft(t/start);
  if (t<contact) return go+(hit-go)*(t-start)/move.hit;
  if (t<=wind+move.hit) return hit;
  return Math.min(steps-2,hit+(steps-2-hit)*(t-wind-move.hit)/(1.25*move.back));
}
// How tired somebody is, `worn` from 0 to 1, only goes up while a fight lasts: by what a punch costs, by a blow to the head as much as it takes of him, by one to the belly, and whenever his breath runs out. Suflu keeps it down.
// Whoever is all in gets that much less breath, steps and swings that much slower, and an opponent sees that much less of what comes. How it looks is in ../boxer.js.
export const WORN = { punch:0.075,head:0.2,belly:0.18,spent:0.04,breath:0.4,pace:0.28,swing:0.22,eyes:0.4 };
export const DODGE = { long:0.42,from:0.03,to:0.32,cool:0.16 }, PARRY = 0.18, RISING = 1.3, SPARE = 0.2;
const clamp = (v,a,b) => Math.max(a,Math.min(b,v)), wrap = a => Math.atan2(Math.sin(a),Math.cos(a));

// The raions, in the order in which one gets there. Each has a place of its own (../subsol-place.js), and `lei` is the most that Marcel takes on one fight there.
export const RAIONS = [
  { id:'subsol',name:'Subsol',lei:100,intro:['Vineri seara, sub scara doi. Covoarele îs de la tanti Valentina, și ea încă nu știe.','Prima regulă: nu spui la nime. Marcel o spus numai la vreo patruzeci.'] },
  { id:'macara',name:'La Macara',lei:250,intro:['Cu șapte, pînă la capăt. Aicea macaraua stă din nouăzeci și unu, și băieții de pe șantier tot.','Covoarele o rămas acasă. Aicea ringu’ îi din cauciucuri, și cine cade, cade pe asfalt.'] },
  { id:'bazar',name:'Bazar',lei:500,intro:['După șase, cînd se strîng tarabele. Cine n-o vîndut nimic toată ziua are cu ce se bate.','Pe jos îs cutii de banane, desfăcute. Marcel zice că-i ring de import.'] },
  { id:'casa',name:'Casa de Cultură',lei:1000,intro:['Discoteca s-o oprit pentru o jumate de oră. DJ-u’ o zis că îi pană, da’ n-o fost.','Parchet, lumini, și toți se uită. Aista-i ultimu’ raion.'] }
];
// `reads`: after how many heavy ones out of nowhere he waits for the next. Vadic never learns. `long` is how much further than others he reaches, `slips` how often he is not there when a quick one comes, `wary` how many quick ones in a row it takes until he answers (3 if it is not said), `asks` what the third mark is for (fight-notes.js), and how much of it, `bored` how often the same combination works on him before he knows its end, and `wakes` how much quicker he gets once he has been on the floor.
export const FOES = [
  { id:'vadic',raion:'subsol',name:'Vadic „Taison”',asks:['slips',3],swings:true,odds:2,hp:95,power:1.05,pace:1.55,tell:0.5,rest:[0.9,1.9],guard:0.25,punish:0.6,answers:['hook'],ups:1,breath:0.7,likes:[['hook'],['jab','jab'],['jab','hook'],['hook','hook']],
    hint:'Dă larg și obosește repede. Ferește-te, și dă cînd gîfîie.',lines:{ start:'Eu îs Taison! Tăt raionu’ știe!',miss:['Asta o fost de probă!','Stai pe loc, măi!'],hit:['Vot! Vot așa!'],hurt:['Nu m-o durut!','Aista nu se pune!'],down:'Stai! Mi s-o dezlegat șiretu’!',lost:'Și Taison o pierdut o dată…',won:'Ce v-am zis? Taison!' } },
  { id:'vitalik',raion:'subsol',name:'Vitalik',asks:['row',4],odds:2,hp:120,power:1.2,pace:1.7,tell:0.4,rest:[0.4,1.1],guard:0.4,punish:0.8,answers:['cross','jab'],ups:1,breath:1,reads:3,likes:[['fake','jab','cross'],['jab','cross'],['fake','hook'],['jab','fake','cross'],['cross']],
    hint:'Te sperie cu mîna goală. Nu te grăbi să te ferești.',lines:{ start:'Hai repede, că luni plec la Moscova.',miss:['Fugi bine, măi!'],hit:['La stroikă tot așa se bate!'],hurt:['Oi!','Bine ai dat!'],fake:['Îhî! Te-ai speriat!','Hop!'],down:'Un minut. Mă odihnesc oleacă.',lost:'Amu chiar că plec.',won:'Luni! Luni plec, gata!' } },
  { id:'sandu',raion:'subsol',name:'Sandu',asks:['uppers',2],odds:3,hp:130,power:1.3,pace:1.35,tell:0.42,rest:[0.6,1.3],guard:0.92,punish:0.7,answers:['jab','cross'],shell:true,ups:1,breath:1.25,reads:2,likes:[['cross'],['jab','cross'],['jab','jab','cross'],['hook']],
    hint:'Stă închis ca un garaj. Dă greu, ori prinde-l cînd dă el.',lines:{ start:'Eu nu mă grăbesc. Eu aștept.',miss:['Îi strîmb.'],hit:['Strîns bine.'],hurt:['Iaca o scăpat.'],block:['Închis!','Îi lacăt.'],down:'Îmi trebuie cheia de treisprezece…',lost:'Gata. S-o deschis.',won:'Vezi? Trebuie răbdare.' } },
  { id:'jora',raion:'subsol',name:'Jora „Dulapu’”',asks:['slips',4],swings:true,odds:4,hp:182,power:1.6,pace:1,tell:0.62,rest:[0.9,1.8],guard:0.25,punish:0.65,answers:['hook'],armour:true,ups:1,breath:1.2,reads:2,likes:[['hook'],['cross','hook'],['cross'],['hook','cross']],
    hint:'Cînd dă el, nu-l oprești. Te ferești, și dai după aceea.',lines:{ start:'Mă scuzi din timp.',miss:['Bine că n-am nimerit.'],hit:['Scuză!','Nu te-o durut?','Vai. Scuză.'],hurt:['Îi normal.','Nu-i nimic.'],down:'Cald îi aicea jos.',lost:'Mulțumesc. Amu poate dorm.',won:'Să-ți aduc niște apă?' } },
  { id:'grisa',raion:'macara',name:'Grișa „Betoniera”',asks:['air',1],swings:true,odds:2,hp:202,power:1.55,pace:1.15,tell:0.5,rest:[0.6,1.4],guard:0.4,punish:0.65,answers:['rib'],reads:2,wary:3,bored:3,ups:1,breath:1.5,likes:[['rib'],['dig','upper'],['dig','rib'],['hook']],
    hint:'Dă la burtă, și garda sus nu te ajută. Ferește-te, ori dă tu primu’.',lines:{ start:'Betonu’ s-o terminat în nouăzeci și unu. Eu nu.',miss:['O turnat pe alături…'],hit:['Vibrat și gata!','Asta-i marca trei sute!'],hurt:['Îi întărit deja.'],down:'Stau oleacă, să mă prind.',lost:'Bun beton ai.',won:'Se usucă în douăzeci și opt de zile.' } },
  { id:'slavic',raion:'macara',name:'Slavic „Stîlpu’”',asks:['belly',6],odds:2,hp:185,power:1.45,pace:1.5,tell:0.42,rest:[0.5,1.2],guard:0.5,punish:0.75,answers:['jab','cross'],reads:2,long:0.16,wary:3,bored:3,ups:1,breath:1.1,likes:[['jab'],['jab','cross'],['jab','jab'],['cross'],['jab','jab','cross']],
    hint:'Are mîna lungă. Intră pe sub ea și dă la coaste.',lines:{ start:'De sus te văd tăt.',miss:['Te-ai aplecat? Nu-i cinstit.'],hit:['De la etaju’ doi!'],hurt:['Pînă ajunge durerea la mine, mai durează.'],down:'Aicea jos îi altă vreme.',lost:'Amu numa’ macaraua mă mai scoală.',won:'Nu-i nimic. Mai crești.' } },
  { id:'prorab',raion:'macara',name:'Ion „Prorabu’”',asks:['belly',8],odds:3,hp:190,power:1.45,pace:1.3,tell:0.42,rest:[0.6,1.2],guard:0.92,punish:0.75,answers:['dig','cross'],shell:true,reads:2,wakes:0.8,wary:2,bored:2,ups:1,breath:1.35,likes:[['cross'],['jab','cross'],['dig','cross'],['rib'],['jab','dig','hook']],
    hint:'Sus îi zid. Dă la burtă pînă lasă garda, și atuncea dă sus.',lines:{ start:'Semnează aicea, că ți-am făcut instructaju’.',miss:['Asta n-o fost în proiect.'],hit:['Obiect primit!','Semnat!'],hurt:['Scriu act!'],block:['Șantieru’ îi închis.','Fără cască nu intri.'],down:'Pauză de masă.',lost:'Bine. Dau obiectu’ în folosință.',won:'Vii mîine la șapte. Cu lopata.' } },
  { id:'costea',raion:'bazar',name:'Costea „Cîntaru’”',asks:['parries',2],odds:2,hp:205,power:1.55,pace:1.65,tell:0.38,rest:[0.4,1],guard:0.5,punish:0.8,answers:['jab','rib'],reads:2,wary:3,bored:2,ups:1,breath:1.2,likes:[['fake','rib'],['fake','jab','cross'],['jab','fake','hook'],['fake','dig','cross'],['jab','cross']],
    hint:'Cîntărește strîmb: arată una, și dă alta. Uită-te la mînă, nu la el.',lines:{ start:'Un kil de pumni? Pun și oleacă peste.',miss:['Asta o fost tara.'],hit:['Două sute de grame în plus!'],hurt:['Măi, da’ greu mai ești!'],fake:['Ai văzut? Și nu era nimic.','Cîntaru’ îi bun, ochii îs de vină.'],down:'Stai, că mi s-o stricat arcu’.',lost:'Amu o ieșit drept.',won:'Rest nu dau.' } },
  { id:'rudic',raion:'bazar',name:'Rudic „Valuta”',asks:['uppers',3],odds:3,hp:215,power:1.75,pace:1.8,tell:0.38,rest:[0.7,1.5],guard:0.3,punish:0.9,answers:['cross','hook'],reads:1,slips:0.45,wary:3,bored:2,ups:1,breath:1.2,likes:[['cross'],['jab','cross'],['dig','cross'],['jab','jab','hook']],
    hint:'Fuge de pumnii repezi. Lasă-l să dea el, și răspunde.',lines:{ start:'Dolari? Mărci? Ori numa’ te uiți?',miss:['Cursu’ s-o schimbat.','Ai întîrziat, frate.'],hit:['Comisionu’!'],hurt:['Asta-i falsă!'],down:'Închis zece minute.',lost:'Iaca, am vîndut ieftin.',won:'La mine cursu’ îi totdeauna bun.' } },
  { id:'petrica',raion:'bazar',name:'Petrică „Hamalu’”',asks:['belly',8],swings:true,odds:3,hp:300,power:2,pace:1.1,tell:0.55,rest:[0.7,1.5],guard:0.25,punish:0.6,answers:['hook'],armour:true,reads:1,wary:3,bored:2,ups:1,breath:0.95,likes:[['hook'],['rib'],['cross','rib'],['dig','hook'],['hook','hook']],
    hint:'Cară saci din șapte dimineața. La burtă obosește repede.',lines:{ start:'Repede, că am un vagon de barabule.',miss:['La o parte, că nu văd!'],hit:['Așa se pune sacu’.'],hurt:['Sacu’ îi mai greu.'],down:'Mă așez și eu o dată pe ziua de azi.',lost:'Bravo. Vii mîine la descărcat?',won:'Te duc eu acasă. Pe umăr.' } },
  { id:'edik',raion:'casa',name:'Edik „Disco”',asks:['slips',5],odds:3,hp:205,power:1.6,pace:1.95,tell:0.36,rest:[0.3,0.9],guard:0.45,punish:0.85,answers:['jab','dig','cross'],reads:1,slips:0.4,wary:2,bored:1,ups:1,breath:1.5,likes:[['jab','jab','dig','cross'],['jab','cross','jab'],['dig','dig','upper'],['fake','jab','cross'],['jab','dig','jab','cross']],
    hint:'Dă în serii, ca la dans. Lasă seria să treacă, și intră după ultimu’.',lines:{ start:'Următoarea piesă îi pentru tine.',miss:['Ai ieșit din ritm!'],hit:['Unu, doi, și la burtă!','Refrenu’!'],hurt:['S-o încurcat caseta…'],down:'Întorc caseta. Un minut.',lost:'Bun. Amu pui tu muzica.',won:'Și încă o dată, toată lumea!' } },
  { id:'valera',raion:'casa',name:'Valera „De la ușă”',asks:['uppers',3],odds:3,hp:255,power:1.7,pace:1.15,tell:0.48,rest:[0.6,1.3],guard:0.92,punish:0.7,answers:['cross','rib'],shell:true,armour:true,reads:2,wary:3,bored:2,ups:1,breath:1.3,likes:[['cross'],['rib'],['jab','hook'],['dig','upper'],['cross','hook']],
    hint:'Nu lasă pe nime să treacă, și nici nu se oprește cînd dă. Jos, ferește-te, și iar jos.',lines:{ start:'În adidași nu se intră.',miss:['Stai la rînd!'],hit:['Nu ești pe listă.'],hurt:['Tu cu cine ești?'],block:['Îs locurile ocupate.','Și pe la spate îi tot închis.'],down:'Mă așez oleacă. Nu intră nime!',lost:'Intră. Și prietenii tăi tot.',won:'Vii cînd împlinești optsprezece.' } },
  { id:'maestru',raion:'casa',name:'Maestru’ Zaharia',asks:['air',1],odds:5,hp:240,power:1.7,pace:1.6,tell:0.4,rest:[0.4,1],guard:0.85,punish:0.9,answers:['cross','dig','cross'],reads:1,slips:0.4,wakes:0.85,wary:2,bored:1,ups:2,breath:1.6,likes:[['jab','cross'],['dig','cross'],['fake','rib'],['jab','jab','dig'],['jab','dig','upper'],['fake','jab','cross']],
    hint:'Patruzeci de ani o învățat pe alții. Știe tăt ce știi tu. Schimbă: sus, jos, și nu te grăbi.',lines:{ start:'Patruzeci de ani îi învăț pe alții. Arată ce știi.',miss:['Bine! Cine te-o învățat?'],hit:['Garda, copile!','Da’ picioarele unde-s?'],hurt:['Frumos. Încă o dată.'],block:['Asta o știam.'],down:'Nu număra repede, că știu și eu.',lost:'Amu am cui lăsa mănușile.',won:'Mai vii. Marți și joi, la șase.' } }
];
// What somebody can do, from 1 to MOST. Except for the hands, which on the other side say how late one sees a punch coming, the same number is worth the same for both. `of` is what a level is worth in the rules, and `foe` reads the level of an opponent from the numbers he really fights with, so that what the cards show is true.
// The player begins at `start` with quick feet and not much else, and `trains` is what one does for one level more.
export const MOST = 10;
const level = v => Math.max(1,Math.min(MOST,Math.round(v)));
export const STATS = [
  { id:'fists',name:'Putere',does:'Dai mai tare.',trains:'Bați covoarele Valentinei',start:2,of:n=>0.8+0.1*n,foe:f=>level((f.power-0.8)/0.1) },
  { id:'hands',name:'Mîini',does:'Dai mai repede.',trains:'Dai la pară, în garaj la Sandu',start:3,of:n=>1-0.04*(n-3),foe:f=>level(1+(0.62-f.tell)/0.0325) },
  { id:'breath',name:'Suflu',does:'Obosești mai greu.',trains:'Fugi dimineața pe stadion',start:3,of:n=>0.55+0.15*n,foe:f=>level((f.breath-0.55)/0.15) },
  { id:'chin',name:'Bărbie',does:'Ții mai mult.',trains:'Mănînci la tanti Liuba',start:2,of:n=>60+20*n,foe:f=>level((f.hp-60)/20) },
  { id:'feet',name:'Picioare',does:'Te miști mai repede.',trains:'Sari coarda cu copiii',start:6,of:n=>0.85+0.15*n,foe:f=>level((f.pace-0.85)/0.15) }
];
// The levels of the player: `trained` has the id of a stat once for every level that was added.
export const levelsOf = trained => Object.fromEntries(STATS.map(({ id,start })=>[id,Math.min(MOST,start+trained.filter(t=>t===id).length)]));
export const foeLevels = foe => Object.fromEntries(STATS.map(s=>[s.id,s.foe(foe)]));
// One level is free after every fight that was won. What another one costs, in lei: the better somebody already is, the more.
export const priceOf = to => 20*to*to;

const body = (x,z,extra) => ({ x,z,yaw:0,hp:100,most:100,power:1,pace:1.75,stamina:1,tempo:1,breath:1,does:'free',t:0,guard:false,guarded:9,open:0,counter:0,combo:0,since:9,low:false,chain:0,spent:0,empty:false,taken:0,downs:0,ups:2,rise:0,count:0,cool:0,worn:0,...extra });
export function createFight(foe,{ trained = [],random = Math.random } = {}) {
  const levels = levelsOf(trained), can = Object.fromEntries(STATS.map(({ id,of })=>[id,of(levels[id])]));
  const you = body(0,0.95,{ hp:can.chin,most:can.chin,power:can.fists,pace:can.feet,stamina:can.breath,tempo:can.hands,ups:2 });
  const him = body(0,-0.95,{ hp:foe.hp,most:foe.hp,power:foe.power,pace:foe.pace,stamina:foe.breath,ups:foe.ups,armour:foe.armour,swings:foe.swings,long:foe.long ?? 0,yaw:Math.PI });
  const events = [], tell = (kind,who,more) => events.push({ kind,who:who===you ? 'you' : 'him',...more });
  // While he `waits` he only moves about, and takes what comes, so that a beginner can try things out (fight-lessons.js).
  const fight = { you,him,foe,events,t:0,over:null,waits:false,step,punch,dodge,press };
  const mind = { rest:1.6,list:[],seen:null,swing:null,angry:false,shut:0,round:1,turn:0,known:0,light:0,belly:0,down:0,chain:'',last:'',same:0 };
  const other = who => who===you ? him : you, gap = () => Math.hypot(you.x-him.x,you.z-him.z);
  const busy = who => who.does!=='free', begin = (who,does,extra) => Object.assign(who,{ does,t:0,landed:false,short:0,...extra });

  const tire = (who,by) => { who.worn = Math.min(1,who.worn+by/who.stamina); }, less = (who,what) => 1-WORN[what]*who.worn, breathe = (who,by) => { who.breath = Math.min(who.breath+by,Math.max(who.breath,less(who,'breath'))); };

  // Another punch may follow before the last one is all the way back: that is what makes a combination.
  function punch(who,kind,wind) {
    const after = who.does==='punch' && who.t>who.wind+who.move.hit && who.landed; if (who.spent>0 || !(who.does==='free' || after && !(kind==='dig' && who.name==='dig'))) return false;
    const name = kind==='quick' ? after && MOVES[who.name].hand==='left' ? 'cross' : 'jab' : kind==='hook' && who.counter>0 ? 'upper' : kind, own = MOVES[name], slow = 1+WORN.swing*who.worn, tempo = who.tempo*slow, move = tempo===1 ? own : { ...own,wind:own.wind*tempo,back:own.back*tempo }; if (who.breath<=0.02 || who.empty) return false; // Quick hands set off sooner and are back sooner.
    who.chain = after ? who.chain+1 : 0; who.breath = Math.max(0,who.breath-move.costs*(1+0.45*Math.max(0,who.chain-2))/who.stamina); who.guard = false; tire(who,WORN.punch*move.costs); // From the fourth in a row on each one takes more breath.
    who.empty = who.breath<=0; // The last one still flies, and after it he stands there and gasps.
    // A heavy one out of nowhere is remembered. One after a quick one, into an opening or as an answer is not, and any quick one makes him forget.
    if (who===you) mind.known = !move.heavy ? 0 : who.counter>0 || him.open>0 || him.spent>0 || him.does==='hurt' ? mind.known : mind.known+1;
    // Quick ones to the head and nothing else are expected too, after a while.
    if (who===you) mind.light = move.heavy || move.low ? 0 : mind.light+1;
    // The end of a combination: the same two last punches again and again are learned by heart, and others make him forget.
    if (who===you) { mind.chain = after ? mind.chain+' '+name : name; const end = mind.chain.split(' ').slice(-2).join(' '); if (move.heavy && after) { mind.same = end===mind.last ? mind.same+1 : 0; mind.last = end; } }
    // After two that landed the heavy one comes sooner.
    begin(who,'punch',{ name,move,wind:wind ? wind*slow : move.heavy && after && who.combo>=2 ? 0.24*tempo : move.wind }); tell('wind',who,{ name,heavy:!!move.heavy }); return true;
  }
  function dodge(who,x,z) {
    const cancels = who.does==='punch' && who.t<who.wind*0.6; if (who.spent>0 || who.cool>0 || busy(who) && !cancels || who.breath<0.06) return false; if (!x && !z) z = -1;
    who.breath = Math.max(0,who.breath-0.09/who.stamina); who.guard = false; begin(who,'dodge',{ dx:x,dz:z }); tell('dodge',who); return true;
  }
  function stagger(who,secs,much,side = 0,belly = false) { if (who.does==='down') return; begin(who,'hurt',{ long:secs,much,side,belly }); who.guard = false; }
  function land(who) {
    const to = other(who), { move } = who, d = gap(), reach = move.reach+(who.long ?? 0); who.landed = true; if (!move.hurts || to.does==='down') return;
    if (to.does==='dodge' && to.t>=DODGE.from && to.t<=DODGE.to && d<reach+0.5) { to.counter = 1.1; who.open = 0.75; who.t -= move.heavy ? 0.28 : 0.1; breathe(to,0.08); return tell('slipped',to,{ heavy:!!move.heavy }); }
    if (d>reach) { who.short = d-reach; who.open = move.heavy ? 0.7 : 0.25; if (move.heavy) who.t -= 0.2; return tell('miss',who,{ heavy:!!move.heavy }); }
    if (to.guard && to.does==='free') {
      if (to.guarded<PARRY) { stagger(who,0.8,0.7); who.open = 0.9; to.counter = 1.1; breathe(to,0.12); return tell('parry',to); }
      // Gloves are either before the head or before the belly.
      if (!!move.low!==!!to.low) { tell('under',who); return hit(who,to); }
      to.breath = Math.max(0,to.breath-(move.heavy ? 0.36 : 0.07)/to.stamina); to.hp = Math.max(1,to.hp-move.hurts*who.power*(move.heavy ? 0.3 : 0.1)); shove(who,to,move.push*0.7);
      if (move.heavy || to.breath<=0) { stagger(to,to.breath<=0 ? 1 : 0.4,0.6); to.open = to.breath<=0 ? 1 : 0.4; return tell('broken',to,{ heavy:true }); } return tell('block',to,{ heavy:false });
    }
    hit(who,to);
  }
  function hit(who,to) {
    const { move } = who, caught = to.open>0 || to.does==='punch' && to.move.low && !to.landed || to.does==='hurt' || to.spent>0, back = who.counter>0, hurts = move.hurts*who.power*(caught ? 1.3 : 1)*(back ? 1.6 : 1)*(who.breath<0.12 ? 0.65 : 1);
    who.combo = who.since<1.2 ? who.combo+1 : 1; who.since = 0; who.counter = 0; to.combo = 0; to.hp -= fight.waits && to===him ? clamp(to.hp-0.75*to.most,0,hurts) : hurts; tire(to,move.low ? WORN.belly*move.drains : WORN.head*hurts/to.most); if (move.low) to.breath = Math.max(0,to.breath-move.drains*(back ? 1.5 : 1)/to.stamina); if (who===you) mind.belly = move.low ? mind.belly+1 : 0; shove(who,to,move.push);
    // Whoever is as big as a wardrobe finishes what he has begun, unless a heavy counter finds him.
    // Somebody who already swings is stopped only by a heavy one or by a counter, and three quick ones in a row, or two heavy ones he was not caught out for, wake anybody up.
    to.taken += move.heavy ? 2 : 1; const strong = move.heavy || back, set = to.does==='punch' && !strong && !caught, awake = to===him && to.taken>=(foe.wary ?? 3) && !back && !(to.spent>0) && !(to.open>0);
    if (awake) { to.taken = 0; to.open = 0; begin(to,'free'); mind.shut = 0; mind.rest = 0; mind.list = [...foe.answers]; mind.angry = true; shove(to,who,0.22); }
    else if (!set && !(to.armour && to.does==='punch' && !(back && move.heavy))) stagger(to,move.heavy || back ? 0.55 : 0.24,move.heavy || back ? 1 : 0.45,move.hand==='left' ? 1 : -1,!!move.low);
    // Two in the belly, and the elbows come down. Then nobody looks after the head.
    if (who===you && mind.belly>=2) { mind.belly = 0; mind.down = 1.7; mind.shut = Math.max(mind.shut,1.7); }
    tell('hit',who,{ name:who.name,hurts,heavy:!!move.heavy || back,back,combo:who.combo,hand:move.hand,low:!!move.low,rises:!!move.rises,awake });
    if (to.hp<=0) { to.hp = 0; to.downs++; begin(to,'down',{ rise:0,count:0,side:move.hand==='left' ? 1 : -1 }); begin(who,'free'); tell('down',to); }
  }
  function shove(who,to,by) { const d = gap() || 1; to.x += (to.x-who.x)/d*by; to.z += (to.z-who.z)/d*by; }
  // Whoever lies there gets up by himself, or by a key that is pressed again and again.
  function press() { if (you.does==='down') { you.rise += 1/(8+5*(you.downs-1)); return true; } return false; }
  function lie(who,delta) {
    const was = Math.floor(who.count); who.count += delta/COUNT; if (Math.floor(who.count)>was && who.count<=10.99) tell('count',who,{ n:Math.floor(who.count) });
    if (who===you) who.rise = Math.max(0,who.rise-0.1*delta); else if (who.downs<=who.ups) who.rise = Math.min(1,Math.max(who.rise,(who.count-2)/(2+2*who.downs)));
    if (who.rise>=1 && who.downs<=who.ups && who.count<10) { who.hp = who.most*(who.downs===1 ? 0.5 : 0.32); who.breath = Math.min(0.8,less(who,'breath')); begin(who,'rising'); tell('up',who); }
    else if (who.count>=10.2 || who.downs>who.ups && who.count>=10) { fight.over = who===you ? 'lost' : 'won'; tell('over',who); }
  }
  // `want` is where somebody would go: `x` to the right and `z` ahead, as seen from him, and whether his guard is up.
  function live(who,want,delta) {
    const to = other(who), face = Math.atan2(who.x-to.x,who.z-to.z); who.t += delta; who.since += delta; for (const key of ['open','counter','spent','cool']) who[key] = Math.max(0,who[key]-delta);
    if (who.does==='down') return lie(who,delta);
    const turn = wrap(face-who.yaw), fast = who.does==='free' ? 9 : who.does==='punch' && who.t<who.wind ? 5 : 1.5; who.yaw = wrap(who.yaw+turn*Math.min(1,fast*delta));
    const up = !!want.guard && who.does==='free' && who.spent<=0; who.guarded = up ? who.guard ? who.guarded+delta : 0 : 9; who.guard = up; who.low = up && !!want.low;
    breathe(who,delta*(who.spent>0 ? 0.3 : up ? 0.07 : who.does==='free' ? 0.24 : 0.05)*who.stamina);
    if ((who.breath<=0.02 || who.empty) && !who.spent && who.does==='free') { who.spent = 1.5; who.empty = false; tire(who,WORN.spent); tell('spent',who); }
    let x = 0, z = 0, pace = 0;
    if (who.does==='free') { const len = Math.hypot(want.x,want.z); if (len>0.01) { x = want.x/Math.max(1,len); z = want.z/Math.max(1,len); pace = who.pace*less(who,'pace')*(up ? 0.55 : who.spent>0 ? 0.45 : 1)*(z<0 ? 0.85 : 1); } }
    else if (who.does==='punch') {
      // He steps in only as far as his arm needs, so that it lands long and not folded up.
      if (who.t<who.wind+who.move.hit && gap()>Math.max(NEAR+0.08,who.move.reach+(who.long ?? 0)-SPARE)) { z = 1; pace = who.t<who.wind ? 0.5 : 2.6; } if (!who.landed && who.t>=contactAt(who)) land(who);
      if (who.does==='punch' && who.t>=who.wind+who.move.hit+who.move.back) { if (who.name==='fake') tell('fake',who); begin(who,'free'); }
    }
    else if (who.does==='dodge') { x = who.dx; z = who.dz; pace = 3.1*Math.max(0,1-who.t/DODGE.long)*(who.pace/1.75); if (who.t>=DODGE.long) { begin(who,'free'); who.cool = DODGE.cool; } }
    else if (who.does==='hurt') { if (who.t>=who.long) begin(who,'free'); }
    else if (who.does==='rising' && who.t>=RISING) { begin(who,'free'); who.cool = 0; to.does==='free' && (mind.rest = 1.2); }
    const s = Math.sin(who.yaw), c = Math.cos(who.yaw); who.vx = x*pace; who.vz = z*pace; who.x += (x*c-z*s)*pace*delta; who.z += (-x*s-z*c)*pace*delta;
  }
  // What the other one has in mind. He sees a punch only after a moment, so the quick ones often get through.
  function think(delta) {
    const { rest,likes } = foe, d = gap(), quicker = him.downs ? foe.wakes ?? 1 : 1, tells = foe.tell*quicker, want = { x:0,z:0,guard:false,low:false }; mind.rest -= delta; mind.shut -= delta; mind.down -= delta; mind.turn -= delta; if (him.does!=='hurt' && you.since>1.1) him.taken = 0;
    if (fight.waits) { mind.list = []; mind.rest = Math.max(mind.rest,0.8); mind.angry = false; }
    if (mind.turn<=0) { mind.turn = 1+2*random(); mind.round = random()<0.5 ? -1 : 1; }
    // Whoever has seen enough quick ones covers up every time.
    const tired = foe.bored && mind.light>4+2*foe.bored;
    if (you.does==='punch' && mind.seen!==you.move+you.chain && you.t>0.1) { mind.seen = you.move+you.chain; if (random()<(tired ? 1 : less(him,'eyes')*foe.guard*(you.t<0.2 && !foe.shell ? 0.8 : 1))) { mind.shut = 0.5; if (!foe.shell) mind.down = you.move.low ? 0.5 : Math.min(mind.down,0); } if (!you.move.heavy && foe.slips && him.does==='free' && random()<foe.slips*less(him,'eyes')) dodge(him,mind.round,0); } if (you.does!=='punch') mind.seen = null;
    // Whoever is out of breath gets company.
    if (you.spent>0.6 && !mind.list.length && !fight.waits) mind.rest = Math.min(mind.rest,0.15);
    if (you.does==='down' || you.does==='rising') { want.z = d<1.9 ? -0.8 : 0; mind.list = []; return want; }
    const ready = him.does==='free' && him.spent<=0;
    // Whoever only ever swings big is expected: he slips it at the last moment, and answers.
    if (you.does==='punch' && you.move.heavy && foe.reads && mind.known>foe.reads && you.t>you.wind-0.12 && !you.landed && d<1.8 && dodge(him,mind.round,0)) { mind.known = foe.reads; mind.list = [...foe.answers]; mind.angry = true; }
    if (you.does==='punch' && you.move.heavy && you.chain && foe.bored && mind.same>=foe.bored && you.t>you.wind-0.1 && !you.landed && him.spent<=0) { if (him.does==='hurt') begin(him,'free'); if (dodge(him,mind.round,0)) { mind.list = [...foe.answers]; mind.angry = true; } }
    // A big swing right in front of him: a quick one is there first, or he is no longer there.
    if (you.does==='punch' && you.move.heavy && you.wind>0.3 && mind.swing!==you.wind+fight.t-you.t && you.t>0.12) { mind.swing = you.wind+fight.t-you.t; if (ready && !fight.waits && random()<foe.punish) { if (random()<0.6) { mind.list = []; punch(him,'jab',0.1); } else dodge(him,0,-1); } }
    if (mind.list.length) {
      const next = mind.list[0], reach = (MOVES[next].reach || 1.2)+(foe.long ?? 0)-0.02, after = him.does==='punch' && him.landed && him.t>him.wind+him.move.hit+0.03;
      if (ready && d>reach) { want.z = 1; if ((mind.late = (mind.late ?? 0)+delta)>2.2) { mind.list = []; mind.late = 0; mind.rest = 0.4; } }
      else if (ready || after) { const first = !after, quick = mind.angry, wind = Math.max(MOVES[next].wind,quick ? tells*0.62 : first ? tells*(MOVES[next].heavy ? 1.15 : 0.85) : tells*0.6); if (punch(him,next,wind)) { mind.list.shift(); mind.late = 0; mind.angry = false; if (!mind.list.length) mind.rest = quicker*(rest[0]+(rest[1]-rest[0])*random()); } }
    } else {
      if (mind.rest<=0 && ready) mind.list = [...likes[Math.floor(random()*likes.length)]];
      const keep = him.breath<0.3 ? 1.9 : 1.45; want.z = d>keep+0.1 ? 0.8 : d<keep-0.15 ? -0.7 : 0; want.x = 0.45*mind.round; want.guard = mind.shut>0 || !!foe.shell && d<1.75; want.low = mind.down>0;
    }
    return want;
  }
  // Nobody stands in anybody, nor leaves the ring. Whoever is at the edge cannot give way, so the other one has to, a little more each time.
  function apart() {
    for (let n=0;n<4;n++) {
      const d = gap() || 0.01; if (d<NEAR && you.does!=='down' && him.does!=='down') { const by = (NEAR-d)/2/d, dx = (you.x-him.x)*by, dz = (you.z-him.z)*by; you.x += dx; you.z += dz; him.x -= dx; him.z -= dz; }
      for (const who of [you,him]) { const r = Math.hypot(who.x,who.z); if (r>RING) { who.x *= RING/r; who.z *= RING/r; } }
    }
  }
  function step(delta,want) {
    if (fight.over) return; fight.t += delta; live(you,want,delta); if (!fight.over) live(him,think(delta),delta); apart();
  }
  return fight;
}
