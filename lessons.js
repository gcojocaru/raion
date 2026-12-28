// How to play, one hint at a time. Each stays until the player has done it once. `seen` counts what the player does, and `rung` stands instead of `says` in a chapter that begins with somebody at the door.
export const unseen = () => ({ walked:0,turned:0,jogged:0,replies:0,notes:0,opened:0,items:0,pocketed:0,talking:false,home:true,torch:false,squeezed:false,shone:false,pumped:false,watch:false,chalk:false,raced:false,hour:false,held:false,scissors:false,cut:false,roll:false,carried:false,lamp:false,lit:false,pots:false,knocked:false,jars:false,closed:false,apples:false,peeled:false,cabbage:false,catches:false,lies:false,rose:false,lap:false,sprinted:false,looked:false,camera:false,taken:false,flowers:false,gave:false,seeds:false,munched:false,scrap:false,read:false,sausage:false,bitten:false,fruit:false,crunched:false,galoshes:false,waded:false });
export const LESSONS = [
  { id:'reply',says:'1, 2, 3 – alegi ce zici · Esc – pleci',when:s=>s.talking,learned:s=>s.replies>0 },
  { id:'walk',says:'W A S D – mergi. Încet, că apartamentu’ se termină repede.',when:s=>!s.talking,learned:s=>s.walked>2 },
  { id:'look',says:'Trage cu mausu’ – te uiți în jur.',when:s=>!s.talking,learned:s=>s.turned>0.5 },
  { id:'door',says:'Ușa-i în hol: F – ieși. Marcel te așteaptă în ogradă, n-are ce face altceva.',rung:'Ușa-i în hol: F – deschide.',when:s=>s.home,learned:s=>!s.home },
  { id:'journal',says:'J – jurnalu’. Acolo-i scris ce-ai promis.',when:s=>!s.talking && s.notes>0,learned:s=>s.opened>0 },
  { id:'pockets',says:'I – inventaru’. Ce ți-au dat, acolo-i.',when:s=>!s.talking && s.items>0,learned:s=>s.pocketed>0 },
  { id:'camera',says:'V – te uiți prin aparat. F – faci poza.',when:s=>!s.talking && s.camera && !s.home,learned:s=>s.taken },
  { id:'flower',says:'G – dai o floare la un vecin. Fără vorbe.',when:s=>!s.talking && s.flowers && !s.home,learned:s=>s.gave },
  { id:'sausage',says:'Q – muști din cîrnaț, cît îi cald.',when:s=>!s.talking && s.sausage && !s.home,learned:s=>s.bitten },
  { id:'galoshes',says:'Galoșii-s pe tine. Calcă în bălți, că pentru asta-s.',when:s=>!s.talking && s.galoshes && !s.home,learned:s=>s.waded },
  { id:'chalk',says:'Linia cu cretă îi a ei. Stai pe dînsa, și F – vă întreceți.',when:s=>s.chalk,learned:s=>s.raced },
  { id:'socks',says:'Profesoru’ are lecție. La capătu’ tejghelei, F – stai tu în locu’ lui.',when:s=>s.hour,learned:s=>s.held },
  { id:'oilcloth',says:'Tanti vrea un ceai. La capătu’ tejghelei, F – rămîi tu cu foarfecele.',when:s=>s.scissors,learned:s=>s.cut },
  { id:'roll',says:'Sulu’ cel lung îi vîndut deja. Stai la capătu’ tarabei, și F – îl duci la poartă.',when:s=>s.roll,learned:s=>s.carried },
  { id:'lamp',says:'La aripa mașinii, F – ții lampa. Lumina merge unde-s mînile lui.',when:s=>s.lamp,learned:s=>s.lit },
  { id:'pots',says:'La tarabă, F – ciocănești în oale. Una cîntă, alta tușește.',when:s=>s.pots,learned:s=>s.knocked },
  { id:'jars',says:'La borcane, F – închizi cinci pentru dînsa. Foaia-i acolo.',when:s=>s.jars,learned:s=>s.closed },
  { id:'apples',says:'La mere, F – cureți cinci pentru dînsu’. Cuțîtu’ îi acolo.',when:s=>s.apples,learned:s=>s.peeled },
  { id:'cabbage',says:'La varză, F – prinzi pentru cantină. Mausu’ te mută, F strînge brațele.',when:s=>s.cabbage,learned:s=>s.catches },
  { id:'finger',says:'Mausu’ sau W A S D – degetu’ pe covor. R – îl netezești. F – te scoli.',when:s=>s.lies,learned:s=>s.rose },
  { id:'sprint',says:'Shift – tragi tare, cît te ține suflu’. Pînă la hală și înapoi.',when:s=>s.lap,learned:s=>s.sprinted },
  { id:'fruit',says:'Q – muști din măr.',when:s=>!s.talking && s.fruit && !s.home,learned:s=>s.crunched },
  { id:'seeds',says:'Q – ronțăi. X – arunci la hulubi.',when:s=>!s.talking && s.seeds && !s.home,learned:s=>s.munched },
  { id:'scrap',says:'Cornetu’ îi gol. Q – citești ce scrie pe el.',when:s=>!s.talking && s.scrap,learned:s=>s.read },
  { id:'squeeze',says:'Ține L – strîngi fonaru’, și el luminează.',when:s=>!s.talking && s.torch && s.squeezed,learned:s=>s.pumped },
  { id:'torch',says:'L – aprinzi fonaru’.',when:s=>!s.talking && s.torch && !s.squeezed,learned:s=>s.shone },
  { id:'watch',says:'H – te uiți la ceas.',when:s=>!s.talking && s.watch,learned:s=>s.looked },
  { id:'jog',says:'Shift – fugi. Nu te grăbește nimeni, da’ îi frig.',when:s=>!s.talking && s.notes>0,learned:s=>s.jogged>3 }
];
// Adds what has just been learned to `known`, and gives the hint to show now, if any.
export function lesson(known,seen) {
  for (const l of LESSONS) if (l.learned(seen)) known.add(l.id);
  return LESSONS.find(l=>!known.has(l.id) && l.when(seen)) ?? null;
}
