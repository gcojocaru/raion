// The chapters in the order they are played. Each begins on its `day` at its `start`, after a card with a `view` of the neighbourhood behind it. Until its flag `done` is set it keeps its time of day and its weather,
// and at the end come the report, headed by `end` and `sums`, and the `letter` home. One that is `soon` is only announced to players, with what `soon` says, and until there is something to play it needs no more than a `name` and a `day`. One that is `soon` and has a `start` is being built: only `npm run dev` opens it, and what its end and its card say may still be missing. In one with `mud` the yard is soaked, in one with a `queue` the raion stands at the shop until one is `inside`, and in one that is `steady` the power stays on until the story takes it, which it does as long as the condition `out` holds. One that begins `asleep` wakes the hero in bed (wake.js), and somebody rings at the door. `clock` is the hour on the wall when it begins, and `at` says it on the card. In one that `fades` the light goes over from its `hour` `to` another one within so many `minutes` of play. `idle` stands in the corner before the first errand, and `thinks` is what the hero thinks there, each once: on waking, when he sees the queue, once he is `in_line`, at `eight`, `inside` the shop, and at `home` with what he bought: a `carpet` on the wall, the tin on the `shelf` or anything else. `later` is what the hour, the clock, the weather, the day and the `rides` become once a flag is set. Nothing in a letter is a lie, and nothing is quite true: the player was there. A line with an `if` needs that condition (talk.js).
import { BEDSIDE } from './world/flat-plan.js';
import { holds } from './talk.js';

export const CHAPTERS = [
  { done:'chapter_one',name:'Capitolul 1: Ograda',day:'Luni, 13 noiembrie',at:'patru fără un sfert',remark:'De luni tăți se lasă de ceva. Azi îi luni.',hour:'day',clock:15.75,fades:{ to:'evening',minutes:30 },weather:'overcast',start:BEDSIDE,view:{ eye:[-30,1.6,8],aim:[12,6,-20],fov:42 },
    end:'Sfîrșitul capitolului întîi',sums:'Nimeni n-a plecat. Vitalik pleacă luni.',letter:[
    { says:'Dragă mamă. Îs bine. Lucrez cu mașini.' },
    { says:'La poștă mă știu.' },
    { if:'clothes',says:'Am geacă, și pulover împletit, aproape ca al matale.' },
    { says:'Lumina vine în fiecare zi.' },
    { if:'radio',says:'Am radio. În zal am și loc de pianină.' },
    { if:'pillowcase_told',says:'Am zis adevăru’, și un om a mîncat zeamă.' },
    { if:'pillowcase_quiet',says:'Oamenii îmi spun secrete.' },
    { says:'Mă întrebi dacă-i mai bine. Scameica-i rece, da’-i a noastră.' },
    { says:'Mănînc. Al matale, știi tu cine.' }
  ] },
  { done:'chapter_two',name:'Capitolul 2: Zahăru’',day:'Marți, 21 noiembrie',at:'cinci dimineața',remark:'Marți îs trei ceasuri rele. Atîta ține și rîndu’.',hour:'night',weather:'rain',mud:true,queue:true,clock:5,later:[{ if:'eight',hour:'day',clock:8 },{ if:'served',weather:'clear' }],asleep:true,start:BEDSIDE,view:{ eye:[-1,1.6,-8],aim:[2,5,-24],fov:45 },idle:'Sună cineva la ușă.',
    thinks:{ wake:'Cinci dimineața. Sună cineva. Ori s-a întîmplat ceva, ori îi tanti Liuba.',queue:'Îi cinci dimineața, plouă, magazinu’ îi închis, și tăt raionu’ stă la ușă. Undeva trebuie să aibă și un capăt.',
      in_line:'Al nouășpelea. Zahăru’ se termină la al patrulea. Am la ce mă gîndi pînă la opt.',eight:'Zece. Și eu îs al nouășpelea. Va să zică, n-am să intru cum am stat.',
      inside:'Înăuntru-i mai frig ca afară. De piramida ceea de varză de mare nu s-a atins nimeni, niciodată.',shelf:'Stă pe poliță. Amu am și eu ceva pe poliță.',
      carpet:'Covoru’ a nimerit drept pe urma celui vechi. Cine a stat aici nu știu, da’ măsura mi-a lăsat-o.',runner:'Doi metri de dorojcă. Amu am coridor, nu numai loc de trecut.',cloth:'Cleioncă nouă. Amu masa așteaptă musafiri, nu numai eu.',
      thermos:'Termosu’ la geam. Să vadă și vecinii că la mine îi cald.',blanket:'Tigru’ stă pe divan. Eu stau unde mă lasă.',glasses:'Două pahare. Unu-i al meu. Celălalt așteaptă.',
      home:'Un lucru nou în casă. Amu parcă nu mai sună a gol.' },
    end:'Sfîrșitul capitolului al doilea',sums:'Marfă a fost pentru zece. Au stat nouășpe.',letter:[
    { says:'Dragă mamă. Îs bine. Mă trezesc devreme, ca la noi.' },
    { says:'Dimineața ieșim tăți la aer.' },
    { if:'tin',says:'La rînd am venit ultimu’, și am intrat primu’. Lumea-i bună aici.' },
    { if:'!tin',says:'La rînd stau frumos. Tanti Liuba m-a lăudat.' },
    { if:'tin_tamara',says:'Am dat ceva dulce la un copil. Așa m-ai învățat.' },
    { if:'tin_sold',says:'Am început și eu cu comerțu’.' },
    { if:'tin_liuba',says:'Am dus ceva bun pentru un tort.' },
    { if:'tin_taken&!tin_tamara&!tin_sold&!tin_liuba',says:'Am o poliță, și pe poliță ceva.' },
    { if:'carpet',says:'Am covor pe perete. Amu îi casă.' },
    { if:'blanket',says:'Am și un tigru. Nu te speria, îi pe pled.' },
    { if:'thermos',says:'Am termos. Ceaiu’ de dimineață îi cald și seara.' },
    { if:'cabbage',says:'Mănînc pește. Aproape. Varză de mare.' },
    { says:'Am zahăr. Dacă vii, îți fac ceaiu’ dulce.' },
    { says:'Mă întrebi dacă-i mai bine. A plouat, și pe urmă a ieșit soarele.' },
    { says:'Mănînc. Cartoafe. Al matale, știi tu cine.' }
  ] },
  { done:'chapter_three',name:'Capitolul 3: Caseta',day:'Miercuri, 29 noiembrie',at:'șase și jumătate',remark:'Plouă de luni, da’ luni n-a plecat nimeni.',hour:'evening',clock:18.5,later:[{ if:'key_again',clock:19 },{ if:'keep',clock:19.97 },{ if:'slept',day:'Joi, 30 noiembrie',hour:'day',clock:8,weather:'overcast',rides:{ once:'slept',to:['yard','bazaar'] } }],out:'tape_on&!slept',rides:{ once:'key_again',to:['yard','quarter'] },weather:'rain',mud:true,steady:true,start:BEDSIDE,view:{ eye:[-3,1.6,6],aim:[-1,7,-24],fov:44 },idle:'Nimeni nu te-a rugat nimic. Da’ pe scară miroase a țigară.',
    thinks:{ bolts:'Patru bolturi. Tăte de 13. În viață tăt îi de 13.',search:'Cutii pînă la tavan. Întuneric. Rămîne de scuturat, pînă sună una a muzică.',
      dud1:'Bufnește moale. Galoși.',dud2:'Tăt galoși. Tăți stîngi. Undeva îi un om cu tăți drepții.',dud3:'Zornăie. Ori îi sticlă, ori a fost.',dud4:'Nu se mișcă. Ori fier de călcat, ori caldarîm.',right:'Hodorogește, și ceva face «tac». Ista-i!',
      tape:'Am pus caseta, încet, numai pentru mine. Amu o ascultă tăt podiezdu’.',knock:'Bate cineva. La ora asta vin numai vecinii și grijile.',bag:'Geanta stă la ușă. Bazaru’ îi pe linia lu’ 7.',
      loot_dura:'Baterii «Dura». Pe românește țin mult. Pe rusește îs proaste.',loot_blank:'Zece casete goale. Tăcere, de nouăzeci de minute fiecare.',loot_calc:'Calculator cu soare. Noaptea nu știe nică.',loot_game:'999 de jocuri. Tăte cu cărămizi.',
      loot_karate:'Karate. Tradus de unu’ răcit.',loot_walkman:'Un pleier. Muzică pentru un singur om. La noi pe scară așa ceva nu s-a auzit.',loot_dryer:'Uscător de păr. Cînd îl pornești, se stinge scara.',loot_telly:'Televizor mic. «Santa Barbara» încape, da’ numai în picioare.' },
    end:'Sfîrșitul capitolului al treilea',sums:'S-a luat oleacă. Bolturile s-au strîns la loc.',letter:[
    { says:'Dragă mamă. Îs bine. Am fost cu băieții la depozit, cu niște cutii.' },
    { if:'rap',says:'Mi-au dat o casetă. Pe-o parte cîntă niște americani, pe cealaltă un vecin.' },
    { if:'rock',says:'Mi-au dat o casetă. Învăț engleza.' },
    { if:'keep',says:'Am magnitofon. N-am dat pe dînsu’ nici un leu.' },
    { says:'Era acolo și un paznic. Ne-a petrecut pînă la stație.' },
    { says:'Seara au venit doi vecini. Am stat și am ascultat muzică, frumos.' },
    { if:'wares',says:'Dimineață am fost la bazar cu băieții. Ne-am împărțit drept.' },
    { says:'Mă întrebi dacă-i mai bine. A plouat, da’ a plouat la tăți.' },
    { if:'galoshes',says:'Mănînc. Galoși nu trimite, am. Al matale, știi tu cine.' },
    { if:'!galoshes',says:'Mănînc. Al matale, știi tu cine.' }
  ] },
  { name:'Capitolul 4: Datoria',day:'Joi, 7 decembrie',soon:'Vitalik zice că luni pleacă. Amu îi joi.' }
];
// Those with something to play. One that is only announced has no place to begin.
export const PLAYABLE = CHAPTERS.filter(c=>c.start);
// The chapter as it is by now: with what became of its hour and its weather.
export const byNow = (chapter,story) => Object.assign({},chapter,...(chapter.later ?? []).filter(l=>story.has(l.if)));
// Which one a save is in. Those from before there were two are in the first, and so are unreadable ones.
export const chapterAt = saved => CHAPTERS[saved] ?? CHAPTERS[0];
// The flags, or the people, that belong to a chapter: `chapter` counts from 1, and one without it is of the first.
export const flagsOf = (chapter,flags) => flags.filter(f=>CHAPTERS[(f.chapter ?? 1)-1]===chapter);
// Whoever is only heard has no body to put anywhere.
export const peopleOf = (chapter,people) => flagsOf(chapter,people).filter(p=>!p.unseen);
// Takes a save back to where a chapter begins: those before it are finished, and nothing of it or of a later one has happened.
export const rewind = (chapter,flags,set) => CHAPTERS.forEach((c,i)=>{ if (i<CHAPTERS.indexOf(chapter)) set.add(c.done); else for (const f of flagsOf(c,flags)) set.delete(f.id); });
// How far the light of a chapter has gone over after so many seconds of play, 0 to 1. It follows the play, so that a reload finds the same light.
export const faded = ({ fades },seconds) => fades ? Math.min(1,seconds/(60*fades.minutes)) : 0;
export const letterOf = ({ letter },has) => letter.filter(l=>holds(l.if,{ has })).map(l=>l.says);
