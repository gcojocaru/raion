// The chapters in the order they are played. Each begins on its `day` at its `start`. Until its flag `done` is set it keeps its time of day and its weather,
// and at the end come the report, headed by `end` and `sums`, and the `letter` home. One that is `soon` is only announced to players, and in one with `mud` the yard is soaked. One that begins `asleep` wakes the hero in bed with the lamps off (wake.js). `clock` is the hour on the wall when it begins. `idle` stands in the corner before the first errand, and `thinks` is what the hero thinks there, each once: on waking, on the `stairs`, when he sees the queue, once he is `in_line`, and at `eight`. Nothing in a letter is a lie, and nothing is quite true: the player was there. A line with an `if` needs that flag.
import { BEDSIDE } from './world/flat-plan.js';

export const CHAPTERS = [
  { done:'chapter_one',name:'Capitolul 1: Ograda',day:'Luni, 13 noiembrie',remark:'De luni tăți se lasă de ceva. Azi îi luni.',hour:'day',clock:9,weather:'overcast',start:BEDSIDE,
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
  // Remove `soon` once it can be played to its end.
  { done:'chapter_two',name:'Capitolul 2: Zahăru’',day:'Marți, 21 noiembrie',at:'cinci dimineața',remark:'Marți îs trei ceasuri rele. Atîta ține și rîndu’.',hour:'night',weather:'rain',mud:true,clock:5,asleep:true,start:BEDSIDE,idle:'Sună cineva la ușă.',
    thinks:{ wake:'Cinci dimineața. Sună cineva. Ori s-a întîmplat ceva, ori îi tanti Liuba.',stairs:'Tușește cineva jos. Nu doarme nimeni, și nimeni nu zice de ce.',queue:'Stau tăți în ploaie, fiecare singur. Sub streașina magazinului îi uscat, da’ acolo șede numai Sandu. Acolo s-ar vedea că-i rînd.',
      in_line:'Îs la rînd. Înaintea mea îi unu’ supărat, și înaintea lui unu’ care tușește și nu-i.',eight:'Se luminează. Plouă pe tăți la fel. Și pe cei care nu-s la rînd.' },
    end:'Sfîrșitul capitolului al doilea',sums:'Nimeni n-a stat la zahăr. Zahăru’ s-a terminat.',letter:[],soon:'Zahăr încă nu-i. Mai treci marți.' }
];
// Which one a save is in. Those from before there were two are in the first, and so are unreadable ones.
export const chapterAt = saved => CHAPTERS[saved] ?? CHAPTERS[0];
// The flags, or the people, that belong to a chapter: `chapter` counts from 1, and one without it is of the first.
export const flagsOf = (chapter,flags) => flags.filter(f=>CHAPTERS[(f.chapter ?? 1)-1]===chapter);
export const peopleOf = flagsOf;
export const letterOf = ({ letter },has) => letter.filter(l=>!l.if || has(l.if)).map(l=>l.says);
