// The chapters in the order they are played. Each begins on its `day` at its `start`. Until its flag `done` is set it keeps its time of day and its weather,
// and at the end the hero writes the `letter` home. Nothing in a letter is a lie, and nothing is quite true: the player was there. A line with an `if` needs that flag.
import { BEDSIDE } from './world/flat-plan.js';

export const CHAPTERS = [
  { done:'chapter_one',name:'Capitolul 1: Ograda',day:'Luni, 13 noiembrie',remark:'De luni tăți se lasă de ceva. Azi îi luni.',evening:false,weather:'overcast',start:BEDSIDE,letter:[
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
  // shortcut: it begins at five in the morning, and the evening is the darkest there is until there is a night. Nothing in the game leads here yet, see README.
  { done:'chapter_two',name:'Capitolul 2: Zahăru’',day:'Marți, 21 noiembrie',remark:'Marți îs trei ceasuri rele. Atîta ține și rîndu’.',evening:true,weather:'clear',start:BEDSIDE,letter:[] }
];
// Which one a save is in. Those from before there were two are in the first, and so are unreadable ones.
export const chapterAt = saved => CHAPTERS[saved] ?? CHAPTERS[0];
export const letterOf = ({ letter },has) => letter.filter(l=>!l.if || has(l.if)).map(l=>l.says);
