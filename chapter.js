// The day a chapter plays on. Until it is finished it keeps its time of day and its weather, and at the end the hero writes home.
export const CHAPTER = { done:'chapter_one',name:'Capitolul 1: Ograda',day:'Luni, 13 noiembrie',remark:'De luni tăți se lasă de ceva. Azi îi luni.',evening:false,weather:'overcast' };

// Nothing in a letter is a lie, and nothing is quite true: the player was there. A line with an `if` needs that flag.
export const LETTER = [
  { says:'Dragă mamă. Îs bine. Lucrez cu mașini.' },
  { says:'La poștă mă știu.' },
  { if:'clothes',says:'Am geacă, și pulover împletit, aproape ca al matale.' },
  { says:'Lumina vine în fiecare zi.' },
  { if:'radio',says:'Am radio. În zal am și loc de pianină.' },
  { if:'pillowcase_told',says:'Am zis adevăru’, și un om a mîncat zeamă.' },
  { if:'pillowcase_quiet',says:'Oamenii îmi spun secrete.' },
  { says:'Mă întrebi dacă-i mai bine. Scameica-i rece, da’-i a noastră.' },
  { says:'Mănînc. Al matale, știi tu cine.' }
];
export const letterOf = has => LETTER.filter(l=>!l.if || has(l.if)).map(l=>l.says);
